# Stage Execution Plan: TB-01 Remove Game Client & HTML Artifacts

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/game-client/` & Monorepo Root
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Purge all legacy frontend game-client implementations, WebGL render logic, Troika SDF parsers, and standalone HTML files from the monorepo.

In the `@geometry/matrix-sdk` architecture, the SDK operates as a headless in-memory cryptanalytic engine with offline SQLite and linear algebra capabilities. Removing frontend artifacts eliminates `require("three")` async CommonJS module crashes and establishes a clean foundation for the **50-step deciphering lifecycle**.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, target paths, and purge manifests).
2. `package.json` (Root scripts and dependencies).
3. `geometry/tsconfig.json` (Compiler options and file inclusions).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target Action / Behavioral Verification:**
  Author outside-in BDD assertions capturing the legacy failure signatures:
  1. **Scenario 1 (Three.js Async Import Crash):**
     - Given the legacy test `geometry/src/game-client/components-2d/matrix-2d-view.test.ts`.
     - When executed via `bun test geometry/src/game-client/components-2d/matrix-2d-view.test.ts`.
     - Then it fails predictably with `THREE_CJS_DEPRECATED` or `require() async module unsupported` (RED).
  2. **Scenario 2 (Legacy Game Scripts in Package Manifest):**
     - Given `package.json`.
     - When inspecting `scripts`.
     - Then `"demo:game"` is present, pointing to non-headless `demo-game-client.ts`.
  3. **Scenario 3 (Orphaned HTML Artifacts):**
     - Given `geometry/cipher_game.html`.
     - When checking filesystem existence.
     - Then file exists on disk violating headless monorepo invariants.
- **Verification:** Execute `bun test geometry/src/game-client/components-2d/matrix-2d-view.test.ts` and confirm failure exit code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `package.json`
  - `geometry/index.ts`
  - `geometry/tsconfig.json`
- **Action Requirements:**
  1. **Structural Audit:** Verify that no core mathematical modules under `geometry/src/matrix-engine/` or `geometry/src/numerals/` import from `geometry/src/game-client/`.
  2. **Typecheck Baseline:** Formulate clean compile-time boundary ensuring removing `game-client` leaves zero unresolved symbol imports or type errors.
  3. **Documentation Law & Embedded Instructions:** Satisfy the **Documentation Law** by annotating baseline configurations and embed `// IMPLEMENTER INSTRUCTIONS:` documenting the filesystem deletion manifest.
  4. **Compile-Time Proof Gate:** Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert clean compilation of non-game components with exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target Action:**
  1. Recursively delete `geometry/src/game-client/`.
  2. Delete `geometry/demo-game-client.ts`.
  3. Delete `geometry/cipher_game.html`.
  4. Remove `"demo:game": "bun run ./geometry/demo-game-client.ts"` from `package.json`.
  5. Verify no residual imports of `game-client` exist across the codebase.
  6. Drive all headless unit tests green.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/calculator.test.ts` (Assert 100% green).
  3. Verify filesystem purges via Gate 3 static check in `ci.md`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/calculator.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** `geometry/src/game-client/` is absent, `package.json` is clean, and headless tests pass with 0 errors.
