# Magic Square Multiplication & D4 Symmetries Migration

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Lifecycle Position:** Phase 14 (D4 Dihedral Group Actions & Inversion)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

---

## 1. Domain Vocabulary & Mathematical Invariants

The **Magic Square Multiplication & D4 Symmetries** component operates at Phase 14 of the 50-step deciphering lifecycle, formalizing planetary projection operators, dihedral symmetries, and residue matrix decryption:

1. **Dihedral Group $D_4$ Planar Symmetry Orbit (Order 8):**
   Transforms an $N \times N$ planar grid across all 8 isometries of the square:
   - **$R_0$ (Identity, 0°):** $(r, c) \mapsto (r, c)$
   - **$R_{90}$ (Quarter Turn Clockwise, 90°):** $(r, c) \mapsto (c, N - 1 - r)$
   - **$R_{180}$ (Half Turn / Inversion, 180°):** $(r, c) \mapsto (N - 1 - r, N - 1 - c)$
   - **$R_{270}$ (Three-Quarter Turn Clockwise, 270°):** $(r, c) \mapsto (N - 1 - c, r)$
   - **$FV$ (Vertical Reflection):** $(r, c) \mapsto (N - 1 - r, c)$ (flip across horizontal midline)
   - **$FH$ (Horizontal Reflection):** $(r, c) \mapsto (r, N - 1 - c)$ (flip across vertical midline)
   - **$T$ (Transpose):** $(r, c) \mapsto (c, r)$ (flip across main diagonal)
   - **$FA$ (Anti-Diagonal Reflection):** $(r, c) \mapsto (N - 1 - c, N - 1 - r)$

2. **Group Algebra & Cayley Properties:**
   - **Closure:** For all $A, B \in D_4$, $A \circ B \in D_4$.
   - **Identity:** $R_0 \circ S = S \circ R_0 = S$.
   - **Inversion:** Every element $S$ has an inverse $S^{-1} \in D_4$ such that $S \circ S^{-1} = R_0$. Rotations invert cyclically ($R_{90}^{-1} = R_{270}$), while reflections are self-inverse ($FV^2 = FH^2 = T^2 = FA^2 = R_0$).
   - **Non-Commutativity:** Dihedral composition is non-abelian ($R_{90} \circ FV \ne FV \circ R_{90}$).

3. **Planetary & Harmonic Magic Square Archetypes:**
   - **Harmonic-33 (Order 4):** $M = 33$, $\det = 10,857$, $\det \equiv 1 \pmod{23}$ in $\text{SL}_4(\mathbb{F}_{23})$.
   - **Jupiter-34 (Order 4, Agrippa/Dürer):** $M = 34$, $\det = 0$ (singular projection operator).
   - **Saturn-15 (Order 3, Lo Shu):** $M = 15$, $\det = 360$.

4. **Modular Matrix Multiplication over Residue Ring $\mathbb{Z}/m\mathbb{Z}$:**
   $$C = (A \cdot B) \pmod m$$
   Euclidean safe reduction ensures closure:
   $$c_{i, j} = \left(\left(\sum_k a_{i, k} b_{k, j} \pmod m\right) + m\right) \pmod m \in [0, m - 1]$$

5. **Decryption Operator via Magic Square:**
   - Left multiplication: $C \equiv (S \cdot M) \pmod m$
   - Right multiplication: $C \equiv (M \cdot S) \pmod m$
   - Bijective alphabet mapping into the 22-letter standard Semitic Hebrew alphabet.

6. **Monorepo Core Algebraic Invariants:**
   - **Grand Total Sum:** $\Sigma = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
   - **Corner Diagonal Coupling:** $M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
   - **Anti-Diagonal Trace:** $\text{AntiTr}(M) = \sum_{i=0}^{N-1} M_{i, N-1-i} = 92$
   - **Main Diagonal Trace:** $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i} = 1720$
   - **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Reduction:**
     $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$

---

## 2. The Curry-Howard File Roles

- `d4-symmetries.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `d4-symmetries.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `d4-symmetries.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `d4-symmetries.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

---

## 3. DevEx System Inspection

The `MagicSquareD4System` entity provides standard DevEx inspection methods:
- `.toString()`: Compact human-readable summary of the square, constant, determinant, and symmetry orbit.
- `.toJSON()`: Serialized object representing the complete 8-variant symmetry orbit.
- `.toDebugTable()`: Formatted ASCII/Markdown table detailing each symmetry operation, determinant, and magic constant validity.
- `.decrypt(messageMatrix, options)`: Decrypts message grids using the base key matrix.
- `.verifyInvariants()`: Verifies matrix against monorepo master constants (3916, 1690, 1720, 92).

```typescript
import { createMagicSquareD4System } from "./d4-symmetries.service.ts";

const system = createMagicSquareD4System({ type: "harmonic-33" });
console.log(system.toDebugTable());
```
