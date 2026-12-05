# Issue 03: [Combinatorics & Lazy Streams] Red-Green Cycle: Pairwise Combinations 231 Gates Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-98]

---

## 1. Outcome & User Value (Survives-Without-You)
Kabbalistic and historical cryptanalytic techniques rely on the 231 Gates (*Rla She'arim*), representing all $\binom{22}{2} = 231$ distinct bidirectional pairs that can be drawn between the 22 letters of the Hebrew alphabet. Operating at Step 41 of the 50-step deciphering lifecycle, this issue delivers `pairwiseCombinations231` under `geometry/src/combinatorics/pairwise-combinations-231/` with exact combinatorial counts, circular chord metrics, and zero runtime allocations.

---

## 2. Blocked By
None (Independent combinatorics component in Phase 17)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Generates exactly 231 distinct unordered letter pairs ($\binom{22}{2}$).
- [ ] No reflexive self-pairs ($a = b$) and no duplicate inversions ($\{a, b\} = \{b, a\}$).
- [ ] Calculates exact letter ordinals, sums, and circular chord distances over Ring $\mathbb{Z}/22\mathbb{Z}$.
- [ ] Returns deep-frozen arrays of typed `GatePair` objects.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Pairwise Combinations 231 Gates Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/pairwise-combinations-231/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (22-letter Hebrew alphabet order and numeric values)
- **Files to Modify / Create**:
  - `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.types.ts`
  - `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`
  - `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.ts`
  - `geometry/src/combinatorics/pairwise-combinations-231/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `pairwise-combinations-231.test.ts` specifying:
  - Exact 231 pair count.
  - Absence of duplicate or reflexive pairs.
  - Correct ordinals, sums, and distances.
  - Configuration options (format, alphabet).
- Verify `bun test geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `pairwise-combinations-231.types.ts` defining `GatePair`, `PairwiseGatesOptions`, and `PairwiseCombinations231Fn`.
- Author `pairwise-combinations-231.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement pure pairing generator and circular chord distance calculator.
- Deeply freeze array and objects.
- Drive all tests in `pairwise-combinations-231.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`
- **Expected Exit Code**: `0`
