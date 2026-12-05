# Stage Execution Plan: TB-04 `verifyMatrixAxiom` Component Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/domain/axioms/verify-matrix-axiom/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `verifyMatrixAxiom` Function-as-a-Component quad under `geometry/src/domain/axioms/verify-matrix-axiom/`.

In the `@geometry/matrix-sdk` architecture, `verifyMatrixAxiom` enforces structural matrix rectangularity, non-emptiness, numerical cell finiteness, and optional squareness constraints across the **50-step deciphering lifecycle**, validating matrix inputs for Hill Ciphers, Playfair grids, Toroidal optics, and Magic Square solvers.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and mathematical specifications).
2. `geometry/src/domain/errors/index.ts` (Domain error hierarchy and `MatrixDimensionError`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.test.ts`
- **Action Requirements:**
  Author an exhaustive, outside-in BDD test suite asserting the validation contract across 7 distinct scenarios:
  1. **Scenario 1 (Non-Array and Empty Array Rejection):**
     - Given `null`, `undefined`, `{}`, or `[]`.
     - When verified via `verifyMatrixAxiom`.
     - Then it fails with `MatrixDimensionError` reporting expected rows $\ge 1$.
  2. **Scenario 2 (Ragged Matrix Rejection):**
     - Given ragged arrays `[[1, 2, 3], [4, 5]]`.
     - When verified via `verifyMatrixAxiom`.
     - Then it fails with `MatrixDimensionError` indicating mismatched column counts.
  3. **Scenario 3 (Non-Numeric and Non-Finite Cell Rejection):**
     - Given matrices containing `NaN`, `Infinity`, `-Infinity`, or `"string"` cells.
     - When verified via `verifyMatrixAxiom`.
     - Then it fails with `MatrixDimensionError` indicating non-finite numerical cells.
  4. **Scenario 4 (Square Constraint Verification):**
     - Given a $2 \times 3$ matrix `[[1, 2, 3], [4, 5, 6]]` with `{ square: true }`.
     - When verified via `verifyMatrixAxiom`.
     - Then it fails with `MatrixDimensionError` reporting squareness violation ($m \ne n$).
  5. **Scenario 5 (Minimum Dimension Options):**
     - Given a $2 \times 2$ matrix with `{ minRows: 3, minCols: 3 }`.
     - When verified via `verifyMatrixAxiom`.
     - Then it fails with `MatrixDimensionError`.
  6. **Scenario 6 (Valid Rectangular Matrix Pass):**
     - Given a valid $3 \times 4$ finite number matrix.
     - When verified via `verifyMatrixAxiom`.
     - Then it succeeds with `Effect.succeed` yielding a deeply frozen `Matrix2D`.
  7. **Scenario 7 (Defensive Copying & Immutability):**
     - Assert that the returned matrix is frozen (`Object.isFrozen`) and mutations to input arrays do not mutate validated instances.
- **Verification:** Execute `bun test geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.types.ts`
  - `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.ts`
  - `geometry/src/domain/axioms/verify-matrix-axiom/index.ts`
- **Action Requirements:**
  1. **Types (`verify-matrix-axiom.types.ts`):**
     - Formalize `Matrix2D`, `MatrixAxiomOptions`, and `VerifyMatrixAxiomFn` using strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton (`verify-matrix-axiom.ts`):**
     - Implement function stub using `Effect.fail(new MatrixDimensionError({ message: "Curry-Howard stub" }))`.
     - Satisfy the **Documentation Law**: Rich TSDoc annotations on every type and function detailing matrix mathematical formulas ($M \in \mathbb{R}^{m \times n}$), complexity ($O(m \cdot n)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `verifyMatrixAxiom` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement deterministic validation logic:
     - Check `Array.isArray(matrix)` and non-empty rows $\ge \text{minRows}$.
     - Check uniform column length $\forall i: |r_i| = |r_0| \ge \text{minCols}$.
     - Verify `square` condition ($m = n$) when requested.
     - Inspect every cell using `typeof cell === "number" && Number.isFinite(cell)`.
     - Freeze rows with `Object.freeze()` before returning `Effect.succeed(frozenMatrix)`.
  2. Preserve frozen signatures strictly without modification.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 7 BDD scenarios pass green with zero errors and clean TypeScript compilation.
