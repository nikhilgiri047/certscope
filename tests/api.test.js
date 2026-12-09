import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createServer } from '../src/server.js';
import fs from 'node:fs';
import path from 'node:path';

const fixtures = path.join(import.meta.dirname, 'fixtures');
const leafPem = fs.readFileSync(path.join(fixtures, 'leaf.crt'), 'utf8');

let server, port;
test.before(async () => {
  server = createServer();
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => { port = server.address().port; resolve(); });
  });
});
test.after(() => { server.close(); });

function req(path, opts = {}) {
  return new Promise((resolve, reject) => {
    const data = opts.body ? JSON.stringify(opts.body) : '';
    const r = http.request({ hostname: '127.0.0.1', port, path, method: opts.method || 'GET', headers: { 'Content-Type': 'application/json' } }, (res) => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => {
        let json = {};
        try { json = JSON.parse(buf); } catch {}
        resolve({ status: res.statusCode, body: json });
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

test('health', async () => {
  const r = await req('/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'ok');
});

test('demo', async () => {
  const r = await req('/api/demo');
  assert.equal(r.status, 200);
  assert.match(r.body.pem, /BEGIN CERTIFICATE/);
});

test('analyze', async () => {
  const r = await req('/api/analyze', { method: 'POST', body: { pem: leafPem } });
  assert.equal(r.status, 200);
  assert.equal(r.body.records.length, 1);
  assert.ok(r.body.summary);
});

test('host-check', async () => {
  const r = await req('/api/host-check', { method: 'POST', body: { pem: leafPem, hostname: 'app.example.com' } });
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
});

test('blast', async () => {
  const r = await req('/api/blast', { method: 'POST', body: { pem: leafPem, targetIndex: 0 } });
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.body.affected));
});
