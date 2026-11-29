# PELAVIUM promotion candidate

**Candidate only — not deployed or authorized for production.** PELAVIUM is a novel privacy architecture using established cryptographic primitives. Preserve the approved NODSEL encryption implementation; do not introduce experimental algorithms.

## Cover traffic requirement

Target 25% synthetic traffic independently for submissions and retrievals, measured as synthetic operations divided by all operations in each direction (one synthetic operation per three genuine operations on average). This denominator is a proposed interpretation of the owner requirement, to be confirmed before signing. Measure both operation count and bytes separately. Avoid deterministic per-user scheduling; assess distinguishability, timing, size, routing and retrieval response leakage under controlled synthetic workloads. Bound resource use and document behavior at low traffic and overload. Synthetic envelopes must not become user-visible messages or rewardable service claims. Ordinary recipient access must not be payment-gated.

## Release boundary

Messages only; no financial pool, VESTIGIUM activation, mining, or new contracts. Preserve endpoint confidentiality against untrusted nodes, recipient-scoped access, integrity, replay resistance and client interoperability. Require functional implementation, source-matched regression and privacy tests, independent review, exact release source/artifact/manifest binding and the owner-signed chain-324 promotion transaction plus applicable governance approvals before production activation. Do not change deployed-source claims until actual source-to-artifact parity is verified. Existing PELAVIUM public candidate is described as a fail-closed scaffold, not a functional transport. This document is a specification, not an implementation or promotion transaction.
