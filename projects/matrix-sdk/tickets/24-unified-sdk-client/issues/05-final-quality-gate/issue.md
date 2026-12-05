# Issue 05: [Ticket 24] Red-Green Cycle: Final Quality Gate & Zero-Defect Audit

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-137)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 24.5)

---

## 1. Problem & Context (Why This Matters)
A production cryptographic SDK requires absolute zero-defect discipline. Even a single suppressed type error (`@ts-ignore`), untyped evasion (`: any`), or unverified test regression can silently corrupt mathematical invariants, introduce silent memory leaks, or expose cryptanalytic pipelines to runtime exceptions.

Without an automated, non-negotiable CI gatekeeper:
- **Type Evasions Slip Into Releases**: Developers under time pressure might use `: any` or `@ts-ignore` to silence difficult typechecks.
- **Unverified Regressions**: Regressions in older paradigms might go unnoticed when committing new features.
- **Inconsistent Local Verification**: Different contributors run different subsets of tests rather than the entire rigorous verification suite.

The `@geometry/matrix-sdk` requires an automated `QualityGate` audit runner at `ci/quality-gate.ts` that runs strict typechecking, scans for forbidden anti-patterns, executes the test suite, and provides deterministic pass/fail exit codes.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete CI gatekeeper and component quad (`quality-gate.types.ts`, `quality-gate.test.ts`, `quality-gate.ts`, `index.ts`) is delivered at `ci/`.

It delivers:
1. **Strict Zero-Diagnostic Compilation Gate**: Executes `tsc --noEmit` and verifies 0 errors.
2. **Zero-Defect Static Quality Scan**: Recursively audits all `.ts` files, flagging any instance of `: any`, `as any`, `<any>`, `@ts-ignore`, or `@ts-expect-error`.
3. **Full Test Runner Execution**: Executes `bun test` and validates 100% test passage.
4. **Structured CI Audit Reporting**: Emits formatted ASCII terminal tables and machine-readable JSON reports.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `ci/quality-gate.test.ts` asserting 7 BDD scenarios: clean directory audit passing, untyped `: any` detection, type suppression detection, TypeScript typecheck gate, deterministic non-zero exit codes, test runner execution, and DevEx report formatters.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `ci/quality-gate.types.ts` defining `GateStepStatus`, `StepResult`, `QualityGateReport`, `QualityGateOptions`, and function signatures.
   - Authors compiling function skeletons in `ci/quality-gate.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements AST/regex pattern scanning, subprocess execution, summary reporting, and deterministic process exit handling in `ci/quality-gate.ts`.
   - Authors public barrel in `ci/index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `auditStaticQuality` flags any occurrence of `: any`, `as any`, `<any>`, `@ts-ignore`, or `@ts-expect-error`.
- [x] `runQualityGate` executes TypeScript typecheck and reports exact pass/fail status.
- [x] `runQualityGate` executes test runner and reports test suite results.
- [x] Any detected violation causes process termination with exit code `1`.
- [x] Outputs formatted ASCII summary table and JSON reports.
- [x] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test ci/quality-gate.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-final-quality-gate`
*Path: `issues/05-final-quality-gate/tb-01-final-quality-gate/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
