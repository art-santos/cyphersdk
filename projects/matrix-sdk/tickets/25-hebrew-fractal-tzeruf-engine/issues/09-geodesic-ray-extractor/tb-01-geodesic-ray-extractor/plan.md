# Stage Execution Plan: TB-146 Geodesic Ray Extractor Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `geodesicRayExtractor` under `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38i of the 50-step deciphering lifecycle, extracting the 20 continuous linear geodesic rays across a $9 \times 9$ fractal grid and segmenting them into three 3-letter slots.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Zero-indexed coordinates and ray tracing invariants).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. $9 \times 9$ matrix yields strictly 20 geodesic rays.
  2. 9 horizontal rays have length 9 and row index $0..8$.
  3. 9 vertical rays have length 9 and column index $0..8$.
  4. 2 diagonal rays correspond to main diagonal ($\searrow$) and anti-diagonal ($\swarrow$).
  5. Each ray divides strictly into 3 slots of length 3: `slot0: [0..2]`, `slot1: [3..5]`, `slot2: [6..8]`.
  6. Non-square matrices or matrices with $N < 9$ throw `DomainError`.
  7. Power point intersection detected for rays passing through $(3, 3), (3, 6), (6, 3), (6, 6)$.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.ts`
  - `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/index.ts`
- **Action Requirements:**
  1. Define `GeodesicRaySlot`, `GeodesicRay`, `ExtractGeodesicRaysResult`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement row, column, and diagonal slicing.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
