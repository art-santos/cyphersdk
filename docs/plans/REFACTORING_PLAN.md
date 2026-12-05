# Component-Driven Architecture Refactoring Implementation Plan: The Matrix Multiplication Paradigm

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the entire Geometric Matrix Cipher codebase into a modular, Component-Driven Architecture where **every word, set of words, versicle, or passage is formalized as a Matrix**, and **all calculations, transformations, directional extractions, and evaluations are executed strictly through Matrix Multiplications**.

**Architecture:** Decompose all functionality into pure functional components under `geometry/src/`. A dedicated foundational namespace `geometry/src/matrix-engine/` implements the pure linear algebra primitives. Every domain (numerals, matrix-2d, ray-tracing, keystone, temple, phrases, cube-3d, tesseract-4d, colophon, hill-cipher) delegates its computations to these matrix multiplication operators. Every function resides in its own folder with `<fn>.types.ts` (Types modeled first), `<fn>.test.ts` (Tests modeled second), `<fn>.ts` (Pure implementation third), and `index.ts` (Barrel export fourth).

**Tech Stack:** TypeScript (strict mode, zero `: any`, zero `@ts-ignore`), Bun (`bun test`, `bun:sqlite`), Three.js, MathBox, SVG Vector XML.

---

## Global Constraints

- **Universal Linguistic Matrix Model (ULMM):**
  - Every single character is a $1 \times 1$ scalar matrix: $M \in \mathcal{M}_{1 \times 1}(\mathbb{Z})$.
  - Every word of length $L$ is a vector matrix: $\mathbf{w} \in \mathcal{M}_{1 \times L}(\mathbb{Z})$ (Row) or $\mathbf{v} \in \mathcal{M}_{L \times 1}(\mathbb{Z})$ (Column).
  - Every versicle (e.g. Line 2 or Colophon, 16 uncials) is a $4 \times 4$ matrix: $M \in \mathcal{M}_{4 \times 4}(\mathbb{Z})$.
  - Every passage (e.g. Line 1, 27 uncials) is a 3-tensor / matricized array: $\mathcal{T} \in \mathbb{Z}^{3 \times 3 \times 3}$.
  - Every 4D hypercube passage is a coordinate matrix: $V \in \mathcal{M}_{16 \times 4}(\{-1, +1\})$.
- **Strict Matrix Multiplication Law:**
  - Gematria sums: Bilinear forms ($\mathbf{w} \cdot \mathbf{1}$ or $\mathbf{1}^T M \mathbf{1}$).
  - Spatial reflections: Permutation matrix multiplications ($M \cdot J_4$ or $J_4 \cdot M$).
  - Diagonals: Trace operators ($\text{Tr}(M)$ and $\text{Tr}(M \cdot J_4)$).
  - Ray extraction: Linear selection matrices ($S_{\text{ray}} \cdot \text{vec}(M)$).
  - Temple partitions: Idempotent projector matrices ($M \odot \Pi_{\text{wall}}$ and $M \odot \Pi_{\text{throne}}$).
  - Atbash transposition: Affine matrix multiplication ($H_{\text{ord}} \equiv -G_{\text{ord}} \cdot J_4 + 23 \cdot \mathbf{1} \pmod{24}$).
  - 4D Hypercube rotations: $SO(4)$ orthogonal matrix multiplications ($V \cdot R_P(\theta)^T$).
- **Component Folder Triad:** Each component folder MUST contain strictly:
  1. `<function-name>.types.ts` (Model types first)
  2. `<function-name>.test.ts` (Model tests second)
  3. `<function-name>.ts` (Pure deterministic implementation)
  4. `index.ts` (Barrel re-export)
- **Zero-Defect Quality Gate:** Every task must pass `bun test` with 100% green status and `bun x tsc -p ./geometry/tsconfig.json --noEmit` with zero errors.

---

## Component Folder Layout Standard

```
geometry/src/<domain>/<function-name>/
├── <function-name>.types.ts   # 1. Type contracts (inputs, outputs, options)
├── <function-name>.test.ts    # 2. Exhaustive unit test suite (TDD)
├── <function-name>.ts         # 3. Pure deterministic implementation
└── index.ts                   # 4. Public export barrel
```

---

## Phase 1: Foundational Matrix Engine (`geometry/src/matrix-engine/`)

### Task 1.1: `matrix-multiply` Component
**Folder:** `geometry/src/matrix-engine/matrix-multiply/`
- [x] **Step 1: Model Types (`matrix-multiply.types.ts`)**
  - Define `Matrix2D<T> = readonly (readonly T[])[]`
  - Define `MatrixMultiplyParams { readonly a: Matrix2D<number>; readonly b: Matrix2D<number>; }`
- [x] **Step 2: Model Tests (`matrix-multiply.test.ts`)**
  - Test $4 \times 4$ multiplication $A \cdot B$.
  - Test rectangular dimensions $(r \times k) \cdot (k \times c) = r \times c$.
  - Test identity multiplication: $A \cdot I = A$.
  - Test dimension mismatch error.
- [x] **Step 3: Pure Implementation (`matrix-multiply.ts`)**
  - Deterministic dot-product multiplication.
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-engine/matrix-multiply`

### Task 1.2: `matrix-vector-multiply` Component
**Folder:** `geometry/src/matrix-engine/matrix-vector-multiply/`
- [x] **Step 1: Model Types (`matrix-vector-multiply.types.ts`)**
  - Define `MatrixVectorMultiplyParams { readonly matrix: Matrix2D<number>; readonly vector: readonly number[]; }`
- [x] **Step 2: Model Tests (`matrix-vector-multiply.test.ts`)**
  - Test $M \cdot \mathbf{v}$ and row-vector multiplication $\mathbf{v}^T \cdot M$.
- [x] **Step 3: Pure Implementation (`matrix-vector-multiply.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-engine/matrix-vector-multiply`

### Task 1.3: `bilinear-sum` Component (Grand Total Operator)
**Folder:** `geometry/src/matrix-engine/bilinear-sum/`
- [x] **Step 1: Model Types (`bilinear-sum.types.ts`)**
  - Define `BilinearSumParams { readonly matrix: Matrix2D<number>; readonly rowWeights?: readonly number[]; readonly colWeights?: readonly number[]; }`
- [x] **Step 2: Model Tests (`bilinear-sum.test.ts`)**
  - Test $\mathbf{1}^T M \mathbf{1}$ reproduces exact grand totals ($3916$ on $H$, $2459$ on $G$).
  - Test row sums: $M \cdot \mathbf{1}$.
  - Test column sums: $\mathbf{1}^T \cdot M$.
- [x] **Step 3: Pure Implementation (`bilinear-sum.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-engine/bilinear-sum`

### Task 1.4: `trace-operator` & `antitrace-operator` Components
**Folders:**
- `geometry/src/matrix-engine/trace-operator/`
- `geometry/src/matrix-engine/antitrace-operator/`
- [x] **Step 1: Model Types & Tests**
  - Test Main Diagonal Trace: $\text{Tr}(G) = \mathbf{1690}$, $\text{Tr}(H) = \mathbf{1720}$.
  - Test Anti-Diagonal Trace: $\text{AntiTr}(H) = \text{Tr}(H \cdot J_4) = \mathbf{92}$.
  - Test Anti-Diagonal Trace of $D$: $\text{AntiTr}(D) = \mathbf{1690}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-engine/trace-operator geometry/src/matrix-engine/antitrace-operator`

### Task 1.5: `permutation-exchange` Component ($J_n$ Operator)
**Folder:** `geometry/src/matrix-engine/permutation-exchange/`
- [x] **Step 1: Model Types (`permutation-exchange.types.ts`)**
  - Define `PermutationExchangeParams { readonly matrix: Matrix2D<number>; readonly axis: "horizontal" | "vertical" | "both"; }`
- [x] **Step 2: Model Tests (`permutation-exchange.test.ts`)**
  - Test horizontal reflection via $M \cdot J_4$.
  - Test vertical flip via $J_4 \cdot M$.
  - Test 180° rotation via $J_4 \cdot M \cdot J_4$.
  - Assert $J_4^2 = I_4$ and $\det(J_4) = +1$.
- [x] **Step 3: Pure Implementation (`permutation-exchange.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-engine/permutation-exchange`

### Task 1.6: `projection-slice` Component (Ray Selection Matrices)
**Folder:** `geometry/src/matrix-engine/projection-slice/`
- [x] **Step 1: Model Types (`projection-slice.types.ts`)**
  - Define `ProjectionSliceParams { readonly matrix: Matrix2D<number>; readonly coordinates: readonly (readonly [number, number])[]; }`
- [x] **Step 2: Model Tests (`projection-slice.test.ts`)**
  - Test extraction vector $\mathbf{v} = S \cdot \text{vec}(M)$.
  - Test sum $\mathbf{1}^T \cdot \mathbf{v}$.
  - Test ray extraction for `Maran` $(3,0 \to 3,2)$ and `Patar` $(2,2 \to 0,2 \to 3,1)$.
- [x] **Step 3: Pure Implementation (`projection-slice.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-engine/projection-slice`

### Task 1.7: `hadamard-product` Component (Element-wise Projectors)
**Folder:** `geometry/src/matrix-engine/hadamard-product/`
- [x] **Step 1: Model Types & Tests**
  - Test $A \odot B$ for idempotent Temple projectors $\Pi_{\text{wall}}$ and $\Pi_{\text{throne}}$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-engine/hadamard-product`

### Task 1.8: `modular-matrix-multiply` & `modular-matrix-inverse` Components
**Folders:**
- `geometry/src/matrix-engine/modular-matrix-multiply/`
- `geometry/src/matrix-engine/modular-matrix-inverse/`
- [x] **Step 1: Model Types & Tests**
  - Test $(A \cdot B) \pmod m$.
  - Test $M^{-1} \equiv (\det M)^{-1} \text{adj}(M) \pmod m$.
  - Test unimodular inverse over $\mathbb{F}_{23}$ and $\mathbb{F}_{37}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-engine/modular-matrix-multiply`

---

## Phase 2: Words & Numbers as Vector Matrices (`geometry/src/numerals/`)

### Task 2.1: `format-hebrew-punctuation` Component
**Folder:** `geometry/src/numerals/format-hebrew-punctuation/`
- [x] **Step 1: Model Types (`format-hebrew-punctuation.types.ts`)**
- [x] **Step 2: Model Tests (`format-hebrew-punctuation.test.ts`)**
- [x] **Step 3: Pure Implementation (`format-hebrew-punctuation.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/format-hebrew-punctuation`

### Task 2.2: `decompose-hebrew-under-1000` & `to-hebrew` Components
**Folders:**
- `geometry/src/numerals/decompose-hebrew-under-1000/`
- `geometry/src/numerals/to-hebrew/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/numerals/to-hebrew`

### Task 2.3: `decompose-greek-under-1000` & `to-greek` Components
**Folders:**
- `geometry/src/numerals/decompose-greek-under-1000/`
- `geometry/src/numerals/to-greek/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/numerals/to-greek`

### Task 2.4: `from-hebrew` & `from-greek` Components (Bilinear Dot Product)
**Folders:**
- `geometry/src/numerals/from-hebrew/`
- `geometry/src/numerals/from-greek/`
- [x] **Step 1: Model Types & Tests**
  - Formulate parsing as row vector dot product with value vector: $\mathbf{w} \cdot \mathbf{1}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/numerals/from-hebrew`

### Task 2.5: `calculate` Component
**Folder:** `geometry/src/numerals/calculate/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/numerals/calculate`

---

## Phase 3: 2D Matrix Engine (`geometry/src/matrix-2d/`)

### Task 3.1: `classify-dimension-geometry` Component
**Folder:** `geometry/src/matrix-2d/classify-dimension-geometry/`
- [x] **Step 1: Model Types (`classify-dimension-geometry.types.ts`)**
  - Define `DimensionGeometryInfo` (Square2D $d^2$, Cube3D $d^3$, LatticeOdd).
- [x] **Step 2: Model Tests (`classify-dimension-geometry.test.ts`)**
- [x] **Step 3: Pure Implementation (`classify-dimension-geometry.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/classify-dimension-geometry`

### Task 3.2: `normalize-uncial-greek` & `extract-square-segment` Components
**Folders:**
- `geometry/src/matrix-2d/normalize-uncial-greek/`
- `geometry/src/matrix-2d/extract-square-segment/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/normalize-uncial-greek`

### Task 3.3: `create-square-matrix` Component
**Folder:** `geometry/src/matrix-2d/create-square-matrix/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/create-square-matrix`

### Task 3.4: `greek-atbash-char` & `apply-greek-atbash-matrix` Components
**Folders:**
- `geometry/src/matrix-2d/greek-atbash-char/`
- `geometry/src/matrix-2d/apply-greek-atbash-matrix/`
- [x] **Step 1: Model Types & Tests**
  - Formulate Atbash as scalar matrix operation: $A(M) \equiv -M + 23 \cdot \mathbf{1} \pmod{24}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/apply-greek-atbash-matrix`

### Task 3.5: `mirror-matrix` Component (Permutation Matrix Multiplication)
**Folder:** `geometry/src/matrix-2d/mirror-matrix/`
- [x] **Step 1: Model Types & Tests**
  - Delegates directly to `permutation-exchange`: $M \cdot J_4$ (horizontal), $J_4 \cdot M$ (vertical).
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/mirror-matrix`

### Task 3.6: `greek-char-to-isopsephy` Component
**Folder:** `geometry/src/matrix-2d/greek-char-to-isopsephy/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/greek-char-to-isopsephy`

### Task 3.7: `matrix-to-numerical-grid` Component (Bilinear Sums & Traces)
**Folder:** `geometry/src/matrix-2d/matrix-to-numerical-grid/`
- [x] **Step 1: Model Types & Tests**
  - Row sums: $M \cdot \mathbf{1}$.
  - Column sums: $\mathbf{1}^T \cdot M$.
  - Main diagonal: $\text{Tr}(M)$.
  - Anti-diagonal: $\text{Tr}(M \cdot J_4)$.
  - Total sum: $\mathbf{1}^T M \mathbf{1}$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/matrix-to-numerical-grid`

### Task 3.8: `format-framed-matrix` Component
**Folder:** `geometry/src/matrix-2d/format-framed-matrix/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/format-framed-matrix`

### Task 3.9: `value-to-mispar-gadol-char` & `numerical-grid-to-hebrew-matrix` Components
**Folders:**
- `geometry/src/matrix-2d/value-to-mispar-gadol-char/`
- `geometry/src/matrix-2d/numerical-grid-to-hebrew-matrix/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/value-to-mispar-gadol-char`

---

## Phase 4: 3D Euclidean Cube Engine (`geometry/src/cube-3d/`)

### Task 4.1: `normalize-line-1-uncial` & `create-3d-cube-matrix` Components
**Folders:**
- `geometry/src/cube-3d/normalize-line-1-uncial/`
- `geometry/src/cube-3d/create-3d-cube-matrix/`
- [x] **Step 1: Model Types & Tests**
  - Map 27 letters into $3 \times 3 \times 3$ 3-tensor $\mathcal{T}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/create-3d-cube-matrix`

### Task 4.2: `get-3d-cube-centroid` Component
**Folder:** `geometry/src/cube-3d/get-3d-cube-centroid/`
- [x] **Step 1: Model Types & Tests**
  - Centroid coordinate tensor: $(1, 1, 1) = \text{Ο}~(70) \leftrightarrow \text{Κ}~(20)$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/get-3d-cube-centroid`

### Task 4.3: `compute-3d-layer-sums` & `apply-greek-atbash-3d` Components
**Folders:**
- `geometry/src/cube-3d/compute-3d-layer-sums/`
- `geometry/src/cube-3d/apply-greek-atbash-3d/`
- [x] **Step 1: Model Types & Tests**
  - Layer sums as planar bilinear forms: $\mathbf{1}^T \mathcal{T}_{z=k} \mathbf{1}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/compute-3d-layer-sums`

### Task 4.4: `compute-space-diagonals` Component
**Folder:** `geometry/src/cube-3d/compute-space-diagonals/`
- [x] **Step 1: Model Types & Tests**
  - 4 space diagonals as 3D selection matrices ($478, 371, 970, 540 \implies \mathbf{2359}$).
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/compute-space-diagonals`

### Task 4.5: `trace-3d-cubic-rays` & `run-3d-cube-cipher` Components
**Folders:**
- `geometry/src/cube-3d/trace-3d-cubic-rays/`
- `geometry/src/cube-3d/run-3d-cube-cipher/`
- [x] **Step 1: Model Types & Tests**
  - Exact 178 rays extracted via selection matrices.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/trace-3d-cubic-rays`

---

## Phase 5: Dual-Seal Coupling Tensor (`geometry/src/coupling/`)

### Task 5.1: `calculate-dual-seal-coupling` Component
**Folder:** `geometry/src/coupling/calculate-dual-seal-coupling/`
- [x] **Step 1: Model Types & Tests**
  - Combined bilinear form: $\mathbf{1}^T \mathcal{T}_{\text{cube}} \mathbf{1} + \mathbf{1}^T M_{\text{matrix}} \mathbf{1} = 5057 + 3916 = \mathbf{8973}$.
  - Reciprocal square: $1766 + 2459 = 4225 = \mathbf{65^2}$.
  - Da'at interlock: $\text{Centroid} + \text{Keystone} = 70 + 400 = \mathbf{470}$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/coupling/calculate-dual-seal-coupling`

---

## Phase 6: Keystone Tav & Temple Architecture (`geometry/src/keystone/`, `temple/`)

### Task 6.1: `filter-keystone-word-paths` & `get-canonical-keystone-words` Components
**Folders:**
- `geometry/src/keystone/filter-keystone-word-paths/`
- `geometry/src/keystone/get-canonical-keystone-words/`
- [x] **Step 1: Model Types & Tests**
  - Coordinate selection matrix $S_{(0, 2)}$.
  - 7 canonical covenant words totaling $\mathbf{4459}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/keystone/filter-keystone-word-paths`

### Task 6.2: `calculate-keystone-radiance` & `format-keystone-report` Components
**Folders:**
- `geometry/src/keystone/calculate-keystone-radiance/`
- `geometry/src/keystone/format-keystone-report/`
- [x] **Step 1: Model Types & Tests**
  - Vector displacement matrix: $\Delta = \begin{pmatrix} \mathbf{r} - 0 \\ \mathbf{c} - 2 \end{pmatrix}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/keystone/calculate-keystone-radiance`

### Task 6.3: `is-outer-wall-coordinate` & `is-inner-sanctuary-coordinate` Components
**Folders:**
- `geometry/src/temple/is-outer-wall-coordinate/`
- `geometry/src/temple/is-inner-sanctuary-coordinate/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/temple/is-outer-wall-coordinate`

### Task 6.4: `decompose-temple-structure` & `format-temple-report` Components
**Folders:**
- `geometry/src/temple/decompose-temple-structure/`
- `geometry/src/temple/format-temple-report/`
- [x] **Step 1: Model Types & Tests**
  - Idempotent projector matrix decomposition:
    $$\Sigma_{\text{wall}} = \mathbf{1}^T (M \odot \Pi_{\text{wall}}) \mathbf{1} = \mathbf{3794} \longrightarrow \mathbf{3174}$$
    $$\Sigma_{\text{throne}} = \mathbf{1}^T (M \odot \Pi_{\text{throne}}) \mathbf{1} = \mathbf{122} \longrightarrow \mathbf{742}$$
    $$\mathbf{3174 + 742 = 3916}$$
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/temple/decompose-temple-structure`

---

## Phase 7: Continuous Phrasal Engine & Eulerian Loop (`geometry/src/phrases/`)

### Task 7.1: `calculate-coordinate-distance` Component
**Folder:** `geometry/src/phrases/calculate-coordinate-distance/`
- [x] **Step 1: Model Types & Tests**
  - Chebyshev distance $\max(|\Delta r|, |\Delta c|)$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/calculate-coordinate-distance`

### Task 7.2: `verify-eulerian-circuit` Component
**Folder:** `geometry/src/phrases/verify-eulerian-circuit/`
- [x] **Step 1: Model Types & Tests**
  - Directed permutation matrix $P_{\text{eulerian}}$ on 10 nodes (sum: $\mathbf{4144 = 16 \times 7 \times 37}$).
  - Connection to Fibonacci: $F_{19} - 4144 = \mathbf{37} \implies F_{19} = \mathbf{113 \times 37}$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/verify-eulerian-circuit`

### Task 7.3: `generate-hamiltonian-sentences`, `find-contiguous-chains`, `export-phrases-document` Components
**Folders:**
- `geometry/src/phrases/generate-hamiltonian-sentences/`
- `geometry/src/phrases/get-canonical-46-chained-phrases/`
- `geometry/src/phrases/find-contiguous-chains/`
- `geometry/src/phrases/format-phrases-document/`
- `geometry/src/phrases/export-phrases-document/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/find-contiguous-chains`

---

## Phase 8: 4D Tesseract Hypercube Engine (`geometry/src/tesseract-4d/`)

### Task 8.1: `get-tesseract-vertices` & `get-tesseract-edges` Components
**Folders:**
- `geometry/src/tesseract-4d/get-tesseract-vertices/`
- `geometry/src/tesseract-4d/get-tesseract-edges/`
- [x] **Step 1: Model Types & Tests**
  - Coordinate matrix $V \in \mathcal{M}_{16 \times 4}(\{-1, +1\})$, Euclidean norm strictly $2.0$.
  - 32 edges as adjacency matrix $A_{\mathcal{Q}_4}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/get-tesseract-vertices`

### Task 8.2: `rotate-4d` & `rotate-4d-composite` Components
**Folders:**
- `geometry/src/tesseract-4d/rotate-4d/`
- `geometry/src/tesseract-4d/rotate-4d-composite/`
- [x] **Step 1: Model Types & Tests**
  - $V_{\text{rot}} = V \cdot R_P(\theta)^T$ across 6 planes ($XY, XZ, YZ, XW, YW, ZW$).
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/rotate-4d`

### Task 8.3: `project-4d-to-3d` & `project-tesseract` Components
**Folders:**
- `geometry/src/tesseract-4d/project-4d-to-3d/`
- `geometry/src/tesseract-4d/project-tesseract/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/project-4d-to-3d`

### Task 8.4: `compute-keystone-hyper-cross` Component (Adjacency Vector Multiplication)
**Folder:** `geometry/src/tesseract-4d/compute-keystone-hyper-cross/`
- [x] **Step 1: Model Types & Tests**
  - Neighbor extraction: $\mathbf{n} = A_{\mathcal{Q}_4} \cdot \mathbf{e}_2$.
  - Sum: $(\mathbf{e}_2 + \mathbf{n})^T \cdot \mathbf{v}_{\text{values}} = 400 + 931 = \mathbf{1331 = 11^3}$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/compute-keystone-hyper-cross`

### Task 8.5: `partition-tesseract-temple`, `compute-4d-gray-code-ribbon`, `build-tesseract-4d` Components
**Folders:**
- `geometry/src/tesseract-4d/partition-tesseract-temple/`
- `geometry/src/tesseract-4d/compute-4d-gray-code-ribbon/`
- `geometry/src/tesseract-4d/calculate-dual-16-matrix-coupling/`
- `geometry/src/tesseract-4d/build-tesseract-4d/`
- [x] **Step 1: Model Types & Tests**
  - Throne room centroid $\mathbf{C} = \frac{1}{4} \sum_{i \in \{5,6,9,10\}} \mathbf{v}_i = \mathbf{(0, 0, 0, 0)}$.
  - Dual 16-matrix sum: $\mathbf{1}^T M \mathbf{1} + \mathbf{1}^T C \mathbf{1} = 3916 + 2801 = \mathbf{6717}$.
  - Fibonacci connection: $F_{20} - 6717 = \mathbf{48} \implies F_{20} = 6717 + 48 = \mathbf{6765}$.
  - Golden Ratio convergence: $\frac{6717}{4144} \approx \mathbf{1.620898} \approx \phi$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/build-tesseract-4d`

---

## Phase 9: Colophon Cipher Pipeline (`geometry/src/colophon/`)

### Task 9.1: Colophon Matrix Components
**Folders under `geometry/src/colophon/`:**
- `normalize-colophon-greek/`
- `build-colophon-greek-grid/`
- `build-colophon-hebrew-matrix/`
- `analyze-colophon-sanctuary-partition/`
- `extract-colophon-messianic-roots/`
- `compute-colophon-dual-coupling/`
- `run-colophon-cipher/`
- `generate-colophon-report/`
- `export-colophon-decryptograph/`
- [x] **Step 1: Model Types & Tests**
  - Colophon Greek grid $C_{\text{greek}}$ (Plaintext: $\mathbf{2843}$, Prime).
  - Colophon Hebrew Atbash $C_{\text{atbash}}$ (Atbash: $\mathbf{2801}$, Prime).
  - Inner Throne $2 \times 2$ quad sums to $\mathbf{153} = T_{17} = H_9$ (`הַפֶּסַח`).
  - Tri-Seal Grand Invariant: $5057 + 3916 + 2801 = \mathbf{11774} = 2 \times 7 \times 29^2$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/colophon/run-colophon-cipher`

---

## Phase 10: Hill Cipher Cryptanalysis & Diffusion Engine (`geometry/src/hill-cipher/`)

### Task 10.1: `test-hill-invertibility` & `compute-modular-matrix-inverse` Components
**Folders:**
- `geometry/src/hill-cipher/test-hill-invertibility/`
- `geometry/src/hill-cipher/compute-modular-matrix-inverse/`
- [x] **Step 1: Model Types & Tests**
  - Test $\gcd(\det(M) \pmod m, m) = 1$.
  - Prove unimodular keys over $\mathbb{F}_{23}$: $\det(G) \equiv -1$ and $\det(H) \equiv -1$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/hill-cipher/test-hill-invertibility`

### Task 10.2: `recover-hill-key` & `apply-affine-hill-cipher` Components (Known-Plaintext Attack)
**Folders:**
- `geometry/src/hill-cipher/recover-hill-key/`
- `geometry/src/hill-cipher/apply-affine-hill-cipher/`
- [x] **Step 1: Model Types & Tests**
  - Solve $K \equiv C \cdot P^{-1} \pmod p$ over $\mathbb{F}_{23}, \mathbb{F}_{31}, \mathbb{F}_{37}$ and $\mathbb{R}$.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/hill-cipher/recover-hill-key`

### Task 10.3: `verify-affine-hill-equivalence` Component
**Folder:** `geometry/src/hill-cipher/verify-affine-hill-equivalence/`
- [x] **Step 1: Model Types & Tests**
  - Prove: $H_{\text{ord}} \equiv (-G_{\text{ord}} \cdot J_4 + 23 \cdot \mathbf{1}_{4 \times 4}) \pmod{24}$.
  - Prove modulo 23 pure linear equation: $G_{\text{ord}} \cdot (-J_4) \equiv H_{\text{ord}} \pmod{23}$.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/hill-cipher/verify-affine-hill-equivalence`

### Task 10.4: `measure-avalanche-diffusion` Component
**Folder:** `geometry/src/hill-cipher/measure-avalanche-diffusion/`
- [x] **Step 1: Model Types & Tests**
  - Measure Strict Avalanche Criterion (SAC) deltas: linear Hill diffusion vs. 4-tier spatial ray tracing.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/hill-cipher/measure-avalanche-diffusion`

---

## Phase 11: 2D Ray Tracing, Deduplication & Dynamic Synthesis (`geometry/src/ray-tracing-2d/`, `deduplication/`, `synthesis/`)

### Task 11.1: Ray Tracing Components (Selection Matrices)
**Folders under `geometry/src/ray-tracing-2d/`:**
- `trace-geometric-rays/`
- `trace-boustrophedon-ribbons/`
- `trace-spiral-perimeter-paths/`
- `trace-equidistant-letter-sequences/`
- `trace-diamond-symmetries/`
- `classify-triangle-geometry/`
- `trace-all-discrete-triangles/`
- `trace-all-geometric-paths/`
- `normalize-hebrew-orthography/`
- `extract-ray-word-paths/`
- `run-square-geometric-cipher/`
- [x] **Step 1: Model Types & Tests**
  - Execute rays as selection matrices: $\mathbf{v}_{\text{ray}} = S \cdot \text{vec}(M)$.
  - Prove Column 1 bidirectional sum: $248 + 248 = \mathbf{496}$ (3rd Euclidean Perfect Number).
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/ray-tracing-2d`

### Task 11.2: Deduplication & Synthesis Components
**Folders under `geometry/src/deduplication/` and `geometry/src/synthesis/`:**
- `consolidate-word-cards-by-lemma/`
- `format-dynamic-synthesis/`
- `format-cipher-report/`
- `format-two-letter-report/`
- `save-cipher-report/`
- [x] **Step 1: Model Types & Tests**
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/synthesis`

---

## Phase 12: Visualizers, MathBox & Local Server (`geometry/src/visualizer/`, `server/`)

### Task 12.1: SVG Generators & Projection Components
**Folders under `geometry/src/visualizer/`:**
- `project-cube-node-isometric/`
- `project-cube-node-dimetric/`
- `render-keystone-svg/`
- `render-isometric-cube-svg/`
- `render-tesseract-svg/`
- `generate-seal-visualizer-html/`
- `generate-mathbox-explorer-html/`
- `render-terminal-projections/`
- `export-visualizer-artifacts/`
- [x] **Step 1: Model Types & Tests**
  - Generate `seal_tesseract_4d.svg` completing the vector SVG triad.
  - Render MathBox + Three.js interactive explorer in `mathbox_seal_explorer.html`.
- [x] **Step 2: Pure Implementations & Exports**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/visualizer`

### Task 12.2: Local Visualizer HTTP Server (`geometry/src/server/`)
**Folder:** `geometry/src/server/`
- [x] **Step 1: Model Types & Tests**
  - Native `Bun.serve` routing `/` to `mathbox_seal_explorer.html`, `/three` to `seal_visualizer.html`.
- [x] **Step 2: Pure Implementation & CLI Integration (`--serve`)**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/server`

---

## Phase 13: Final Facade Wiring & Global Quality Gate

- [x] **Task 13.1: Re-export all matrix engine & domain modules from `geometry/cipher/index.ts`**
- [x] **Task 13.2: Re-export all symbols from `geometry/cipher-matrix.ts`**
- [x] **Task 13.3: Re-export all symbols from `geometry/index.ts`**
- [x] **Task 13.4: Run full test suite:** `bun test` (Assert 100% green across all 450+ tests)
- [x] **Task 13.5: Run strict static type check:** `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors)
- [x] **Task 13.6: Zero-`any` / zero-suppression audit across all `.ts` files**
- [x] **Task 13.7: Run CLI multi-flag verification:** `bun run calc --dual-seal --plot --tesseract --colophon`

---

## Phase 14: Magic Square Matrix Decryption Pipeline (`geometry/src/magic-square-multiplication/`)

### Task 14.1: `generate-magic-square-matrix` Component
**Folder:** `geometry/src/magic-square-multiplication/generate-magic-square-matrix/`
- [x] **Step 1: Model Types (`generate-magic-square-matrix.types.ts`)**
  - Define `MagicSquareType = "jupiter-34" | "harmonic-33" | "saturn-15"`.
  - Define `MagicSquareMatrixResult`:
    ```typescript
    export interface MagicSquareMatrixResult {
      readonly matrix: Matrix2D<number>;
      readonly magicConstant: number;
      readonly grandTotal: number;
      readonly determinant: number;
      readonly isSingular: boolean;
      readonly isUnimodularMod23: boolean;
      readonly numberSet: readonly number[];
    }
    ```
- [x] **Step 2: Model Tests (`generate-magic-square-matrix.test.ts`)**
  - Test $M=34$ Jupiter matrix: row sums $= 34$, col sums $= 34$, diags $= 34$, $\det = 0$.
  - Test $M=33$ Harmonic matrix: row sums $= 33$, col sums $= 33$, diags $= 33$, $\det = 10,857$.
  - Test $\det(S) \equiv 1 \pmod{23}$ (unimodular in $\text{SL}_4(\mathbb{F}_{23})$).
- [x] **Step 3: Pure Implementation (`generate-magic-square-matrix.ts`)**
  - Pure frozen matrix constructor returning `MagicSquareMatrixResult`.
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/generate-magic-square-matrix`

---

### Task 14.2: `multiply-matrix-modular` Component
**Folder:** `geometry/src/magic-square-multiplication/multiply-matrix-modular/`
- [x] **Step 1: Model Types (`multiply-matrix-modular.types.ts`)**
  - Define `MultiplyMatrixModularParams`:
    ```typescript
    export interface MultiplyMatrixModularParams {
      readonly a: Matrix2D<number>;
      readonly b: Matrix2D<number>;
      readonly modulus: number;
    }
    ```
- [x] **Step 2: Model Tests (`multiply-matrix-modular.test.ts`)**
  - Test pure modular matrix multiplication $(A \cdot B) \pmod m$.
  - Test identity key: $(A \cdot I) \pmod m \equiv A \pmod m$.
  - Test associative law: $((A \cdot B) \cdot C) \pmod m \equiv (A \cdot (B \cdot C)) \pmod m$.
  - Test non-commutativity: $(A \cdot B) \pmod m \ne (B \cdot A) \pmod m$.
- [x] **Step 3: Pure Implementation (`multiply-matrix-modular.ts`)**
  - Implements $\sum_{k} A_{ik} B_{kj} \pmod m$ using immutable matrix loops.
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/multiply-matrix-modular`

---

### Task 14.3: `compute-matrix-product-invariant` Component
**Folder:** `geometry/src/magic-square-multiplication/compute-matrix-product-invariant/`
- [x] **Step 1: Model Types (`compute-matrix-product-invariant.types.ts`)**
  - Define `MatrixProductInvariantParams` and `MatrixProductInvariantResult`:
    ```typescript
    export interface MatrixProductInvariantResult {
      readonly productMatrix: Matrix2D<number>;
      readonly rowSums: readonly number[];
      readonly colSums: readonly number[];
      readonly grandTotal: number;
      readonly expectedBilinearTotal: number; // M_K × sum(M)
      readonly isConserved: boolean;
    }
    ```
- [x] **Step 2: Model Tests (`compute-matrix-product-invariant.test.ts`)**
  - Test $(J \cdot H)$ grand sum strictly equals $34 \times 3916 = \mathbf{133,144}$.
  - Test $(H \cdot J)$ grand sum strictly equals $3916 \times 34 = \mathbf{133,144}$.
  - Test $(S \cdot H)$ grand sum strictly equals $33 \times 3916 = \mathbf{129,228}$.
- [x] **Step 3: Pure Implementation (`compute-matrix-product-invariant.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/compute-matrix-product-invariant`

---

### Task 14.4: `decrypt-matrix-by-magic-square` Component
**Folder:** `geometry/src/magic-square-multiplication/decrypt-matrix-by-magic-square/`
- [x] **Step 1: Model Types (`decrypt-matrix-by-magic-square.types.ts`)**
  - Define `DecryptMatrixByMagicSquareParams`:
    ```typescript
    export interface DecryptMatrixByMagicSquareParams {
      readonly messageMatrix: Matrix2D<number>;
      readonly magicSquare: Matrix2D<number>;
      readonly modulus: number;
      readonly direction?: "left" | "right";
      readonly alphabet?: readonly string[];
    }
    export interface DecryptMatrixByMagicSquareResult {
      readonly indexMatrix: Matrix2D<number>;
      readonly characterMatrix: Matrix2D<string>;
      readonly modulus: number;
      readonly direction: "left" | "right";
    }
    ```
- [x] **Step 2: Model Tests (`decrypt-matrix-by-magic-square.test.ts`)**
  - Test left multiplication: $C \equiv S \cdot H \pmod{22}$.
  - Assert exact decrypted index matrix:
    ```text
    [[ 4, 21, 15,  4],
     [16, 14,  1,  3],
     [18, 18, 16, 16],
     [ 6,  2, 12, 10]]
    ```
  - Assert exact decrypted character matrix:
    ```text
    Row 0: [ ה, ת, ע, ה ]
    Row 1: [ פ, ס, ב, ד ]
    Row 2: [ ק, ק, פ, פ ]
    Row 3: [ ז, ג, מ, כ ]
    ```
  - Test right multiplication: $C' \equiv H \cdot S \pmod{22}$.
- [x] **Step 3: Pure Implementation (`decrypt-matrix-by-magic-square.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/decrypt-matrix-by-magic-square`

---

### Task 14.5: `trace-magic-decrypted-rays` Component
**Folder:** `geometry/src/magic-square-multiplication/trace-magic-decrypted-rays/`
- [x] **Step 1: Model Types (`trace-magic-decrypted-rays.types.ts`)**
  - Define `TraceMagicDecryptedRaysParams` and `TraceMagicDecryptedRaysResult`:
    ```typescript
    export interface DecryptedLemmaMatch {
      readonly lemma: string;
      readonly vocalization: string;
      readonly strongNumber: string;
      readonly trajectory: string;
      readonly coordinates: readonly MatrixCoordinate[];
      readonly definition: string;
    }
    export interface TraceMagicDecryptedRaysResult {
      readonly characterGrid: Matrix2D<string>;
      readonly totalRaysTraced: number; // 3,180 rays
      readonly totalMatches: number;    // 607 matches
      readonly uniqueLemmas: readonly DecryptedLemmaMatch[]; // 286 unique lemmas
      readonly keyPropheticWords: {
        readonly attah: DecryptedLemmaMatch;   // עַתָּה [H6258] - Now (Row 0 RTL)
        readonly padah: DecryptedLemmaMatch;   // פָּדָה [H6299] - To Redeem (Col 3 BTT)
        readonly qeset: DecryptedLemmaMatch;   // קֶסֶת [H7083] - The Scribe's Inkhorn (Col 1 BTT)
        readonly bad: DecryptedLemmaMatch;     // בַּד [H906] - Linen (Row 1 LTR)
        readonly daat: DecryptedLemmaMatch;    // דַּעַת [H1847] - Divine Knowledge (Diamond)
        readonly kafas: DecryptedLemmaMatch;   // כָּפַס [H3721] - To Rafter/Join (Main Diag)
      };
    }
    ```
- [x] **Step 2: Model Tests (`trace-magic-decrypted-rays.test.ts`)**
  - Test 3,180 ray trajectories across the decrypted character grid.
  - Assert exact extraction of `קֶסֶת` [H7083] along Column 1.
  - Assert exact extraction of `פָּדָה` [H6299] along Column 3.
  - Assert exact extraction of `עַתָּה` [H6258] along Row 0.
  - Assert exact extraction of `בַּד` [H906] along Row 1.
- [x] **Step 3: Pure Implementation (`trace-magic-decrypted-rays.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/trace-magic-decrypted-rays`

---

### Task 14.6: `apply-cardan-stencil-rotation` Component (The Emet Pinwheel)
**Folder:** `geometry/src/magic-square-multiplication/apply-cardan-stencil-rotation/`
- [x] **Step 1: Model Types (`apply-cardan-stencil-rotation.types.ts`)**
  - Define `CardanRotationAngle = 0 | 90 | 180 | 270`.
  - Define `CardanStencilYield`:
    ```typescript
    export interface CardanStencilYield {
      readonly angle: CardanRotationAngle;
      readonly coordinates: readonly MatrixCoordinate[];
      readonly extractedLetters: readonly string[];
      readonly word: string;
      readonly vocalization: string;
      readonly meaning: string;
      readonly jupiterValues: readonly number[];
      readonly jupiterSum: number;
    }
    export interface ApplyCardanStencilRotationResult {
      readonly originalStencilCoordinates: readonly MatrixCoordinate[]; // [(2,1), (0,2), (1,1)]
      readonly rotations: readonly CardanStencilYield[]; // 4 yields: Emet (33), Imma (21), Rafa (18), Appa (30)
      readonly outerApexCoordinates: readonly MatrixCoordinate[];      // [(0,2), (2,3), (3,1), (1,0)]
      readonly outerApexJupiterSum: 34;                                 // 15 + 8 + 2 + 9 = 34
      readonly totalJupiterSum: 102;                                    // 33 + 21 + 18 + 30 = 102 = 3 × 34
      readonly isOuterWallConserved: boolean;
    }
    ```
- [x] **Step 2: Model Tests (`apply-cardan-stencil-rotation.test.ts`)**
  - Test $0^\circ$ extracts `אֱמֶת` (*Emet*, Truth = 33).
  - Test $90^\circ$ extracts `אִמָּא` (*Imma*, Mother/Origin = 21).
  - Test $180^\circ$ extracts `רָפָא` (*Rafa*, He Heals = 18).
  - Test $270^\circ$ extracts `אַפָּא` (*Appa*, The Father/Countenance = 30).
  - Assert outer apexes sum to $15 + 8 + 2 + 9 = \mathbf{34}$.
  - Assert total rotation energy sums to $33 + 21 + 18 + 30 = \mathbf{102} = \mathbf{3 \times 34}$.
- [x] **Step 3: Pure Implementation (`apply-cardan-stencil-rotation.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/apply-cardan-stencil-rotation`

---

### Task 14.7: `verify-emet-modular-checksum` Component (Zero-Knowledge MAC)
**Folder:** `geometry/src/magic-square-multiplication/verify-emet-modular-checksum/`
- [x] **Step 1: Model Types (`verify-emet-modular-checksum.types.ts`)**
  - Define `EmetModularChecksumResult`:
    ```typescript
    export interface EmetModularChecksumResult {
      readonly gematria: 441;
      readonly rootSquare: 21; // 21² = 441
      readonly mod22Identity: 1;  // 441 ≡ 1 (mod 22) - Multiplicative Identity
      readonly mod34Jupiter: 33;  // 441 ≡ 33 (mod 34) - Sub-Harmonic Constant
      readonly mod37Genesis: 34;  // 441 ≡ 34 (mod 37) - Jupiter Constant Modulo Genesis Prime
      readonly isCircularHarmonySatisfied: boolean; // 1 -> 33 -> 34 cyclic chain
    }
    ```
- [x] **Step 2: Model Tests (`verify-emet-modular-checksum.test.ts`)**
  - Prove $441 \equiv \mathbf{1} \pmod{22}$ (preserves any multiplied vector $x \cdot 1 \equiv x$).
  - Prove $441 \equiv \mathbf{33} \pmod{34}$ (identically matches the Jupiter coordinate sum of Emet).
  - Prove $441 \equiv \mathbf{34} \pmod{37}$ (matches the Jupiter constant over the Genesis prime).
  - Prove circular harmonic chain: $441 \pmod{37} \equiv 34$, $441 \pmod{34} \equiv 33$, $441 \pmod{22} \equiv 1$.
- [x] **Step 3: Pure Implementation (`verify-emet-modular-checksum.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/verify-emet-modular-checksum`

---

### Task 14.8: `generate-d4-magic-matrices` Component
**Folder:** `geometry/src/magic-square-multiplication/generate-d4-magic-matrices/`
- [x] **Step 1: Model Types (`generate-d4-magic-matrices.types.ts`)**
  - Define `D4SymmetryType = "R0" | "R90" | "R180" | "R270" | "FV" | "FH" | "T" | "FA"`.
  - Define `D4MagicSquareEntry` and `GenerateD4MagicMatricesResult`.
- [x] **Step 2: Model Tests (`generate-d4-magic-matrices.test.ts`)**
  - Assert all 8 layouts strictly preserve the magic constant $M=33$ or $M=34$.
  - Assert all 8 matrices are mutually distinct.
- [x] **Step 3: Pure Implementation (`generate-d4-magic-matrices.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/generate-d4-magic-matrices`

---

### Task 14.9: `batch-multiply-matrix-d4` Component
**Folder:** `geometry/src/magic-square-multiplication/batch-multiply-matrix-d4/`
- [x] **Step 1: Model Types (`batch-multiply-matrix-d4.types.ts`)**
  - Define `D4DecryptedMatrix` and `BatchMultiplyMatrixD4Result` (8 left matrices, 8 right matrices, 16 distinct grids).
- [x] **Step 2: Model Tests (`batch-multiply-matrix-d4.test.ts`)**
  - Assert all 16 matrices are mutually distinct (`new Set(hashes).size === 16`).
  - Assert exact index grid for `left-R0` is `[[4,21,15,4],[16,14,1,3],[18,18,16,16],[6,2,12,10]]`.
- [x] **Step 3: Pure Implementation (`batch-multiply-matrix-d4.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/batch-multiply-matrix-d4`

---

### Task 14.10: `catalog-all-d4-lemmas` Component
**Folder:** `geometry/src/magic-square-multiplication/catalog-all-d4-lemmas/`
- [x] **Step 1: Model Types (`catalog-all-d4-lemmas.types.ts`)**
  - Define `D4LemmaCatalogEntry` and `CatalogAllD4LemmasResult`.
- [x] **Step 2: Model Tests (`catalog-all-d4-lemmas.test.ts`)**
  - Assert `left-R0` contains the Ezekiel 9 cluster (`קֶסֶת` [H7083], `בַּד` [H906], `פָּדָה` [H6299], `עַתָּה` [H6258]).
  - Assert `left-R90` contains the Judgment cluster (`צָמַת`, `מָרָא`, `טֶפֶשׁ`).
  - Assert `left-R180` contains the Temple Light cluster (`אוֹר`, `חָרַז`, `חֹק`).
  - Assert `left-D1` contains the Praise cluster (`זֶמֶר`, `צָעַק`).
- [x] **Step 3: Pure Implementation (`catalog-all-d4-lemmas.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/catalog-all-d4-lemmas`

---

### Task 14.11: `apply-golem-cryptograph-switch` Component (The Alef Deactivation Key)
**Folder:** `geometry/src/magic-square-multiplication/apply-golem-cryptograph-switch/`
- [x] **Step 1: Model Types (`apply-golem-cryptograph-switch.types.ts`)**
  - Define `GolemState = "active-emet" | "deactivated-met"`.
  - Define `GolemCryptographResult`:
    ```typescript
    export interface GolemCryptographResult {
      readonly activePhrase: string;          // "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!"
      readonly activeGematria: 4144;
      readonly activeJupiterSum: 33;
      readonly deactivatedPhrase: string;     // "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בְּמֵת, אָמֵן!"
      readonly deactivatedGematria: 4143;
      readonly deactivatedJupiterSum: 22;    // Exactly 22 letters of the Hebrew alphabet
      readonly alefDelta: 1;                  // Gematria reduction (4144 - 1 = 4143)
      readonly jupiterDelta: 11;              // Cell (2, 1) Alef value on Jupiter square
      readonly jupiterRatio: "2/3";           // 22 / 33 = 2/3 mortal form vs. 1/3 divine breath
      readonly crownActive: 620;              // Keter crown (אַפָּא אֱמֶת וְאָמֵן)
      readonly crownDeactivated: 619;         // Irreducible prime 619 (אַפָּא מֵת וְאָמֵן)
    }
    ```
- [x] **Step 2: Model Tests (`apply-golem-cryptograph-switch.test.ts`)**
  - Assert active gematria is 4,144 and deactivated gematria is 4,143.
  - Assert Jupiter sum drops from 33 (Emet) to 22 (Met), confirming 22-letter alphabet boundary.
  - Assert spatial bypass: deactivated path routes directly from Keystone `(0, 2)ת` to Inner Sanctuary `(1, 1)מ` via $\Delta(+1, -1)$, skipping `(2, 1)א`.
  - Assert liturgical crown shifts from 620 (Keter) to 619 (Prime).
- [x] **Step 3: Pure Implementation (`apply-golem-cryptograph-switch.ts`)**
- [x] **Step 4: Barrel Export (`index.ts`)**
- [x] **Step 5: Verify tests pass:** `bun test geometry/src/magic-square-multiplication/apply-golem-cryptograph-switch`

---

## Phase 15: Classical Jewish Cryptology & Temurah Engine (`geometry/src/jewish-cryptology/`)

### Task 15.1: `temurah-22-alphabets` Component
**Folder:** `geometry/src/jewish-cryptology/temurah-22-alphabets/`
- [ ] **Step 1: Model Types (`temurah-22-alphabets.types.ts`)**
  - Define `TemurahAlphabetType = "albat" | "abgat" | "agdat" | "adhat" | "albam" | "atbash" | ...` (All 22 Cordovero permutations).
  - Define `TemurahAlphabetResult`:
    ```typescript
    export interface TemurahAlphabetResult {
      readonly alphabetType: TemurahAlphabetType;
      readonly letterPairs: ReadonlyMap<string, string>;
      readonly transformedText: string;
      readonly originalText: string;
    }
    ```
- [ ] **Step 2: Model Tests (`temurah-22-alphabets.test.ts`)**
  - Test Atbash verification: Jeremiah 25:26 `שֵׁשַׁךְ` (*Sheshakh*) $\to$ `בָּבֶל` (*Babel*).
  - Test Atbash verification: Jeremiah 51:1 `לֵב קָמָי` (*Lev Qamai*) $\to$ `כַּשְׂדִּים` (*Kasdim*).
  - Test Albam verification: Isaiah 7:6 `טָבְאַל` (*Tab'al*) $\to$ `רָמְלָה` (*Remalyah*).
  - Test reciprocal property of all 22 alphabets: $T(T(c)) = c$.
- [ ] **Step 3: Pure Implementation (`temurah-22-alphabets.ts`)**
  - Pure functional implementation of the 22 classical permutation tables.
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/jewish-cryptology/temurah-22-alphabets`

---

### Task 15.2: `atbah-transformation` Component (Base-10/100/1000 Digital Reduction)
**Folder:** `geometry/src/jewish-cryptology/atbah-transformation/`
- [ ] **Step 1: Model Types (`atbah-transformation.types.ts`)**
  - Define `AtbahReductionTier = "units-10" | "tens-100" | "hundreds-1000"`.
  - Define `AtbahTransformationResult`:
    ```typescript
    export interface AtbahTransformationResult {
      readonly transformedLetter: string;
      readonly pairValueSum: 10 | 100 | 1000;
      readonly isIsolatedLetter: boolean; // true for ה (5), נ (50), ך (500)
      readonly isolatedTrioRoot: "הֵן" | "הָנֵךְ";
    }
    ```
- [ ] **Step 2: Model Tests (`atbah-transformation.test.ts`)**
  - Assert unit pairs sum to 10: א(1) ↔ ט(9), ב(2) ↔ ח(8), ג(3) ↔ ז(7), ד(4) ↔ ו(6).
  - Assert tens pairs sum to 100: י(10) ↔ צ(90), כ(20) ↔ פ(80), ל(30) ↔ ע(70), מ(40) ↔ ס(60).
  - Assert hundreds pairs sum to 1000: ק(100) ↔ ץ(900), ר(200) ↔ ף(800), ש(300) ↔ ן(700), ת(400) ↔ ם(600).
  - Assert the 3 isolated letters are `ה (5)`, `נ (50)`, and `ך (500)`, confirming alignment with matrix origin cell `(0, 3)נ` ($50$).
- [ ] **Step 3: Pure Implementation (`atbah-transformation.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/jewish-cryptology/atbah-transformation`

---

### Task 15.3: `aiq-bekher-cube-decomposer` Component (The 9 Chambers & 3D Cube)
**Folder:** `geometry/src/jewish-cryptology/aiq-bekher-cube-decomposer/`
- [ ] **Step 1: Model Types (`aiq-bekher-cube-decomposer.types.ts`)**
  - Define `AiqBekherDecomposition`:
    ```typescript
    export interface AiqBekherDecomposition {
      readonly letter: string;
      readonly gematria: number;
      readonly chamber: number;            // 1 to 9 (X, Y plane)
      readonly magnitudeFloor: 0 | 1 | 2;  // 0 = units, 1 = tens, 2 = hundreds (Z-axis)
      readonly digitalRoot: number;        // Mispar Katan (sum of digits reduced to 1..9)
      readonly primeFactors: readonly number[]; // e.g. 441 -> [3, 3, 7, 7]
      readonly ordinalIndex: number;       // Mispar Siduri (1 to 27)
      readonly cubeCoordinates: { readonly x: number; readonly y: number; readonly z: number; };
    }
    ```
- [ ] **Step 2: Model Tests (`aiq-bekher-cube-decomposer.test.ts`)**
  - Assert 27 Hebrew letters ($22 + 5$ sofit) map bijectively into the 9 chambers of 3 tiers.
  - Assert spatial bijection: `(chamber, floor)` maps identically to $(x, y, z)$ of the $3 \times 3 \times 3$ Cube of Grace.
  - Test gematria prime factorization and digital root (Mispar Katan).
- [ ] **Step 3: Pure Implementation (`aiq-bekher-cube-decomposer.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/jewish-cryptology/aiq-bekher-cube-decomposer`

---

### Task 15.4: `sefer-yetzirah-231-gates` Component (Abulafia's Combinatoric Tzeruf)
**Folder:** `geometry/src/jewish-cryptology/sefer-yetzirah-231-gates/`
- [ ] **Step 1: Model Types (`sefer-yetzirah-231-gates.types.ts`)**
  - Define `Gate231Entry`:
    ```typescript
    export interface Gate231Entry {
      readonly gateIndex: number;          // 1 to 231
      readonly letter1: string;
      readonly letter2: string;
      readonly forwardGate: string;        // e.g. "אב"
      readonly reverseGate: string;        // e.g. "בא"
      readonly gematriaSum: number;
    }
    export interface SeferYetzirahGatesResult {
      readonly totalGates: 231;            // T_21 = 21 × 22 / 2 = 231
      readonly gates: readonly Gate231Entry[];
    }
    ```
- [ ] **Step 2: Model Tests (`sefer-yetzirah-231-gates.test.ts`)**
  - Assert total gates count is strictly $231 = \binom{22}{2} = T_{21}$.
  - Assert all 10 word handoffs in the closed Eulerian circuit map to verified gates in the 231 network.
- [ ] **Step 3: Pure Implementation (`sefer-yetzirah-231-gates.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/jewish-cryptology/sefer-yetzirah-231-gates`

---

### Task 15.5: `notarikon-acronymic-extractor` Component
**Folder:** `geometry/src/jewish-cryptology/notarikon-acronymic-extractor/`
- [ ] **Step 1: Model Types (`notarikon-acronymic-extractor.types.ts`)**
  - Define `NotarikonMode = "rashei-tevot" | "sofei-tevot" | "tocho-medial"`.
  - Define `NotarikonExtractionResult`:
    ```typescript
    export interface NotarikonExtractionResult {
      readonly sourcePhrase: string;
      readonly mode: NotarikonMode;
      readonly extractedLetters: readonly string[];
      readonly resultingWord: string;
      readonly gematria: number;
    }
    ```
- [ ] **Step 2: Model Tests (`notarikon-acronymic-extractor.test.ts`)**
  - Assert terminal letters (*sofei tevot*) of Genesis 1:1 *Bereshit Bara Elohim* spell **`אֱמֶת` (*Emet*)** (`ת, א, ם`).
  - Assert acronymic extraction across the 10-node Eulerian circuit.
- [ ] **Step 3: Pure Implementation (`notarikon-acronymic-extractor.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/jewish-cryptology/notarikon-acronymic-extractor`

---

## Phase 16: Extended Polygraphic & Fractionating Ciphers (`geometry/src/polygraphic-ciphers/`)

### Task 16.1: `delastelle-trifid-cube-cipher` Component
**Folder:** `geometry/src/polygraphic-ciphers/delastelle-trifid-cube-cipher/`
- [ ] **Step 1: Model Types (`delastelle-trifid-cube-cipher.types.ts`)**
  - Define `TrifidCubeParams` & `TrifidCipherResult`:
    ```typescript
    export interface TrifidCipherResult {
      readonly ciphertext: string;
      readonly period: number;
      readonly coordinateStream: {
        readonly z: readonly number[];
        readonly y: readonly number[];
        readonly x: readonly number[];
      };
      readonly fractionatedTriplets: readonly (readonly [number, number, number])[];
    }
    ```
- [ ] **Step 2: Model Tests (`delastelle-trifid-cube-cipher.test.ts`)**
  - Test round-trip encryption/decryption invariance: $\text{Decrypt}(\text{Encrypt}(M, K)) \equiv M$.
  - Test fractionating diffusion across period $N=5$.
- [ ] **Step 3: Pure Implementation (`delastelle-trifid-cube-cipher.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/polygraphic-ciphers/delastelle-trifid-cube-cipher`

---

### Task 16.2: `four-square-matrix-cross-cipher` Component
**Folder:** `geometry/src/polygraphic-ciphers/four-square-matrix-cross-cipher/`
- [ ] **Step 1: Model Types (`four-square-matrix-cross-cipher.types.ts`)**
  - Define `FourSquareQuadrantMatrices`: contains $G$ (Greek), $J$ (Jupiter 34), $S$ (Harmonic 33), $H$ (Hebrew Atbash).
  - Define `FourSquareCipherResult`.
- [ ] **Step 2: Model Tests (`four-square-matrix-cross-cipher.test.ts`)**
  - Test bilingual digraphic cross-encryption via opposite rectangular quadrant corners.
  - Assert round-trip reversibility.
- [ ] **Step 3: Pure Implementation (`four-square-matrix-cross-cipher.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/polygraphic-ciphers/four-square-matrix-cross-cipher`

---

### Task 16.3: `nihilist-matrix-cipher` Component
**Folder:** `geometry/src/polygraphic-ciphers/nihilist-matrix-cipher/`
- [ ] **Step 1: Model Types (`nihilist-matrix-cipher.types.ts`)**
  - Define `NihilistCipherParams` & `NihilistCipherResult`:
    ```typescript
    export interface NihilistCipherResult {
      readonly coordinateNumbers: readonly number[]; // Row × 10 + Col
      readonly keyStreamNumbers: readonly number[];
      readonly ciphertextSums: readonly number[];
    }
    ```
- [ ] **Step 2: Model Tests (`nihilist-matrix-cipher.test.ts`)**
  - Test coordinate encoding on $4 \times 4$ grid: cell `(2, 1)` encodes as `21`.
  - Test non-carrying addition with key sequence $[11, 15, 7]$.
  - Test decryption reversibility.
- [ ] **Step 3: Pure Implementation (`nihilist-matrix-cipher.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/polygraphic-ciphers/nihilist-matrix-cipher`

---

### Task 16.4: `playfair-4x4-rectangle-cipher` Component
**Folder:** `geometry/src/polygraphic-ciphers/playfair-4x4-rectangle-cipher/`
- [ ] **Step 1: Model Types (`playfair-4x4-rectangle-cipher.types.ts`)**
  - Define `PlayfairDigraphResult`:
    ```typescript
    export interface PlayfairDigraphResult {
      readonly inputDigraph: readonly [string, string];
      readonly outputDigraph: readonly [string, string];
      readonly ruleApplied: "rectangle" | "same-row" | "same-column";
    }
    ```
- [ ] **Step 2: Model Tests (`playfair-4x4-rectangle-cipher.test.ts`)**
  - Assert Rectangle Rule: `Emet` diagonal `(2, 1)א` and `(0, 2)ת` yields opposite corners `(2, 2)פ` and `(0, 1)ז` = **`פַּז` (*Paz*, Pure Gold [H6337])**.
  - Assert Row Shift Rule and Column Shift Rule.
  - Assert round-trip decryption invariance.
- [ ] **Step 3: Pure Implementation (`playfair-4x4-rectangle-cipher.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/polygraphic-ciphers/playfair-4x4-rectangle-cipher`




