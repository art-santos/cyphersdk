# Issue 04: [Positive Pattern Engine] Red-Green Cycle: Inversion Pair Central Symmetry Detector Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-113]

---

## 1. Outcome & User Value (Survives-Without-You)
Deciphered geometric matrices often balance meaning and arithmetic across 180° central rotational axes. Operating at Step 45 of the 50-step deciphering lifecycle, this issue delivers `detectInversionPairs` under `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/`, pairing candidate paths whose coordinates reflect across the center $(R - 1 - r, C - 1 - c)$ and evaluating whether their sums are conserved.

---

## 2. Blocked By
- Issue 01: Algebraic Invariants Quad (`../01-algebraic-invariants/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Matches paths possessing 180° central rotational coordinate symmetry.
- [x] Handles both forward and reversed coordinate traversal directions.
- [x] Calculates value differences and conservation flags.
- [x] Computes global symmetry balance score.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Inversion Pair Detector Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Rotational central inversion rules)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.types.ts`
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.ts`
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `inversion-pair-detector.test.ts` specifying:
  - Perfect inversion pair detection.
  - Reversed order coordinate matching.
  - Unpaired path identification and balance score.
  - Value delta computation.
  - Deep immutability.
- Verify `bun test geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `inversion-pair-detector.types.ts` defining path, pair record, result, and function types.
- Author `inversion-pair-detector.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement central reflection matching and balance scoring.
- Drive all tests in `inversion-pair-detector.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`
- **Expected Exit Code**: `0`
