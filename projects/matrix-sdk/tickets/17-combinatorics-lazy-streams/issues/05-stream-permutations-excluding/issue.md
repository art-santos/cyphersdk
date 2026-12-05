# Issue 05: [Combinatorics & Lazy Streams] Red-Green Cycle: Stream Permutations Excluding Fixed Coordinates Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-100]

---

## 1. Outcome & User Value (Survives-Without-You)
When exploring partially filled magic squares, cryptanalytic grids, or sealed coordinate matrices, algorithms must generate candidate arrangements strictly for the free positions while maintaining designated key cells invariant. Operating at Step 41 of the 50-step deciphering lifecycle, this issue delivers `streamPermutationsExcluding` under `geometry/src/combinatorics/stream-permutations-excluding/`, providing an $O(1)$-memory `effect/Stream` yielding permutations of free elements while locking fixed coordinates invariant.

---

## 2. Blocked By
- Issue 04: Stream Full Permutations Quad (`../04-stream-full-permutations/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Streams candidate permutations with designated fixed coordinates kept strictly invariant.
- [x] Emits all $|\text{pool}|!$ permutations of free elements without duplication.
- [x] Operates in $O(1)$ memory without buffering permutations.
- [x] Supports early termination via `Stream.take()`.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Stream Permutations Excluding Fixed Coordinates Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/stream-permutations-excluding/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Coordinate invariance and memory limits)
  3. `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.types.ts`
- **Files to Modify / Create**:
  - `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.types.ts`
  - `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`
  - `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.ts`
  - `geometry/src/combinatorics/stream-permutations-excluding/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `stream-permutations-excluding.test.ts` specifying:
  - Total length invariant validation.
  - Invariance of elements at fixed indices.
  - Permutation count over free pool elements.
  - Backpressure and early termination.
- Verify `bun test geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `stream-permutations-excluding.types.ts` defining `ConstrainedStreamConfig` and `StreamPermutationsExcludingFn`.
- Author `stream-permutations-excluding.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement constrained stream reassembly with `effect/Stream`.
- Deeply freeze emitted candidates.
- Drive all tests in `stream-permutations-excluding.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`
- **Expected Exit Code**: `0`
