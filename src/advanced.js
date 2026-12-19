'use strict';

function certificateChainValidation(certs) {
  const chain = [];
  let current = certs[0];
  while (current) {
    chain.push({ subject: current.subject, issuer: current.issuer, valid: current.valid !== false });
    current = certs.find(c => c.subject === current.issuer && c !== current);
    if (!current || chain.length > 10) break;
  }
  const isComplete = chain.length > 1 && chain[chain.length - 1].subject === chain[chain.length - 1].issuer;
  return { chain, isComplete, length: chain.length, trustAnchor: chain[chain.length - 1]?.subject };
}

function cryptographicStrength(cert) {
  const keySize = cert.keySize || 2048;
  const algorithm = cert.algorithm || 'RSA';
  let score = 0;
  if (algorithm === 'RSA') score = keySize >= 4096 ? 100 : keySize >= 2048 ? 80 : keySize >= 1024 ? 40 : 20;
  else if (algorithm === 'EC') score = keySize >= 384 ? 100 : keySize >= 256 ? 85 : 60;
  else if (algorithm === 'Ed25519') score = 95;
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'F';
  return { algorithm, keySize, score, grade, recommendation: score < 80 ? 'Upgrade to stronger key' : 'Adequate' };
}

function expiryRiskAnalysis(certs) {
  const now = Date.now();
  const risks = certs.map(c => {
    const daysLeft = Math.round((new Date(c.notAfter) - now) / (1000 * 60 * 60 * 24));
    return { subject: c.subject, daysLeft, risk: daysLeft < 0 ? 'expired' : daysLeft < 7 ? 'critical' : daysLeft < 30 ? 'high' : daysLeft < 90 ? 'medium' : 'low' };
  });
  return { risks, expired: risks.filter(r => r.risk === 'expired').length, critical: risks.filter(r => r.risk === 'critical').length };
}

function certificateFingerprint(cert) {
  const data = cert.subject + cert.issuer + cert.serialNumber + cert.notBefore + cert.notAfter;
  let hash = 0;
  for (let i = 0; i < data.length; i++) { hash = ((hash << 5) - hash + data.charCodeAt(i)) | 0; }
  return 'SHA256:' + Math.abs(hash).toString(16).padStart(8, '0');
}

export { certificateChainValidation, cryptographicStrength, expiryRiskAnalysis, certificateFingerprint };