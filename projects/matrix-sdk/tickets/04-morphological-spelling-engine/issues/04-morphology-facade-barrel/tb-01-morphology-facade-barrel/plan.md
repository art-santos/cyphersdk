# Stage Execution Plan: TB-15 Morphology Facade Barrel Export

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Author the unified public barrel export `geometry/src/linguistics/index.ts` and verify its integrity via `geometry/src/linguistics/morphology-facade.test.ts`.

In the `@geometry/matrix-sdk` architecture, the morphology facade exposes all paleographic Hebrew spelling operations (`generateSpellingVariants`, `padWordToTargetLength`, `evaluateQeriKetiv`) through a single stable seam, preventing deep directory coupling across the **50-step deciphering lifecycle**.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context and export declarations).
2. Submodule index files:
   - `geometry/src/linguistics/spelling-variant-expansion/index.ts`
   - `geometry/src/linguistics/target-length-seal-padder/index.ts`
   - `geometry/src/linguistics/qeri-ketiv-branching/index.ts`

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/morphology-facade.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting facade integrity:
  1. **Scenario 1 (Named Function Exports):**
     - Assert `generateSpellingVariants`, `padWordToTargetLength`, and `evaluateQeriKetiv` are exported.
  2. **Scenario 2 (End-to-End Pipeline Interoperability):**
     - Run `generateSpellingVariants("דוד")` and pipe to `padWordToTargetLength("דוד", 4)`.
     - Run `evaluateQeriKetiv(["הנער"])`.
     - Assert safe modulo Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
  3. **Scenario 3 (Typecheck Surface Verification):**
     - Verify types compile without missing exports.
- **Verification:** Execute `bun test geometry/src/linguistics/morphology-facade.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/index.ts`
- **Action Requirements:**
  1. Author re-export barrel declaring all types and runtime symbols with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
  2. Satisfy the **Documentation Law**: Add comprehensive module-level TSDoc detailing the morphological subsystem and runnable `@example` blocks.
  3. Compile proof gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/index.ts`
- **Action Requirements:**
  1. Verify all target submodules exist and exports resolve cleanly without circular references.
  2. Drive all Phase 1 BDD unit tests in `morphology-facade.test.ts` to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/linguistics/morphology-facade.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/morphology-facade.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All exports resolve cleanly and test passes 100% green.
