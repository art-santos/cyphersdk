# Stage Execution Plan: TB-95 Magic Square Barrel Export

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/magic-square/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the unified barrel export and integration suite under `geometry/src/magic-square/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 40 of the 50-step deciphering lifecycle. It bundles all components of the magic square subsystem (`generateStandardSquare`, `solveSealedSquare`, `SealBuilder`, `multiplyMatrices`, and all associated types) into a clean, unified public interface.

The implementation must deliver exceptional Developer Experience (DevEx):
- Seamless unified import from `@geometry/matrix-sdk`.
- Complete re-export of all domain types and error classes.
- Integration tests validating inter-component operability (e.g. generating a square, converting to Grid, and multiplying).
- Strict compliance with The Documentation Law.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/src/magic-square/generate-standard-square/index.ts`
3. `geometry/src/magic-square/solve-sealed-square/index.ts`
4. `geometry/src/magic-square/seal-builder/index.ts`
5. `geometry/src/magic-square/matrix-multiplier/index.ts`

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/magic-square/index.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD integration test suite asserting the complete contract across 4 distinct scenarios:
  1. **Barrel Export Completeness:**
     - **Given** the `geometry/src/magic-square/index.ts` entrypoint, **when** importing the barrel, **then** assert all functions (`generateStandardSquare`, `solveSealedSquare`, `multiplyMatrices`) and classes (`SealBuilder`) are exported and defined.
  2. **End-to-End Interoperability:**
     - **Given** a generated standard 3x3 square converted to `Grid`, **when** multiplied by an identity matrix via `multiplyMatrices`, **then** assert output matches original data.
  3. **Seal Solving Integration:**
     - **Given** a sealed 3x3 square problem composed with `SealBuilder`, **when** `.solve()` is called, **then** assert solved grid satisfies seal constraints and magic constants.
  4. **Type Verification:**
     - **Given** consumer importing types from the barrel, **when** compiling against exported types and errors, **then** assert strict type check passes with zero errors.
- **Verification:** Execute `bun test geometry/src/magic-square/index.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/magic-square/index.ts`
- **Action Requirements:**
  1. **Barrel Scaffold (`index.ts`):**
     - Re-export all sub-modules:
       - `./generate-standard-square/index.ts`
       - `./solve-sealed-square/index.ts`
       - `./seal-builder/index.ts`
       - `./matrix-multiplier/index.ts`
     - Add module-level TSDoc satisfying **The Documentation Law**.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` documenting export hierarchy and contract stability.
  2. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/magic-square/index.ts`
- **Action Requirements:**
  1. Verify all barrel exports link accurately to sub-module implementations.
  2. Drive all Phase 1 BDD integration tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/magic-square/index.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/index.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 4 BDD integration test scenarios passing green.
