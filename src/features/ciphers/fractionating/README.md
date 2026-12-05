# Feature: Fractionating & Coordinate Ciphers (Paradigm 6)

## 1. Domain Specification & Overview
Implements fractionating and coordinate ciphers under the Curry-Howard Isomorphism:
1. **Tabular Coordinate Projection (Polybius Square)**:
   - Bijective Cartesian mapping of alphabet scalar space to a 2D discrete grid $\mathcal{G} \in \mathcal{M}_{R \times C}$.
   - Linearized coordinate decomposition $[r_0, c_0, r_1, c_1, \dots]$.
2. **2D Fractionated Coordinate Split (Bifid Cipher)**:
   - Delastelle fractionation: projects characters to row/col coordinates, partitions coordinates into period blocks, transposes them horizontally, and recombines into ciphertext symbols.
3. **3D Fractionated Coordinate Split (Trifid Cipher)**:
   - Delastelle 3D generalization: maps symbols to $(l_i, r_i, c_i)$ within a $3 \times 3 \times 3$ cube tensor, transposes triad coordinate streams across period blocks, and recomposes ciphertext.
4. **Morse Homophonic Fractionation (Pollux Cipher)**:
   - Maps ternary Morse code symbols $\{\cdot, -, \times\}$ homophonically into partitioned decimal digit subsets.

## 2. Invariants & Rules
- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ / $\mathbb{Z}/27\mathbb{Z}$**: Euclidean safe modulo reduction.
- **Bijective Inversion**: All ciphers satisfy exact roundtrip decryption: $\text{decrypt}(\text{encrypt}(P)) \equiv P$.
- **Zero Suppression / Zero Any**: Strict TypeScript types.
