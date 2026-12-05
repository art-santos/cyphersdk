# 2D Ray Tracing & Geometric Optics Migration (ray-tracing-2d)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.  
> **Lifecycle Position:** Steps 26–30 (Geometric Ray Extraction) in the 50-step deciphering lifecycle.  

---

## 1. Domain Overview
Defines and executes the formal mathematical and geometric optics proofs for 2D Ray Tracing over planar square matrices ($\mathcal{M}_{4 \times 4}(\Sigma)$).
Extracts linear, polygonal, serpent, and discrete geometric trajectories across decrypted and encrypted matrix layers, mapping trajectories to lexicon lemmata, semantic clusters, and Ring $\mathbb{Z}/22\mathbb{Z}$ conserved invariants.

---

## 2. Mathematical Invariants

1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Safe Reduction:**
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   Guarantees non-negative residue classes regardless of dividend sign.

2. **Euclidean Perfect Number $P_3 = 496$:**
   $$P_3 = 2^{5-1}(2^5 - 1) = 16 \times 31 = 496$$
   Column 1 bidirectional sum in the canonical decrypted layer is conserved at exactly 496.

3. **Planar Straight Rays ($N=4$):**
   - 8 Horizontals (4 LTR $\to$, 4 RTL $\leftarrow$)
   - 8 Verticals (4 TTB $\downarrow$, 4 BTT $\uparrow$)
   - 4 Primary Diagonals (2 Main $\searrow \nwarrow$, 2 Anti $\swarrow \nearrow$)
   - 16 Offset Diagonals (Length $\ge 2$ in both directions)
   - **Total Straight Rays:** Exactly 36 rays.

4. **Discrete Non-Collinear Triangle Geometry:**
   - 516 discrete triangles on a $4 \times 4$ integer lattice ($C(16, 3) - 44 \text{ collinear triplets} = 560 - 44 = 516$).
   - 6 directed paths per triangle (3 apex choices $\times$ 2 orientations) = **3,096 directed triangle paths**.

5. **Multi-Algorithm Ray Trajectory Ensemble:**
   $$\text{Total Trajectories} = 36 \text{ (Straight)} + 6 \text{ (Ribbons)} + 4 \text{ (Spirals)} + 8 \text{ (ELS)} + 4 \text{ (Diamonds)} + 3096 \text{ (Triangles)} = 3180 \text{ rays}$$

---

## 3. The Curry-Howard File Roles

- **`ray-tracing.models.ts` (The Axioms):**
  Pure TypeScript domain types and interfaces. Zero runtime code. Zero imports from runtime libraries.
- **`ray-tracing.schema.ts` (The I/O Propositions):**
  Strict Effect validation schemas (`@effect/schema`) for boundary ingress and egress validation.
- **`ray-tracing.service.ts` (The Constructive Proof):**
  Deterministic functional algorithms satisfying models, schemas, and empirical tests. Full TSDoc coverage.
- **`ray-tracing.spec.ts` (The Empirical Proofs):**
  Exhaustive BDD test suite asserting behavioral contracts, invariant conservation, and DevEx ergonomics.

---

## 4. DevEx Inspection Primitives
The `RayTraceCollection` provides inspection primitives for developer ergonomics:
- `.toString()`: Formatted collection summary with ray count and total gematria.
- `.toJSON()`: Serialized array of immutable `GeometricRay` records.
- `.toDebugTable()`: Aligned terminal-friendly ASCII/Markdown table displaying ID, Direction, Algorithm, Text, Gematria sum, and Ring $\mathbb{Z}/22\mathbb{Z}$ residue.
