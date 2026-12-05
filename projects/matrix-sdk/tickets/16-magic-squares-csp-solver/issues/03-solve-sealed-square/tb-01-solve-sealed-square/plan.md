# Stage Execution Plan: TB-92 Positive-Integer CSP Backtracking Solver Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/magic-square/solve-sealed-square/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `solveSealedSquare` CSP solver component quad under `geometry/src/magic-square/solve-sealed-square/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 38 of the 50-step deciphering lifecycle. It executes a backtracking search with forward checking to discover valid magic square configurations where pre-defined Hebrew letter/word seals are locked invariant at specific coordinate paths, enforcing strictly positive integers ($\mathbb{Z}^+, \ge 1$) across all cells.

The implementation must deliver exceptional Developer Experience (DevEx):
- Effect-based error channel returning `Effect.Effect<GridData, ConstraintUnsatisfiableError | MatrixDimensionError>`.
- Full constraint validation (rows, columns, main diagonal, anti-diagonal matching `targetSum`).
- Rejection of non-positive integer values and conflicting pre-assignments.
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Numerical patterns, Hebrew letter values, coordinate systems).
3. `geometry/src/core/grid/grid.types.ts` (`GridData`, `Coordinate`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 6 distinct scenarios:
  1. **Dimension Validation:**
     - **Given** a problem with size $< 3$, **when** `solveSealedSquare` is executed, **then** assert solver fails with `MatrixDimensionError`.
     - **Given** fixed cell coordinates outside grid boundaries (e.g. $[5, 5]$ for size 3), **when** executed, **then** assert solver fails with `MatrixDimensionError`.
  2. **Solving Standard 3x3 Configuration:**
     - **Given** size 3, targetSum 15, and center cell $[1, 1]$ fixed to 5, **when** solver is invoked, **then** assert solver returns a valid 3x3 Lo Shu magic square configuration.
  3. **Strictly Positive Integer Invariant:**
     - **Given** any successfully solved square, **when** inspecting cell values, **then** assert all cells are $\ge 1$ ($\mathbb{Z}^+$).
     - **Given** a fixed cell with non-positive value $\le 0$, **when** `solveSealedSquare` is called, **then** assert solver immediately fails with `ConstraintUnsatisfiableError`.
  4. **Unsatisfiable Constraints Handling:**
     - **Given** conflicting fixed cells (e.g., $[0, 0]=9$ and $[0, 1]=9$ with targetSum 15 and `allowDuplicates: false`), **when** `solveSealedSquare` is called, **then** assert solver fails with `ConstraintUnsatisfiableError`.
     - **Given** an impossible target sum (e.g., targetSum 10 for size 3), **when** `solveSealedSquare` is called, **then** assert solver fails with `ConstraintUnsatisfiableError`.
  5. **Duplicate Policy:**
     - **Given** a problem configured with `allowDuplicates: false`, **when** solved, **then** assert all cells contain distinct positive values.
     - **Given** a problem configured with `allowDuplicates: true`, **when** solved, **then** assert duplicate values across non-fixed cells are permitted if sums match.
  6. **Immutability of Result:**
     - **Given** a solved magic square result, **when** attempting modification, **then** assert returned `GridData` is deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.types.ts`
  - `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.ts`
  - `geometry/src/magic-square/solve-sealed-square/index.ts`
- **Action Requirements:**
  1. **Types (`solve-sealed-square.types.ts`):**
     - Formalize `FixedCell`, `SealedSquareProblem`, `ConstraintUnsatisfiableError`, and `SolveSealedSquareFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`solve-sealed-square.ts`):**
     - Scaffold function `solveSealedSquare(problem: SealedSquareProblem)`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining CSP backtracking algorithm, forward-checking pruning, complexity $O(D^{n^2})$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed error returns.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing search space and forward checking.
  3. **Barrel Export (`index.ts`):**
     - Re-export `solveSealedSquare` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement backtracking search with forward-checking:
     - Boundary and positive value precondition checks.
     - Constraint propagation for row, col, main diagonal, and anti-diagonal partial sums.
     - Deep `Object.freeze()` on resulting 2D arrays.
  2. Return clean `Effect.succeed(gridData)` on success and `Effect.fail(error)` on failure.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 6 BDD test scenarios passing green.
