import crypto from 'node:crypto';

export function parseCertificates(text) {
  const input = String(text || '');
  const certs = [];
  const pemMatches = input.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
  if (pemMatches && pemMatches.length) {
    for (const pem of pemMatches) {
      try { certs.push(new crypto.X509Certificate(pem)); } catch {}
    }
  } else {
    const trimmed = input.trim().replace(/\s+/g, '');
    if (trimmed) {
      try {
        const buf = Buffer.from(trimmed, 'base64');
        if (buf.length) certs.push(new crypto.X509Certificate(buf));
      } catch {}
    }
  }
  return certs.map((cert, idx) => toRecord(cert, idx));
}

function toRecord(cert, idx) {
  const legacy = cert.toLegacyObject();
  const validFrom = new Date(cert.validFrom);
  const validTo = new Date(cert.validTo);
  const now = new Date();
  const daysRemaining = (validTo - now) / 86400000;
  const sanString = cert.subjectAltName || legacy.subjectaltname || '';
  const sans = sanString.split(',').map(s => s.trim()).filter(Boolean);
  const extendedKeyUsage = Array.isArray(cert.keyUsage) ? cert.keyUsage : (legacy.ext_key_usage || []);
  const keyType = cert.publicKey?.asymmetricKeyType || 'unknown';
  const keyBits = legacy.bits || cert.publicKey?.asymmetricKeyDetails?.modulusLength || null;
  const selfSigned = normalizeDN(cert.subject) === normalizeDN(cert.issuer);
  const record = {
    id: idx,
    index: idx,
    subject: cert.subject,
    issuer: cert.issuer,
    serialNumber: cert.serialNumber,
    validFrom: cert.validFrom,
    validTo: cert.validTo,
    validFromIso: validFrom.toISOString(),
    validToIso: validTo.toISOString(),
    daysRemaining: Number(daysRemaining.toFixed(2)),
    fingerprint: cert.fingerprint,
    fingerprint256: cert.fingerprint256,
    keyType,
    keyBits,
    ca: !!cert.ca,
    selfSigned,
    subjectAltNames: sans,
    extendedKeyUsage,
    isExpired: daysRemaining < 0,
    notYetValid: validFrom > now,
    pem: cert.toString()
  };
  record.risk = scoreRisk(record);
  return record;
}

function normalizeDN(dn) {
  return String(dn || '').replace(/\s+/g, '').toLowerCase();
}

export function scoreRisk(record) {
  const findings = [];
  let score = 100;
  const now = new Date();
  const vf = new Date(record.validFromIso);
  const vt = new Date(record.validToIso);
  if (vt < now) { findings.push({ level: 'critical', code: 'EXPIRED', message: 'Certificate is expired.' }); score -= 45; }
  if (vf > now) { findings.push({ level: 'high', code: 'NOT_YET_VALID', message: 'Certificate is not yet valid.' }); score -= 30; }
  if (!record.isExpired && record.daysRemaining >= 0 && record.daysRemaining <= 7) { findings.push({ level: 'high', code: 'EXPIRING_7D', message: 'Expires within 7 days.' }); score -= 30; }
  else if (!record.isExpired && record.daysRemaining <= 30) { findings.push({ level: 'medium', code: 'EXPIRING_30D', message: 'Expires within 30 days.' }); score -= 15; }
  if (record.keyType === 'rsa' && record.keyBits && record.keyBits < 2048) { findings.push({ level: 'high', code: 'WEAK_RSA_KEY', message: `RSA key is only ${record.keyBits} bits.` }); score -= 25; }
  if (record.keyType === 'ec' && record.keyBits && record.keyBits < 256) { findings.push({ level: 'high', code: 'WEAK_EC_KEY', message: `EC key is only ${record.keyBits} bits.` }); score -= 25; }
  if (!record.ca && record.subjectAltNames.length === 0) { findings.push({ level: 'medium', code: 'NO_SAN', message: 'No subject alternative names (SAN) present.' }); score -= 12; }
  if (record.subjectAltNames.some(s => s.includes('*'))) { findings.push({ level: 'low', code: 'WILDCARD_SAN', message: 'Wildcard SAN present; scope is broad.' }); score -= 5; }
  if (record.selfSigned && !record.ca) { findings.push({ level: 'medium', code: 'SELF_SIGNED_LEAF', message: 'Self-signed leaf certificate.' }); score -= 15; }
  if (record.ca && record.selfSigned && record.daysRemaining > 3650) { findings.push({ level: 'info', code: 'LONG_LIVED_ROOT', message: 'Long-lived self-signed root.' }); }
  if (record.ca && !record.selfSigned && record.subjectAltNames.length === 0) { /* ok */ }
  score = Math.max(0, Math.min(100, score));
  return { score, findings };
}

export function buildChains(records, certObjects) {
  // certObjects: crypto.X509Certificate[] aligned with records
  const n = records.length;
  const issuerIndex = new Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      try {
        if (certObjects[i].checkIssued(certObjects[j])) { issuerIndex[i] = j; break; }
      } catch {}
    }
  }
  // detect roots: self-signed or no issuer in set
  const chains = records.map((r, i) => {
    const chain = [i];
    const seen = new Set([i]);
    let cur = i;
    while (issuerIndex[cur] !== -1 && !seen.has(issuerIndex[cur])) {
      cur = issuerIndex[cur];
      chain.push(cur);
      seen.add(cur);
      if (records[cur].selfSigned) break;
    }
    const rootIdx = chain[chain.length - 1];
    const complete = records[rootIdx].selfSigned;
    return { leaf: i, chain, issuerIndex: issuerIndex[i], root: rootIdx, complete };
  });
  return { chains, issuerIndex };
}

export function checkHost(certPem, hostname) {
  try {
    const cert = new crypto.X509Certificate(certPem);
    const res = cert.checkHost(hostname);
    if (res) return { ok: true, message: `Hostname matches certificate (${res}).` };
    return { ok: false, message: 'Hostname does not match certificate SAN/CN.' };
  } catch (e) {
    return { ok: false, message: e.message };
  }
}

export function matchPrivateKey(certPem, keyPem) {
  try {
    const cert = new crypto.X509Certificate(certPem);
    const key = crypto.createPrivateKey(keyPem);
    const res = cert.checkPrivateKey(key);
    if (res === true) return { ok: true, message: 'Private key matches certificate.' };
    return { ok: false, message: 'Private key does not match certificate.' };
  } catch (e) {
    return { ok: false, message: e.message };
  }
}

export function blastRadius(records, chainsArray, targetId) {
  // children map
  const children = new Map();
  for (let i = 0; i < records.length; i++) children.set(i, []);
  for (let i = 0; i < records.length; i++) {
    const ch = chainsArray[i];
    // issuer of i is chain[1] if exists
    if (ch.chain.length > 1) {
      const issuer = ch.chain[1];
      children.get(issuer).push(i);
    }
  }
  const affected = [];
  const seen = new Set();
  const stack = [targetId];
  // do not include target itself in affected list? include dependents only
  const startChildren = [...(children.get(targetId) || [])];
  const q = [...startChildren];
  while (q.length) {
    const cur = q.shift();
    if (seen.has(cur)) continue;
    seen.add(cur);
    affected.push(cur);
    for (const c of children.get(cur) || []) q.push(c);
  }
  return affected.map(i => records[i]);
}

export function analyzeBundle(text) {
  const certObjects = [];
  const pemMatches = String(text || '').match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
  if (pemMatches && pemMatches.length) {
    for (const pem of pemMatches) {
      try { certObjects.push(new crypto.X509Certificate(pem)); } catch {}
    }
  } else {
    const trimmed = String(text || '').trim().replace(/\s+/g, '');
    if (trimmed) {
      try {
        const buf = Buffer.from(trimmed, 'base64');
        if (buf.length) certObjects.push(new crypto.X509Certificate(buf));
      } catch {}
    }
  }
  const records = certObjects.map((c, i) => toRecord(c, i));
  const { chains } = buildChains(records, certObjects);
  // attach chain info to records
  for (let i = 0; i < records.length; i++) {
    const ch = chains[i];
    records[i].chain = ch.chain.map(idx => records[idx].subject).join(' → ');
    records[i].chainIds = ch.chain;
    records[i].chainComplete = ch.complete;
    records[i].issuerId = ch.issuerIndex;
    // recompute risk with chain completeness
    if (!ch.complete && !records[i].selfSigned) {
      records[i].risk.findings.push({ level: 'high', code: 'INCOMPLETE_CHAIN', message: 'Issuer not present in bundle; chain is incomplete.' });
      records[i].risk.score = Math.max(0, records[i].risk.score - 20);
    }
  }
  const summary = {
    count: records.length,
    expired: records.filter(r => r.isExpired).length,
    expiring30: records.filter(r => !r.isExpired && r.daysRemaining <= 30).length,
    weakKeys: records.filter(r => r.risk.findings.some(f => f.code.startsWith('WEAK'))).length,
    incompleteChains: records.filter(r => r.risk.findings.some(f => f.code === 'INCOMPLETE_CHAIN')).length,
    avgRisk: records.length ? Math.round(records.reduce((a, r) => a + r.risk.score, 0) / records.length) : 0
  };
  return { records, chains, summary };
}

export function demoBundle() {
  // imported lazily by server from demo.js
  return null;
}
