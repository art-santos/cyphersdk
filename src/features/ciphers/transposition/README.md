# Feature: Transposition & Geometric Matrix Rearrangements (Paradigm 7)

## 1. Domain Specification & Overview
Implements classical geometric transposition ciphers under the Curry-Howard Isomorphism:
1. **Cylinder Helical Transposition (Spartan Scytale)**:
   - Longitudinal row-by-row write across a cylinder of diameter $d$, helical column-by-column unwrap.
2. **Columnar Matrix Permutation (Single Columnar Transposition)**:
   - Row-by-row entry into an $R \times W$ grid, readout according to stable key rank sorting.
3. **Turning Grille Mask Rotation (Cardan / Fleissner Grille)**:
   - Square grid of even size $S = 2N$ with $N^2$ aperture cutouts rotated through four $90^\circ$ angles.

## 2. Invariants & Rules
- **Ring $\mathbb{Z}/22\mathbb{Z}$**: Euclidean safe modulo reduction.
- **Bijective Conservation**: The multiset of character frequencies is strictly conserved under transposition.
- **Inversion Roundtrip**: All algorithms satisfy exact roundtrip decryption: $\text{decrypt}(\text{encrypt}(P)) \equiv P$.
- **Zero Suppression / Zero Any**: Strict TypeScript types.
