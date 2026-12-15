# [Open Nulladit.org ↗](https://nulladit.org/)

## NODSEL — NULLADIT Deployed Open Source Encryption Logic

**Deployed cryptography · Public accountability**

> [!WARNING]
> **[nulladit.org](https://nulladit.org/) is the only domain Apesoft Canada will ever use to offer NULLADIT, including enterprise access.** Treat any other domain claiming to offer NULLADIT on our behalf as malicious. See our [official domain notice and guidance on impersonation](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/main/README.md#official-nulladit-domain).

Trust in cryptography should rest on inspectable algorithms, implementations and evidence, not on the reputation of their author. NODSEL is the designated public record of the actual encryption logic users of updated NULLADIT releases are trusting.

## Publication standard
For each verified deployed revision, publish the relevant source, algorithm and parameter specifications, test vectors, dependency versions, security assumptions, limitations and a mapping to deployed release identifiers and artifact hashes. Distinguish source inspection from proof that a particular binary corresponds to that source.

## Scope
Hybrid elliptic-curve and lattice-based cryptography belongs here only to the extent actually deployed and verified. Experimental PELAVIUM constructions belong in their separate research repository until adopted and deployed. Never publish production secrets or proprietary node internals.

<a id="evidence-status"></a>

## Production — Aurora Passage on SFO3

On December 15, 2026, the [San Francisco production gateway](https://node.nulladit.org/ratchet/v3/config) reported release `4b696f5e967b0f8307cfc74e0b375d43e8700153` with `production` and `production_approved` both true. Its Aurora Passage profile, `nulladit-ordinary-mlkem768-x25519-signal-spqr-v1`, combines X25519 with the lattice-based post-quantum mechanism ML-KEM-768 for key agreement. It specifies the X25519 Double Ratchet and SPQR v1 with ML-KEM-768 for ongoing key updates.

The [standard public client](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/6216a10aa3dfe7c6e9777c13a45109aba197f7bf/src/aurora-provider.js) ships without the Aurora provider. It uses [Classical v1](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/6216a10aa3dfe7c6e9777c13a45109aba197f7bf/src/crypto.js#L67-L116) with X25519 and AES-256-GCM. See [NULLADIT encryption and message labels](https://nulladit.org/encryption/) to interpret the profile shown for a particular message.

Check [Active Nodes](https://nulladit.org/?client=1&view=active-nodes) for each gateway’s current status and the [December 14, 2026 configuration record](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/1585aa705516c4beb55c2b09f296465ef18953a8/docs/active-nodes.md#L5-L9) for the dated observation. The December 15 recheck matched the December 14 configuration. The archived HTTP 404 applies only to December 13.

A gateway can advertise a production-approved profile without proving which keys two devices used. No final public implementation here has been matched to the running production client, provider and gateway. Independent verification of a live exchange is still missing.

## Staging — what is being tested

The [December 13 staging record](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/README.md) covers a separate test build. The December 14 recheck matched the hosted browser preflight, transport and test configuration to the archived hashes and profile. Both production flags were false. The snapshot names the algorithms. It does not include the ratchets that refresh conversation keys.

[Browser transport](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/source/browser/gateway-transport-v3.mjs) · [Profile and flags](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/gateway.json#L3-L14) · [Release hashes](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/manifest.json) · [Reproduce the comparison](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/README.md#reproduce-the-check) · [Test cases](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/staging.test.mjs)

The two browser assets retain their [original license](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic/blob/86d6268e70f7766874fbb87ba13f144331f639a8/aurora/staging/e379cd0/source/LICENSE).

All contributions follow the [engineering constitution](CONSTITUTION.md).

## NOMC wallet regression evidence

On December 7, 2026, the NULLADIT Open-Source Messenger Client (NOMC), maintained by Apesoft, passed one million synthetic wallet scenarios after a balance-chain validation fix. The run included 25,000 encrypted-message round-trip scenarios. It covered NOMC's browser-client code with simulated wallet and chain inputs. NODSEL's deployed encryption provenance and live gateway acceptance require their own evidence.

[Published wallet regression results](https://nulladit.org/documents/wallet-regression-2026-12-07.html) · [NOMC source and fix in PR #172](https://github.com/apesoft-official/nulladit-opensource-messenger-client/pull/172) · [NOMC MIT License](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/main/LICENSE) · [NODSEL Apache License 2.0](LICENSE)

## 3Gold and encrypted messaging

[Nulladit's 3Gold Pelavium Traffic Standard (N3GPTC)](N3GPTC.md)

This cross-reference documents a traffic-layer requirement for encrypted messaging. No deployed release is certified here for 3Gold. The implementation and its measurements remain in the research programme.

## Research and voluntary adoption

Scheduled research agents investigate post-quantum options and provide cited findings, reproducible tests, and limitations for project-lead review. Research remains separate from deployed encryption. A new candidate appears here as deployed logic only after its exact source, artifact, release, and evidence are reconciled. Node operators decide whether and when to install compatible updates; users are intended to choose which nodes they trust. No research result or governance approval silently forces adoption. See [the research and optional-update policy](https://github.com/apesoft-official/nulladit-pelavium/blob/main/RESEARCH-AND-OPTIONAL-UPDATES.md).

## The architecture of trust
Privacy is not a privilege conferred by an intermediary. NULLADIT seeks to make confidential communication an architectural property rather than a promise of institutional discretion. Independent operation, verifiable cryptography and interoperable clients are complementary goals, not substitutes for security review. No system is invulnerable; claims must follow evidence.

| Project | Responsibility |
| --- | --- |
| NULLADIT Core | Proprietary protocol and node operations; private repository |
| [NOMC](https://github.com/apesoft-official/nulladit-opensource-messenger-client) | Public messenger clients, device installers and independent web/app builds |
| [NODSEL](https://github.com/apesoft-official/nulladit-deployed-open-source-encryption-logic) | Public transparency for actual deployed encryption revisions |
| [PELAVIUM](https://github.com/apesoft-official/nulladit-pelavium) | Experimental privacy research, not deployed |


Aurora graph deployment on November 27, 2026 was reconciled by project read-only CI, including all nineteen children and matching runtime native hashes at chain-324 block 73141656 on November 28, 2026, but does not establish deployed encryption provenance; see [AURORA-COVENANT.md](AURORA-COVENANT.md).

Developed by **Apesoft Canada** · **Inviolable Conversations**


The deployed, inactive [VESTIGIUM accountability contract](https://github.com/apesoft-official/nulladit-pelavium/blob/main/VESTIGIUM.md) does not establish encryption source-to-artifact provenance; its child deployment and runtime native hash were reconciled by project CI, not independently certified.

## VESTIGIUM — Evidence without surveillance

Read the [Doctrine of Evidentiary Restraint](VESTIGIUM-PHILOSOPHY.md). **Prove the violation, not the conversation.** VESTIGIUM is a proposed accountability doctrine, not a deployed surveillance or access mechanism.

## NULL22 representation and node rewards

See the [NULL22 Representation and Node Service Compensation policy](TOKEN-REPRESENTATION-AND-NODE-REWARDS.md). It records Apesoft's representation limits and the proposed opt-in Proof-of-Service reward standard; it does not determine legal classification or replace applicable valuation and reporting rules.


## NSELCBA boundary

NSELCBA is a separate research-only operator-compensation attestation, not encryption logic or an integrated client release. The successful standalone deployment receipt and runtime native hash were reconciled by project CI at chain-324 block 73141656 on November 28, 2026; independent review and production integration remain outstanding. Do not redeploy the contract. It is documented in [PELAVIUM](https://github.com/apesoft-official/nulladit-pelavium/tree/main/research) and the private NULLADIT Core. It is not part of NODSEL's deployed-encryption source, release manifest, or source-to-artifact mapping.

See [the consolidated deployment and whitepaper bulletin](WHITEPAPER-DEPLOYMENT-UPDATE-2026-11-28.md) for recorded addresses and evidence limitations. No mining or production activation is implied.

## Historical hybrid messaging test (November 29, 2026)

A private isolated integration fixture has passed a hybrid messaging test. It does not establish deployed encryption, a signed release, or source-to-artifact parity. Signed NODSEL promotion remains pending; see the [evidence boundary](HYBRID-MESSAGING-INTEGRATION-UPDATE-2026-11-29.md).

## Client signing and visual contract

See [the client signature and visual contract](CLIENT-SIGNATURE-AND-VISUAL-CONTRACT.md) for user-readable wallet prompts, security-preserving NULLADIT presentation, and release evidence expectations. This is an engineering requirement, not proof of deployment or an encryption change.

## Security and assurance

See [NULLADIT assurance and security readiness](ASSURANCE.md) for the review framework, release requirements and current limits of assurance. Readiness is not independent certification or attestation.

<a id="san-francisco-messenger-migration"></a>

## Related client documentation

- [Build the browser client](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/1585aa705516c4beb55c2b09f296465ef18953a8/README.md#build-the-browser-client-without-a-bundler)
- [Historical proposal test results](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/1585aa705516c4beb55c2b09f296465ef18953a8/docs/proposals/aurora-passage-test-results.md) cover a separate candidate. They do not verify the current production release.
