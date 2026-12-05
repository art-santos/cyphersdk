# Stage Execution Plan: TB-144 Shem HaMephorash Classifier Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `shemHaMephorashClassifier` under `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38g of the 50-step deciphering lifecycle, indexing the 72 Divine Names of Exodus 14 and classifying candidate triad matches across fractal matrix rays.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.types.ts`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Full catalog has strictly 72 entries.
  2. Name 1 is `והו` (`[5, 4, 5]`), Name 72 is `מום` (`[12, 5, 12]`).
  3. Direct match: `classifyShemTriad("והו")` matches Name 1 with `isDirectMatch: true`.
  4. Permutation match: `classifyShemTriad("הוו")` matches Name 1 with `isPermutationMatch: true`.
  5. Quadrant mapping: Names 1..18 map to `"Yod"`, 19..36 to `"He1"`, 37..54 to `"Vav"`, 55..72 to `"He2"`.
  6. Non-matching triads return `null`.
  7. Catalog and returned matches are deeply frozen.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.ts`
  - `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/index.ts`
- **Action Requirements:**
  1. Define `ShemNameEntry`, `ShemClassificationResult`.
  2. Implement function skeletons with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and author complete 72 Names lookup table and classifier.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
