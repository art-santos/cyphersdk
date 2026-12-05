# Issue 03: [Negative Selection Sieve] Red-Green Cycle: Circuit Inversion Pair Matcher Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-108]

---

## 1. Outcome & User Value (Survives-Without-You)
Symmetrical cipher matrices often exhibit 180° central rotational inversion pairs where opposite rays or paths balance each other arithmetically. Operating at Step 43 of the 50-step deciphering lifecycle, this issue delivers `findCircuitInversionPairs` under `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/`, detecting paths mapped across the central point of the matrix with exact or modular sum relationships.

---

## 2. Blocked By
- Issue 01: Candidate Elimination Sieve Quad (`../01-elimination-sieve/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Matches pairs of paths satisfying central 180° inversion $(r', c') = (R - 1 - r, C - 1 - c)$.
- [x] Handles forward and reverse path orientations.
- [x] Evaluates gematria delta and safe modular congruence over Ring $\mathbb{Z}/22\mathbb{Z}$.
- [x] Returns deep-frozen `InversionPair` records.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Circuit Inversion Pair Matcher Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Coordinate rules and rotational symmetries)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
  4. `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts` (`LemmaCard`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.ts`
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `circuit-inversion-matcher.test.ts` specifying:
  - Central inversion pair detection.
  - Non-inversion rejection.
  - Gematria equality and modular equivalence.
  - Deep immutability.
- Verify `bun test geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `circuit-inversion-matcher.types.ts` defining `InversionPair`, options, and function types.
- Author `circuit-inversion-matcher.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement central inversion coordinate transformation and congruence matching.
- Drive all tests in `circuit-inversion-matcher.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`
- **Expected Exit Code**: `0`
