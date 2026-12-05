# Stage Execution Plan: TB-152 SQLite Fractal Run & Branch History Repository Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `fractalHistoryRepo` under `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38o of the 50-step deciphering lifecycle, implementing the relational SQLite persistence engine for fractal runs, DAG branch nodes, and discovered word sequences.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/src/temporal/libsql-session-provisioner/libsql-session-provisioner.ts` (SQLite connection management).
3. `geometry/src/temporal/prisma-schema/prisma-schema.types.ts`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Initialize repository on in-memory SQLite (`:memory:`) and assert DDL execution.
  2. Create a `fractal_run` record and retrieve by ID.
  3. Insert parent and child `fractal_branch_node` records asserting foreign key linkage.
  4. Record `fractal_word_sequence` entries under a branch node.
  5. Execute recursive CTE query to walk from child node back to root seed, asserting correct chronological order.
  6. Memoize a sterile branch and verify `isBranchSterile(hash)` returns `true`.
  7. Verify foreign key cascade: Deleting a run deletes all associated nodes and words.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.ts`
  - `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/index.ts`
- **Action Requirements:**
  1. Define `FractalRunRecord`, `BranchNodeRecord`, `WordSequenceRecord`, `LineageStep`, `FractalHistoryRepoInterface`.
  2. Implement repository class skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement SQLite queries using `@libsql/client` or `bun:sqlite`.
  2. Implement the recursive CTE query for genealogical lineage history.
  3. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
