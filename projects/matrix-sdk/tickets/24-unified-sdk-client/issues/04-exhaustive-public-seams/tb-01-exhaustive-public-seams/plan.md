# Stage Execution Plan: TB-136 Exhaustive Public Seam End-to-End Suite

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`test/seams/` and `test/e2e/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Author and execute the exhaustive end-to-end integration test suite verifying that all 60 historical ciphers across all 8 classical paradigms, all 50 decryption lifecycle steps, and all 5 advanced cryptanalytic subsystems are accessible and function properly exclusively through public seams (`@geometry/matrix-sdk`).

Boundaries:
- Imports exclusively from public package entrypoints (`src/index.ts`, `src/recipes/index.ts`, `src/visualization/index.ts`).
- Exercises all 60 ciphers under their canonical descriptive operational names.
- Validates mathematical invariants: Grand Total ($3916$), Corner Sum ($1690$), Anti-Diagonal Sum ($92$).
- Fulfills the SDK Documentation Law with complete test descriptions and mathematical proofs.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/index.ts` (Public entrypoint).
3. `src/recipes/index.ts` (Recipes entrypoint).
4. `src/visualization/index.ts` (Visualization entrypoint).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `test/seams/public-seams.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting public seams across 8 distinct BDD scenarios:
  1. **Public Seam Import Purity Scenario**:
     - Given imports exclusively from `src/index.ts`.
     - When inspecting exported namespaces and functions.
     - Then zero imports reference private internal directories.
  2. **60 Historical Ciphers Coverage Scenario**:
     - Given the public client.
     - When iterating across all 8 paradigms.
     - Then all 60 methods (from `singleStepShift` to `toModulo9Chambers`) execute without throwing.
  3. **50 Decryption Lifecycle Steps Scenario**:
     - Given raw text input.
     - When chaining operations across ingestion $\to$ morphology $\to$ optics $\to$ profiling $\to$ key recovery $\to$ paradigms $\to$ sieve $\to$ persistence $\to$ visualizer.
     - Then all 50 steps pass state forward smoothly.
  4. **The 5 Advanced Cryptanalytic Systems Scenario**:
     - Given test scenarios for: (1) Ktiv Male/Kaser, (2) Turing Crib Dragging, (3) Autocorrelation/KL Divergence, (4) Toroidal D4 Group, (5) Branching DAG with SQLite.
     - When invoked via public client.
     - Then all 5 systems function and verify correctly.
  5. **Grand Invariant Verification (3916) Scenario**:
     - Given the master cipher matrix.
     - When calculating grand total sum.
     - Then the sum matches `3916` exactly.
  6. **Corner Sum Verification (1690) Scenario**:
     - Given the master cipher matrix.
     - When summing the 4 corner cells.
     - Then the sum matches `1690` exactly.
  7. **Anti-Diagonal Sum Verification (92) Scenario**:
     - Given the master cipher matrix.
     - When summing the anti-diagonal cells.
     - Then the sum matches `92` exactly.
  8. **Ring Z/22Z Modulo Safety Scenario**:
     - Given negative shifts and transformations.
     - When evaluated.
     - Then values remain in $[0, 21]$ with zero negative residues.
- **Verification**: Execute `bun test test/seams/public-seams.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `test/seams/public-seams.types.ts`
- **Action Requirements**:
  1. **Types (`test/seams/public-seams.types.ts`)**:
     - Define `CipherTestDescriptor`, `PublicSeamVerificationSummary`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law**:
     - Scaffold test harness interfaces with complete TSDoc detailing invariant formulas and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing public export boundary verification without deep internal imports.
  3. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target Files**:
  - `test/seams/public-seams.test.ts`
  - `test/e2e/ciphers-60-paradigms.test.ts`
  - `test/e2e/lifecycle-50-steps.test.ts`
  - `test/e2e/advanced-systems.test.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and author exhaustive integration test suites.
  2. Wire tests strictly against public exports of `@geometry/matrix-sdk`.
  3. Drive all Phase 1 BDD unit and integration tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test test/seams/public-seams.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test test/seams/public-seams.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 8 BDD test scenarios pass green.
