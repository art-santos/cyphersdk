# Stage Execution Plan: TB-93 Fluent Seal Builder Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/magic-square/seal-builder/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `SealBuilder` fluent DSL component quad under `geometry/src/magic-square/seal-builder/`.

In the `@geometry/matrix-sdk` architecture, `SealBuilder` operates at Step 39 of the 50-step deciphering lifecycle. It provides an ergonomic fluent builder interface allowing developers to compose sealed magic square constraint satisfaction problems using Hebrew text or integer arrays, bind them to arbitrary geometric coordinate paths, and solve for complete, valid `GridInterface` instances.

The implementation must deliver exceptional Developer Experience (DevEx):
- Fluent method chaining (`.seal()`, `.at()`, `.withSum()`, `.withDuplicates()`).
- Seamless conversion of Hebrew graphemes into positive numeric ordinal values ($1 \dots 22$).
- Validation that the length of the seal matches the number of specified coordinates.
- Return type `Effect.Effect<GridInterface, ConstraintUnsatisfiableError | MatrixDimensionError>`.
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Hebrew letter ordinal values and coordinate rules).
3. `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.types.ts` (`SealedSquareProblem`).
4. `geometry/src/core/grid/grid.types.ts` (`GridInterface`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/magic-square/seal-builder/seal-builder.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 6 distinct scenarios:
  1. **Fluent Chaining & Configuration:**
     - **Given** an instantiated `SealBuilder`, **when** chaining `.seal(...)`, `.at(...)`, `.withSum(...)`, and `.withDuplicates(...)`, **then** assert each method returns the builder instance (`this`).
  2. **Hebrew String Grapheme Parsing:**
     - **Given** Hebrew word "אמת" (gematria values 1, 13, 22), **when** configured via `.seal("אמת")`, **then** assert builder correctly maps letters to corresponding positive integer values.
  3. **Seal Length & Coordinate Mismatch Validation:**
     - **Given** a 3-letter seal but only 2 coordinates provided to `.at()`, **when** calling `.solve()`, **then** assert execution fails with `MatrixDimensionError`.
  4. **Coordinate Out-of-Bounds Validation:**
     - **Given** a coordinate exceeding builder size (e.g. $[3, 3]$ on size 3), **when** calling `.solve()`, **then** assert execution fails with `MatrixDimensionError`.
  5. **Successful Sealed Solve:**
     - **Given** a valid seal, matching coordinates, and solvable sum, **when** `.solve()` is executed, **then** assert it produces an Effect that resolves to a `GridInterface` satisfying all sums and fixed cell values.
  6. **Unsatisfiable Constraint Handling:**
     - **Given** impossible constraints composed via builder, **when** `.solve()` is evaluated, **then** assert Effect fails with `ConstraintUnsatisfiableError`.
- **Verification:** Execute `bun test geometry/src/magic-square/seal-builder/seal-builder.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/magic-square/seal-builder/seal-builder.types.ts`
  - `geometry/src/magic-square/seal-builder/seal-builder.ts`
  - `geometry/src/magic-square/seal-builder/index.ts`
- **Action Requirements:**
  1. **Types (`seal-builder.types.ts`):**
     - Formalize `ISealBuilder`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`seal-builder.ts`):**
     - Scaffold `SealBuilder` class implementing `ISealBuilder`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining Hebrew ordinal mapping, coordinate binding, complexity, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or typed error returns.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every method.
  3. **Barrel Export (`index.ts`):**
     - Re-export `SealBuilder` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/magic-square/seal-builder/seal-builder.ts`
- **Action Requirements:**
  1. Implement fluent configuration state tracking.
  2. Implement Hebrew grapheme to integer mapping (Aleph=1 ... Tav=22).
  3. Validate lengths and coordinate boundaries.
  4. Delegate to `solveSealedSquare` and wrap result in `Grid` class.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/magic-square/seal-builder/seal-builder.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/seal-builder/seal-builder.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 6 BDD test scenarios passing green.
