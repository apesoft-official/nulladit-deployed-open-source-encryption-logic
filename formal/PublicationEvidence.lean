namespace NODSEL

structure ReleaseBinding where
  revision : String
  artifact : String
  manifest : String
  deriving DecidableEq

/-- The caller must supply independently verified, well-formed release evidence. -/
def mayDescribeAsDeployed (candidate : ReleaseBinding)
    (verified : Option ReleaseBinding) : Bool :=
  decide (verified = some candidate)

theorem rejectsMissingEvidence (candidate : ReleaseBinding) :
    mayDescribeAsDeployed candidate none = false := by
  simp [mayDescribeAsDeployed]

theorem requiresExactVerifiedBinding (candidate : ReleaseBinding)
    (verified : Option ReleaseBinding) :
    mayDescribeAsDeployed candidate verified = true ↔ verified = some candidate := by
  simp [mayDescribeAsDeployed]

theorem rejectsAnyMismatch (candidate observed : ReleaseBinding)
    (mismatch : observed.revision ≠ candidate.revision ∨
      observed.artifact ≠ candidate.artifact ∨ observed.manifest ≠ candidate.manifest) :
    mayDescribeAsDeployed candidate (some observed) = false := by
  have different : observed ≠ candidate := by
    intro same
    subst observed
    simp at mismatch
  simp [mayDescribeAsDeployed, different]

/-- info: 'NODSEL.rejectsMissingEvidence' depends on axioms: [propext] -/
#guard_msgs in
#print axioms rejectsMissingEvidence
/-- info: 'NODSEL.requiresExactVerifiedBinding' depends on axioms: [propext] -/
#guard_msgs in
#print axioms requiresExactVerifiedBinding
/-- info: 'NODSEL.rejectsAnyMismatch' depends on axioms: [propext] -/
#guard_msgs in
#print axioms rejectsAnyMismatch

end NODSEL
