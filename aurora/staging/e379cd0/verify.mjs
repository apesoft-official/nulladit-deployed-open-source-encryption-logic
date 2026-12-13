// Reproduce the SFO3 staging record locally. Remote bytes are never executed.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import record from './manifest.json' with { type: 'json' };

const paths = ['/browser/gateway-transport-v3.mjs', '/mobile-staging/app.js'];
const local = path => readFile(new URL(path, import.meta.url));
const sha256 = data => createHash('sha256').update(data).digest('hex');
const release = 'e379cd034104f9d9f40fbf09290d02e2cf4ca866';

function checkBytes(data, pin) {
  assert.equal(sha256(data), pin.sha256, 'SHA-256 mismatch for ' + pin.path);
  const blob = createHash('sha1').update('blob ' + data.length + '\0').update(data).digest('hex');
  assert.equal(blob, pin.git_blob, 'Git blob mismatch for ' + pin.path);
}

async function download(url) {
  const response = await fetch(url, {
    redirect: 'error', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000)
  });
  if (response.status !== 200) throw Error(url + ' returned HTTP ' + response.status);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > 65536) throw Error('Unexpected response size');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function verifySnapshot({ live = false } = {}) {
  assert.equal(record.release, release);
  assert.equal(record.gateway, 'https://staging-node.nulladit.org/ratchet/v3/config');
  assert.deepEqual(record.public_sources.map(pin => pin.path), paths);
  for (const pin of record.public_sources) {
    checkBytes(await local('./source' + pin.path), pin);
    if (live) checkBytes(await download('https://staging.nulladit.org' + pin.path), pin);
  }
  const bytes = await local('./gateway.json');
  assert.equal(sha256(bytes), record.configuration_sha256, 'Saved configuration changed');
  const saved = JSON.parse(bytes);
  const config = live ? JSON.parse(await download(record.gateway)) : saved;
  const { verifyGatewayConfig } = await import('./source/browser/gateway-transport-v3.mjs');
  const result = await verifyGatewayConfig(config, { expectedRelease: release });
  assert.equal(config.production, false);
  assert.equal(result.profile.production_approved, false);
  assert.equal(result.receiptFingerprint, record.receipt_key_sha256, 'Receipt key changed');
  assert.deepEqual(config, saved, 'Staging configuration changed');
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--live')) {
    throw Error('Usage: node verify.mjs [--live]');
  }
  const live = args.length === 1;
  const result = await verifySnapshot({ live });
  console.log((live ? 'Live staging' : 'Offline snapshot') + ' matches ' + result.release);
  console.log('Receipt public key SHA-256', result.receiptFingerprint);
  console.log('Staging only. No production or end-to-end messaging check.');
}
