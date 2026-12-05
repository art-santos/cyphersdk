# Component-Driven Architecture Refactoring Implementation Plan: Pure Functions, Dedicated Folders, Types & Tests

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the entire Geometric Matrix Cipher codebase into a modular, Component-Driven Architecture where every function is an isolated pure function residing in its own dedicated folder containing its type definitions (`<fn>.types.ts`), unit tests (`<fn>.test.ts`), pure implementation (`<fn>.ts`), and barrel export (`index.ts`).

**Architecture:** Decompose all monolithic modules into 18 domain namespaces under `geometry/src/`. For every function, first model its domain types in `<fn>.types.ts`, second author failing tests in `<fn>.test.ts`, third implement the deterministic pure function in `<fn>.ts`, and fourth re-export through local and public facades (`geometry/cipher-matrix.ts`, `geometry/index.ts`) guaranteeing 100% backwards compatibility and zero regressions across all 450+ unit tests.

**Tech Stack:** TypeScript (strict mode, zero `: any`, zero `@ts-ignore`), Bun (`bun test`, `bun:sqlite`), Three.js, MathBox, SVG Vector XML.

---

## Global Constraints

- **Component Structure Mandate:** Every function MUST reside in its own folder named in kebab-case: `geometry/src/<domain>/<function-name>/`.
- **Triad File Standard:** Each component folder MUST contain strictly:
  1. `<function-name>.types.ts` (Model types first)
  2. `<function-name>.test.ts` (Model tests second)
  3. `<function-name>.ts` (Pure deterministic implementation)
  4. `index.ts` (Barrel re-export)
- **Strict Purity:** Pure computation functions must have zero side-effects, immutable parameters (`readonly`), and no direct disk/network/database I/O.
- **Backwards Compatibility:** `geometry/index.ts` and `geometry/cipher-matrix.ts` MUST continue to re-export every existing public symbol so that all existing tests and CLI commands work without modification.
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

## Phase 1: Core Numerals & Ancient Arithmetic (`geometry/src/numerals/`)

### Task 1.1: `format-hebrew-punctuation` Component
**Folder:** `geometry/src/numerals/format-hebrew-punctuation/`
- [ ] **Step 1: Model Types (`format-hebrew-punctuation.types.ts`)**
  - Define `FormatHebrewPunctuationParams { readonly letters: readonly string[]; }`
- [ ] **Step 2: Model Tests (`format-hebrew-punctuation.test.ts`)**
  - Test single letter geresh: `["א"] -> "א׳"`
  - Test multi-letter gershayim: `["ק", "מ", "ד"] -> "קמ״ד"`
  - Test empty array: `[] -> ""`
- [ ] **Step 3: Pure Implementation (`format-hebrew-punctuation.ts`)**
  - Implement pure string interpolation.
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/format-hebrew-punctuation`

### Task 1.2: `decompose-hebrew-under-1000` Component
**Folder:** `geometry/src/numerals/decompose-hebrew-under-1000/`
- [ ] **Step 1: Model Types (`decompose-hebrew-under-1000.types.ts`)**
  - Define `NumeralBreakdown`, `HebrewDecomposeOptions`
- [ ] **Step 2: Model Tests (`decompose-hebrew-under-1000.test.ts`)**
  - Test standard breakdown: 123 -> `[qof, kaf, gimel]`
  - Test special cases: 15 -> `[tet, vav]`, 16 -> `[tet, zayin]`
  - Test final letters for hundreds (500 -> finalKaf, etc.)
- [ ] **Step 3: Pure Implementation (`decompose-hebrew-under-1000.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/decompose-hebrew-under-1000`

### Task 1.3: `to-hebrew` Component
**Folder:** `geometry/src/numerals/to-hebrew/`
- [ ] **Step 1: Model Types (`to-hebrew.types.ts`)**
  - Define `HebrewResult`, `HebrewOptions`
- [ ] **Step 2: Model Tests (`to-hebrew.test.ts`)**
  - Test positive integers, zero, negative integers, thousands notation.
- [ ] **Step 3: Pure Implementation (`to-hebrew.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/to-hebrew`

### Task 1.4: `decompose-greek-under-1000` Component
**Folder:** `geometry/src/numerals/decompose-greek-under-1000/`
- [ ] **Step 1: Model Types (`decompose-greek-under-1000.types.ts`)**
  - Define `GreekDecomposeOptions`, `NumeralBreakdown`
- [ ] **Step 2: Model Tests (`decompose-greek-under-1000.test.ts`)**
  - Test hundreds, tens, units, stigma vs digamma for 6.
- [ ] **Step 3: Pure Implementation (`decompose-greek-under-1000.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/decompose-greek-under-1000`

### Task 1.5: `to-greek` Component
**Folder:** `geometry/src/numerals/to-greek/`
- [ ] **Step 1: Model Types (`to-greek.types.ts`)**
  - Define `GreekResult`, `GreekOptions`
- [ ] **Step 2: Model Tests (`to-greek.test.ts`)**
  - Test integer conversions, keraia punctuation (`ʹ`), thousands notation (`͵`).
- [ ] **Step 3: Pure Implementation (`to-greek.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/to-greek`

### Task 1.6: `from-hebrew` Component
**Folder:** `geometry/src/numerals/from-hebrew/`
- [ ] **Step 1: Model Types (`from-hebrew.types.ts`)**
- [ ] **Step 2: Model Tests (`from-hebrew.test.ts`)**
  - Test parsing `"קמ״ד"` -> 144, `"יהוה"` -> 26, `"תתר״ף"` -> 1680.
- [ ] **Step 3: Pure Implementation (`from-hebrew.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/from-hebrew`

### Task 1.7: `from-greek` Component
**Folder:** `geometry/src/numerals/from-greek/`
- [ ] **Step 1: Model Types (`from-greek.types.ts`)**
- [ ] **Step 2: Model Tests (`from-greek.test.ts`)**
  - Test parsing `"ρκγʹ"` -> 123, `"͵α"` -> 1000, `"͵βκεʹ"` -> 2025.
- [ ] **Step 3: Pure Implementation (`from-greek.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/from-greek`

### Task 1.8: `calculate` Component
**Folder:** `geometry/src/numerals/calculate/`
- [ ] **Step 1: Model Types (`calculate.types.ts`)**
  - Define `CalculationResult`, `CalculatorOptions`
- [ ] **Step 2: Model Tests (`calculate.test.ts`)**
  - Test unified Hebrew + Greek numeral calculation.
- [ ] **Step 3: Pure Implementation (`calculate.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/numerals/calculate`

---

## Phase 2: 2D Matrix Engine (`geometry/src/matrix-2d/`)

### Task 2.1: `classify-dimension-geometry` Component
**Folder:** `geometry/src/matrix-2d/classify-dimension-geometry/`
- [ ] **Step 1: Model Types (`classify-dimension-geometry.types.ts`)**
  - Define `DimensionGeometryType = "Square2D" | "Cube3D" | "LatticeOdd"`, `DimensionGeometryInfo`
- [ ] **Step 2: Model Tests (`classify-dimension-geometry.test.ts`)**
  - Test square: 4, 9, 16, 25, 36 -> `Square2D`
  - Test cube: 27 -> `Cube3D` (dim 3)
  - Test odd: 7, 10, 26 -> `LatticeOdd`
- [ ] **Step 3: Pure Implementation (`classify-dimension-geometry.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/classify-dimension-geometry`

### Task 2.2: `normalize-uncial-greek` Component
**Folder:** `geometry/src/matrix-2d/normalize-uncial-greek/`
- [ ] **Step 1: Model Types (`normalize-uncial-greek.types.ts`)**
- [ ] **Step 2: Model Tests (`normalize-uncial-greek.test.ts`)**
  - Test combining diacritics stripping via NFD.
  - Test lunate sigma `Ϲ` and final sigma `ς` -> `Σ`.
  - Test whitespace and punctuation removal.
- [ ] **Step 3: Pure Implementation (`normalize-uncial-greek.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/normalize-uncial-greek`

### Task 2.3: `extract-square-segment` Component
**Folder:** `geometry/src/matrix-2d/extract-square-segment/`
- [ ] **Step 1: Model Types (`extract-square-segment.types.ts`)**
  - Define `SquareSegment`
- [ ] **Step 2: Model Tests (`extract-square-segment.test.ts`)**
  - Test extracting 16 letters for 4x4, 9 letters for 3x3, error on short length.
- [ ] **Step 3: Pure Implementation (`extract-square-segment.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/extract-square-segment`

### Task 2.4: `create-square-matrix` Component
**Folder:** `geometry/src/matrix-2d/create-square-matrix/`
- [ ] **Step 1: Model Types (`create-square-matrix.types.ts`)**
- [ ] **Step 2: Model Tests (`create-square-matrix.test.ts`)**
  - Test string sequence -> string[][], generic T[] -> T[][].
- [ ] **Step 3: Pure Implementation (`create-square-matrix.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/create-square-matrix`

### Task 2.5: `greek-atbash-char` & `apply-greek-atbash-matrix` Components
**Folders:**
- `geometry/src/matrix-2d/greek-atbash-char/`
- `geometry/src/matrix-2d/apply-greek-atbash-matrix/`
- [ ] **Step 1: Model Types & Tests**
  - Test classical 24-letter Greek Atbash: `Α <-> Ω`, `Β <-> Ψ`, `Ε <-> Υ`, etc.
  - Test involution property: `atbash(atbash(x)) === x`.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/greek-atbash-char geometry/src/matrix-2d/apply-greek-atbash-matrix`

### Task 2.6: `mirror-matrix` Component
**Folder:** `geometry/src/matrix-2d/mirror-matrix/`
- [ ] **Step 1: Model Types (`mirror-matrix.types.ts`)**
  - Define `MirrorAxis = "horizontal" | "vertical" | "both" | "none"`
- [ ] **Step 2: Model Tests (`mirror-matrix.test.ts`)**
  - Test horizontal LTR -> RTL reflection.
  - Test vertical, both, and none.
- [ ] **Step 3: Pure Implementation (`mirror-matrix.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/mirror-matrix`

### Task 2.7: `greek-char-to-isopsephy` Component
**Folder:** `geometry/src/matrix-2d/greek-char-to-isopsephy/`
- [ ] **Step 1: Model Types & Tests**
  - Test Milesian isopsephy values: `Α=1, Ι=10, Ρ=100, Ω=800`.
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/greek-char-to-isopsephy`

### Task 2.8: `matrix-to-numerical-grid` Component
**Folder:** `geometry/src/matrix-2d/matrix-to-numerical-grid/`
- [ ] **Step 1: Model Types (`matrix-to-numerical-grid.types.ts`)**
  - Define `NumericalGridResult`
- [ ] **Step 2: Model Tests (`matrix-to-numerical-grid.test.ts`)**
  - Test row sums, column sums, main diagonal, anti-diagonal, grand total.
  - Test canonical Revelation 22:21 Line 2: Grand Total = 3916, Anti-diag = 92, Corners = 1690.
- [ ] **Step 3: Pure Implementation (`matrix-to-numerical-grid.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/matrix-2d/matrix-to-numerical-grid`

### Task 2.9: `format-framed-matrix` Component
**Folder:** `geometry/src/matrix-2d/format-framed-matrix/`
- [x] **Step 1: Model Types & Tests**
  - Test ASCII grid box formatting with side-by-side sums.
- [x] **Step 2: Pure Implementation & Export**
- [x] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/format-framed-matrix`

### Task 2.10: `value-to-mispar-gadol-char` & `numerical-grid-to-hebrew-matrix` Components
**Folders:**
- `geometry/src/matrix-2d/value-to-mispar-gadol-char/`
- `geometry/src/matrix-2d/numerical-grid-to-hebrew-matrix/`
- [ ] **Step 1: Model Types & Tests**
  - Test sofit letter valuations: 500->ך, 600->ם, 700->ן, 800->ף, 900->ץ.
  - Test grid transformation into Hebrew characters.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/matrix-2d/value-to-mispar-gadol-char`

---

## Phase 3: 3D Euclidean Cube Engine (`geometry/src/cube-3d/`)

### Task 3.1: `normalize-line-1-uncial` & `create-3d-cube-matrix` Components
**Folders:**
- `geometry/src/cube-3d/normalize-line-1-uncial/`
- `geometry/src/cube-3d/create-3d-cube-matrix/`
- [ ] **Step 1: Model Types & Tests**
  - Test 27 uncial characters `ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ`.
  - Test bijective mapping into `grid[z][y][x]` ($3 \times 3 \times 3$).
  - Test `ERR_INVALID_CUBE_LENGTH` on non-27 length.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/create-3d-cube-matrix`

### Task 3.2: `get-3d-cube-centroid` Component
**Folder:** `geometry/src/cube-3d/get-3d-cube-centroid/`
- [ ] **Step 1: Model Types (`get-3d-cube-centroid.types.ts`)**
  - Define `Cube3DCentroid`, `Cube3DCoordinate`
- [ ] **Step 2: Model Tests (`get-3d-cube-centroid.test.ts`)**
  - Test coordinate strictly `(1, 1, 1)`.
  - Test plaintext centroid is `'Ο'` (70).
  - Test Atbash centroid is `'Κ'` (20).
- [ ] **Step 3: Pure Implementation (`get-3d-cube-centroid.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/cube-3d/get-3d-cube-centroid`

### Task 3.3: `compute-3d-layer-sums` & `apply-greek-atbash-3d` Components
**Folders:**
- `geometry/src/cube-3d/compute-3d-layer-sums/`
- `geometry/src/cube-3d/apply-greek-atbash-3d/`
- [ ] **Step 1: Model Types & Tests**
  - Test Plaintext Layer Sums: $L_0 = 1689, L_1 = 1218, L_2 = 2150 \implies \mathbf{5057}$.
  - Test Atbash Layer Sums: $L_0 = 1132, L_1 = 477, L_2 = 157 \implies \mathbf{1766}$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/compute-3d-layer-sums`

### Task 3.4: `compute-space-diagonals` Component
**Folder:** `geometry/src/cube-3d/compute-space-diagonals/`
- [ ] **Step 1: Model Types (`compute-space-diagonals.types.ts`)**
  - Define `SpaceDiagonalInfo`
- [ ] **Step 2: Model Tests (`compute-space-diagonals.test.ts`)**
  - Test Diag 1: $(0,0,0)\text{Η} \to (1,1,1)\text{Ο} \to (2,2,2)\text{Υ} = \mathbf{478}$
  - Test Diag 2: $(0,0,2)\text{Α} \to (1,1,1)\text{Ο} \to (2,2,0)\text{Τ} = \mathbf{371}$
  - Test Diag 3: $(0,2,0)\text{Τ} \to (1,1,1)\text{Ο} \to (2,0,2)\text{Χ} = \mathbf{970}$
  - Test Diag 4: $(0,2,2)\text{Υ} \to (1,1,1)\text{Ο} \to (2,0,0)\text{Ο} = \mathbf{540}$
  - Test Combined Diagonal Energy: $\mathbf{2359}$.
- [ ] **Step 3: Pure Implementation (`compute-space-diagonals.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/cube-3d/compute-space-diagonals`

### Task 3.5: `trace-3d-cubic-rays` & `run-3d-cube-cipher` Components
**Folders:**
- `geometry/src/cube-3d/trace-3d-cubic-rays/`
- `geometry/src/cube-3d/run-3d-cube-cipher/`
- [ ] **Step 1: Model Types & Tests**
  - Test exact 178 total rays: 54 orthogonal 1D + 108 planar 2D + 16 space 3D.
  - Test end-to-end orchestrator output structure.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/cube-3d/trace-3d-cubic-rays`

---

## Phase 4: Dual-Seal Coupling Tensor (`geometry/src/coupling/`)

### Task 4.1: `calculate-dual-seal-coupling` Component
**Folder:** `geometry/src/coupling/calculate-dual-seal-coupling/`
- [ ] **Step 1: Model Types (`calculate-dual-seal-coupling.types.ts`)**
  - Define `DualSealCouplingResult`, `DualSealCentroidNode`, `DualSealKeystoneNode`, `DualSealCouplingVector`
- [ ] **Step 2: Model Tests (`calculate-dual-seal-coupling.test.ts`)**
  - Test combined invariant: $5057\text{ (Cube)} + 3916\text{ (Matrix)} = \mathbf{8973}$.
  - Test reciprocal square energy: $1766 + 2459 = 4225 = \mathbf{65^2}$.
  - Test Da'at interlock energy: $70\text{ (Ο)} + 400\text{ (ת)} = \mathbf{470}$.
  - Test coupling vector: $(1, 1, 1) \longrightarrow (0, 2)$.
- [ ] **Step 3: Pure Implementation (`calculate-dual-seal-coupling.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/coupling/calculate-dual-seal-coupling`

---

## Phase 5: Keystone Tav & Temple Architecture (`geometry/src/keystone/`, `geometry/src/temple/`)

### Task 5.1: `filter-keystone-word-paths` & `get-canonical-keystone-words` Components
**Folders:**
- `geometry/src/keystone/filter-keystone-word-paths/`
- `geometry/src/keystone/get-canonical-keystone-words/`
- [ ] **Step 1: Model Types & Tests**
  - Test filtering only paths intersecting `(0, 2)ת`.
  - Test the 7 canonical covenant words: `פתר` ($680$), `מפת` ($520$), `פאת` ($481$), `נתז` ($457$), `תרפא` ($681$), `מתת` ($840$), `תת` ($800$).
  - Test invariant sum across all 7 words: $\mathbf{4459}$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/keystone/filter-keystone-word-paths`

### Task 5.2: `calculate-keystone-radiance` & `format-keystone-report` Components
**Folders:**
- `geometry/src/keystone/calculate-keystone-radiance/`
- `geometry/src/keystone/format-keystone-report/`
- [ ] **Step 1: Model Types & Tests**
  - Test 16 radiance vectors from `(0, 2)`.
  - Test distance at origin is $0$, maximum distance at `(3, 0)` is $\sqrt{13} \approx 3.606$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/keystone/calculate-keystone-radiance`

### Task 5.3: `is-outer-wall-coordinate` & `is-inner-sanctuary-coordinate` Components
**Folders:**
- `geometry/src/temple/is-outer-wall-coordinate/`
- `geometry/src/temple/is-inner-sanctuary-coordinate/`
- [ ] **Step 1: Model Types & Tests**
  - Test disjoint partition: 12 outer wall cells $\cap$ 4 inner sanctuary cells $= \emptyset$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/temple/is-outer-wall-coordinate`

### Task 5.4: `decompose-temple-structure` & `format-temple-report` Components
**Folders:**
- `geometry/src/temple/decompose-temple-structure/`
- `geometry/src/temple/format-temple-report/`
- [ ] **Step 1: Model Types & Tests**
  - Test raw sums: outer $3794$, inner $122$, total $3916$.
  - Test Keter transfer: $620$ (`כתר`).
  - Test consecrated sums: outer $3174$ (`מָרָן נָתַז נֶזֶם`), inner $742$ (`אַפָּא אֱמֶת וְאָמֵן`, Rev 22:4).
  - Test consecrated invariant: $3174 + 742 = \mathbf{3916}$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/temple/decompose-temple-structure`

---

## Phase 6: Continuous Phrasal Engine & Eulerian Loop (`geometry/src/phrases/`)

### Task 6.1: `calculate-coordinate-distance` Component
**Folder:** `geometry/src/phrases/calculate-coordinate-distance/`
- [ ] **Step 1: Model Types & Tests**
  - Test Chebyshev norm: $\max(|\Delta r|, |\Delta c|)$.
  - Test same cell $= 0$, adjacent orthogonal/diagonal $= 1$, distant $\ge 2$.
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/calculate-coordinate-distance`

### Task 6.2: `verify-eulerian-circuit` Component
**Folder:** `geometry/src/phrases/verify-eulerian-circuit/`
- [ ] **Step 1: Model Types & Tests**
  - Test 10 nodes, total gematria strictly $\mathbf{4144}$.
  - Test closure: origin $(0, 3)\text{נ} \to$ terminus $(0, 3)\text{נ}$.
  - Test Node 2 (`מרנ`) to Node 3 (`פתר`) contiguous handoff ($\Delta \le 1$).
  - Test Node 5 (`רָפָא`) coordinates: `(3, 1) -> (1, 2) -> (2, 2)` (gematria $281$).
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/verify-eulerian-circuit`

### Task 6.3: `generate-hamiltonian-sentences` Component
**Folder:** `geometry/src/phrases/generate-hamiltonian-sentences/`
- [ ] **Step 1: Model Types & Tests**
  - Test 4 sentences: reverseRow (16), reverseCol (16), forwardCol (16), centralCore (8).
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/generate-hamiltonian-sentences`

### Task 6.4: `get-canonical-46-chained-phrases` & `find-contiguous-chains` Components
**Folders:**
- `geometry/src/phrases/get-canonical-46-chained-phrases/`
- `geometry/src/phrases/find-contiguous-chains/`
- [ ] **Step 1: Model Types & Tests**
  - Test 46 canonical pairs.
  - Test DFS contiguous chaining with $d \le 1$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/find-contiguous-chains`

### Task 6.5: `format-phrases-document` & `export-phrases-document` Components
**Folders:**
- `geometry/src/phrases/format-phrases-document/`
- `geometry/src/phrases/export-phrases-document/`
- [ ] **Step 1: Model Types & Tests**
  - Test complete document formatting and file writing.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/phrases/format-phrases-document`

---

## Phase 7: 4D Tesseract Hypercube Engine (`geometry/src/tesseract-4d/`)

### Task 7.1: `get-tesseract-vertices` & `get-tesseract-edges` Components
**Folders:**
- `geometry/src/tesseract-4d/get-tesseract-vertices/`
- `geometry/src/tesseract-4d/get-tesseract-edges/`
- [ ] **Step 1: Model Types & Tests**
  - Test 16 vertices, binary `(b3, b2, b1, b0)`, centered norm strictly $2.0$.
  - Test 32 edges connecting pairs with Hamming distance $= 1$.
  - Test Euler-Poincaré characteristic: $16 - 32 + 24 - 8 = 0$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/get-tesseract-vertices`

### Task 7.2: `rotate-4d` & `rotate-4d-composite` Components
**Folders:**
- `geometry/src/tesseract-4d/rotate-4d/`
- `geometry/src/tesseract-4d/rotate-4d-composite/`
- [ ] **Step 1: Model Types & Tests**
  - Test all 6 planes: $XY, XZ, YZ$ (3D) and $XW, YW, ZW$ (4D hyper).
  - Test Euclidean norm conservation: $\|R(\theta) v\| \equiv \|v\|$.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/rotate-4d`

### Task 7.3: `project-4d-to-3d` & `project-tesseract` Components
**Folders:**
- `geometry/src/tesseract-4d/project-4d-to-3d/`
- `geometry/src/tesseract-4d/project-tesseract/`
- [ ] **Step 1: Model Types & Tests**
  - Test perspective projection $x / (d - w), y / (d - w), z / (d - w)$.
  - Test singularity clamping ($d \ge 2.001$).
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/project-4d-to-3d`

### Task 7.4: `compute-keystone-hyper-cross` Component
**Folder:** `geometry/src/tesseract-4d/compute-keystone-hyper-cross/`
- [ ] **Step 1: Model Types & Tests**
  - Test Keystone `(0, 0, 1, 0)ת` ($400$).
  - Test 4 unit basis neighbors: `[3, 0, 6, 10]` (`['נ', 'ף', 'א', 'פ']`).
  - Test neighbor sum $931$, total hyper-cross sum: $400 + 931 = \mathbf{1331} = \mathbf{11^3}$.
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/compute-keystone-hyper-cross`

### Task 7.5: `partition-tesseract-temple` & `compute-4d-gray-code-ribbon` Components
**Folders:**
- `geometry/src/tesseract-4d/partition-tesseract-temple/`
- `geometry/src/tesseract-4d/compute-4d-gray-code-ribbon/`
- [ ] **Step 1: Model Types & Tests**
  - Test Throne Room centroid strictly $(0, 0, 0, 0)$.
  - Test 16-step closed Hamiltonian Gray code cycle (sum $3916$).
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/partition-tesseract-temple`

### Task 7.6: `calculate-dual-16-matrix-coupling` & `build-tesseract-4d` Components
**Folders:**
- `geometry/src/tesseract-4d/calculate-dual-16-matrix-coupling/`
- `geometry/src/tesseract-4d/build-tesseract-4d/`
- [ ] **Step 1: Model Types & Tests**
  - Test Line 2 ($3916$) + Colophon ($2801$) = $\mathbf{6717}$.
  - Test unified 4D model assembly.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/tesseract-4d/build-tesseract-4d`

---

## Phase 8: Colophon Cipher Pipeline (`geometry/src/colophon/`)

### Task 8.1: `normalize-colophon-greek` & `build-colophon-greek-grid` Components
**Folders:**
- `geometry/src/colophon/normalize-colophon-greek/`
- `geometry/src/colophon/build-colophon-greek-grid/`
- [ ] **Step 1: Model Types & Tests**
  - Test `COLOPHON` -> 16 uppercase letters.
  - Test Greek source grid (Plaintext Grand Total: $\mathbf{2843}$).
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/colophon/normalize-colophon-greek`

### Task 8.2: `build-colophon-hebrew-matrix` Component
**Folder:** `geometry/src/colophon/build-colophon-hebrew-matrix/`
- [ ] **Step 1: Model Types & Tests**
  - Test 24-letter Greek Atbash + horizontal reflection.
  - Test row sums: $[900, 867, 169, 865]$, Grand Total: $\mathbf{2801}$.
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/colophon/build-colophon-hebrew-matrix`

### Task 8.3: `analyze-colophon-sanctuary-partition` Component
**Folder:** `geometry/src/colophon/analyze-colophon-sanctuary-partition/`
- [ ] **Step 1: Model Types & Tests**
  - Test Inner Throne $2 \times 2$ quad sums strictly to $\mathbf{153}$ (`הַפֶּסַח`, *ha-Pesach*).
  - Test Outer Wall sums to $2648$, Total: $2801$.
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/colophon/analyze-colophon-sanctuary-partition`

### Task 8.4: `extract-colophon-messianic-roots` Component
**Folder:** `geometry/src/colophon/extract-colophon-messianic-roots/`
- [ ] **Step 1: Model Types & Tests**
  - Test *Pesach* ($148$), *Chakam* ($68$), *Hafak* ($105$), *Kesef* ($880$), *Abah* ($8$).
- [ ] **Step 2: Pure Implementation & Export**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/colophon/extract-colophon-messianic-roots`

### Task 8.5: `compute-colophon-dual-coupling`, `run-colophon-cipher`, `generate-colophon-report` Components
**Folders:**
- `geometry/src/colophon/compute-colophon-dual-coupling/`
- `geometry/src/colophon/run-colophon-cipher/`
- `geometry/src/colophon/generate-colophon-report/`
- `geometry/src/colophon/export-colophon-decryptograph/`
- [ ] **Step 1: Model Types & Tests**
  - Test Tri-Seal Grand Invariant: $5057 + 3916 + 2801 = \mathbf{11774}$.
  - Test RULES.md Section 9 7-section layout report generation.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/colophon/run-colophon-cipher`

---

## Phase 9: 2D Ray Tracing, Deduplication & Dynamic Synthesis (`geometry/src/ray-tracing-2d/`, `deduplication/`, `synthesis/`)

### Task 9.1: Ray Tracing Components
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
- [ ] **Step 1: Model Types & Tests for each ray tracer**
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/ray-tracing-2d`

### Task 9.2: Deduplication Components
**Folders under `geometry/src/deduplication/`:**
- `get-path-tier/`
- `consolidate-word-cards-by-lemma/`
- `format-word-card/`
- `format-master-lemma-card/`
- `format-language-word-block/`
- [ ] **Step 1: Model Types & Tests**
  - Test consolidation of 136 surface occurrences into exactly 74 master cards.
  - Test 4-tier cryptographic precedence.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/deduplication`

### Task 9.3: Dynamic Synthesis & Report Components
**Folders under `geometry/src/synthesis/`:**
- `format-canonical-27-synthesis/`
- `format-dynamic-synthesis/`
- `format-cipher-report/`
- `format-two-letter-report/`
- `generate-cipher-filename/`
- `save-cipher-report/`
- [ ] **Step 1: Model Types & Tests**
  - Test 4-part dynamic synthesis for arbitrary input texts.
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/synthesis`

---

## Phase 10: Visualizers, MathBox & Server (`geometry/src/visualizer/`, `server/`)

### Task 10.1: SVG Generators & Projection Components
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
- [ ] **Step 1: Model Types & Tests for each visual component**
- [ ] **Step 2: Pure Implementations & Exports**
- [ ] **Step 3: Verify tests pass:** `bun test geometry/src/visualizer`

### Task 10.2: Local Visualizer HTTP Server (`geometry/src/server/`)
**Folder:** `geometry/src/server/`
- [ ] **Step 1: Model Types & Tests (`start-visualizer-server.test.ts`)**
- [ ] **Step 2: Pure Implementation using native `Bun.serve`**
- [ ] **Step 3: Wire CLI `--serve` and update `package.json`**
- [ ] **Step 4: Verify tests pass:** `bun test geometry/src/server`

---

## Phase 11: Hill Cipher & Cryptanalytic Diffusion (`geometry/src/hill-cipher/`)

### Task 11.1: `test-hill-invertibility` Component
**Folder:** `geometry/src/hill-cipher/test-hill-invertibility/`
- [ ] **Step 1: Model Types (`test-hill-invertibility.types.ts`)**
  - Define `HillInvertibilityResult { readonly modulus: number; readonly determinant: number; readonly gcd: number; readonly isInvertible: boolean; }`
- [ ] **Step 2: Model Tests (`test-hill-invertibility.test.ts`)**
  - Test invertibility over $\mathbb{F}_{23}, \mathbb{F}_{31}, \mathbb{F}_{37}, \mathbb{F}_{89}$.
  - Test singularity over $\mathbb{Z}_{24}, \mathbb{Z}_{26}, \mathbb{Z}_{27}$.
- [ ] **Step 3: Pure Implementation (`test-hill-invertibility.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/hill-cipher/test-hill-invertibility`

### Task 11.2: `compute-modular-matrix-inverse` Component
**Folder:** `geometry/src/hill-cipher/compute-modular-matrix-inverse/`
- [ ] **Step 1: Model Types (`compute-modular-matrix-inverse.types.ts`)**
  - Define `ModularInverseParams`, `ModularInverseResult`
- [ ] **Step 2: Model Tests (`compute-modular-matrix-inverse.test.ts`)**
  - Test matrix inversion via adjugate modulo $m$: $M^{-1} M \equiv I \pmod m$.
- [ ] **Step 3: Pure Implementation (`compute-modular-matrix-inverse.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/hill-cipher/compute-modular-matrix-inverse`

### Task 11.3: `recover-hill-key` Component (Known-Plaintext Attack)
**Folder:** `geometry/src/hill-cipher/recover-hill-key/`
- [ ] **Step 1: Model Types (`recover-hill-key.types.ts`)**
  - Define `KnownPlaintextAttackParams`, `RecoveredHillKeyResult`
- [ ] **Step 2: Model Tests (`recover-hill-key.test.ts`)**
  - Test solving $K \equiv C \cdot P^{-1} \pmod p$ over $\mathbb{F}_{23}$ and $\mathbb{F}_{37}$.
  - Assert $K \cdot P \equiv C \pmod p$.
- [ ] **Step 3: Pure Implementation (`recover-hill-key.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/hill-cipher/recover-hill-key`

### Task 11.4: `apply-affine-hill-cipher` Component
**Folder:** `geometry/src/hill-cipher/apply-affine-hill-cipher/`
- [ ] **Step 1: Model Types (`apply-affine-hill-cipher.types.ts`)**
  - Define `AffineHillParams`, `AffineHillResult`
- [ ] **Step 2: Model Tests (`apply-affine-hill-cipher.test.ts`)**
  - Test encryption $\mathbf{c} \equiv K \mathbf{p} + \mathbf{b} \pmod m$ and decryption.
- [ ] **Step 3: Pure Implementation (`apply-affine-hill-cipher.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/hill-cipher/apply-affine-hill-cipher`

### Task 11.5: `verify-affine-hill-equivalence` Component
**Folder:** `geometry/src/hill-cipher/verify-affine-hill-equivalence/`
- [ ] **Step 1: Model Types (`verify-affine-hill-equivalence.types.ts`)**
  - Define `AffineHillEquivalenceResult`
- [ ] **Step 2: Model Tests (`verify-affine-hill-equivalence.test.ts`)**
  - Prove mathematically that $H_{\text{ord}} \equiv (-G_{\text{ord}} \cdot J_4 + 23 \cdot \mathbf{1}) \pmod{24}$.
- [ ] **Step 3: Pure Implementation (`verify-affine-hill-equivalence.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/hill-cipher/verify-affine-hill-equivalence`

### Task 11.6: `measure-avalanche-diffusion` Component
**Folder:** `geometry/src/hill-cipher/measure-avalanche-diffusion/`
- [ ] **Step 1: Model Types (`measure-avalanche-diffusion.types.ts`)**
  - Define `DiffusionMetrics`, `StrictAvalancheResult`
- [ ] **Step 2: Model Tests (`measure-avalanche-diffusion.test.ts`)**
  - Test Strict Avalanche Criterion (SAC) deltas: linear Hill mixing vs. 4-tier geometric ray tracing.
- [ ] **Step 3: Pure Implementation (`measure-avalanche-diffusion.ts`)**
- [ ] **Step 4: Barrel Export (`index.ts`)**
- [ ] **Step 5: Verify tests pass:** `bun test geometry/src/hill-cipher/measure-avalanche-diffusion`

---

## Phase 12: Final Facade Wiring & Full Quality Gate

- [x] **Task 12.1: Re-export all domain modules from `geometry/cipher/index.ts`**
- [x] **Task 12.2: Re-export all symbols from `geometry/cipher-matrix.ts`**
- [x] **Task 12.3: Re-export all symbols from `geometry/index.ts`**
- [x] **Task 12.4: Run full test suite:** `bun test` (Assert 100% green across all 450+ tests)
- [x] **Task 12.5: Run strict static type check:** `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors)
- [x] **Task 12.6: Zero-`any` / zero-suppression audit across all `.ts` files**
- [x] **Task 12.7: Run CLI multi-flag verification:** `bun run calc --dual-seal --plot --tesseract --colophon`
