# Hybrid Messaging Test Status - 2026-11-29

> **Historical record.** This report describes the November 29, 2026 test. See [NULLADIT encryption today](https://nulladit.org/encryption/) for the December SFO3 production profile and the separate status of the standard browser client.

## Integration result

A bidirectional hybrid-encrypted message exchange between two temporary wallets passed in an isolated research fixture. The test covered elliptic-curve and lattice-based hybrid encryption, recipient-side decryption, dual-signature authentication, unauthorized-wallet rejection, replay rejection, tampered-signature rejection, and one-time prekey consumption. It completed in 0.347 seconds with zero errors.

- Test commit in the private Core repository: `df95a42f59fc5c08ca0fba899614d84d6797e9b8`
- Test: `tests/test_hybrid_preview_wallet_exchange.py` (1 targeted test)
- Result: `PASS: bidirectional synthetic wallet hybrid payload over existing preview gateway (research fixture only)`
- Executed from the Frankfurt host checkout in a Docker container configured with `--network none`.

## NODSEL status

This fixture result does **not** establish that the tested code is deployed to a public client, corresponds to a released binary, or has verified source-to-artifact provenance. The node health response reported `experimental-local-preview` and `decentralized_network_live: false`. Signed NODSEL promotion and a source-to-release mapping remain pending.

The official browser messenger integration, verified-node enforcement, and reviewed Triple Ratchet provider also remain pending. Experimental WebCrypto API warnings appeared during the fixture run; the test passed, but the runtime API support is experimental.

Until source, algorithm and parameter specifications, test vectors, dependency versions, artifact hashes, and release mapping are published and verified, this result should be treated as test evidence only, not as a deployed-encryption claim.
