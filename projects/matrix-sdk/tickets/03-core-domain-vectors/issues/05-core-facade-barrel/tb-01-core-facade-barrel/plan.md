# Stage Execution Plan: TB-11 Core Domain Facade Barrel Export

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Author the unified public barrel export `geometry/src/core/index.ts` and verify its integrity via `geometry/src/core/core-facade.test.ts`.

In the `@geometry/matrix-sdk` architecture, the core facade exposes all domain vector primitives (`CipherWord`, `WordGroup`, `Phrase`, `newPhrase`) through a single stable seam, preventing deep internal directory coupling across the **50-step deciphering lifecycle**.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context and export declarations).
2. Submodule index files:
   - `geometry/src/core/cipher-word/index.ts`
   - `geometry/src/core/word-group/index.ts`
   - `geometry/src/core/phrase/index.ts`
   - `geometry/src/core/new-phrase-factory/index.ts`

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/core-facade.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting facade integrity:
  1. **Scenario 1 (Named Class & Factory Exports):**
     - Assert `CipherWord`, `WordGroup`, `Phrase`, and `newPhrase` are exported and defined.
  2. **Scenario 2 (End-to-End Pipeline Interoperability):**
     - Construct a phrase using `newPhrase("שלום עולם")`.
     - Convert to `WordGroup` and inspect word elements.
     - Assert safe modulo Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
  3. **Scenario 3 (Typecheck Surface Verification):**
     - Verify types compile without missing exports.
- **Verification:** Execute `bun test geometry/src/core/core-facade.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/index.ts`
- **Action Requirements:**
  1. Author re-export barrel declaring types and runtime symbols with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
  2. Satisfy the **Documentation Law**: Add comprehensive module-level TSDoc detailing the domain vector subsystem and runnable `@example` blocks.
  3. Compile proof gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/index.ts`
- **Action Requirements:**
  1. Verify all target submodules exist and exports resolve cleanly without circular references.
  2. Drive all Phase 1 BDD unit tests in `core-facade.test.ts` to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/core-facade.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/core-facade.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All exports resolve cleanly and test passes 100% green.
