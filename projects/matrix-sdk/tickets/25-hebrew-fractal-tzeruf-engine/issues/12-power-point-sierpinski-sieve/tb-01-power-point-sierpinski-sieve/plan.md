# Stage Execution Plan: TB-149 Power Point Sierpinski Sieve Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `powerPointSierpinskiSieve` under `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38l of the 50-step deciphering lifecycle, isolating the 72 perimeter cells of the $9 \times 9$ Sierpinski carpet and locating the 4 Rule-of-Thirds focal power points.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Temple architecture concentric shell partitions).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. $9 \times 9$ matrix yields exactly 4 power points at $(3, 3), (3, 6), (6, 3), (6, 6)$.
  2. Exactly 72 cells isolated as perimeter cells.
  3. Exactly 9 cells isolated as central sanctuary cells ($r, c \in [3..5]$).
  4. Perimeter cells partition cleanly into 8 outer quadrants of 9 cells each.
  5. Ray intersection correctly detects if a coordinate sequence passes through a power point.
  6. Non $9 \times 9$ matrices throw `DomainError`.
  7. Returned results and coordinate arrays are deeply frozen.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.ts`
  - `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/index.ts`
- **Action Requirements:**
  1. Define `PowerPointCoord`, `Sierpinski72Result`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement coordinate partitioning.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
