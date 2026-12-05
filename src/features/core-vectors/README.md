# Core Vectors Feature (`src/features/core-vectors/`)

## 1. Domain Context & Mathematical Foundations
The `core-vectors` feature defines the algebraic and geometric primitives representing ancient cipher texts within the `@geometry/matrix-sdk` deciphering engine (Steps 1–5: Ingestion & Normalization).

### Mathematical Invariants
1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:**
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   Every modular shift and matrix mapping strictly guarantees non-negative residue classes.
2. **Directional Symmetry:**
   Semitic Hebrew orthography operates right-to-left ($\text{RTL}$), inverting Cartesian row coordinates $\mathbf{w}_{\text{Hebrew}} = \text{reverse}(\mathbf{w}_{\text{Cartesian}})$. Greek Milesian ordering preserves direct Cartesian coordinates.
3. **Immutability:**
   All domain entities (`CipherWord`, `WordGroup`, `Phrase`, `Grid`) encapsulate deep-frozen numeric vectors and matrices. Zero runtime mutations occur.

## 2. File Organization (Curry-Howard Isomorphism)
- `core-vectors.models.ts`: Pure TypeScript types, interfaces, and algebraic data types. Zero runtime code, zero imports.
- `core-vectors.schema.ts`: Strict Zod validation schemas defining data entering and exiting boundaries. Zero business logic.
- `core-vectors.service.ts`: Pure functional implementations and 2D Dual-Grapheme Matrix visualizer (`renderDualGraphemeMatrix`).
- `core-vectors.spec.ts`: Empirical proof test suite verifying Ring $\mathbb{Z}/22\mathbb{Z}$ invariance, transformations, and schema safety.

## 3. Terminal Visualizer: 2D Dual-Grapheme Matrix
Provides box-drawn visualization pairing Cartesian coordinate `[r, c]`, Hebrew glyph, and numerical gematria value without arrow clutter.
