# NODSEL mathematical verification

NODSEL uses Lean 4 to check theorems about specified properties. Each published
result states its scope, assumptions, and link to the checked revision so readers
can reproduce it.

## Release-evidence rule

A release binding is a triple `c = (revision, artifact digest, manifest digest)`.
Let `v` be either `none` or `some observedBinding`, the result of independent
evidence verification. The [Lean model](PublicationEvidence.lean) implements

```text
mayDescribeAsDeployed(c, v) = true  ⟺  v = some c
```

| Lean theorem | What the proof establishes |
| --- | --- |
| `rejectsMissingEvidence` | If `v = none`, the model rejects the deployed claim. |
| `requiresExactVerifiedBinding` | The model accepts if and only if the independently verified binding equals the candidate triple. |
| `rejectsAnyMismatch` | A difference in the revision, artifact digest, or manifest digest is enough to reject. |

The checker verifies that each theorem uses only Lean's standard propositional
extensionality axiom (`propext`). The model assumes the independent verifier has
already checked identifier formats, source-to-artifact correspondence,
authorization, and deployment evidence. The code uses synthetic or abstract
inputs.

## Reproduce and inspect the result

From a checkout of the exact revision under review, install the compiler
version in [`lean-toolchain`](../lean-toolchain) and run:

```bash
lean -DwarningAsError=true formal/PublicationEvidence.lean
```

A successful run exits with status 0. The
[Lean verification workflow](../.github/workflows/lean-verification.yml)
automates this command with a checksum-pinned compiler and lists each theorem
and its axiom dependencies in the run. For hosted results, open the check
attached to the pull request or commit you are evaluating. A proof result
applies to the source revision checked in that run.

## Publish evidence for every proof change and deployed release

For each proof change, publish the theorem names and exact claims, proof source,
Lean version, allowed axioms, checked commit, reproducible command, and the
result link or reason a run was blocked. For a deployed release, also publish
the independently verified release identifier, source revision, artifact
digest, and manifest digest, plus any implementation-conformance evidence.
Include only reviewed public material.

The current published model covers the release-evidence rule. Verification of
deployed encryption remains open until the exact deployed encryption source,
matching artifact and release manifest, and implementation-level evidence are
available. Passing these theorems alone establishes the rule above.
