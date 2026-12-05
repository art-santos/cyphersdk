# Issue 03: [Positive Pattern Engine] Red-Green Cycle: Polygon Symmetry & Orthogonal Chevron Detector Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-112]

---

## 1. Outcome & User Value (Survives-Without-You)
Geometric ciphers embed intentional polygonal structures (equilateral, isosceles, right triangles) and 90° orthogonal chevrons across matrix coordinates. Operating at Step 45 of the 50-step deciphering lifecycle, this issue delivers `detectPolygonSymmetries` under `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/`, calculating Euclidean metrics and identifying orthogonal chevrons through vector dot products.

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
- [x] Computes side lengths and perimeters for arbitrary polygons.
- [x] Identifies 90° orthogonal chevrons using vector dot product $\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$.
- [x] Classifies triangles into equilateral, isosceles, right-angled, and scalene.
- [x] Returns deep-frozen `PolygonClassification` output.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Polygon Symmetry Detector Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Geometric polygon criteria and coordinate standards)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.types.ts`
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.ts`
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `polygon-symmetry-detector.test.ts` specifying:
  - Error when $< 3$ vertices.
  - Right-isosceles triangle detection.
  - 90° orthogonal chevron identification.
  - Shape classification.
  - Immutability of output.
- Verify `bun test geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `polygon-symmetry-detector.types.ts` defining classification and chevron types.
- Author `polygon-symmetry-detector.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement Euclidean distance and dot-product calculations.
- Drive all tests in `polygon-symmetry-detector.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`
- **Expected Exit Code**: `0`
