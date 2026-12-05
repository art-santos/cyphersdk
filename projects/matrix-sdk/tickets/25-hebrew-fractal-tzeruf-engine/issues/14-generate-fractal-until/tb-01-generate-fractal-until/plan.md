# Stage Execution Plan: TB-151 Target Sequence Convergence Generator Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `generateFractalUntil` under `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38n of the 50-step deciphering lifecycle, evaluating goal-directed fractal sweeps until a targeted sequence of keys is detected along a geodesic ray.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. Sibling components in `geometry/src/ciphers/fractal-tzeruf/` (`geodesic-word-sequence-chainer`, `quad-avatar-tetragrammaton`, `geodesic-ray-extractor`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Find single key (e.g. `"ברא"`) halts immediately upon discovery.
  2. Find 2-key sequence (e.g. `["ברא", "שית"]`) matches across adjacent slots.
  3. `stopOnFirstMatch: true` ensures iteration count does not exceed winning step.
  4. Search fails gracefully when target is impossible, returning `found: false`.
  5. `maxIterations` limit protects against infinite loops.
  6. Empty target keys array throws `DomainError`.
  7. Fast $O(1)$ void parity and Cantor ternary address sieve pre-filters sterile seeds before full matrix allocation.
  8. Winning result provides `.toSvg()` (Ticket 23 vector hook), `.toRecipe()` (Ticket 22 deciphering recipe export), and DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.ts`
  - `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/index.ts`
- **Action Requirements:**
  1. Define `GenerateUntilOptions`, `GenerateUntilResult`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement search loop with early short-circuit.
  2. Implement $O(1)$ void parity sieve pre-check and Cantor ternary address routing.
  3. Implement `.toSvg()` (integrating Ticket 23 `RuleOfThirdsFractalViewer`) and `.toRecipe()` (integrating Ticket 22 `DecipheringRecipe` schema).
  4. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
