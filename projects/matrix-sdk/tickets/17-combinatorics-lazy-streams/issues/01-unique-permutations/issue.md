# Issue 01: [Combinatorics & Lazy Streams] Red-Green Cycle: Unique Permutations with Pruning Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-96]

---

## 1. Outcome & User Value (Survives-Without-You)
Cryptanalytic routines analyzing Hebrew anagrams (*Gilgul*) or permuting coordinate vectors require generating all distinct permutations of a sequence without generating duplicate branches when identical elements exist. Operating at Step 41 of the 50-step deciphering lifecycle, this issue delivers `uniquePermutations` under `geometry/src/combinatorics/unique-permutations/` providing exact multiset combinatorial counts $\frac{N!}{\prod k_i!}$ with strict immutability.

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
- [ ] Generates all unique permutations of an input array without duplicate rows.
- [ ] Correctly prunes duplicate subtrees for multisets with repeated values.
- [ ] Supports optional `limit` to cap maximum generated permutations.
- [ ] Returns deep-frozen arrays; never mutates original input.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Unique Permutations with Pruning Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/unique-permutations/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Permutations and deduplication invariants)
- **Files to Modify / Create**:
  - `geometry/src/combinatorics/unique-permutations/unique-permutations.types.ts`
  - `geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`
  - `geometry/src/combinatorics/unique-permutations/unique-permutations.ts`
  - `geometry/src/combinatorics/unique-permutations/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `unique-permutations.test.ts` specifying:
  - Base cases (`[]`, `[1]`).
  - Factorial count for distinct elements.
  - Multiset duplicate elimination.
  - Limit capping.
  - Input immutability.
- Verify `bun test geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `unique-permutations.types.ts` defining `PermutationOptions` and `UniquePermutationsFn`.
- Author `unique-permutations.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement pure permutation algorithm with duplicate skipping.
- Deeply freeze all output permutations.
- Drive all tests in `unique-permutations.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`
- **Expected Exit Code**: `0`
