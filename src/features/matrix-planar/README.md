# Matrix Planar & Tensor Engine Migration (matrix-2d & matrix-engine)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## Domain Overview
Defines and executes the mathematical and algorithmic proofs for Matrix Planar & Tensor Engine Migration (unifying `matrix-2d` and `matrix-engine`).
Operates at **Steps 11–18 (Matrix Optics & Planar Transformations)** in the 50-step deciphering lifecycle.

## Mathematical Invariants
1. **Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Reduction:**
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
2. **Universal Linguistic Matrix Model (ULMM):**
   - Characters are $1 \times 1$ scalar matrices: $c \in \mathcal{M}_{1 \times 1}(\Sigma)$.
   - Sequences of length $L = d^2$ embed isometrically into 2D planar square matrices $M \in \mathcal{M}_{d \times d}(\Sigma)$ (canonical $d=4$ for 16-character versicles).
   - Sequences of length $L = d^3$ embed into rank-3 spatial tensors $\mathcal{T} \in \Sigma^{d \times d \times d}$ (canonical $d=3$ for 27-character passages).
   - All other lengths form irregular lattices (`LatticeOdd`).
3. **Linear Algebra & Tensor Engine:**
   - Bilinear form sum: $\mathbf{1}^T \cdot M \cdot \mathbf{1}$.
   - Trace operator: $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i}$.
   - Anti-trace operator: $\text{AntiTr}(M) = \text{Tr}(M \cdot J) = \sum_{i=0}^{N-1} M_{i, N-1-i}$.
   - Permutation exchange: Reflection along axes via exchange involution matrix $J$.
   - Modular matrix multiplication & inverse: $M^{-1} = (\det(M)^{-1} \cdot \text{adj}(M)) \pmod m$.

## The Curry-Howard File Roles
- `matrix-planar.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `matrix-planar.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `matrix-planar.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `matrix-planar.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

## DevEx Inspection
The `PlanarTensor` entity provides terminal-ready debugging and serialization:
- `.toString()`: ASCII grid representation.
- `.toJSON()`: Deep-frozen 2D array representation.
- `.toDebugTable()`: Formatted ASCII inspection table with dimensions, trace, antitrace, corner sum, and grand total.
