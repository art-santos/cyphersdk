# Stage Execution Plan: TB-90 `Grid` Base Class Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/grid/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `Grid` base class component quad under `geometry/src/core/grid/`.

In the `@geometry/matrix-sdk` architecture, `Grid` provides the foundational 2D spatial matrix abstraction operating at Step 36 of the 50-step deciphering lifecycle. It encapsulates immutable numeric matrices, provides coordinate bounds checking, path extraction with Effect `Option`, cell overlays pairing text matrices with numeric cells, and linear matrix multiplication.

The implementation must deliver exceptional Developer Experience (DevEx):
- Flexible constructor overloads (from 2D number arrays or coordinate generators).
- Safe element access (`at(r, c)`) and path extraction (`extract(coords)` returning `Option`).
- Cell overlay mapping pairing text matrices with cell coordinates and values.
- Matrix multiplication (`multiply(other)`) returning fresh `Grid` instances.
- Native iterable ergonomics (`for...of` over rows) and diagnostic formatters (`toString()`, `toDebugTable()`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Cartesian coordinate conventions, 0-indexed `[row, col]`).
3. `geometry/src/domain/errors/index.ts` (`MatrixDimensionError`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/grid/grid.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 7 distinct scenarios:
  1. **Grid Construction & Dimension Validation:**
     - **Given** a uniform $3 \times 3$ 2D numerical array, **when** instantiated via `new Grid(...)`, **then** assert `rows === 3`, `cols === 3`, `cellCount === 9`, and `isSquare === true`.
     - **Given** a non-square uniform $2 \times 4$ array, **when** instantiated, **then** assert `rows === 2`, `cols === 4`, and `isSquare === false`.
     - **Given** a jagged array with uneven row lengths, **when** instantiated, **then** assert constructor throws `MatrixDimensionError`.
  2. **Deep Immutability & Defensive Copying:**
     - **Given** an input 2D array used to instantiate `Grid`, **when** the caller mutates the original array, **then** assert internal `Grid` data remains unmodified.
     - **Given** an instantiated `Grid`, **when** attempting direct property mutation on `.data`, **then** assert runtime fails or is blocked under `Object.isFrozen`.
  3. **Safe Element Access & Boundary Checks:**
     - **Given** valid coordinate `(0, 0)`, **when** calling `at(0, 0)`, **then** assert it returns the expected number.
     - **Given** out-of-bounds coordinates `(-1, 0)` or `(3, 3)`, **when** calling `at(r, c)`, **then** assert it returns `undefined`.
     - **Given** coordinate tuples within and outside bounds, **when** calling `hasCoordinate([r, c])`, **then** assert it correctly returns `true` or `false`.
  4. **Path Extraction with Option Semantics:**
     - **Given** an array of coordinates entirely within bounds, **when** calling `extract(coords)`, **then** assert it returns `Option.some(numbers)`.
     - **Given** an array of coordinates where at least one is out of bounds, **when** calling `extract(coords)`, **then** assert it returns `Option.none()`.
  5. **Cell Overlay Pairing:**
     - **Given** a text matrix matching grid dimensions, **when** calling `overlay(textMatrix)`, **then** assert it returns an array of `CellOverlayTuple` items with coordinates, text characters, and grid numbers.
     - **Given** mismatched text matrix dimensions, **when** calling `overlay(...)`, **then** assert behavior throws `MatrixDimensionError`.
  6. **Linear Matrix Multiplication:**
     - **Given** two compatible grids $A$ ($m \times k$) and $B$ ($k \times n$), **when** calling `A.multiply(B)`, **then** assert it computes the linear product matrix of dimension $m \times n$.
     - **Given** incompatible dimensions ($\text{cols}(A) \ne \text{rows}(B)$), **when** calling `multiply(...)`, **then** assert call throws `MatrixDimensionError`.
  7. **Iterable Ergonomics & DevEx Formatters:**
     - **Given** an instantiated `Grid`, **when** iterated via `for (const row of grid)`, **then** assert each iteration yields individual rows.
     - **Given** an instantiated `Grid`, **when** calling `toString()` and `toDebugTable()`, **then** assert formatted diagnostic representations are returned.
- **Verification:** Execute `bun test geometry/src/core/grid/grid.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/core/grid/grid.ts`
  - `geometry/src/core/grid/index.ts`
- **Action Requirements:**
  1. **Types (`grid.types.ts`):**
     - Formalize `Coordinate`, `GridData`, `CellOverlayTuple`, and `GridInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`grid.ts`):**
     - Implement `Grid` class shell implementing `GridInterface`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining mathematical algorithms, complexity, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every method.
  3. **Barrel Export (`index.ts`):**
     - Re-export `Grid` class and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/grid/grid.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Defensive rectangular copying and `Object.freeze()` enforcement.
     - `extract()` path sampling returning `Option.some` / `Option.none`.
     - `overlay()` mapping text matrices with numeric cells.
     - `multiply()` dot-product algorithm validating dimensions.
     - `[Symbol.iterator]()`, `toString()`, and `toDebugTable()` formatters.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/core/grid/grid.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/grid/grid.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 7 BDD test scenarios passing green.
