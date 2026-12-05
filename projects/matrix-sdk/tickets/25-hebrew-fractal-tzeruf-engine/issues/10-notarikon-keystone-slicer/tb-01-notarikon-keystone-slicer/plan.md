# Stage Execution Plan: TB-147 Notarikon Keystone Slicer Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `notarikonKeystoneSlicer` under `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38j of the 50-step deciphering lifecycle, slicing multi-word phrases along geodesic rays into initial (*Rashei Tevot*) and terminal (*Sofei Tevot*) acrostic words.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Orthographic deduplication and sofit forms).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Extract *Rashei Tevot* from `["נאם", "יהוה", "אמת"]` $\to$ `["נ", "י", "א"]`.
  2. Extract *Sofei Tevot* from `["נאם", "יהוה", "אמת"]` $\to$ `["ם", "ה", "ת"]`.
  3. Extract *Tocho* (medial letters) from `["נאם", "יהוה", "אמת"]`.
  4. Genesis 1:1 test: `["בראשית", "ברא", "אלהים"]` terminal letters spell `אמת` (*Emet*).
  5. Single-letter words handle gracefully without throwing.
  6. Empty array throws `DomainError`.
  7. Output records and string arrays are deeply frozen.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.ts`
  - `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/index.ts`
- **Action Requirements:**
  1. Define `NotarikonMode = "rashei-tevot" | "sofei-tevot" | "tocho"`, `NotarikonResult`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement character extraction.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
