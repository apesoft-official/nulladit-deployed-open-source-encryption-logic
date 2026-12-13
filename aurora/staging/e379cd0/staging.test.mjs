import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verifySnapshot } from './verify.mjs';
import config from './gateway.json' with { type: 'json' };
import record from './manifest.json' with { type: 'json' };
import {
  authenticateFrame, authenticateHistoryFrame, verifyGatewayConfig, canonical, SUITE,
  AURORA_HISTORY_PROFILE, AURORA_HISTORY_RECORD_BYTES, AURORA_HISTORY_SLOTS
} from './source/browser/gateway-transport-v3.mjs';

const options = { expectedRelease: record.release };
const sender = 'sender.example', recipient = 'recipient.example';
const device = '1'.repeat(32), other = '2'.repeat(32);

test('recorded browser assets and gateway match the pinned staging release', async () => {
  const result = await verifySnapshot();
  assert.equal(result.receiptKey.algorithm.name, 'Ed25519');
  assert.deepEqual(result.receiptKey.usages, ['verify']);
  assert.equal(result.profile.production_approved, false);
});

test('the production setting refuses the recorded profile', async () => {
  await assert.rejects(verifyGatewayConfig(config, { ...options, allowStagingProfile: false }),
    /not approved for production/);
});

test('a different release or production flag does not match', async () => {
  for (const change of [{ release: '0'.repeat(40) }, { production: true }]) {
    await assert.rejects(verifyGatewayConfig({ ...config, ...change }, options), /gateway identity/);
  }
});

test('the staging checker enforces every advertised profile field', async () => {
  for (const [field, value] of Object.entries(config.crypto_profile)) {
    const profile = { ...config.crypto_profile, [field]: typeof value === 'boolean' ? !value : 'other' };
    await assert.rejects(verifyGatewayConfig({ ...config, crypto_profile: profile }, options),
      /cryptographic profile/);
  }
});

test('online comparison reads only three public resources and detects changed bytes or key', async t => {
  const fixtures = new Map();
  for (const {path} of record.public_sources) {
    fixtures.set('https://staging.nulladit.org' + path,
      await readFile(new URL('./source' + path, import.meta.url)));
  }
  fixtures.set(record.gateway, JSON.stringify(config));
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.credentials, 'omit');
    assert.equal(init.redirect, 'error');
    assert.equal(init.method ?? 'GET', 'GET');
    assert.ok(fixtures.has(url));
    seen.push(url);
    return new Response(fixtures.get(url));
  });
  await verifySnapshot({ live: true });
  assert.deepEqual(seen, [...fixtures.keys()]);
  fixtures.set(record.gateway, JSON.stringify({ ...config, receipt_public: Buffer.alloc(32, 1).toString('base64') }));
  await assert.rejects(verifySnapshot({ live: true }), /Receipt key changed/);
  fixtures.set([...fixtures.keys()][0], 'different source');
  await assert.rejects(verifySnapshot({ live: true }), /SHA-256 mismatch/);
});

// Use disposable keys and synthetic frame bytes. No post-quantum provider is run here.
async function fixture(envelope, domain) {
  const pair = await crypto.subtle.generateKey('Ed25519', false, ['sign', 'verify']);
  const raw = await crypto.subtle.sign('Ed25519', pair.privateKey, canonical(domain, envelope));
  const signature = Buffer.from(raw).toString('base64');
  return { signed: { envelope, signature }, senderDevicePublic: pair.publicKey };
}

test('the transport authenticates a signed frame addressed to the test device', async () => {
  const ciphertext = 'AwECAw==';
  const envelope = { suite: SUITE, sender, sender_device: device, recipient, command: '3'.repeat(32),
    frames: [{ device_id: other, ciphertext }] };
  const { signed, senderDevicePublic } = await fixture(envelope, 'NULLADIT:signed-envelope:v1:');
  const row = { sequence: 1, signed, ciphertext };
  const binding = { sender, recipient, recipientDevice: other, senderDevicePublic };
  const opened = await authenticateFrame(row, binding);
  assert.deepEqual(opened.bytes, Uint8Array.of(3, 1, 2, 3));
  await assert.rejects(authenticateFrame(row, { ...binding, recipientDevice: device }), /not bound/);
});

test('fixed history frame is bound to its signed chunk and sequence', async () => {
  assert.equal(AURORA_HISTORY_RECORD_BYTES, 4113);
  assert.equal(AURORA_HISTORY_SLOTS, 64);
  const ciphertext = Buffer.alloc(4113, 6).toString('base64');
  const envelope = { suite: SUITE, account: sender, sender_device: device, recipient_device: other,
    transfer: '3'.repeat(32), passage: '4'.repeat(32), head: '5'.repeat(64), manifest: '6'.repeat(64),
    chunk: 0, chunks: 64, command: '7'.repeat(32), ciphertext,
    closes: Math.floor(Date.now() / 1000) + 60, profile: AURORA_HISTORY_PROFILE };
  const { signed, senderDevicePublic } = await fixture(envelope, 'NULLADIT:vorticavium-history-submit:v1:');
  const row = { sequence: 1, signed, ciphertext };
  const binding = { account: sender, recipientDevice: other, senderDevicePublic, profile: AURORA_HISTORY_PROFILE };
  const opened = await authenticateHistoryFrame(row, binding);
  assert.equal(opened.bytes.length, 4113);
  await assert.rejects(authenticateHistoryFrame({ ...row, sequence: 2 }, binding), /Unverified history/);
});
