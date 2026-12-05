# Stage Execution Plan: TB-20 Toroidal Matrix Geometry & D4 Group Actions

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/optics/toroidal-matrix-geometry/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `toroidal-matrix-geometry` component quad and the master optics facade `geometry/src/core/optics/index.ts`.

In the `@geometry/matrix-sdk` architecture, this engine powers **Steps 15–18 (Matrix Optics & Topology)** of the **50-step deciphering lifecycle**, implementing toroidal boundary wrap-around coordinates $((r \pmod m + m) \pmod m, (c \pmod n + n) \pmod n)$ and the 8 planar automorphisms of the Dihedral Group $D_4$ (`rotate90`, `rotate180`, `rotate270`, `reflectHorizontal`, `reflectVertical`, `reflectDiagonal`, `reflectAntiDiagonal`).

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and D4 group formulas).
2. `geometry/tsconfig.json` (TypeScript compilation settings).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting toroidal geometry and $D_4$ group actions across 7 distinct scenarios:
  1. **Toroidal Coordinate Wrapping:**
     - Given coordinates `(-1, -1)` on a $4 \times 4$ grid, assert wrapped result is `{ row: 3, col: 3 }`.
     - Given coordinates `(4, 5)` on a $4 \times 4$ grid, assert wrapped result is `{ row: 0, col: 1 }`.
  2. **D4 Rotations ($90^\circ, 180^\circ, 270^\circ$):**
     - Assert `rotate90` rotates clockwise ($M'_{i,j} = M_{n-1-j, i}$).
     - Assert 4 consecutive rotations return identity: $\text{rotate90}^4(M) = M$.
  3. **D4 Reflections (Horizontal & Vertical):**
     - Assert `reflectHorizontal` flips rows top-to-bottom ($M'_{i,j} = M_{n-1-i, j}$).
     - Assert `reflectVertical` flips columns left-to-right ($M'_{i,j} = M_{i, n-1-j}$).
     - Assert reflection involution property: $H^2 = I$, $V^2 = I$.
  4. **D4 Diagonal Reflections (Main & Anti-Diagonal):**
     - Assert `reflectDiagonal` computes transpose ($M'_{i,j} = M_{j, i}$).
     - Assert `reflectAntiDiagonal` computes anti-transpose ($M'_{i,j} = M_{n-1-j, n-1-i}$).
  5. **D4 Semidirect Product Invariant:**
     - Assert $H \circ R_{90} = R_{270} \circ H$.
  6. **Deep Immutability & Defensive Copying:**
     - Output matrices are deeply frozen (`Object.isFrozen`).
  7. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.types.ts`
  - `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.ts`
  - `geometry/src/core/optics/toroidal-matrix-geometry/index.ts`
  - `geometry/src/core/optics/index.ts`
- **Action Requirements:**
  1. **Types (`toroidal-matrix-geometry.types.ts`):**
     - Formalize `ToroidalCoordinate`, `WrapToroidalCoordinateFn`, and `MatrixTransformFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`toroidal-matrix-geometry.ts`):**
     - Implement function stubs returning empty coordinates/matrices or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing toroidal formulas, $D_4$ group axioms, complexity ($O(n^2)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every function stub.
  3. **Barrel Exports (`index.ts` and `optics/index.ts`):**
     - Cleanly re-export all geometry functions and assemble the master optics facade.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.ts`
- **Action Requirements:**
  1. Implement coordinate wrapping:
     - `row: ((row % numRows) + numRows) % numRows`.
     - `col: ((col % numCols) + numCols) % numCols`.
  2. Implement all 7 $D_4$ group actions with deep freezing:
     - `rotate90`, `rotate180`, `rotate270`.
     - `reflectHorizontal`, `reflectVertical`, `reflectDiagonal`, `reflectAntiDiagonal`.
  3. Ensure optics facade barrel in `geometry/src/core/optics/index.ts` exposes all optics quads cleanly.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 7 BDD scenarios pass green with zero errors and clean TypeScript compilation.
