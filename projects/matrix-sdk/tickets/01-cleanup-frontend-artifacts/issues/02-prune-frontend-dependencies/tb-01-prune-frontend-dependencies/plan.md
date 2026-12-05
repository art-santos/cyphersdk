# Stage Execution Plan: TB-02 Prune Frontend Dependencies

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** Monorepo Root (`package.json`, `bun.lock`)
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Prune unneeded browser-specific dependencies (`three`, `@types/three`, `troika-three-text`, `gsap`, `xstate`) from `package.json` and ensure core computational packages (`@libsql/client`, `ml-matrix`, `mathjs`, `@prisma/client`) are properly declared.

In the `@geometry/matrix-sdk` architecture, the SDK operates as a headless cryptanalysis engine. Aligning dependencies directly supports the **50-step deciphering lifecycle**, ensuring matrix math and offline SQLite storage are available for downstream ciphers.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context and dependency specifications).
2. `package.json` (Root package manifest).
3. `bun.lock` (Lockfile integrity).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target Action / Behavioral Verification:**
  Author outside-in BDD assertions checking dependency manifests:
  1. **Scenario 1 (Detect Deprecated Frontend Dependencies):**
     - Given `package.json`.
     - When inspecting `dependencies` and `devDependencies`.
     - Then frontend packages (`three`, `gsap`, `xstate`, `troika-three-text`) are present (RED).
  2. **Scenario 2 (Verify Absence of Computational Packages):**
     - Given `package.json`.
     - When checking for `@prisma/client`.
     - Then missing packages fail the verification check.
- **Verification:** Execute static check `grep -E '"(three|troika-three-text|gsap|xstate)"' package.json` and confirm match (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `package.json`
  - `geometry/tsconfig.json`
- **Action Requirements:**
  1. Model clean manifest structure ensuring all core algebraic packages are retained.
  2. Audit all TS source files under `geometry/src/` to ensure no active code imports `three` or `xstate`.
  3. Formulate compile gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).
  4. Satisfy the **Documentation Law** by annotating dependency contracts and embed `// IMPLEMENTER INSTRUCTIONS:` documenting the required `bun remove` and `bun add` commands.

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target Action:**
  1. Execute `bun remove three @types/three troika-three-text gsap xstate`.
  2. Execute `bun add @prisma/client`.
  3. Reconcile `package.json` and `bun.lock`.
  4. Confirm all computational dependencies (`@libsql/client`, `ml-matrix`, `mathjs`, `effect`) remain intact.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/calculator.test.ts` (Assert 100% green).
  3. Verify static dependency gates in `ci.md`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/calculator.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** `package.json` has zero frontend libraries, contains all computational dependencies, and test suite executes cleanly.
