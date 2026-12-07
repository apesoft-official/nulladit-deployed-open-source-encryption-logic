# NODSEL publication evidence

Run `lean -DwarningAsError=true formal/PublicationEvidence.lean` from the repository
root with the version in `lean-toolchain`. The Lean workflow uses a checksum-pinned
compiler and checks the theorem assumptions.

The model rejects a deployed-source claim when verified evidence is absent or
when the source revision, artifact digest, or manifest digest differs. The model
takes an optional binding supplied by an independent verifier. It assumes that
the verifier has checked the identifiers, source-to-artifact correspondence,
authorization and deployment evidence. It currently has no connection to a
release controller or production artifact. This repository still needs the exact
deployed encryption source and verified release mapping before deployed
encryption can be checked here. The proof and CI use synthetic or abstract data
and require no user messages, keys, or private source.
