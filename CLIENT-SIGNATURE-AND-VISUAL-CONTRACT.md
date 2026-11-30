# NULLADIT client signing intent and visual contract

**Status: engineering requirement; not evidence of a deployed client, gateway, cryptographic change, or independent review.**

This document records a user-facing security requirement for the NULLADIT open-source client and the release evidence NODSEL should expect. NODSEL is the public record for deployed encryption logic; this document does not add wallet authentication to NODSEL, alter an on-chain contract, or prove that a deployed binary matches source. Implementations must be reviewed in the client and gateway repositories.

## Wallet prompt contract

Every wallet `personal_sign` request must show, in the exact message being signed:

- A concise action and a plain-language purpose tied to NULLADIT's published intent: private, encrypted messaging and independent operation.
- What this particular signature authorizes, using its actual scope (temporary login, temporary account setup, wallet-to-account link, or permanent account-name reservation).
- What it does not do: no blockchain transaction, token approval, or asset transfer. Never imply that a message is incapable of authorizing a login or account change when that is its purpose.
- The canonical website origin, wallet address, account/name when applicable, network name and chain ID, one-time nonce, and a human-readable UTC expiry.
- A short review instruction telling the user to approve only when they initiated that exact action on the displayed origin.

The client must validate that the returned challenge exactly matches the expected action, origin, account, wallet, chain, nonce, and expiry **before** opening the wallet. The gateway must verify the same canonical bytes; one-use nonces, expiration, wallet binding, chain binding, and replay rejection remain mandatory. A wallet or chain change, expired challenge, malformed response, or mismatch fails closed without submitting a signature. Keep signature text free of secrets, message content, private keys, recovery phrases, and unnecessary personal information.

Do not promise that a wallet signature encrypts or decrypts messages. It proves control of a wallet for a clearly scoped authorization; message confidentiality depends on the separately reviewed encryption protocol and local device keys. State clearly when a request only opens a session versus when it binds an account or permanently reserves a name.

## NULLADIT interface contract

Use the loon identity and the established NULLADIT palette: warm paper/cream, deep ink/navy, lake blue, loon red, and teal. Prefer square panels, crisp borders, restrained offset pixel shadows, and monospaced labels with readable serif body text. Use red with a teal edge to distinguish selected tabs and the current read-aloud highlight. Keep status colors semantically consistent, with readable contrast, keyboard focus, and reduced-motion support. Avoid generic rounded glass panels, gradients, decorative emoji logos, remote font fetches, and animation that hides security state.

These are presentation rules only. CSS, accessibility text, and explanatory copy must not replace wallet verification, authenticated encryption, strict origin handling, endpoint validation, replay protection, or release review. Fonts must come from the visitor's local system or be bundled and served from the NULLADIT origin. Palette colors and theme effects must be implemented as local CSS values. Never fetch fonts, stylesheets, images, color themes, analytics, or trackers from third-party hosts, because such requests disclose the visitor's IP address and request metadata to that provider. Do not add remote font imports, external theme/CDN resources, or third-party asset URLs. Assess and disclose infrastructure or hosting providers that separately process connection metadata.

## Release evidence NODSEL expects

Before a release is called a deployed encryption revision, reconcile the client release ID, source commit, artifact hash, encryption implementation and dependency manifest, test evidence, and reviewed protocol configuration. Separate UI/signature-message changes from encryption changes and state each independently. If a wallet-message format changes, the client and gateway must be compatible at the same release boundary; report an unavailable gateway, failed live check, or source-to-artifact gap as blocked/unverified. Do not present this UX contract or a passing local build as proof of production deployment or cryptographic assurance.

## Scope and legal review

Wallet and origin data in a signed challenge are purpose-bound authentication data. Minimize collection and retention; never add message-content inspection or broad traffic capture as part of improving wallet prompts. This standard is engineering guidance, not legal advice or an interpretation that encryption eliminates applicable privacy, interception, preservation, or disclosure duties. Refer to the current [Canadian-law engineering note](docs/legal/weekly-2026-11-29.md) and obtain qualified counsel for legal conclusions.
