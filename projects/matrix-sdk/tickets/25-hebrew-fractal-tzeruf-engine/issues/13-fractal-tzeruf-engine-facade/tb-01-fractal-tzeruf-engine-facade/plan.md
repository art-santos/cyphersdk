# Stage Execution Plan: TB-150 Hebrew Fractal Tzeruf Engine Facade Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `fractalTzerufEngineFacade` under `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/` and master barrel `geometry/src/ciphers/fractal-tzeruf/index.ts`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38m of the 50-step deciphering lifecycle, delivering the unified facade and public export barrel that coordinates all 15 underlying standalone methods.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. All 12 sibling component types in `geometry/src/ciphers/fractal-tzeruf/`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Default builder initialization creates engine with SAG avatar and depth 1.
  2. Fluent configuration: `.withDualWords("אמת", "חסד")`, `.withDepth(2)`, `.withBoustrophedon(true)`.
  3. Execution `.discoverPhrases()` outputs structured `FractalTzerufReport`.
  4. Discovered phrases contain valid Hebrew dictionary entries with Strong's numbers.
  5. Report provides `.toSvg()` (Ticket 23 vector hook) and `.toRecipe()` (Ticket 22 deciphering recipe export).
  6. Re-exports test: All 15 individual standalone functions are directly importable from barrel.
  7. Returned engine and reports are deeply frozen via `Object.isFrozen`.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.ts`
  - `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/index.ts`
  - `geometry/src/ciphers/fractal-tzeruf/index.ts`
- **Action Requirements:**
  1. Define `FractalTzerufEngineConfig`, `FractalTzerufReport`, `FractalTzerufEngineInterface`.
  2. Implement facade class skeleton with throwing stubs and complete TSDoc.
  3. Author master barrel re-exporting all 13 components.
  4. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and wire all 12 underlying components.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
