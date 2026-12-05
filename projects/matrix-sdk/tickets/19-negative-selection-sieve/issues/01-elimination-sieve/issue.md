# Issue 01: [Negative Selection Sieve] Red-Green Cycle: Candidate Elimination Sieve Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-106]

---

## 1. Outcome & User Value (Survives-Without-You)
Deciphering investigations generate hundreds of speculative lemma cards from ray extractions and anagram searches. Cryptanalysts require a stateful negative selection sieve that partitions active candidate cards from discarded items, keeping track of elimination reasons and timestamps for auditability, while allowing restoration if needed. Operating at Step 43 of the 50-step deciphering lifecycle, this issue delivers `EliminationSieve` under `geometry/src/pattern-engine/negative-sieve/elimination-sieve/`.

---

## 2. Blocked By
None (Foundational negative selection component in Phase 19)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Tracks candidate cards and separates active cards from discarded items.
- [ ] `dumpTrash` records elimination reasons and timestamps.
- [ ] `restore` moves items back from trash to active status.
- [ ] Provides $O(1)$ lookups and returns deep-frozen snapshots.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Candidate Elimination Sieve Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/negative-sieve/elimination-sieve/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Lemma card structure and Four-Tier rigor)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `elimination-sieve.test.ts` specifying:
  - Initial loading.
  - Trash dumping with reason and timestamp.
  - Restoration behavior.
  - Idempotence on unknown IDs.
  - Snapshot immutability.
- Verify `bun test geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `elimination-sieve.types.ts` defining card, trash item, and sieve interfaces.
- Author `elimination-sieve.ts` skeleton with typed method stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting class and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement partition maps and audit record creation.
- Drive all tests in `elimination-sieve.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`
- **Expected Exit Code**: `0`
