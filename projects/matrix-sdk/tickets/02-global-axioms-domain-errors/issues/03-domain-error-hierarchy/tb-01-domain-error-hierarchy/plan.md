# Stage Execution Plan: TB-06 Domain Error Hierarchy Component Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/domain/errors/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the comprehensive Domain Error Hierarchy component quad under `geometry/src/domain/errors/` using Effect-TS `Schema.TaggedError`.

In the `@geometry/matrix-sdk` architecture, these 9 canonical tagged errors represent all recoverable failure modes across the **50-step deciphering lifecycle**, enabling pattern matching via `Effect.catchTags`, structured error logging, and typed railway error propagation.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, error schemas, and field definitions).
2. `geometry/tsconfig.json` (TypeScript compilation configuration).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/domain/errors/domain-errors.test.ts`
- **Action Requirements:**
  Author an exhaustive, outside-in BDD test suite asserting the error algebra across 5 distinct scenarios:
  1. **Scenario 1 (Tagged Discrimination & `_tag` Invariant):**
     - Instantiate each of the 9 error classes with representative payloads.
     - Assert that each instance has the exact expected `_tag` string literal (`MatrixDimensionError`, `SingularMatrixError`, etc.).
  2. **Scenario 2 (Effect Error Channel Integration):**
     - Wrap errors in `Effect.fail(new SingularMatrixError({ message: "det=0", determinant: 0 }))`.
     - Use `Effect.catchTags` to handle and recover from specific errors, verifying type safety.
  3. **Scenario 3 (Payload Field Validation):**
     - Assert all optional and required fields (`expectedRows`, `actualCols`, `determinant`, `modulus`, `identifier`, etc.) are preserved.
  4. **Scenario 4 (JSON Serialization & Round-Trip):**
     - Assert that `JSON.stringify(error)` serializes `_tag` and message properly for logging and client persistence.
  5. **Scenario 5 (Safe Modulo Ring Z/22Z Residue Calculation):**
     - Verify residues for `UnmappedNumberError` adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/domain/errors/domain-errors.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/domain/errors/domain-errors.types.ts`
  - `geometry/src/domain/errors/domain-errors.ts`
  - `geometry/src/domain/errors/index.ts`
- **Action Requirements:**
  1. **Types (`domain-errors.types.ts`):**
     - Declare the `DomainError` union type and export error definitions.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton (`domain-errors.ts`):**
     - Define all 9 classes extending `Schema.TaggedError`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on every error class detailing its algebraic failure conditions, mathematical contexts, and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every class definition.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export all error classes and the `DomainError` union.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/domain/errors/domain-errors.ts`
- **Action Requirements:**
  1. Ensure all 9 `Schema.TaggedError` classes are correctly instantiated and conform to Effect-TS schema expectations.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/domain/errors/domain-errors.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/domain/errors/domain-errors.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 5 BDD scenarios pass green with zero errors and clean TypeScript compilation.
