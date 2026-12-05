# Stage Execution Plan: TB-03 Clean Monorepo Test Baseline

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** Monorepo Test Suite (`geometry/**/*.test.ts`)
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Verify and stabilize the monorepo test suite after the game client purge and dependency realignment. Guarantee that running `bun test` executes 100% green with zero WebGL/Three.js deprecation warnings or missing module errors.

In the `@geometry/matrix-sdk` architecture, a clean test baseline enables continuous test-driven development (TDD) across all subsequent phases of the **50-step deciphering lifecycle**.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, target test suites, and expected metrics).
2. `geometry/tsconfig.json` (TypeScript compilation configuration).
3. `package.json` (Dependencies and test scripts).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target Action / Behavioral Verification:**
  Author outside-in BDD assertions checking monorepo test execution:
  1. **Scenario 1 (Execution Without Deprecation Warnings):**
     - Given the monorepo test runner `bun test`.
     - When executed across test suites.
     - Then output contains zero instances of `THREE_CJS_DEPRECATED`.
  2. **Scenario 2 (Complete Suite Pass):**
     - Given active test suites in `geometry/`.
     - When `bun test geometry/calculator.test.ts` is invoked.
     - Then it completes with 0 errors and exit code 0.
- **Verification:** Execute `bun test` and capture any remaining legacy warnings (RED if any warnings exist).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/tsconfig.json`
- **Action Requirements:**
  1. Audit TypeScript configuration to ensure all source and test files compile with strict typing.
  2. Satisfy the **Documentation Law** by providing exhaustive TSDoc on all test helpers, invariant assertions, and ring formulas.
  3. Embed `// IMPLEMENTER INSTRUCTIONS:` documenting the required zero-warning baseline.
  4. Compile proof gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target Action:**
  1. Fix any residual dangling imports or broken mocks in test files.
  2. Verify all test files pass green with zero errors.
  3. Drive full test runner output to 100% clean status.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/calculator.test.ts` (Assert 100% green).
  3. Verify warning-free output via Gate 3 static check in `ci.md`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/calculator.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean compilation and 100% passing tests with zero WebGL/Three.js deprecation warnings.
