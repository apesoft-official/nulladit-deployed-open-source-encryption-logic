# Aurora Passage on SFO3

**Verified December 13, 2026 · Public staging only**

The [staging preflight](https://staging.nulladit.org/mobile-staging/?gateway=https://staging-node.nulladit.org&release=e379cd034104f9d9f40fbf09290d02e2cf4ca866) passed for release `e379cd034104f9d9f40fbf09290d02e2cf4ca866`. Its [gateway](https://staging-node.nulladit.org/ratchet/v3/config) advertised hybrid post-quantum messaging with `production: false` and `production_approved: false`. Both browser files below matched their hosted bytes and the reviewed release. The corresponding [wallet gateway route](https://node.nulladit.org/ratchet/v3/config) returned HTTP 404 during this check.

## What the gateway advertises

| Stage | Classical component | Post-quantum component |
| --- | --- | --- |
| Initial key agreement | X25519 | Kyber1024, round 3, before FIPS 203 |
| Ongoing key updates | X25519 Double Ratchet | Sparse Post-Quantum Ratchet v1 with ML-KEM-768 |

The suite is `nulladit-ratchet-multidevice-v3`. The ML-KEM designation applies to key updates. The initial Kyber variant predates [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final). The [ratchet specification](https://signal.org/docs/specifications/doubleratchet/) explains the hybrid construction. The staging page checks these identifiers and browser capabilities. It does not execute either key exchange.

## Public source and evidence

| Source | What it does | Git blob at this release |
| --- | --- | --- |
| [Preflight](source/mobile-staging/app.js) · [hosted file](https://staging.nulladit.org/mobile-staging/app.js) | Checks the requested release and browser support. Displays the profile and receipt key fingerprint. | `158a780a5eb1e08573adda8b04a4c785141d90f9` |
| [Browser transport](source/browser/gateway-transport-v3.mjs) · [hosted file](https://staging.nulladit.org/browser/gateway-transport-v3.mjs) | Validates the configuration, verifies Ed25519 signatures, checks device and bundle records, and handles signed ciphertext frames, receipts and history transfers. | `d921949855c1c548e36bd98980c67db400926790` |

The preflight calls only the configuration part of the transport. The transport receives ciphertext from a separate provider. It does not implement the Kyber handshake, derive ratchet message keys or decrypt chats. The two files use browser APIs and have no external package imports. They are unchanged public browser assets from the Aurora package, retained under [AGPL-3.0-only](source/LICENSE). This licensing scope is limited to the `source/` directory here.

The [manifest](manifest.json) pins the release, the SHA-256 of each file and the SHA-256 of the decoded Ed25519 receipt public key. [gateway.json](gateway.json) is a formatted copy of the public configuration. Its file digest covers the saved formatting. The live check compares parsed fields. A matching fingerprint identifies the advertised key. A signed storage receipt or a recipient acknowledgement requires a separate test.

## Reproduce the check

From the NODSEL repository root with Node.js 24, run the offline checks first.

```sh
cd aurora/staging/e379cd0
node verify.mjs
node --test staging.test.mjs
```

To compare the pinned files and profile to the current staging service, run the optional check below. It sends three HTTPS GET requests to the two public staging hosts. They can observe ordinary network metadata. The check sends no wallet data or credentials and never runs downloaded code.

```sh
node verify.mjs --live
```

The live comparison passed on December 13. A later mismatch can indicate a new release or key rotation. Review the new evidence separately and preserve this snapshot.

The [offline tests](staging.test.mjs) use disposable Ed25519 keys and synthetic frame bytes. They check profile and release selection, refusal in production mode, receipt key and source matching, recipient binding and history sequence checks. They do not perform post-quantum encryption or recover a real conversation.

## Production status

The [NOMC staging record](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/cdeff3d128cc027220b529198475a6674d423c2e/docs/active-nodes.md) distinguishes the SFO3 staging service from the wallet gateway. In that public client revision, [wallet sends](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/cdeff3d128cc027220b529198475a6674d423c2e/src/wallet-message.js) use the [X25519, HKDF-SHA-256 and AES-256-GCM path](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/cdeff3d128cc027220b529198475a6674d423c2e/src/crypto.js). This source comparison does not verify the bytes of the production website. [NOMC integration tests](https://github.com/apesoft-official/nulladit-opensource-messenger-client/pull/188) cover a different build in isolation.

Production verification still needs the matching client, provider and gateway artifacts, a production-approved profile, and a two-device exchange confirming recipient decryption, key updates and authenticated delivery. Hosted history recovery needs its own transfer and restart check. This record makes no claim of independent certification or network-wide adoption.

Only public release material and synthetic tests are included. Before retaining any future device or delivery evidence, confirm the minimum metadata, access, retention and cross-border handling with Canadian counsel. See the [engineering privacy note](../../../docs/legal/weekly-2026-11-29.md).
