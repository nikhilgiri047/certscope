const state = { text: '', records: [], chains: [], summary: null, selectedId: 0, theme: localStorage.getItem('cs_theme') || 'light' };
const $ = (s) => document.querySelector(s);
function applyTheme() { document.documentElement.setAttribute('data-theme', state.theme); }
applyTheme();

const els = {
  certList: $('#certList'), timeline: $('#timeline'), detailView: $('#detailView'),
  chainView: $('#chainView'), blastTarget: $('#blastTarget'), blastView: $('#blastView'),
  pemInput: $('#pemInput'), analyzeBtn: $('#analyzeBtn'), demoBtn: $('#demoBtn'),
  uploadBtn: $('#uploadBtn'), fileInput: $('#fileInput'), themeBtn: $('#themeBtn'),
  helpBtn: $('#helpBtn'), helpDialog: $('#helpDialog'), closeHelp: $('#closeHelp'),
  hostInput: $('#hostInput'), hostCheckBtn: $('#hostCheckBtn'), hostResult: $('#hostResult'),
  keyInput: $('#keyInput'), keyCheckBtn: $('#keyCheckBtn'), keyResult: $('#keyResult'),
  blastBtn: $('#blastBtn')
};

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function escapeHtml(s) { return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

async function analyze(text) {
  state.text = text;
  els.pemInput.value = text;
  const data = await api('/api/analyze', { method: 'POST', body: { pem: text } });
  state.records = data.records;
  state.chains = data.chains;
  state.summary = data.summary;
  state.selectedId = 0;
  renderAll();
}

function riskBadge(score) {
  if (score >= 80) return 'good';
  if (score >= 50) return 'warn';
  return 'bad';
}

function renderList() {
  els.certList.innerHTML = '';
  if (!state.records.length) {
    els.certList.innerHTML = '<div class="empty">No certificates. Paste a bundle or load demo.</div>';
    return;
  }
  const sorted = [...state.records].sort((a,b) => a.daysRemaining - b.daysRemaining);
  for (const r of sorted) {
    const item = document.createElement('div');
    item.className = 'cert-item' + (r.id === state.selectedId ? ' active' : '');
    item.innerHTML = `
      <div class="subject">${escapeHtml(r.subject)}</div>
      <div class="meta">
        <span class="badge ${riskBadge(r.risk.score)}">risk ${r.risk.score}</span>
        <span>${r.daysRemaining < 0 ? 'expired' : r.daysRemaining.toFixed(0) + 'd'}</span>
        <span>${r.keyType.toUpperCase()} ${r.keyBits || ''}</span>
      </div>`;
    item.addEventListener('click', () => { state.selectedId = r.id; renderAll(); });
    els.certList.appendChild(item);
  }
}

function renderDetail() {
  const r = state.records.find(x => x.id === state.selectedId);
  if (!r) { els.detailView.innerHTML = '<div class="empty">Select a certificate.</div>'; return; }
  const findings = r.risk.findings.map(f => `<div class="finding ${f.level}">${escapeHtml(f.code)}: ${escapeHtml(f.message)}</div>`).join('');
  els.detailView.innerHTML = `
    <div class="detail-card">
      <h3>${escapeHtml(r.subject)}</h3>
      <div class="kv">
        <div class="k">Issuer</div><div class="v">${escapeHtml(r.issuer)}</div>
        <div class="k">Valid from</div><div class="v">${escapeHtml(r.validFrom)}</div>
        <div class="k">Valid to</div><div class="v">${escapeHtml(r.validTo)}</div>
        <div class="k">Days left</div><div class="v">${r.daysRemaining}</div>
        <div class="k">Serial</div><div class="v">${escapeHtml(r.serialNumber)}</div>
        <div class="k">Key</div><div class="v">${r.keyType.toUpperCase()} ${r.keyBits || ''}</div>
        <div class="k">CA</div><div class="v">${r.ca ? 'yes' : 'no'}${r.selfSigned ? ' (self-signed)' : ''}</div>
        <div class="k">SANs</div><div class="v">${escapeHtml(r.subjectAltNames.join(', ') || '(none)')}</div>
        <div class="k">EKU</div><div class="v">${escapeHtml(r.extendedKeyUsage.join(', ') || '(none)')}</div>
        <div class="k">SHA-256</div><div class="v">${escapeHtml(r.fingerprint256)}</div>
        <div class="k">Chain</div><div class="v">${escapeHtml(r.chain)}</div>
        <div class="k">Risk score</div><div class="v"><span class="badge ${riskBadge(r.risk.score)}">${r.risk.score}/100</span></div>
      </div>
      <div class="findings">${findings || '<div class="finding info">No findings.</div>'}</div>
    </div>
    <div class="detail-card">
      <h3>Bundle summary</h3>
      <div class="kv">
        <div class="k">Certificates</div><div class="v">${state.summary.count}</div>
        <div class="k">Expired</div><div class="v">${state.summary.expired}</div>
        <div class="k">Expiring ≤30d</div><div class="v">${state.summary.expiring30}</div>
        <div class="k">Weak keys</div><div class="v">${state.summary.weakKeys}</div>
        <div class="k">Incomplete chains</div><div class="v">${state.summary.incompleteChains}</div>
        <div class="k">Avg risk</div><div class="v">${state.summary.avgRisk}</div>
      </div>
    </div>`;
}

function renderChain() {
  els.chainView.innerHTML = '';
  const r = state.records.find(x => x.id === state.selectedId);
  if (!r) return;
  const chainIds = r.chainIds || [r.id];
  for (const idx of chainIds) {
    const c = state.records.find(x => x.id === idx);
    if (!c) continue;
    const div = document.createElement('div');
    div.className = 'chain-node';
    div.innerHTML = `<div class="subject">${escapeHtml(c.subject)}</div>
      <div class="meta">${c.ca ? 'CA' : 'leaf'} · ${c.selfSigned ? 'self-signed' : 'issued'} · risk ${c.risk.score} · ${c.daysRemaining < 0 ? 'expired' : c.daysRemaining.toFixed(0) + 'd'}</div>`;
    els.chainView.appendChild(div);
  }
  if (!chainIds.length) els.chainView.innerHTML = '<div class="empty">No chain.</div>';
  // blast target options
  els.blastTarget.innerHTML = '';
  for (const rec of state.records) {
    const opt = document.createElement('option');
    opt.value = rec.id;
    opt.textContent = rec.subject;
    if (rec.id === state.selectedId) opt.selected = true;
    els.blastTarget.appendChild(opt);
  }
}

function renderTimeline() {
  const canvas = els.timeline;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;
  ctx.clearRect(0,0,w,h);
  if (!state.records.length) return;
  const now = Date.now();
  const times = state.records.flatMap(r => [new Date(r.validFromIso).getTime(), new Date(r.validToIso).getTime()]);
  const min = Math.min(...times, now - 86400000*30);
  const max = Math.max(...times, now + 86400000*30);
  const span = max - min || 1;
  const rowH = Math.max(14, Math.floor((h - 20) / state.records.length));
  state.records.forEach((r, i) => {
    const x1 = ((new Date(r.validFromIso).getTime() - min) / span) * (w - 20) + 10;
    const x2 = ((new Date(r.validToIso).getTime() - min) / span) * (w - 20) + 10;
    const y = 10 + i * rowH;
    ctx.fillStyle = r.isExpired ? '#dc2626' : (r.daysRemaining <= 30 ? '#d97706' : '#16a34a');
    ctx.fillRect(x1, y, Math.max(2, x2 - x1), rowH - 3);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    if (r.id === state.selectedId) ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.strokeRect(x1, y, Math.max(2, x2-x1), rowH-3);
  });
  // now line
  const nx = ((now - min) / span) * (w - 20) + 10;
  ctx.strokeStyle = 'rgba(220,38,38,0.6)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(nx, 0); ctx.lineTo(nx, h); ctx.stroke();
}

function renderAll() {
  renderList();
  renderDetail();
  renderChain();
  renderTimeline();
}

async function runBlast() {
  if (!state.text) return;
  const target = parseInt(els.blastTarget.value, 10);
  const data = await api('/api/blast', { method: 'POST', body: { pem: state.text, targetIndex: target } });
  els.blastView.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'blast-item';
  head.innerHTML = `<strong>${escapeHtml(data.target.subject)}</strong> — simulating expiry/removal affects ${data.affected.length} dependent certificate(s).`;
  els.blastView.appendChild(head);
  if (!data.affected.length) {
    const none = document.createElement('div');
    none.className = 'blast-item';
    none.textContent = 'No dependent certificates in this bundle.';
    els.blastView.appendChild(none);
  }
  for (const r of data.affected) {
    const item = document.createElement('div');
    item.className = 'blast-item';
    item.innerHTML = `${escapeHtml(r.subject)} <span class="badge bad">affected</span>`;
    els.blastView.appendChild(item);
  }
}

// events
els.analyzeBtn.addEventListener('click', () => analyze(els.pemInput.value));
els.demoBtn.addEventListener('click', async () => {
  const data = await api('/api/demo');
  analyze(data.pem);
});
els.uploadBtn.addEventListener('click', () => els.fileInput.click());
els.fileInput.addEventListener('change', async () => {
  const file = els.fileInput.files[0];
  if (!file) return;
  const text = await file.text();
  analyze(text);
  els.fileInput.value = '';
});
els.themeBtn.addEventListener('click', () => {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('cs_theme', state.theme);
  applyTheme();
});
els.helpBtn.addEventListener('click', () => els.helpDialog.showModal());
els.closeHelp.addEventListener('click', () => els.helpDialog.close());
els.blastBtn.addEventListener('click', runBlast);
els.hostCheckBtn.addEventListener('click', async () => {
  const r = state.records.find(x => x.id === state.selectedId);
  if (!r) return;
  const data = await api('/api/host-check', { method: 'POST', body: { pem: r.pem, hostname: els.hostInput.value } });
  els.hostResult.innerHTML = `<span class="badge ${data.ok ? 'good' : 'bad'}">${data.ok ? 'OK' : 'FAIL'}</span> ${escapeHtml(data.message)}`;
});
els.keyCheckBtn.addEventListener('click', async () => {
  const r = state.records.find(x => x.id === state.selectedId);
  if (!r || !els.keyInput.value.trim()) return;
  const data = await api('/api/match-key', { method: 'POST', body: { pem: r.pem, keyPem: els.keyInput.value } });
  els.keyResult.innerHTML = `<span class="badge ${data.ok ? 'good' : 'bad'}">${data.ok ? 'MATCH' : 'NO MATCH'}</span> ${escapeHtml(data.message)}`;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (els.helpDialog.open) els.helpDialog.close();
    else document.activeElement?.blur();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); analyze(els.pemInput.value); }
  if (e.key === 't' && document.activeElement?.tagName !== 'TEXTAREA') {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('cs_theme', state.theme);
    applyTheme();
  }
  if (e.key === '?' && document.activeElement?.tagName !== 'TEXTAREA') els.helpDialog.showModal();
});

// init
(async function init() {
  const data = await api('/api/demo');
  analyze(data.pem);
})();
