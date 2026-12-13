# NODSEL — NULLADIT Deployed Open Source Encryption Logic

**Deployed cryptography · Public accountability**

Trust in cryptography should rest on inspectable algorithms, implementations and evidence, not on the reputation of their author. NODSEL is the designated public record of the actual encryption logic users of updated NULLADIT releases are trusting.

## Publication standard
For each verified deployed revision, publish the relevant source, algorithm and parameter specifications, test vectors, dependency versions, security assumptions, limitations and a mapping to deployed release identifiers and artifact hashes. Distinguish source inspection from proof that a particular binary corresponds to that source.

## Scope
Hybrid elliptic-curve and lattice-based cryptography belongs here only to the extent actually deployed and verified. Experimental PELAVIUM constructions belong in their separate research repository until adopted and deployed. Never publish production secrets or proprietary node internals.

## Evidence status

**December 13, 2026 · [Aurora Passage on SFO3](aurora/staging/e379cd0/README.md)** is live in public staging. The preflight and browser transport matched release `e379cd0` byte for byte. The gateway advertises X25519 with Kyber1024 for initial key agreement and an X25519 Double Ratchet with ML-KEM-768 for ongoing key updates. Both production flags are false.

[Inspect the public transport](aurora/staging/e379cd0/source/browser/gateway-transport-v3.mjs) · [Check the release hashes](aurora/staging/e379cd0/manifest.json) · [Reproduce the comparison](aurora/staging/e379cd0/README.md#reproduce-the-check)

These two browser assets retain their [original license](aurora/staging/e379cd0/source/LICENSE). The cryptographic provider, running gateway binary and production wallet conversations remain outside the verified scope.

All contributions follow the [engineering constitution](CONSTITUTION.md).

## NOMC wallet regression evidence

On December 7, 2026, the NULLADIT Open-Source Messenger Client (NOMC), maintained by Apesoft, passed one million synthetic wallet scenarios after a balance-chain validation fix. The run included 25,000 encrypted-message round-trip scenarios. It covered NOMC's browser-client code with simulated wallet and chain inputs. NODSEL's deployed encryption provenance and live gateway acceptance require their own evidence.

[Published wallet regression results](https://nulladit.org/documents/wallet-regression-2026-12-07.html) · [NOMC source and fix in PR #172](https://github.com/apesoft-official/nulladit-opensource-messenger-client/pull/172) · [NOMC MIT License](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/main/LICENSE) · [NODSEL Apache License 2.0](LICENSE)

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

## Hybrid messaging integration status (November 29, 2026)

A private isolated integration fixture has passed a hybrid messaging test. It does not establish deployed encryption, a signed release, or source-to-artifact parity. Signed NODSEL promotion remains pending; see the [evidence boundary](HYBRID-MESSAGING-INTEGRATION-UPDATE-2026-11-29.md).

## Client signing and visual contract

See [the client signature and visual contract](CLIENT-SIGNATURE-AND-VISUAL-CONTRACT.md) for user-readable wallet prompts, security-preserving NULLADIT presentation, and release evidence expectations. This is an engineering requirement, not proof of deployment or an encryption change.

## Security and assurance

See [NULLADIT assurance and security readiness](ASSURANCE.md) for the review framework, release requirements and current limits of assurance. Readiness is not independent certification or attestation.

## San Francisco messenger migration

SFO3 hosts separate services for the wallet gateway and [Aurora staging](aurora/staging/e379cd0/README.md). On December 13 the public staging gateway passed the browser preflight. The wallet gateway at `node.nulladit.org` returned HTTP 404 for the same ratchet configuration route. Aurora delivery and recipient decryption through the production wallet client remain unverified.

NODSEL's deployed-encryption record requires the running artifact to match its reviewed encryption source. A change of gateway hostname supplies no such evidence. [NOMC gateway configuration](https://github.com/apesoft-official/nulladit-opensource-messenger-client#build-the-browser-client-without-a-bundler) · [Aurora Passage candidate test results](https://github.com/apesoft-official/nulladit-opensource-messenger-client/blob/main/docs/proposals/aurora-passage-test-results.md)
