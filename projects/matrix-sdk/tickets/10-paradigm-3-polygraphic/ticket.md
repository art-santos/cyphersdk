# TICKET-10: Paradigm 3 — Polygraphic & Linear Matrix Block Ciphers

## Epic & Target Package
- **Epic:** Phase 10 — Paradigm 3: Polygraphic & Linear Matrix Block Ciphers
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 10, Tasks 10.1 - 10.4)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-40, TB-41, TB-42, TB-43)

## Bounded Scope & Objectives
Implement the foundational polygraphic and linear matrix block ciphers named strictly by their mechanical and geometric operations in Steps 31–35 of the 50-step deciphering lifecycle. Polygraphic ciphers encrypt blocks of characters simultaneously (digrams $2$-tuples, trigrams $3$-tuples, or $n$-dimensional vectors), defeating single-letter frequency analysis. The four systems include the classic Playfair single-grid rectangle substitution, the Two-Square dual-grid digram substitution, the Four-Square quad-grid symmetrical digram substitution, and Lester Hill's linear matrix multiplication block cipher over finite rings $\mathbb{Z}/m\mathbb{Z}$ (`((n % 22) + 22) % 22`).

### Key Deliverables:
1. **Digram Rectangle Substitution (Playfair) (TB-40):** `digramRectangleSubstitution` implementing $5 \times 5$ grid geometric substitution (same row shift, same column shift, rectangle opposite corners) with digram splitting and padding rules.
2. **Dual Grid Digram Substitution (Two-Square) (TB-41):** `dualGridDigramSubstitution` implementing horizontal/vertical dual-matrix digram mapping with rectangle corner projections.
3. **Quad Grid Digram Substitution (Four-Square) (TB-42):** `quadGridDigramSubstitution` implementing symmetrical $2 \times 2$ grid array digram substitution without row/column collision degenerate cases.
4. **Modular Matrix Multiplication Block Cipher (Hill Cipher) (TB-43):** `modularMatrixMultiplication` implementing $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$ with matrix invertibility check $\gcd(\det(K), m) = 1$, adjugate modular matrix inverse calculation, and linear block encryption/decryption.

## Target File Paths (FaaC Quads)
- `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.types.ts`
- `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`
- `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.ts`
- `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/index.ts`
- `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.types.ts`
- `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`
- `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.ts`
- `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/index.ts`
- `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.types.ts`
- `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`
- `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.ts`
- `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/index.ts`
- `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.types.ts`
- `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`
- `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.ts`
- `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/index.ts`

## Acceptance Criteria
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ and Ring $\mathbb{Z}/26\mathbb{Z}$ modulo arithmetic across all matrix operations.
- [ ] Digram preprocessors handle duplicate consecutive letters and odd message lengths with configurable padding letters.
- [ ] Playfair row, column, and corner geometric transformations reverse exactly upon decryption.
- [ ] Two-Square and Four-Square multi-grid substitutions operate symmetrically.
- [ ] Hill cipher validates that matrix determinant satisfies $\gcd(\det(K), m) = 1$, throwing `SingularMatrixError` if non-invertible.
- [ ] Exact roundtrip decryption for all 4 cipher quads: $\text{decrypt}(\text{encrypt}(\text{msg})) === \text{msg}$.
- [ ] Zero `: any`, zero `@ts-ignore`, and clean compilation under `bun x tsc -p ./geometry/tsconfig.json --noEmit`.

## Reviewing Skills
- `bdd-specification` (Geometric and matrix algebraic invariants)
- `curry-howard` (Matrix and grid contract schemas)
- `clean-architecture` (Polygraphic block cipher abstractions)

## Generated Issues (Red-Green Cycles)
- [Issue 01: TB-40 Digram Rectangle Substitution Quad](./issues/01-digram-rectangle/issue.md)
  - [TB-01: Digram Rectangle Substitution Quad](./issues/01-digram-rectangle/tb-01-digram-rectangle/plan.md)
- [Issue 02: TB-41 Dual Grid Digram Substitution Quad](./issues/02-dual-grid-digram/issue.md)
  - [TB-01: Dual Grid Digram Substitution Quad](./issues/02-dual-grid-digram/tb-01-dual-grid-digram/plan.md)
- [Issue 03: TB-42 Quad Grid Digram Substitution Quad](./issues/03-quad-grid-digram/issue.md)
  - [TB-01: Quad Grid Digram Substitution Quad](./issues/03-quad-grid-digram/tb-01-quad-grid-digram/plan.md)
- [Issue 04: TB-43 Modular Matrix Multiplication Block Cipher Quad](./issues/04-modular-matrix-cipher/issue.md)
  - [TB-01: Modular Matrix Multiplication Block Cipher Quad](./issues/04-modular-matrix-cipher/tb-01-modular-matrix-cipher/plan.md)
