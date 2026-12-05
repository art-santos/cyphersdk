# Stage Execution Plan: TB-91 Standard Square Generators Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/magic-square/generate-standard-square/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `generateStandardSquare` Function-as-a-Component (FaaC) quad under `geometry/src/magic-square/generate-standard-square/`.

In the `@geometry/matrix-sdk` architecture, standard magic square generation operates at Step 37 of the 50-step deciphering lifecycle. It produces deterministic normal magic squares of order $n \ge 3$ containing integers $1 \dots n^2$ whose rows, columns, and main diagonals sum to $M(n) = \frac{n(n^2 + 1)}{2}$.

The implementation must deliver exceptional Developer Experience (DevEx):
- Support for all valid orders $n \ge 3$:
  - Odd orders ($n=3, 5, 7, \dots$) via the Siamese (de la Loubère) algorithm.
  - Doubly even orders ($n=4, 8, 12, \dots$) via Dürer diagonal complement inversion.
  - Singly even orders ($n=6, 10, 14, \dots$) via Strachey quadrant transposition.
- Fluent verification and introspection methods (`isMagic()`, `getRowSums()`, `getColSums()`, `getDiagonalSums()`).
- Seamless conversion to `GridInterface` (`toGrid()`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Coordinate and symmetry specifications).
3. `geometry/src/core/grid/grid.types.ts` (`GridInterface`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 6 distinct scenarios:
  1. **Invalid Dimension Guard:**
     - **Given** an invalid dimension $n < 3$ or $n = 2$, **when** `generateStandardSquare(n)` is called, **then** assert it throws `MatrixDimensionError`.
  2. **Odd Order Generation (Siamese Method):**
     - **Given** odd dimension $n=3$, **when** `generateStandardSquare(3)` is executed, **then** assert magic constant is 15, all integers $1 \dots 9$ appear exactly once, and row, column, and diagonal sums equal 15.
     - **Given** odd dimension $n=5$, **when** `generateStandardSquare(5)` is executed, **then** assert magic constant is 65 and all orthogonal/diagonal sums verify.
  3. **Doubly Even Order Generation (Dürer Inversion):**
     - **Given** doubly-even dimension $n=4$, **when** `generateStandardSquare(4)` is executed, **then** assert magic constant is 34, all integers $1 \dots 16$ appear exactly once, and sums verify.
     - **Given** doubly-even dimension $n=8$, **when** `generateStandardSquare(8)` is executed, **then** assert magic constant is 260 and all sums verify.
  4. **Singly Even Order Generation (Strachey Method):**
     - **Given** singly-even dimension $n=6$, **when** `generateStandardSquare(6)` is executed, **then** assert magic constant is 111, all integers $1 \dots 36$ appear exactly once, and row, column, and diagonal sums equal 111.
  5. **Verification & Diagnostics API:**
     - **Given** a generated standard magic square, **when** calling `square.isMagic()`, **then** assert it returns `true`.
     - **Given** a generated standard magic square, **when** calling `square.verify()`, **then** assert it returns a detailed summary object with matching sums.
  6. **Grid Interoperability:**
     - **Given** a generated standard magic square, **when** calling `square.toGrid()`, **then** assert it returns a valid `GridInterface` whose `.data` matches the magic square matrix.
- **Verification:** Execute `bun test geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/magic-square/generate-standard-square/generate-standard-square.types.ts`
  - `geometry/src/magic-square/generate-standard-square/generate-standard-square.ts`
  - `geometry/src/magic-square/generate-standard-square/index.ts`
- **Action Requirements:**
  1. **Types (`generate-standard-square.types.ts`):**
     - Formalize `StandardSquareOutput` and `MagicSquareVerification`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`generate-standard-square.ts`):**
     - Scaffold function `generateStandardSquare(n: number): StandardSquareOutput`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining Siamese, Dürer, and Strachey algorithms, magic constant formula $M = \frac{n(n^2+1)}{2}$, complexity $O(n^2)$, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every branch.
  3. **Barrel Export (`index.ts`):**
     - Re-export `generateStandardSquare` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/magic-square/generate-standard-square/generate-standard-square.ts`
- **Action Requirements:**
  1. Implement Siamese method for odd orders.
  2. Implement Dürer diagonal inversion for doubly even orders.
  3. Implement Strachey sub-square assembly for singly even orders.
  4. Implement `isMagic()`, `verify()`, sum calculators, and `toGrid()`.
  5. Deeply freeze all resulting matrices using `Object.freeze()`.
  6. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 6 BDD test scenarios passing green.
