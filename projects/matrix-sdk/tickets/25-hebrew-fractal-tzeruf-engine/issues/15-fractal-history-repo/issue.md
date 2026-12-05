# Issue 15: [Ticket 25] Red-Green Cycle: SQLite Fractal Run & Branch History Repository Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-152)

## 1. Problem & Context (Why This Matters)
Fractal searches generate thousands of candidate states across multiple depths, seed permutations, and avatars. Re-evaluating identical matrix branches on every execution is computationally redundant.
Furthermore, when a target word sequence is discovered, cryptanalysts require the complete chronological history of how the phrase unfolded across scales (*Hishtalshelut*).
Without an isolated relational persistence repository:
- Run histories and discovered word sequences cannot be inspected retroactively.
- Sterile branches (quadrants yielding zero valid words) cannot be memoized and pruned in subsequent runs.
- Sequential lineage cannot be queried via recursive SQL walks.

This issue delivers `fractalHistoryRepo` under `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `FractalHistoryRepository` in `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/`:
1. Normalized SQLite schema storing:
   - `fractal_run`: Master run record with target keys, execution time, and status.
   - `fractal_branch_node`: DAG tree node referencing `parent_node_id`, depth, Cantor address, and matrix hash.
   - `fractal_word_sequence`: Words discovered along rays with slot indices, lemmas, Strong's numbers, and acrostics.
2. Recursive CTE query method (`getLineageHistory(nodeId)`): Walks from any target leaf up to the root seed in $O(\text{depth})$ time.
3. Memoization check (`isBranchSterile(matrixHash)`): Instant $O(1)$ pruning of sterile branches.
4. Operates 100% offline using `@libsql/client` or in-memory SQLite.
5. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `fractal-history-repo.test.ts` asserting run creation, branch node insertion, word sequence recording, recursive lineage walk, sterile branch lookup, cascading delete, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `fractal-history-repo.types.ts` defining `FractalRunRecord`, `BranchNodeRecord`, `WordSequenceRecord`, `FractalHistoryRepoInterface`.
   - Authors repository skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements SQLite DDL execution, prepared statements, and CTE queries.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] SQLite DDL executes cleanly and idempotently (`CREATE TABLE IF NOT EXISTS`).
- [ ] Recursive CTE walks full genealogical path from leaf to root.
- [ ] Sterile branch check returns memoized boolean in $O(1)$.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
