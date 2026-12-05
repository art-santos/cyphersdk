# Issue 05: [Magic Squares & CSP Solver] Red-Green Cycle: Magic Square Matrix Multiplier Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-94]

---

## 1. Outcome & User Value (Survives-Without-You)
Cryptanalytic routines require combining magic square matrices with ciphertext vectors or other operator grids via matrix multiplication, often reduced over the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$. Operating at Step 40 of the 50-step deciphering lifecycle, this issue delivers `multiplyMatrices` under `geometry/src/magic-square/matrix-multiplier/` guaranteeing strict dimension checks and safe modulo ring calculations.

---

## 2. Blocked By
- Issue 01: Grid Base Class Quad (`../01-grid/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Multiplies two compatible matrices $A$ ($m \times k$) and $B$ ($k \times n$) returning $m \times n$ matrix.
- [ ] Throws `MatrixDimensionError` when inner dimensions mismatch.
- [ ] Supports optional modulus reduction over Ring $\mathbb{Z}/22\mathbb{Z}$ using safe negative modulo.
- [ ] Returns deep-frozen `GridData`.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Magic Square Matrix Multiplier Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/magic-square/matrix-multiplier/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Safe modulo arithmetic conventions)
  3. `geometry/src/core/grid/grid.types.ts` (`GridData`)
  4. `geometry/src/domain/errors/index.ts` (`MatrixDimensionError`)
- **Files to Modify / Create**:
  - `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.types.ts`
  - `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`
  - `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.ts`
  - `geometry/src/magic-square/matrix-multiplier/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `matrix-multiplier.test.ts` specifying:
  - Dimension mismatch error.
  - Standard product correctness.
  - Modular reduction modulo 22.
  - Vector dot product.
- Verify `bun test geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `matrix-multiplier.types.ts` defining `MatrixMultiplyOptions` and `MatrixMultiplierFn`.
- Author `matrix-multiplier.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting multiplier and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement pure matrix dot product with optional safe modular reduction.
- Deeply freeze result.
- Drive all tests in `matrix-multiplier.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`
- **Expected Exit Code**: `0`
