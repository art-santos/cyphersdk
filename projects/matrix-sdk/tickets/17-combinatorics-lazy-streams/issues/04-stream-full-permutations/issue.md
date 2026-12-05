# Issue 04: [Combinatorics & Lazy Streams] Red-Green Cycle: Stream Full Permutations Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-99]

---

## 1. Outcome & User Value (Survives-Without-You)
Cryptanalysis over large candidate spaces requires iterating through permutations without buffering millions of arrays in memory. Operating at Step 41 of the 50-step deciphering lifecycle, this issue delivers `streamFullPermutations` under `geometry/src/combinatorics/stream-full-permutations/`, using `effect/Stream` to stream permutations with $O(1)$ memory overhead and native early termination.

---

## 2. Blocked By
- Issue 01: Unique Permutations with Pruning Quad (`../01-unique-permutations/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Returns an `effect/Stream` yielding permutations on demand.
- [x] Consumes $O(1)$ auxiliary memory during streaming; no mass array allocation.
- [x] Supports early termination via `Stream.take()` without memory leaks.
- [x] Emitted permutations are deeply frozen.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Stream Full Permutations Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/stream-full-permutations/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Permutations and stream memory bounds)
- **Files to Modify / Create**:
  - `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.types.ts`
  - `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`
  - `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.ts`
  - `geometry/src/combinatorics/stream-full-permutations/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `stream-full-permutations.test.ts` specifying:
  - Base case streaming.
  - Complete factorial emission.
  - Lazy evaluation and instantaneous early termination on large inputs.
  - Immutability of emitted permutations.
- Verify `bun test geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `stream-full-permutations.types.ts` defining `StreamFullPermutationsFn`.
- Author `stream-full-permutations.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement iterative generator and stream integration.
- Deeply freeze emitted items.
- Drive all tests in `stream-full-permutations.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`
- **Expected Exit Code**: `0`
