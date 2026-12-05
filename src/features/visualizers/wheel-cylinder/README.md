# Wheel Cylinder Visualizers & Rotor Optics (TB-170, TB-171 & TB-172)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.  
> **Lifecycle Position:** Step 35 (M-94 Spindle Axle Optics & Hagelin Pin-Wheel Drum Engagement)

---

## 1. Square Radial Wheel Cipher Renderer (TB-170)

In terminal graphics, circular dials ($S^1$) distort character spacing and aspect ratio. Because the circle is homeomorphic to the perimeter boundary of a 2D rectangle ($\partial \square$), the 22-letter Classical Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$ is mapped around the perimeter of a $5 \times 8$ matrix:
$$2(R + C) - 4 = 2(5 + 8) - 4 = 26 - 4 = 22 \text{ cells}$$

### Architectural & Geometric Invariants
1. **Perimeter Rim (22 cells):** Continuous closed clockwise loop across sectors $0 \dots 21$.
   - **North Edge:** Rows 0, Cols 0..7 (8 sectors: 0..7).
   - **East Edge:** Rows 1..3, Col 7 (3 sectors: 8..10).
   - **South Edge:** Row 4, Cols 7..0 (8 sectors: 11..18).
   - **West Edge:** Rows 3..1, Col 0 (3 sectors: 19..21).
2. **Geometric Corners:** 4 vertices at sectors 0 `[0, 0]`, 7 `[0, 7]`, 11 `[4, 7]`, 18 `[4, 0]`.
3. **Interior Core ($3 \times 6 = 18$ cells):** The mechanical Spindle Axle Bore & Rotor Bearing Hub.
4. **Active Read Contact:** Highlighted in Vivid Electric Cyan Fill (`#082F49` bg, `#38BDF8` fg).
5. **Stepping Dynamics:** Advancing the rotor by offset $\delta \in \mathbb{Z}$ shifts letters clockwise along the perimeter:
   $$\text{sectorIndex} = (s - \delta) \pmod{22}$$
   Preserving Euclidean reduction: `((n % 22) + 22) % 22`.

---

## 2. Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands (TB-171)

The Jefferson Wheel Cipher (standardized as U.S. Army M-94) is a mechanical polyalphabetic rotor cipher mounted on a horizontal central spindle axle. $M$ physical disks each bear a distinct rim permutation of the alphabet ring $\mathbb{Z}/22\mathbb{Z}$.

### Mechanical & Visual Invariants
1. **Horizontal Spindle Axle:** Bearings/collars `[AXLE-L]`, `[AXLE-R]`, and central axle shaft `[AXLE-CORE]` mounting $M$ disks side by side.
2. **Plain Guide Line (Cyan Band):** Reference alignment row where plaintext letters $p_j$ are aligned across all disks. Highlighted in **Vivid Electric Cyan** (`#082F49` bg, `#38BDF8` fg, bold) with `▶ PLAIN (Cyan)`.
3. **Cipher Offset Line (Magenta Band):** Row at uniform angular offset $\delta \in \mathbb{Z}/22\mathbb{Z}$ along the cylinder circumference where ciphertext letters $c_j$ are read. Highlighted in **Vivid Magenta** (`#4A044E` bg, `#F472B6` fg, bold) with `★ CIPHER (+δ Mag)`.
4. **Ambient Disk Rows:** Contextual circumferential rows rendered in muted slate (`#0F172A` bg, `#94A3B8` fg).
5. **Rotational Invariants & Decryption:**
   - Encryption transformation: $c_j = \pi_j((\pi_j^{-1}(p_j) + \delta) \pmod{22})$.
   - Decryption inversion: $p_j = \pi_j((\pi_j^{-1}(c_j) - \delta) \pmod{22})$.
   - Euclidean reduction guaranteed: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$.

---

## 3. Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table (TB-172)

The Hagelin M-209 (C-38) is a portable tactical mechanical cipher machine utilizing a bank of coprime pin wheels that interact with sliding lugs on a rotating cylindrical drum cage.

### Mechanical & Visual Invariants
1. **Coprime Pin-Wheel Bank:** 6 wheels of standard periods `[26, 25, 23, 21, 19, 17]`. Each pin has an active (`●`) or inactive (`○`) state.
2. **Rotating Cylindrical Drum:** 27 movable lug bars. Each bar carries sliding lugs aligned with specific wheel positions.
3. **Bar Actuation:** A bar is actuated if and only if at least one installed lug encounters an active pin on its corresponding wheel at current rotation:
   $$\text{Actuated}(b) \iff \exists w \in \text{lugs}(b) \text{ s.t. } \text{pin}_{w, p_w} = \text{active}$$
4. **Keystream Displacement:** Total actuated bars count $s_t = \sum_{b=0}^{26} \mathbb{I}(\text{Actuated}(b)) \in [0, 27]$.
5. **Reciprocal Beaufort Involution:**
   - Encryption: $c_t \equiv (s_t - p_t) \pmod{22}$
   - Decryption: $p_t \equiv (s_t - c_t) \pmod{22}$
   - Involutory property guarantees self-inverting decipherment with identical initial wheel positions.
6. **24-Bit TrueColor Visual Matrix:**
   - **Engaged Lug (`⚡`):** Vivid Emerald (`#064E3B` bg, `#10B981` fg, bold).
   - **Unengaged Lug (`L`):** Electric Cyan (`#082F49` bg, `#38BDF8` fg).
   - **Empty Slot (`·`):** Muted Slate (`#0F172A` bg, `#334155` fg).
   - **Actuated Bar Indicator (`▶ ACT`):** Vivid Amber (`#451A03` bg, `#F59E0B` fg, bold).

---

## 4. The Curry-Howard File Roles

| File | Curry-Howard Role | Description |
| :--- | :--- | :--- |
| `square-radial-wheel.models.ts` | The Axioms | Pure TypeScript domain types for 5x8 radial wheel. |
| `square-radial-wheel.schema.ts` | The I/O Propositions | Strict Effect validation schemas for radial wheel options. |
| `square-radial-wheel.service.ts` | The Constructive Proof | Pure deterministic logic for 22-sector perimeter wheel. |
| `square-radial-wheel.spec.ts` | The Empirical Proofs | Colocated unit and integration test suite for radial wheel. |
| `jefferson-spindle.models.ts` | The Axioms | Pure TypeScript types for multi-disk spindle cylinder. |
| `jefferson-spindle.schema.ts` | The I/O Propositions | Strict Effect validation schemas for Jefferson Spindle. |
| `jefferson-spindle.service.ts` | The Constructive Proof | Pure deterministic logic for horizontal multi-disk cylinder. |
| `jefferson-spindle.spec.ts` | The Empirical Proofs | Colocated BDD test suite for Jefferson Spindle. |
| `hagelin-pin-drum.models.ts` | The Axioms | Pure TypeScript domain types for Hagelin pin-drum table. |
| `hagelin-pin-drum.schema.ts` | The I/O Propositions | Strict Effect validation schemas for Hagelin options. |
| `hagelin-pin-drum.service.ts` | The Constructive Proof | Pure deterministic logic for M-209 pin bank & drum table. |
| `hagelin-pin-drum.spec.ts` | The Empirical Proofs | Colocated BDD test suite for Hagelin pin-drum table. |

---

## 5. Mandatory DevEx Inspection Methods

All visualizer output objects and inspection reports implement:
- `.toString()`: Terminal-formatted ANSI representation.
- `.toJSON()`: Clean structured JSON payload.
- `.toDebugTable()`: Multi-column ASCII table for terminal inspection.
