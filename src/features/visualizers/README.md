# Advanced 24-Bit TrueColor Visualizers & Work Isolation

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.  
> **Tracer Bullets:** TB-168 (Word Trajectory Optics), TB-169 (Luminance Work Isolation), TB-173 (Playfair & Hill Block Ciphers), TB-174 (Magic Square CSP Visualizer) & TB-175 (3D Cube Slices & 4D Tesseract Temple Partition Visualizers)  
> **Lifecycle Step:** Step 33 (Polygraphic Block Cipher Geometry), Step 40 (Magic Square Transposition), Step 44–45 (Dual-Seal Geometry & Invariant Projections) & Step 49 (Visual Work Isolation)  

---

## 1. Domain Vocabulary & Mathematical Specifications

### 1.1 Arrow-Free Color Trajectory Renderer (TB-168)
Eliminates visual clutter from ASCII arrows (`▲`, `▼`, `──►`, `┌───┘`, `◄───`) by replacing path directionality with 24-bit TrueColor progression and circled step badges:
- **Start Cell ($\text{Step } 1$):** **Emerald Green Fill** (`#065F46` bg, `#FFFFFF` bold fg) + `①`.
- **Path Body ($\text{Step } 2 \dots N-1$):** **Deep Mint Fill** (`#047857` bg, `#F0FDF4` fg) + `②`, `③`...
- **Terminal Cell ($\text{Step } N$):** **Teal/Jade Fill** (`#0F766E` bg, `#F8FAFC` bold fg) + terminal circled badge.
- **Cross-Word Intersections:** **Royal Violet Fill** (`#4C1D95` bg, `#E9D5FF` bold fg) + `✦`.

### 1.2 Luminance-Driven Work Isolation (TB-169)
Focuses cognitive attention on active sub-matrices or hypotheses while preserving peripheral matrix context:
- **Active Spotlight:** 100% saturation and vivid contrast (`#000000` bg, `#FFFFFF` fg) + `●`.
- **Dimmed Slate Context:** 30% muted luminance (`#090D16` bg, `#334155` fg) + `·`.
- **Keystone Cross Halo:** Warm Amber Gold (`#78350F` bg, `#FDE68A` fg) + `☩` at canonical coordinate `[1, 2]`.
- **Inner Sanctuary Throne:** Celestial Blue (`#1E3A8A` bg, `#93C5FD` fg) + `⛯` for the 4-cell consecrated core (`[1,1], [1,2], [2,1], [2,2]`).

### 1.3 Playfair Rectangle Corner Swap Visualizer (TB-173)
Visualizes geometric polygraphic digram substitution on 2D grids ($R \times C$):
- **Rectangle Rule ($r_1 \ne r_2, c_1 \ne c_2$):** Swaps opposite columns $C_1 = (r_1, c_2), C_2 = (r_2, c_1)$, highlighting the 4 rectangle corners with 24-bit TrueColor accents and enclosing box.
- **Same-Row Rule ($r_1 = r_2$):** Cyclic horizontal shift $((c \pm 1) \pmod C + C) \pmod C$.
- **Same-Column Rule ($c_1 = c_2$):** Cyclic vertical shift $((r \pm 1) \pmod R + R) \pmod R$.

### 1.4 Hill Modular Dot-Product Visualizer (TB-173)
Visualizes linear algebraic block transformation over modular quotient rings $\mathbb{Z}/m\mathbb{Z}$:
$$\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$$
- Decomposes each output dimension $j \in [0, n - 1]$ into component products $p_i \cdot K_{i,j}$, summation, and Euclidean modular reduction.
- TrueColor terminal layout spotlights the active dot-product column $j$ and maps residues to alphabet glyphs.

### 1.5 Magic Square Step Fill & CSP Backtracking State Visualizer (TB-174)
Visualizes sequential step filling and constraint satisfaction search state over magic squares of order $N \ge 3$:
- **Fixed Sacred Seals (`locked`):** Amber Gold fill (`#78350F` bg, `#FDE68A` bold fg) + `🔒`.
- **Assigned Cells (`valid`):** Emerald Green fill (`#065F46` bg, `#A7F3D0` bold fg) + `✓`.
- **Active Step Cell (`spotlight`):** Royal Blue Spotlight (`#1E3A8A` bg, `#93C5FD` bold fg) + `▶`.
- **Backtracked / Pruned Dead-Ends:** Crimson Red fill (`#991B1B` bg, `#FEE2E2` bold fg) + `✗`.
- **Unassigned Cells (`open`):** Dark Slate Dimmed fill (`#0F172A` bg, `#64748B` dim fg) + `·`.
- **Constraint Line Evaluation ($2N + 2$ lines):** Evaluates row sums, column sums, main diagonal, and anti-diagonal against target magic constant $S$ and evaluates Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean residues.

### 1.6 3D Cube Slices & 4D Tesseract Temple Partition Visualizers (TB-175)
Visualizes the Dual-Geometric Seal projections of Revelation 22:21:
- **Line 1: 3D Cube of Grace ($3 \times 3 \times 3 = 27$ nodes):**
  - Evaluates 3 layer slices ($Z = 0, 1, 2$) with individual layer sums: $L_0 = 1689, L_1 = 1218, L_2 = 2150 \implies \Sigma = 5057$.
  - Centroid cell at $(1, 1, 1)$: Sunburst Gold fill (`#B45309` bg, `#FEF08A` bold fg) + `◉` representing Greek 'Ο' (Omicron = 70).
  - 4 Space Diagonals passing through centroid $(1, 1, 1)$: Deep Cyan fill (`#0E7490` bg, `#CFFAFE` fg) + `◈` summing to 478, 371, 970, 540.
- **Line 2: 4D Tesseract Temple Partition ($\mathcal{Q}_4$, 16 vertices):**
  - **Inner Sanctuary (Throne Room / Holy of Holies):** 4 central cells ($[(1,1), (1,2), (2,1), (2,2)]$) with Celestial Blue fill (`#1E3A8A` bg, `#93C5FD` bold fg) + `⛯`. Raw sum $122$, Keter transfer $+620 \to$ consecrated $742$ (or Paschal Lamb $153$ `הַפֶּסַח`). Centroid $(0, 0, 0, 0)$.
  - **Outer Wall (12 Perimeter Gates):** 12 boundary cells with Amber Gold fill (`#78350F` bg, `#FDE68A` bold fg) + `☩`. Raw sum $3794$, Keter transfer $-620 \to$ consecrated $3174$ (or Paschal balance $3763$). Centroid $(0, 0, 0, 0)$.
  - **Keystone Tav:** Coordinate $(0, 2)$ with Royal Purple fill (`#581C87` bg, `#E9D5FF` bold fg) + `ת` (value 400).
  - **8 Cubic Hyper-Facets of $\mathcal{Q}_4$:** Boundary 3-cells $W^-, W^+, Z^-, Z^+, Y^-, Y^+, X^-, X^+$, each comprising 8 vertices.
  - **Combined Invariant Energy Sum:** $5057 (\text{Line 1}) + 3916 (\text{Line 2}) = 8973$.

### 1.7 Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Reduction
All coordinate toroidal wrapping and modular arithmetic operations strictly follow Euclidean reduction:
$$\text{mod}_{M}(n) = ((n \pmod{M}) + M) \pmod{M} \in [0, M - 1]$$

---

## 2. File Organization (Curry-Howard Architectural Archetype)

### Trajectory Rendering (TB-168)
- `render-word-trajectory.models.ts`: Pure TypeScript domain interfaces (The Axioms).
- `render-word-trajectory.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `render-word-trajectory.service.ts`: Deterministic trajectory layout and ANSI TrueColor formatting (The Constructive Proof).
- `render-word-trajectory.spec.ts`: Colocated outside-in BDD unit test suite (The Empirical Proofs).

### Work Isolation (TB-169)
- `render-work-isolation.models.ts`: Pure TypeScript domain interfaces (The Axioms).
- `render-work-isolation.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `render-work-isolation.service.ts`: Luminance-driven selective work isolation (The Constructive Proof).
- `render-work-isolation.spec.ts`: Colocated outside-in BDD unit test suite (The Empirical Proofs).

### Block Cipher Visualizers (TB-173)
- `render-block-ciphers.models.ts`: Pure TypeScript domain interfaces (The Axioms).
- `render-block-ciphers.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `render-block-ciphers.service.ts`: Playfair corner swap & Hill dot-product TrueColor visualizers (The Constructive Proof).
- `render-block-ciphers.spec.ts`: Colocated outside-in BDD unit test suite (The Empirical Proofs).

### Magic Square CSP Visualizer (TB-174)
- `render-magic-square-csp.models.ts`: Pure TypeScript domain interfaces (The Axioms).
- `render-magic-square-csp.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `render-magic-square-csp.service.ts`: Magic Square step fill & CSP backtracking state visualizer (The Constructive Proof).
- `render-magic-square-csp.spec.ts`: Colocated outside-in BDD unit test suite (The Empirical Proofs).

### 3D Cube Slices & 4D Tesseract Temple Partition Visualizers (TB-175)
- `render-seal-projections.models.ts`: Pure TypeScript domain interfaces (The Axioms).
- `render-seal-projections.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `render-seal-projections.service.ts`: 3D Cube slices & 4D Tesseract Temple partition TrueColor visualizer (The Constructive Proof).
- `render-seal-projections.spec.ts`: Colocated outside-in BDD unit test suite (The Empirical Proofs).

---

## 3. Mandatory TSDoc Standard
Every public function, interface, and constant satisfies:
1. Mathematical algorithm and Euclidean modulo formula.
2. Time and space complexity ($O(N)$, $O(R \times C)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
