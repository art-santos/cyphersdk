# Stage Execution Plan: TB-94 Magic Square Matrix Multiplier Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/magic-square/matrix-multiplier/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `multiplyMatrices` component quad under `geometry/src/magic-square/matrix-multiplier/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 40 of the 50-step deciphering lifecycle. It computes standard linear and modular matrix multiplications between magic squares, cipher matrices, and vectors, supporting modular arithmetic over Ring $\mathbb{Z}/22\mathbb{Z}$.

The implementation must deliver exceptional Developer Experience (DevEx):
- Efficient dot product matrix multiplication.
- Optional modular reduction parameter for modular ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic.
- Strict input validation rejecting mismatched inner dimensions via `MatrixDimensionError`.
- Deep immutability of results (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Safe modulo arithmetic conventions).
3. `geometry/src/core/grid/grid.types.ts` (`GridData`).
4. `geometry/src/domain/errors/index.ts` (`MatrixDimensionError`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Dimension Mismatch Verification:**
     - **Given** matrix $A$ of dimension $2 \times 3$ and matrix $B$ of dimension $4 \times 2$, **when** `multiplyMatrices(A, B)` is called, **then** assert multiplication throws `MatrixDimensionError`.
  2. **Standard Matrix Product:**
     - **Given** a $3 \times 3$ magic square and a $3 \times 3$ identity matrix, **when** multiplied, **then** assert the product equals the original magic square.
     - **Given** arbitrary known numeric matrices, **when** multiplied, **then** assert accurate numerical dot products across all cells.
  3. **Modular Reduction over Ring $\mathbb{Z}/22\mathbb{Z}$:**
     - **Given** options `{ modulus: 22 }`, **when** multiplying matrices, **then** assert all product cell values are reduced into range $[0 \dots 21]$.
     - **Given** negative input numbers or negative linear combinations, **when** reduced mod 22, **then** assert safe Hebrew modular arithmetic wraps correctly.
  4. **Vector Product:**
     - **Given** a $1 \times N$ row vector and an $N \times M$ matrix, **when** multiplied, **then** assert it produces the correct $1 \times M$ row vector result.
  5. **Immutability of Output:**
     - **Given** a computed matrix product, **when** inspected, **then** assert returned 2D array is deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.types.ts`
  - `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.ts`
  - `geometry/src/magic-square/matrix-multiplier/index.ts`
- **Action Requirements:**
  1. **Types (`matrix-multiplier.types.ts`):**
     - Formalize `MatrixMultiplyOptions` and `MatrixMultiplierFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`matrix-multiplier.ts`):**
     - Scaffold function `multiplyMatrices(a: GridData, b: GridData, options?: MatrixMultiplyOptions): GridData`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining matrix dot product, modular ring $\mathbb{Z}/22\mathbb{Z}$ reduction, complexity $O(m \cdot p \cdot n)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throw.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export `multiplyMatrices` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.ts`
- **Action Requirements:**
  1. Validate inner dimensions: $\text{cols}(A) == \text{rows}(B)$.
  2. Implement dot-product calculation.
  3. Apply safe modulo arithmetic if modulus is provided: `((sum % mod) + mod) % mod`.
  4. Deeply freeze the result with `Object.freeze()`.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
