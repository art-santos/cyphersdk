# Issue 02: [Negative Selection Sieve] Red-Green Cycle: Keystone Junction Intersection Detector Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-107]

---

## 1. Outcome & User Value (Survives-Without-You)
In geometric cipher matrices, genuine deciphered texts exhibit dense geometric intersections where multiple word rays cross at shared letter cells ("keystone hubs"). Operating at Step 43 of the 50-step deciphering lifecycle, this issue delivers `detectKeystoneJunctions` under `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/`, scanning candidate lemma paths to discover coordinates where $D(r, c) \ge 3$ words intersect and ordering hubs by degree.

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
- [ ] Correctly computes nodal degree $D(r, c)$ for every cell across input cards.
- [ ] Filters out coordinates failing the minimum intersection degree (default $\ge 3$).
- [ ] Returns keystone junctions sorted by descending degree.
- [ ] Returns deep-frozen output arrays.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Keystone Junction Intersection Detector Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Coordinate conventions and keystone definitions)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
  4. `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts` (`LemmaCard`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.ts`
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `keystone-junction-detector.test.ts` specifying:
  - Below threshold handling.
  - Standard degree 3 keystone detection.
  - Configurable minDegree option.
  - Sorting order by descending degree.
  - Output immutability.
- Verify `bun test geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `keystone-junction-detector.types.ts` defining `KeystoneJunction`, `KeystoneOptions`, and detector function type.
- Author `keystone-junction-detector.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement coordinate frequency accumulator and sorting logic.
- Deeply freeze returned junctions.
- Drive all tests in `keystone-junction-detector.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`
- **Expected Exit Code**: `0`
