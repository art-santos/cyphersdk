# Issue 02: [Combinatorics & Lazy Streams] Red-Green Cycle: Vowel Interleaving Cartesian Product Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-97]

---

## 1. Outcome & User Value (Survives-Without-You)
Hebrew cryptanalysis frequently encounters unvocalized consonantal skeletons that must be vocalized by testing combinations of vowel signs (*Niqqud*) to identify valid dictionary words. Operating at Step 41 of the 50-step deciphering lifecycle, this issue delivers `vowelInterleaving` under `geometry/src/combinatorics/vowel-interleaving/`, computing the Cartesian product of candidate vowels across consonantal positions with zero allocations of duplicate intermediate states.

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
- [x] Interleaves sequences of consonants with vowel alternatives at designated positions.
- [x] Correctly computes full Cartesian product of candidate word forms.
- [x] Supports both string and numeric token arrays generically.
- [x] Returns deep-frozen candidate lists.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Vowel Interleaving Cartesian Product Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/vowel-interleaving/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Hebrew vowel and orthographic conventions)
- **Files to Modify / Create**:
  - `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.types.ts`
  - `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`
  - `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.ts`
  - `geometry/src/combinatorics/vowel-interleaving/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `vowel-interleaving.test.ts` specifying:
  - Base case with empty slots.
  - Interleaving single and multiple vowel slots.
  - Generic types (string and number).
  - Immutability of returned arrays.
- Verify `bun test geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `vowel-interleaving.types.ts` defining `VowelInterleavingInput` and `VowelInterleavingFn`.
- Author `vowel-interleaving.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement Cartesian product generator and interleaver.
- Deeply freeze output arrays.
- Drive all tests in `vowel-interleaving.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`
- **Expected Exit Code**: `0`
