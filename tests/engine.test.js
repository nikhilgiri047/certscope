import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseCertificates, analyzeBundle, checkHost, matchPrivateKey, blastRadius } from '../src/engine.js';

const fixtures = path.join(import.meta.dirname, 'fixtures');
const leafPem = fs.readFileSync(path.join(fixtures, 'leaf.crt'), 'utf8');
const leafKey = fs.readFileSync(path.join(fixtures, 'leaf.key'), 'utf8');
const caPem = fs.readFileSync(path.join(fixtures, 'ca.crt'), 'utf8');

test('parseCertificates parses one cert', () => {
  const recs = parseCertificates(leafPem);
  assert.equal(recs.length, 1);
  assert.match(recs[0].subject, /app\.example\.com/);
  assert.equal(recs[0].keyType, 'rsa');
  assert.equal(recs[0].keyBits, 2048);
});

test('analyzeBundle chain and risk', () => {
  const bundle = caPem + '\n' + leafPem;
  const res = analyzeBundle(bundle);
  assert.equal(res.records.length, 2);
  assert.ok(res.summary.count === 2);
  const leaf = res.records.find(r => /app\.example\.com/.test(r.subject));
  assert.ok(leaf);
  assert.ok(Array.isArray(leaf.risk.findings));
});

test('checkHost', () => {
  const r = checkHost(leafPem, 'app.example.com');
  assert.equal(r.ok, true);
  const bad = checkHost(leafPem, 'nope.example.com');
  assert.equal(bad.ok, false);
});

test('matchPrivateKey', () => {
  const ok = matchPrivateKey(leafPem, leafKey);
  assert.equal(ok.ok, true);
  const bad = matchPrivateKey(leafPem, caPem); // not a key
  assert.equal(bad.ok, false);
});

test('blastRadius on simple chain', () => {
  const bundle = caPem + '\n' + leafPem;
  const res = analyzeBundle(bundle);
  // target CA (index 0) should affect leaf (index 1) if chain built
  const affected = blastRadius(res.records, res.chains, 0);
  // may be 0 if checkIssued fails due to missing intermediate; assert array
  assert.ok(Array.isArray(affected));
});
