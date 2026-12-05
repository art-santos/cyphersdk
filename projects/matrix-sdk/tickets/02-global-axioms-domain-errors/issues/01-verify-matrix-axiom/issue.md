# Issue 01: [Global Axioms] Red-Green Cycle: `verifyMatrixAxiom` Component Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 2.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-04

---

## 1. Problem & Context (Why This Matters)
In cryptanalytic matrix operations, passing ragged rows, empty vectors, non-finite numbers (`NaN`, `Infinity`), or malformed arrays crashes matrix multipliers, modular linear solvers, and downstream cryptographic transformers unpredictably.

JavaScript arrays lack native rectangularity or dimensional invariants ($M \in \mathbb{R}^{m \times n}$). The `@geometry/matrix-sdk` requires an authoritative foundational validation function `verifyMatrixAxiom` that formally verifies matrix structural validity and returns a typed Effect error upon violation, protecting the entire 50-step deciphering lifecycle.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`verify-matrix-axiom.types.ts`, `verify-matrix-axiom.test.ts`, `verify-matrix-axiom.ts`, `index.ts`) is created under `geometry/src/domain/axioms/verify-matrix-axiom/`.

It delivers `verifyMatrixAxiom`, a pure functional invariant gate with:
1. **Mathematical Validation:** Enforces $m \ge \text{minRows}$, uniform row length $n \ge \text{minCols}$, and finite numeric values ($M_{i,j} \in \mathbb{R} \setminus \{\text{NaN}, \pm\infty\}$).
2. **Squareness Enforcement:** Supports `{ square: true }` constraint required for linear cipher matrices ($m = n$).
3. **Railway Error Handling:** Returns `Effect.Effect<Matrix2D, MatrixDimensionError>` rather than throwing unhandled exceptions.
4. **Deep Immutability:** Freezes rows (`Object.freeze`), guaranteeing defensive copying and mutation protection.
5. **The Documentation Law:** Comprehensive TSDoc on every method and type with mathematical formulas and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `verify-matrix-axiom.test.ts` covering all 7 scenarios: empty matrices, ragged rows, non-finite numbers (`NaN`, `Infinity`), square flag verification, dimension bounds, immutability, and valid rectangular passes.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `Matrix2D`, `MatrixAxiomOptions`, and `VerifyMatrixAxiomFn` in `verify-matrix-axiom.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `verify-matrix-axiom.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements deterministic matrix validation logic returning `Effect.Effect<Matrix2D, MatrixDimensionError>`.
   - Drives all Phase 1 BDD tests to 100% GREEN without modifying frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Valid rectangular matrices of finite numbers return `Effect.succeed(Matrix2D)`.
- [ ] Ragged matrices fail with `MatrixDimensionError` reporting mismatched row lengths.
- [ ] Empty arrays `[]` or rows with 0 length fail with `MatrixDimensionError`.
- [ ] Matrices containing `NaN` or `Infinity` fail with `MatrixDimensionError`.
- [ ] Square matrix constraint (`square: true`) fails for $m \ne n$.
- [ ] Returned matrix is deeply frozen against mutation.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-verify-matrix-axiom`
*Path: `issues/01-verify-matrix-axiom/tb-01-verify-matrix-axiom/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with matrix types and mathematical formulas.
  - `ci.md`: Deterministic automated step gates.
