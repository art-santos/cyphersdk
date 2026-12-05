# Ticket 16: Magic Squares & Positive-Integer CSP Solver

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 16 — Magic Squares & Positive-Integer CSP Solver (`Grid`, `MagicSquare`, $\mathbb{Z}^+$, $\text{seal}=n$)

## What to build
Build the foundational Magic Square and Constraint Satisfaction Problem (CSP) solving engine for the `@geometry/matrix-sdk` package. This milestone delivers:
1. An abstract `Grid` base class providing spatial coordinate extraction, matrix cell overlays (`[CipherLetter, SquareNumber][]`), and linear matrix multiplications.
2. Deterministic Standard Magic Square generators (`cyphersdk.newMagicSquare(size)`) covering:
   - Odd orders ($n=3, 5, 7, \dots$) via the Siamese (de la Loubère) method.
   - Doubly even orders ($n=4, 8, 12, \dots$) via Dürer diagonal complement inversion.
   - Singly even orders ($n=6, 10, 14, \dots$) via the LUX / Strachey method.
3. A strictly positive integer CSP backtracking solver (`solveSealedSquare`) that computes complete, valid magic square configurations where pre-placed Hebrew seals of length $n$ are locked invariant at specified coordinate paths, enforcing strictly positive integers ($\mathbb{Z}^+, \ge 1$) across all cells.
4. A fluent builder API (`magicSquare.newSeal(word).at(coordinates)`) for composing sealed magic square constraints.
5. Linear algebraic matrix multiplication component (`MagicSquare.multiplyBy(cipherMatrix)`) utilizing `ml-matrix` over Ring $\mathbb{Z}/22\mathbb{Z}$.
6. Comprehensive barrel exports unifying the magic square subsystem under `src/magic-square/index.ts`.

## Blocked by
- Ticket 15: Hermetic, Steganographic & Kabbalistic Mathematics (`projects/matrix-sdk/tickets/15-paradigm-8-hermetic-grids`)

## Status
ready-for-agent

## Reviewing Skill
`magic-matrix-architect` / `effect-best-practices`

## Target File Paths (To Create / Modify)
- `src/core/grid/grid.types.ts`
- `src/core/grid/grid.test.ts`
- `src/core/grid/grid.ts`
- `src/core/grid/index.ts`
- `src/magic-square/generate-standard-square/generate-standard-square.types.ts`
- `src/magic-square/generate-standard-square/generate-standard-square.test.ts`
- `src/magic-square/generate-standard-square/generate-standard-square.ts`
- `src/magic-square/generate-standard-square/index.ts`
- `src/magic-square/solve-sealed-square/solve-sealed-square.types.ts`
- `src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`
- `src/magic-square/solve-sealed-square/solve-sealed-square.ts`
- `src/magic-square/solve-sealed-square/index.ts`
- `src/magic-square/seal-builder/seal-builder.types.ts`
- `src/magic-square/seal-builder/seal-builder.test.ts`
- `src/magic-square/seal-builder/seal-builder.ts`
- `src/magic-square/seal-builder/index.ts`
- `src/magic-square/matrix-multiplier/matrix-multiplier.types.ts`
- `src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`
- `src/magic-square/matrix-multiplier/matrix-multiplier.ts`
- `src/magic-square/matrix-multiplier/index.ts`
- `src/magic-square/index.ts`

## Acceptance Criteria
- [ ] `Grid` base class provides immutable access to dimensions ($r \times c$), coordinate extraction returning `Option<number[]>`, cell overlay returning paired tuples `[CipherLetter, SquareNumber][]`, and matrix multiplication.
- [ ] `generateStandardSquare(n)` supports odd, doubly even, and singly even orders, verifying constant row, column, and main diagonal sums matching $M = \frac{n(n^2 + 1)}{2}$.
- [ ] `solveSealedSquare` validates seal length equals grid dimension $n$, enforces cell values $\ge 1$ ($\mathbb{Z}^+$), respects fixed coordinate assignments, and outputs verified magic squares or returns `ConstraintUnsatisfiableError`.
- [ ] Fluent `SealBuilder` allows chaining `magicSquare.newSeal(wordString).at(Coordinate[]).solve()`.
- [ ] `multiplyBy` performs matrix dot multiplication with modular reduction modulo 22 where applicable.
- [ ] 100% test coverage with zero `: any` and zero compiler warnings (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).

## Generated Issues (Red-Green Cycles)
- [Issue 01: Grid Base Class Quad](./issues/01-grid/issue.md)
  - [TB-90: Grid Base Class](./issues/01-grid/tb-01-grid/plan.md)
- [Issue 02: Standard Square Generators Quad](./issues/02-generate-standard-square/issue.md)
  - [TB-91: Standard Square Generators](./issues/02-generate-standard-square/tb-01-generate-standard-square/plan.md)
- [Issue 03: Positive Integer CSP Backtracking Solver Quad](./issues/03-solve-sealed-square/issue.md)
  - [TB-92: Positive Integer CSP Backtracking Solver](./issues/03-solve-sealed-square/tb-01-solve-sealed-square/plan.md)
- [Issue 04: Fluent Seal Builder Quad](./issues/04-seal-builder/issue.md)
  - [TB-93: Fluent Seal Builder](./issues/04-seal-builder/tb-01-seal-builder/plan.md)
- [Issue 05: Magic Square Matrix Multiplier Quad](./issues/05-matrix-multiplier/issue.md)
  - [TB-94: Magic Square Matrix Multiplier](./issues/05-matrix-multiplier/tb-01-matrix-multiplier/plan.md)
- [Issue 06: Magic Square Barrel Export](./issues/06-magic-square-barrel/issue.md)
  - [TB-95: Magic Square Barrel Export](./issues/06-magic-square-barrel/tb-01-magic-square-barrel/plan.md)
