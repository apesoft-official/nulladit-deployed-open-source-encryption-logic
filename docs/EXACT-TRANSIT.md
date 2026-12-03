# Exact Transit and deployed encryption provenance

Exact Transit was developed by **NULLADIT**, an Apesoft Canada project. It is a candidate receiver-side rule for device-to-device history import. Both enrolled devices authorize the same selected archive for a specific transfer. After decryption, the destination checks the bytes, order, length and completeness against that authorization and imports the archive only after verification.

Status: **explanatory material for a candidate. No verified deployment is recorded here.** Any future NODSEL entry for Exact Transit must identify the reviewed source revision, the matching deployed artifact and release, and the verification evidence. A research description, isolated test or on-chain record by itself does not establish source-to-deployment parity. [PELAVIUM research note](https://github.com/apesoft-official/nulladit-pelavium/blob/1ee35a2b907af91b378ab48aaf36b73beb5f8730/research/EXACT-TRANSIT.md)

**Aurora Passage · CA: no separate address verified** is the software release. **Aurora Covenant · CA 0x738Ebf0d99D2a0c92d7A667b825ae8aa771E9e4e** is the release registry on ZKsync Era mainnet, chain ID 324. A release record may bind an approved release identifier. The receiver’s history checks execute in the software.
