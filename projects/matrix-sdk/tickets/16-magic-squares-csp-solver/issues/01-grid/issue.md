# Issue 01: [Magic Squares & CSP Solver] Red-Green Cycle: Grid Base Class Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-90]

---

## 1. Outcome & User Value (Survives-Without-You)
Engineers and cryptanalytic algorithms require a foundational 2D spatial `Grid` abstraction that encapsulates immutable row/column dimensions, coordinate bounds checking, arbitrary path extraction (`Option<number[]>`), cell overlay pairing with text matrices (`CellOverlayTuple<T>[]`), and linear matrix multiplications. Operating at Step 36 of the 50-step deciphering lifecycle, this issue delivers the core `Grid` class under `geometry/src/core/grid/` satisfying strict mathematical invariants and ergonomic DevEx contracts.

---

## 2. Blocked By
None (Foundational spatial entity in Phase 16)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `Grid` class encapsulates an immutable 2D numeric matrix (`readonly (readonly number[])[]`).
- [ ] Method `.extract(coords: readonly Coordinate[])` returns `Option.some(number[])` if all coordinates are within bounds, or `Option.none()` if any coordinate is out of bounds.
- [ ] Method `.overlay<T>(matrix: readonly (readonly T[])[])` produces paired tuples `CellOverlayTuple<T>[]` matching cell-by-cell coordinates.
- [ ] Method `.multiply(other: GridData | GridInterface)` computes standard matrix multiplication returning a new `GridInterface`.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/core/grid/grid.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Grid Base Class Quad
Deliver the complete Function-as-a-Component (FaaC) quad for `Grid` under `geometry/src/core/grid/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Coordinate rules: 0-indexed Cartesian `[row, col]`)
  3. `geometry/src/domain/errors/index.ts` (`MatrixDimensionError`)
- **Files to Modify / Create**:
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/core/grid/grid.test.ts`
  - `geometry/src/core/grid/grid.ts`
  - `geometry/src/core/grid/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `grid.test.ts` specifying:
  - Construction of $N \times M$ grids and dimension validation.
  - Coordinate bounds checking and extraction yielding Effect `Option`.
  - Cell overlay with text elements.
  - Matrix multiplication and dimension mismatch assertion throwing `MatrixDimensionError`.
- Verify `bun test geometry/src/core/grid/grid.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `grid.types.ts` defining `Coordinate`, `GridData`, `CellOverlayTuple`, and `GridInterface`.
- Author `grid.ts` with typed method skeletons throwing `new Error("Curry-Howard stub")` and satisfying The Documentation Law.
- Author `index.ts` re-exporting types and class.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement pure immutable methods using Effect `Option`.
- Implement matrix dot multiplication and inspection formatters.
- Drive all tests in `grid.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/grid/grid.test.ts`
- **Expected Exit Code**: `0`
