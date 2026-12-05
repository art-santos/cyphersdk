# Temple Architecture & Keystone Subsystem (TB-178)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, Grand Total $\Sigma = 3916$, Keter Transfer = 620, Keystone Words Total = 4459.  
> **Standard:** Strict Feature-Based Colocation with Sub-Function Encapsulation (Zero barrel files, zero type-checking suppressions).

---

## 1. Domain Vocabulary & Architecture Overview

In the Universal Linguistic Matrix Model (ULMM), the 4x4 matrix representing Revelation 22:21 Line 2 is structurally partitioned into two orthogonal zones:
1. **The Outer Wall Perimeter (12 Gates of New Jerusalem, Rev 21:12-14):**
   - 12 perimeter cells with raw gematria sum $3794$.
   - Consecrated sum (after $-620$ Keter transfer): $3174$.
   - Anchors the outer liturgical phrase: **"מָרָן נָתַז נֶזֶם"** (*Maran Nitaz Nezem*, Gematria $1404$).
   - Clockwise gate traversal index $0 \dots 11$ starting at $(0, 0)$.

2. **The Inner Sanctuary Core (The Holy of Holies / Throne Room, Rev 22:1-4):**
   - 4 central cells $(1, 1), (1, 2), (2, 1), (2, 2)$ with raw gematria sum $122$.
   - Consecrated sum (after $+620$ Keter transfer): $742$.
   - Anchors the inner liturgical phrase: **"אַפָּא אֱמֶת וְאָמֵן"** (*Appa Emet ve-Amen*, Gematria $620 = \text{כתר}$ / Keter).

3. **Keystone Tav Apex $(0, 2)$:**
   - Holds the Hebrew letter Tav (ת) with Mispar Gadol value $400$.
   - Anchors 7 canonical covenant words with invariant total gematria sum $4459$:
     - **פתר** (680) - Knight's Leap Chevron
     - **מפת** (520) - Angle Ray
     - **פאת** (481) - Vertical Column 2
     - **נתז** (457) - Horizontal Row 0
     - **תרפא** (681) - Serpent Base U-Turn
     - **מתת** (840) - Serpent Upper Loop
     - **תת** (800) - Double Cell Reflector
   - Radiates a 16-cell vector directional field across the matrix geometry.

---

## 2. Mathematical Invariants & Ring $\mathbb{Z}/22\mathbb{Z}$ Laws

1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Reduction:**
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$

2. **Bilinear Idempotent Projector Decomposition:**
   $$\Sigma_{wall} = \mathbf{1}^T (M \odot \Pi_{wall}) \mathbf{1} = 3794$$
   $$\Sigma_{throne} = \mathbf{1}^T (M \odot \Pi_{throne}) \mathbf{1} = 122$$
   $$\Pi_{wall} + \Pi_{throne} = J_{4,4}, \quad \Pi_{wall} \odot \Pi_{throne} = 0_{4,4}$$

3. **Grand Invariant Conservation:**
   $$\text{Raw:} \quad 3794 + 122 = 3916$$
   $$\text{Consecrated:} \quad (3794 - 620) + (122 + 620) = 3174 + 742 = 3916$$

4. **Keystone Covenant Gematria Contraction:**
   $$\mathbf{1}^T \cdot \mathbf{g}_{words} = 680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459$$

---

## 3. The Curry-Howard File Roles

- **`temple-keystone.models.ts` (The Axioms):** Pure TypeScript interfaces (`MatrixCoordinate`, `TemplePartitionResult`, `KeystoneRadianceResult`, `TempleKeystoneSystem`). Zero runtime dependencies.
- **`temple-keystone.schema.ts` (The I/O Propositions):** Strict Effect validation schemas (`import { Schema } from "effect"`).
- **`temple-keystone.service.ts` (The Constructive Proof):** Pure deterministic business logic, mathematical algorithms, Ring $\mathbb{Z}/22\mathbb{Z}$ reductions, report generators, and DevEx inspection class (`TempleKeystoneSystemImpl`).
- **`temple-keystone.spec.ts` (The Empirical Proofs):** Outside-in BDD test suite asserting 10 scenarios with 100% green coverage.

---

## 4. Developer Experience (DevEx) & Inspection

```typescript
import { createTempleKeystoneSystem } from "./temple-keystone.service.ts";

const system = createTempleKeystoneSystem();

console.log(system.toString());
// "TempleKeystoneSystem(total=3916, invariant=3916, valid=true)"

console.log(system.toDebugTable());
// Outputs aligned ASCII verification table

console.log(system.formatTempleReport());
// Generates full Markdown decryptograph report
```
