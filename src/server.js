import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeBundle, checkHost, matchPrivateKey, blastRadius } from './engine.js';
import { demoBundle as demo } from './demo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATIC = path.resolve(__dirname, '..', 'static');

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': CSP
  });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function readBody(req, max = 10_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > max) { reject(new Error('request too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') url = '/index.html';
  const filePath = path.join(STATIC, url);
  if (!filePath.startsWith(STATIC)) { send(res, 403, 'forbidden', 'text/plain'); return; }
  fs.readFile(filePath, (err, buf) => {
    if (err) { send(res, 404, 'not found', 'text/plain'); return; }
    const ext = path.extname(filePath).toLowerCase();
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP });
    res.end(buf);
  });
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const url = req.url.split('?')[0];
    const method = req.method;
    try {
      if (url === '/favicon.ico') { res.writeHead(204, { 'Content-Security-Policy': CSP }); res.end(); return; }
      if (url === '/api/health' && method === 'GET') return send(res, 200, { status: 'ok', version: '1.0.0' });
      if (url === '/api/demo' && method === 'GET') return send(res, 200, { pem: demo });
      if (url === '/api/analyze' && method === 'POST') {
        const b = await readBody(req);
        const result = analyzeBundle(b.pem || '');
        return send(res, 200, result);
      }
      if (url === '/api/host-check' && method === 'POST') {
        const b = await readBody(req);
        return send(res, 200, checkHost(b.pem, b.hostname || ''));
      }
      if (url === '/api/match-key' && method === 'POST') {
        const b = await readBody(req);
        return send(res, 200, matchPrivateKey(b.pem, b.keyPem || ''));
      }
      if (url === '/api/blast' && method === 'POST') {
        const b = await readBody(req);
        const result = analyzeBundle(b.pem || '');
        const target = (b.targetIndex != null) ? b.targetIndex : result.records.findIndex(r => r.fingerprint256 === b.target);
        if (target < 0) return send(res, 400, { error: 'target not found' });
        const affected = blastRadius(result.records, result.chains, target);
        return send(res, 200, { target: result.records[target], affected });
      }
      return serveStatic(req, res);
    } catch (e) {
      return send(res, 500, { error: e.message });
    }
  });
}

export function start(port = 8140, host = '127.0.0.1') {
  const server = createServer();
  server.listen(port, host, () => console.log(`CertScope listening on http://${host}:${port}`));
  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = parseInt(process.env.PORT || '', 10) || 8140;
  start(port);
}
