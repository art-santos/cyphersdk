# Issue 03: [Magic Squares & CSP Solver] Red-Green Cycle: Positive-Integer CSP Backtracking Solver Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-92]

---

## 1. Outcome & User Value (Survives-Without-You)
Cryptanalytic workflows require solving magic squares where specific Hebrew letters/words are pre-placed invariant as "seals" along designated geometric paths, subject to row, column, and diagonal sum invariants. Crucially, cells must only take strictly positive integer values ($\mathbb{Z}^+, \ge 1$). Operating at Step 38 of the 50-step deciphering lifecycle, this issue delivers the core `solveSealedSquare` CSP backtracking solver under `geometry/src/magic-square/solve-sealed-square/` returning typed Effect values.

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
- [ ] Backtracking CSP solver finds valid configurations matching `targetSum` for rows, columns, and diagonals.
- [ ] Pre-fixed cells from `fixedCells` are respected invariants.
- [ ] Enforces strictly positive integers ($\mathbb{Z}^+, \ge 1$) across all cells; rejects $\le 0$.
- [ ] Returns `Effect.Effect<GridData, ConstraintUnsatisfiableError | MatrixDimensionError>`.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Positive-Integer CSP Backtracking Solver Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/magic-square/solve-sealed-square/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Mathematical invariants and numerical values)
  3. `geometry/src/core/grid/grid.types.ts` (`GridData`, `Coordinate`)
- **Files to Modify / Create**:
  - `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.types.ts`
  - `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`
  - `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.ts`
  - `geometry/src/magic-square/solve-sealed-square/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `solve-sealed-square.test.ts` specifying:
  - Error when grid size $< 3$.
  - Verification of solved configurations for standard 3x3 with locked center.
  - Strict enforcement of positive integers $\ge 1$.
  - Rejection of unsatisfiable constraints with `ConstraintUnsatisfiableError`.
- Verify `bun test geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `solve-sealed-square.types.ts` defining `FixedCell`, `SealedSquareProblem`, `ConstraintUnsatisfiableError`, and `SolveSealedSquareFn`.
- Author `solve-sealed-square.ts` skeleton with typed method stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting solver and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement backtracking search algorithm with forward checking and constraint propagation.
- Deeply freeze solutions.
- Drive all tests in `solve-sealed-square.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`
- **Expected Exit Code**: `0`
