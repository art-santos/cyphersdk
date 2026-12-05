# Type-Level Regression Tests (expectTypeOf & Typecheck Gates)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## Domain Overview
Defines and executes the mathematical and algorithmic proofs for Type-Level Regression Tests (expectTypeOf & Typecheck Gates).

Ensures nominal brand isolation across all domain integers and matrix coordinates (`RingOrdinal`, `GematriaValue`, `MatrixDimension`, `GridCoord`, `DeterminantResidue`), provides compile-time and runtime type assertion helpers (`expectTypeOf`), and verifies adherence to the 2026 Curry-Howard TyDD standard.

## Nominal Brand Specifications
1. `RingOrdinal`: Elements of Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ bounded in $[0, 21]$.
2. `GematriaValue`: Non-negative integers ($v \ge 0$) representing Hebrew gematria or Greek isopsephy.
3. `MatrixDimension`: Spatial dimensions ($d \ge 1$) for matrix rows and columns.
4. `GridCoord`: Cartesian coordinates in $[0, 3]$ for 4x4 matrix cipher cells.
5. `DeterminantResidue`: Modular determinants in $[0, 21]$ under Ring $\mathbb{Z}/22\mathbb{Z}$.

## Mathematical Invariants
All modular calculations strictly conserve the canonical matrix invariants over Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
- **Euclidean Modulo Reduction:** $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$
- **Grand Total Sum:** $\Sigma = \sum_{i,j} M_{i,j} = 3916 \equiv 0 \pmod{22}$ ($44 \times F_{11} = T_{88}$)
- **Corner Diagonal Coupling:** $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690 \equiv 18 \pmod{22}$
- **Anti-Diagonal Trace:** $\text{AntiTr}(M) = 92 \equiv 4 \pmod{22}$
- **Main Diagonal Trace:** $\text{Tr}(M) = 1720 \equiv 4 \pmod{22}$

## The Curry-Howard File Roles
- `brand-types.models.ts`: Pure TypeScript domain interfaces and phantom brand symbols (The Axioms). Zero runtime code.
- `brand-types.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `brand-types.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `brand-types.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

## Mandatory TSDoc Standard
Every public function, interface, and class includes comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\mathbb{Z}/22\mathbb{Z}$ formula.
2. Time and space complexity ($O(1)$, $O(N)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
