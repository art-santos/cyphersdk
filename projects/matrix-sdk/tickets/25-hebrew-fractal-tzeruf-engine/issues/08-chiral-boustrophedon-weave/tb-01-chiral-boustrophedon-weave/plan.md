# Stage Execution Plan: TB-145 Chiral Boustrophedon Weave Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `chiralBoustrophedonWeave` under `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38h of the 50-step deciphering lifecycle, alternating the traversal direction of odd rows to induce chiral reflection across the fractal matrix.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Cartesian coordinates and Semitic directions).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. $3 \times 3$ matrix: row 0 unchanged, row 1 reversed, row 2 unchanged.
  2. $9 \times 9$ matrix: all odd rows (1, 3, 5, 7) reversed; even rows unchanged.
  3. Reversal involution: $W(W(M)) \equiv M$.
  4. Empty matrix returns empty matrix.
  5. Single row matrix returns unchanged row.
  6. Column-weave mode (optional): reverses alternating columns.
  7. Returned matrix and rows are deeply frozen via `Object.isFrozen`.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.ts`
  - `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/index.ts`
- **Action Requirements:**
  1. Define `BoustrophedonWeaveOptions`, `BoustrophedonWeaveResult`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement row/column alternating reversals.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
