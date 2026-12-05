# Universal Verse SDK Decoupling & Parametric Generalization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Decouple all hardcoded Revelation 22:21 and Revelation Colophon constants, strings, and silent fallbacks from core mathematical and geometric matrix algorithms, extracting them into a dedicated reference corpora registry while enabling all SDK utilities to operate parametrically on any biblical verse or arbitrary text matrix.

**Architecture:** Isolate Revelation 22:21 and Revelation Colophon data into `src/corpora/` as immutable reference presets. Refactor core algorithms in `src/keystone/`, `src/temple/`, `src/phrases/`, `src/cube-3d/`, `src/coupling/`, `src/tesseract-4d/`, `src/pattern-engine/`, and `src/synthesis/` to be 100% parametric (accepting arbitrary dimensions $N \times M$, alphabet ring $\mathbb{Z}/m\mathbb{Z}$, and coordinates). Refactor the quality gate and seam verifier to validate engine soundness independently from corpus-specific numerical invariants.

**Tech Stack:** TypeScript 6 / 7, Bun (`bun test`), Effect-TS, LibSQL SQLite, Bijective Mispar Gadol / Greek Isopsephy mappings, Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean arithmetic.

**Spec:** User directive: "Should an SDK have hardcoded values embedded? Of course not, that's terrible. We should be able to apply these utilities for any verse."

---

## Global Constraints

- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Invariant:** Modular reduction must satisfy Euclidean non-negative reduction $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$.
- **Zero-Any Governance:** Zero instances of `: any`, `<any>`, or `as any`.
- **Zero Suppression Directives:** Zero `@ts-ignore`, `@ts-expect-error`, or `@ts-nocheck` comments.
- **Deep Immutability:** All returned objects, matrices, vectors, and reports must be deeply frozen with `Object.freeze()` or `deepFreeze()`.
- **Backward Compatibility:** Existing public functions must maintain their export signatures; canonical Revelation presets must remain available as opt-in imports or default options.
- **Offline Purity:** No external network requests; all operations must execute offline.

---

## Review Focus

1. **Non-27/16-length texts in 3D/2D engines:** Passing a verse with 10 or 35 characters must not silently substitute Revelation 22:21 text or fail with unhandled index errors; it must respect caller padding/truncation options or throw descriptive `MatrixDimensionError`.
2. **Arbitrary matrix dimensions in Temple decomposition:** Passing a $3 \times 3$, $5 \times 5$, or $6 \times 6$ matrix into `decomposeTempleStructure()` must correctly partition the perimeter shell of $4(d-1)$ cells and inner core of $(d-2)^2$ cells without hardcoding dimension 4.
3. **Dynamic keystone hub extraction:** Passing an arbitrary matrix without Tav (`ת`) at $(0, 2)$ into keystone radiance or path filtering must evaluate vectors from the queried coordinate rather than falling back to $(0, 2)$ or returning hardcoded covenant words.
4. **Arbitrary transition graphs in Eulerian circuits:** Calling `verifyEulerianCircuit()` on a matrix that contains no closed cycle must return `isClosedLoop: false` with the actual visited nodes instead of returning the canonical 10-node Revelation cycle.
5. **Quality gate on arbitrary verse matrices:** Calling `auditGrandInvariants()` or `verifyAlgebraicInvariants()` on Genesis 1:1 or John 1:1 must evaluate the true grand total and traces of that matrix, returning valid structural reports rather than asserting failure because the sum does not equal 3916.

---

## File Structure

```text
src/
├── corpora/                                      # [NEW] Isolated canonical reference datasets
│   ├── index.ts                                  # Export barrel for corpora presets
│   ├── revelation-22-21.ts                       # Revelation 22:21 Line 1 & Line 2 datasets
│   ├── colophon.ts                    # Revelation Colophon dataset
│   └── sample-verses.ts                          # Golden exemplars: Genesis 1:1, John 1:1, etc.
│
├── keystone/                                     # Generalized keystone & nodal hub engines
│   ├── filter-keystone-word-paths/               # Parametric path filtering by coordinate
│   ├── calculate-keystone-radiance/              # Parametric vector radiance field
│   └── get-canonical-keystone-words/             # Parametric or preset-backed word getter
│
├── temple/                                       # Generalized shell decomposition
│   └── decompose-temple-structure/               # Any d x d matrix perimeter vs core partition
│
├── phrases/                                      # Dynamic graph traversal
│   ├── verify-eulerian-circuit/                  # Dynamic graph Eulerian evaluator
│   └── generate-hamiltonian-sentences/           # Dynamic serpent ribbon letter & word extractor
│
├── cube-3d/                                      # Parametric 3D tensor engine
│   ├── normalize-line-1-uncial/                  # Parametric Greek uncial normalizer
│   └── run-3d-cube-cipher/                       # Parametric 3D cube cipher pipeline
│
├── coupling/                                     # Parametric multi-tensor coupling
│   └── calculate-dual-seal-coupling/             # Pure 3D-to-2D tensor coupling operator
│
├── synthesis/                                    # Dynamic report synthesis
│   └── format-dynamic-synthesis/                 # Dynamic synthesis without Rev22 bypass
│
├── pattern-engine/                               # Parametric pattern discovery
│   └── positive-engine/algebraic-invariants/     # Pure matrix invariants with optional target checks
│
├── shared/                                       # Core invariants & mathematical constants
│   └── matrix-invariants.ts                      # Parameterized invariant checkers
│
└── features/                                     # High-level Curry-Howard feature facades
    ├── temple-keystone/                          # Parametric temple-keystone service
    ├── phrases-eulerian/                         # Parametric phrases service
    ├── quality-gate/                             # Code quality + opt-in corpus audit
    └── codices-manuscripts/verse-importer/       # Multi-book offline verse importer
```

---

## Tasks

### Task 1: Establish Corpora Presets Registry (`src/corpora/`)

**Files:**
- Create: `src/corpora/revelation-22-21.ts`
- Create: `src/corpora/colophon.ts`
- Create: `src/corpora/sample-verses.ts`
- Create: `src/corpora/index.ts`
- Test: `test/unit/corpora-registry.spec.ts`

**Interfaces:**
- Produces:
  - `REVELATION_22_21_PRESET`: canonical uncials, 4x4 matrix, 3x3x3 cube, invariants ($5057$, $3916$, $8973$, $4225$, $470$, $1690$, $92$), $46$ phrases, $7$ keystone words.
  - `COLOPHON_PRESET`: 16 uncials, 4x4 matrix, invariants ($2843$, $2801$, $6717$, $11774$, $153$, $2648$).
  - `SAMPLE_VERSES`: canonical uncial transcripts for Genesis 1:1, John 1:1, Matthew 28:19.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/corpora-registry.spec.ts
import { describe, expect, it } from "bun:test";
import {
  REVELATION_22_21_PRESET,
  COLOPHON_PRESET,
  SAMPLE_VERSES,
} from "../../src/corpora/index.ts";

describe("Corpora Presets Registry", () => {
  it("should export complete Revelation 22:21 canonical dataset", () => {
    expect(REVELATION_22_21_PRESET.line1Uncial).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
    expect(REVELATION_22_21_PRESET.line2Uncial).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    expect(REVELATION_22_21_PRESET.invariants.grandTotal).toBe(3916);
    expect(REVELATION_22_21_PRESET.invariants.cubePlaintextSum).toBe(5057);
    expect(REVELATION_22_21_PRESET.invariants.combinedInvariant).toBe(8973);
    expect(REVELATION_22_21_PRESET.keystoneWords.length).toBe(7);
    expect(REVELATION_22_21_PRESET.chainedPhrases.length).toBe(46);
  });

  it("should export complete Revelation Colophon canonical dataset", () => {
    expect(COLOPHON_PRESET.uncial).toBe("COLOPHON");
    expect(COLOPHON_PRESET.plaintextSum).toBe(2843);
    expect(COLOPHON_PRESET.atbashSum).toBe(2801);
    expect(COLOPHON_PRESET.innerThroneSum).toBe(153);
  });

  it("should export diverse multi-book sample verses", () => {
    expect(SAMPLE_VERSES["GEN:1:1"]).toBeDefined();
    expect(SAMPLE_VERSES["JHN:1:1"]).toBeDefined();
    expect(SAMPLE_VERSES["MAT:28:19"]).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/corpora-registry.spec.ts`
Expected: FAIL with module not found `../../src/corpora/index.ts`.

- [ ] **Step 3: Implement `src/corpora/` modules**

Extract canonical datasets from `src/keystone/`, `src/temple/`, `src/phrases/`, and `src/colophon/` into clean, deep-frozen data structures in `src/corpora/`.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/corpora-registry.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/corpora/ test/unit/corpora-registry.spec.ts
git commit -m "feat(corpora): create dedicated biblical corpora and reference presets registry"
```

---

### Task 2: Generalize Keystone Subsystem (Dynamic Nodal Hubs & Parametric Coordinates)

**Files:**
- Modify: `src/keystone/filter-keystone-word-paths/filter-keystone-word-paths.ts`
- Modify: `src/keystone/filter-keystone-word-paths/filter-keystone-word-paths.types.ts`
- Modify: `src/keystone/calculate-keystone-radiance/calculate-keystone-radiance.ts`
- Modify: `src/keystone/get-canonical-keystone-words/get-canonical-keystone-words.ts`
- Modify: `src/features/temple-keystone/temple-keystone.service.ts`
- Test: `test/unit/parametric-keystone.spec.ts`

**Interfaces:**
- Consumes: `REVELATION_22_21_PRESET` from `src/corpora/index.ts`.
- Produces:
  - `calculateKeystoneRadiance(matrix, numGrid, coordinate)`: accepts *any* origin coordinate and arbitrary matrix dimensions.
  - `filterKeystoneWordPaths(wordPaths, coordinate)`: filters paths intersecting the specified coordinate.
  - `getCanonicalKeystoneWords(preset?)`: returns preset words when requested, or empty array for non-preset matrices.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/parametric-keystone.spec.ts
import { describe, expect, it } from "bun:test";
import {
  calculateKeystoneRadiance,
  filterKeystoneWordPaths,
} from "../../src/keystone/index.ts";

describe("Parametric Keystone Subsystem", () => {
  it("should calculate radiance vector field from arbitrary coordinate on custom 3x3 matrix", () => {
    const customMatrix = [
      ["Α", "Β", "Γ"],
      ["Δ", "Ε", "Ϝ"],
      ["Ζ", "Η", "Θ"],
    ];
    const customGrid = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];
    const centerCoord = { row: 1, col: 1 };

    const result = calculateKeystoneRadiance(customMatrix, customGrid, centerCoord);
    expect(result.keystoneCoord).toEqual({ row: 1, col: 1 });
    expect(result.keystoneChar).toBe("Ε");
    expect(result.keystoneValue).toBe(5);
    expect(result.vectors.length).toBe(9);
    // Center cell has 0 distance
    const centerVec = result.vectors.find(v => v.coord.row === 1 && v.coord.col === 1);
    expect(centerVec?.distance).toBe(0);
  });

  it("should filter paths intersecting arbitrary user-specified coordinate", () => {
    const paths = [
      { id: "p1", coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { id: "p2", coordinates: [{ row: 1, col: 1 }, { row: 2, col: 2 }] },
      { id: "p3", coordinates: [{ row: 0, col: 1 }, { row: 1, col: 1 }] },
    ];

    const filtered = filterKeystoneWordPaths(paths, { row: 0, col: 0 });
    expect(filtered.map(p => p.id)).toEqual(["p1"]);

    const filteredCenter = filterKeystoneWordPaths(paths, { row: 1, col: 1 });
    expect(filteredCenter.map(p => p.id)).toEqual(["p2", "p3"]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/parametric-keystone.spec.ts`
Expected: FAIL with dimension assertion or vector count mismatch (expects 16 cells instead of 9).

- [ ] **Step 3: Refactor `src/keystone/` to support arbitrary dimensions and coordinates**

1. Update `calculateKeystoneRadiance` to iterate over `matrix.length` and `matrix[0].length` rather than hardcoded 4x4 loop.
2. Ensure `keystoneCoord` defaults to `(0, 0)` if not provided, or accepts explicit coordinates.
3. Import `CANONICAL_KEYSTONE_HEBREW_MATRIX` from `src/corpora/revelation-22-21.ts` for backward-compatible defaults.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/parametric-keystone.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS (all 7499+ pass).

- [ ] **Step 6: Commit**

```bash
git add src/keystone/ src/features/temple-keystone/ test/unit/parametric-keystone.spec.ts
git commit -m "refactor(keystone): generalize keystone radiance and path filtering for arbitrary coordinates and dimensions"
```

---

### Task 3: Generalize Temple Subsystem (Arbitrary $d \times d$ Shell Partitioning)

**Files:**
- Modify: `src/temple/decompose-temple-structure/decompose-temple-structure.ts`
- Modify: `src/temple/decompose-temple-structure/decompose-temple-structure.types.ts`
- Modify: `src/features/temple-keystone/temple-keystone.service.ts`
- Test: `test/unit/parametric-temple.spec.ts`

**Interfaces:**
- Produces:
  - `decomposeTempleStructure(matrix, numGrid, options?)`: accepts any $d \times d$ matrix ($d \ge 3$). Computes perimeter shell of $4(d-1)$ cells and inner core of $(d-2)^2$ cells. Optional `keterTransfer` and `phrases` parameter.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/parametric-temple.spec.ts
import { describe, expect, it } from "bun:test";
import { decomposeTempleStructure } from "../../src/temple/index.ts";

describe("Parametric Temple Subsystem", () => {
  it("should decompose arbitrary 5x5 matrix into 16 outer perimeter cells and 9 inner core cells", () => {
    // 5x5 grid of ones: perimeter = 16 cells, inner = 9 cells, total = 25
    const matrix5x5 = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => "א"));
    const grid5x5 = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => 1));

    const result = decomposeTempleStructure(matrix5x5, grid5x5);
    expect(result.outerWall.cells.length).toBe(16);
    expect(result.innerSanctuary.cells.length).toBe(9);
    expect(result.outerWall.rawSum).toBe(16);
    expect(result.innerSanctuary.rawSum).toBe(9);
    expect(result.rawTotalSum).toBe(25);
  });

  it("should not inject Revelation phrases or 620 transfer when non-preset matrix is passed", () => {
    const matrix3x3 = Array.from({ length: 3 }, () => ["A", "B", "C"]);
    const grid3x3 = Array.from({ length: 3 }, () => [10, 20, 30]);

    const result = decomposeTempleStructure(matrix3x3, grid3x3);
    expect(result.keterTransfer).toBe(0);
    expect(result.outerWall.phrase).toBe("");
    expect(result.innerSanctuary.phrase).toBe("");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/parametric-temple.spec.ts`
Expected: FAIL because `decomposeTempleStructure` currently enforces dimension 4 and injects fixed Rev 22 phrases.

- [ ] **Step 3: Implement parametric shell decomposition in `decompose-temple-structure.ts`**

1. Support dimension $d = \text{matrix.length}$.
2. If `matrix` matches canonical Revelation 22:21 Line 2 preset (or if preset options specified), retain canonical Keter transfer (620) and phrases for backward compatibility; otherwise default `keterTransfer = 0` and phrases to empty string.
3. Dynamically generate gate coordinates clockwise for any dimension $d$.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/parametric-temple.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/temple/ src/features/temple-keystone/ test/unit/parametric-temple.spec.ts
git commit -m "refactor(temple): parameterize shell decomposition for arbitrary matrix dimensions"
```

---

### Task 4: Generalize Phrasal Traversal & Graph Circuits (Dynamic Eulerian & Hamiltonian Extraction)

**Files:**
- Modify: `src/phrases/verify-eulerian-circuit/verify-eulerian-circuit.ts`
- Modify: `src/phrases/verify-eulerian-circuit/verify-eulerian-circuit.types.ts`
- Modify: `src/phrases/generate-hamiltonian-sentences/generate-hamiltonian-sentences.ts`
- Modify: `src/features/phrases-eulerian/phrases.service.ts`
- Test: `test/unit/parametric-eulerian.spec.ts`

**Interfaces:**
- Produces:
  - `verifyEulerianCircuit(graphOrMatrix, options?)`: evaluates whether a candidate path sequence or transition graph forms a closed circuit.
  - `generateHamiltonianSentences(matrix, options?)`: extracts letters along the 4 serpent paths for *any* matrix, performing dynamic lexicon word matching.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/parametric-eulerian.spec.ts
import { describe, expect, it } from "bun:test";
import {
  verifyEulerianCircuit,
  generateHamiltonianSentences,
} from "../../src/phrases/index.ts";

describe("Parametric Phrasal & Eulerian Graph Engine", () => {
  it("should evaluate arbitrary path sequence and detect whether it forms a closed loop", () => {
    // Non-closed 2-step path
    const nonClosedPaths = [
      { step: 1, word: "אב", startCoord: { row: 0, col: 0 }, endCoord: { row: 0, col: 1 }, gematria: 3, coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }] },
      { step: 2, word: "גד", startCoord: { row: 1, col: 1 }, endCoord: { row: 1, col: 2 }, gematria: 7, coordinates: [{ row: 1, col: 1 }, { row: 1, col: 2 }] },
    ];

    const result = verifyEulerianCircuit({ customNodes: nonClosedPaths });
    expect(result.isClosedLoop).toBe(false);
    expect(result.totalGematria).toBe(10);
  });

  it("should extract letters along Hamiltonian serpent paths on custom 4x4 matrix without Revelation text", () => {
    const customMatrix = [
      ["A", "B", "C", "D"],
      ["E", "F", "G", "H"],
      ["I", "J", "K", "L"],
      ["M", "N", "O", "P"],
    ];

    const result = generateHamiltonianSentences(customMatrix);
    expect(result.reverseRow.letters).toBe("MNOPLKJIEFGHDCBA");
    expect(result.forwardCol.letters).toBe("AEIMNJFBCGKO PLHD".replace(" ", ""));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/parametric-eulerian.spec.ts`
Expected: FAIL because `verifyEulerianCircuit` currently ignores input and returns static Revelation nodes.

- [ ] **Step 3: Implement dynamic circuit evaluation and path extraction**

1. If custom nodes/paths are provided to `verifyEulerianCircuit`, validate continuity and closure dynamically; if called with no arguments or with canonical Revelation matrix, return `REVELATION_22_21_PRESET.eulerianCircuit`.
2. Update `generateHamiltonianSentences` to dynamically extract characters from `matrix` along coordinates without injecting static Hebrew sentences unless using the canonical preset.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/parametric-eulerian.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/phrases/ src/features/phrases-eulerian/ test/unit/parametric-eulerian.spec.ts
git commit -m "refactor(phrases): enable dynamic Eulerian circuit evaluation and Hamiltonian path extraction"
```

---

### Task 6: Decouple 3D Cube, 4D Tesseract & Multi-Tensor Coupling

**Files:**
- Modify: `src/cube-3d/normalize-line-1-uncial/normalize-line-1-uncial.ts`
- Modify: `src/cube-3d/run-3d-cube-cipher/run-3d-cube-cipher.ts`
- Modify: `src/coupling/calculate-dual-seal-coupling/calculate-dual-seal-coupling.ts`
- Modify: `src/tesseract-4d/get-tesseract-vertices/get-tesseract-vertices.ts`
- Modify: `src/tesseract-4d/partition-tesseract-temple/partition-tesseract-temple.ts`
- Modify: `src/features/geometry-3d-4d/geometry-3d-4d.service.ts`
- Test: `test/unit/parametric-tensors.spec.ts`

**Interfaces:**
- Produces:
  - `run3DCubeCipher(text, options?)`: accepts any Greek text; pads/truncates explicitly to $3 \times 3 \times 3 = 27$ without silent Revelation substitution.
  - `calculateDualSealCoupling(cubeText, matrixText, options?)`: computes 3D centroid and 2D keystone coupling for any text pair.
  - `getTesseractVertices(matrixOrText?)`: maps any 16-element sequence to 4D tesseract coordinates $\{-1, 1\}^4$.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/parametric-tensors.spec.ts
import { describe, expect, it } from "bun:test";
import { run3DCubeCipher } from "../../src/cube-3d/index.ts";
import { calculateDualSealCoupling } from "../../src/coupling/index.ts";
import { getTesseractVertices } from "../../src/tesseract-4d/index.ts";

describe("Parametric 3D & 4D Tensor Subsystems", () => {
  it("should process custom 27-letter Greek verse in 3D Cube cipher without falling back to Revelation", () => {
    // 27-letter repetition of Alpha (value 1 each -> grandTotal = 27)
    const customText = "Α".repeat(27);
    const result = run3DCubeCipher(customText);

    expect(result.rawText).toBe(customText);
    expect(result.uncial).toBe(customText);
    expect(result.grandTotal).toBe(27);
    expect(result.centroid.char).toBe("Α");
    expect(result.centroid.value).toBe(1);
  });

  it("should calculate coupling for custom verses without asserting 8973", () => {
    const text1 = "Α".repeat(27); // sum = 27
    const text2 = "Α".repeat(16); // plain = 16, atbash = 16 * 800 = 12800

    const coupling = calculateDualSealCoupling(text1, text2);
    expect(coupling.cubePlaintextSum).toBe(27);
    expect(coupling.matrixAtbashSum).toBe(12800);
    expect(coupling.combinedInvariant).toBe(12827);
  });

  it("should populate tesseract vertices with custom 16-element matrix", () => {
    const custom16 = Array.from({ length: 16 }, (_, i) => String.fromCharCode(65 + i)); // A..P
    const vertices = getTesseractVertices(custom16.join(""));
    expect(vertices.length).toBe(16);
    expect(vertices[0]?.char).toBe("A");
    expect(vertices[15]?.char).toBe("P");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/parametric-tensors.spec.ts`
Expected: FAIL because `run3DCubeCipher` silently substitutes `LINE_1_CANONICAL_UNCIAL` when input is not canonical, or asserts 8973.

- [ ] **Step 3: Implement parametric 3D/4D logic**

1. In `run-3d-cube-cipher.ts`, accept arbitrary text, validate length, and remove hardcoded fallback to Revelation Line 1 uncials.
2. In `calculate-dual-seal-coupling.ts`, evaluate invariants dynamically from the computed cube sums and matrix sums.
3. In `get-tesseract-vertices.ts`, map caller characters and values directly to 4D coordinates.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/parametric-tensors.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/cube-3d/ src/coupling/ src/tesseract-4d/ src/features/geometry-3d-4d/ test/unit/parametric-tensors.spec.ts
git commit -m "refactor(tensors): parameterize 3D cube and 4D tesseract engines for arbitrary verse inputs"
```

---

### Task 7: Generalize Pattern Engine & Invariant Verification (Parametric Invariant Targets)

**Files:**
- Modify: `src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.ts`
- Modify: `src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`
- Modify: `src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.ts`
- Modify: `src/features/pattern-discovery/pattern-discovery.service.ts`
- Test: `test/unit/parametric-invariants.spec.ts`

**Interfaces:**
- Produces:
  - `verifyAlgebraicInvariants(matrix, options?)`: computes grand total, corner sum, anti-diagonal trace, main diagonal trace, and modular determinant mod $m$ purely from the matrix. Optional `targetInvariants` parameter for asserting specific conservation goals.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/parametric-invariants.spec.ts
import { describe, expect, it } from "bun:test";
import { verifyAlgebraicInvariants } from "../../src/pattern-engine/positive-engine/algebraic-invariants/index.ts";

describe("Parametric Algebraic Invariants Engine", () => {
  it("should compute invariants for arbitrary matrix without asserting 3916 by default", () => {
    const grid = [
      [10, 20],
      [30, 40],
    ];

    const report = verifyAlgebraicInvariants(grid);
    expect(report.grandTotal).toBe(100);
    expect(report.fourCornersSum).toBe(100);
    expect(report.mainDiagonalTrace).toBe(50);
    expect(report.antiDiagonalTrace).toBe(50);
    // Should not assert 3916 unless targets are explicitly specified
    expect(report.isGrandTotalConserved).toBe(false);
  });

  it("should validate against custom target invariants when provided in options", () => {
    const grid = [
      [5, 5],
      [5, 5],
    ];

    const report = verifyAlgebraicInvariants(grid, {
      expectedGrandTotal: 20,
      expectedFourCorners: 20,
    });
    expect(report.isGrandTotalConserved).toBe(true);
    expect(report.isFourCornersConserved).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/parametric-invariants.spec.ts`
Expected: FAIL because `verifyAlgebraicInvariants` only takes a single argument and hardcodes `3916`, `1690`, `92`.

- [ ] **Step 3: Refactor `algebraic-invariants.ts` to accept optional targets**

1. Add optional `options?: AlgebraicInvariantsOptions` specifying `expectedGrandTotal?: number`, `expectedFourCorners?: number`, `expectedAntiDiagonal?: number`.
2. Compute all geometric and algebraic sums dynamically.
3. Compare against targets if supplied, or against canonical Revelation presets if specifically configured.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/parametric-invariants.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/pattern-engine/ src/features/pattern-discovery/ test/unit/parametric-invariants.spec.ts
git commit -m "refactor(pattern-engine): parameterize algebraic invariant targets for arbitrary matrix validation"
```

---

### Task 8: Generalize Synthesis Engine (Remove `isRev22Exemplar` Hardcoded Branch)

**Files:**
- Modify: `src/synthesis/format-dynamic-synthesis/format-dynamic-synthesis.ts`
- Test: `test/unit/parametric-synthesis.spec.ts`

**Interfaces:**
- Produces:
  - `formatDynamicSynthesis(result, options?)`: performs genuine dynamic ray and word extraction across all input texts, eliminating static hardcoded strings.

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/parametric-synthesis.spec.ts
import { describe, expect, it } from "bun:test";
import { formatDynamicSynthesis } from "../../src/synthesis/index.ts";
import { runSquareGeometricCipher } from "../../src/ray-tracing-2d/index.ts";

describe("Parametric Dynamic Synthesis Engine", () => {
  it("should dynamically format synthesis for non-Revelation verse without static fallback", () => {
    // Genesis 1:1 Greek uncial transcript
    const gen1 = "ΕΝΑΡΧΗΕΠΟΙΗΣΕΝΟΘΕΟΣΤΟΝΟΥΡΑΝΟΝ";
    const cipherResult = runSquareGeometricCipher(gen1);

    const synthesis = formatDynamicSynthesis(cipherResult);
    expect(synthesis).toContain("DYNAMIC CRYPTOGRAPHIC SYNTHESIS");
    expect(synthesis).not.toContain("CANONICAL 27-WORD CRYPTOGRAPHIC SYNTHESIS");
    expect(synthesis).toContain(gen1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/parametric-synthesis.spec.ts`
Expected: FAIL or verify behavior with custom options.

- [ ] **Step 3: Refactor `formatDynamicSynthesis`**

1. Move the canonical 27-word static report into an explicit `formatCanonical27Synthesis()` utility, called only when explicitly requested by legacy callers.
2. Ensure `formatDynamicSynthesis` always executes the dynamic lexicon extraction engine regardless of input text.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/parametric-synthesis.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/synthesis/ test/unit/parametric-synthesis.spec.ts
git commit -m "refactor(synthesis): ensure dynamic synthesis executes universally without exemplar bypass"
```

---

### Task 9: Generalize Quality Gate & Public Seams (Separate Engine Soundness from Corpus Verification)

**Files:**
- Modify: `src/shared/matrix-invariants.ts`
- Modify: `src/features/quality-gate/quality-gate.service.ts`
- Modify: `src/ci/quality-gate.ts`
- Modify: `src/seams/public-seams.ts`
- Test: `test/unit/quality-gate-soundness.spec.ts`

**Interfaces:**
- Produces:
  - `auditEngineSoundness()`: audits code cleanliness, Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean properties, and linear algebra invariants on arbitrary test matrices.
  - `auditCorpusInvariants(corpusPreset)`: asserts that a specific verse preset (e.g. Revelation 22:21) satisfies its documented historical invariants ($3916$, $1690$, $92$).

- [ ] **Step 1: Write the failing test**

```typescript
// test/unit/quality-gate-soundness.spec.ts
import { describe, expect, it } from "bun:test";
import { auditGrandInvariants } from "../../src/shared/matrix-invariants.ts";
import { REVELATION_22_21_PRESET } from "../../src/corpora/index.ts";

describe("Quality Gate Soundness Separation", () => {
  it("should evaluate arbitrary matrix grand total without failing engine audit", () => {
    const arbitraryMatrix = [
      [100, 200],
      [300, 400],
    ];
    const audit = auditGrandInvariants(arbitraryMatrix);
    expect(audit.grandTotal).toBe(1000);
    expect(audit.cornerSum).toBe(1000);
    expect(audit.isModuloPreserved).toBe(true);
  });

  it("should verify canonical Revelation invariants when passed the canonical matrix", () => {
    const audit = auditGrandInvariants(REVELATION_22_21_PRESET.numericalGrid);
    expect(audit.grandTotal).toBe(3916);
    expect(audit.cornerSum).toBe(1690);
    expect(audit.antiDiagonalSum).toBe(92);
    expect(audit.isGrandTotalValid).toBe(true);
    expect(audit.isCornerSumValid).toBe(true);
    expect(audit.isAntiDiagonalValid).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test test/unit/quality-gate-soundness.spec.ts`
Expected: FAIL if `auditGrandInvariants` does not support explicit matrix arguments cleanly.

- [ ] **Step 3: Update `matrix-invariants.ts` and `quality-gate.service.ts`**

1. Parameterize `auditGrandInvariants(matrix?, targets?)`.
2. Allow `quality-gate` to run generic static quality audits without demanding that every arbitrary verse equals 3916.
3. Keep the Revelation 22:21 invariant check as a dedicated corpus verification step.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test test/unit/quality-gate-soundness.spec.ts`
Expected: PASS

- [ ] **Step 5: Run full test suite to guarantee zero regressions**

Run: `bun test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/shared/ src/features/quality-gate/ src/ci/ src/seams/ test/unit/quality-gate-soundness.spec.ts
git commit -m "refactor(quality-gate): decouple engine mathematical soundness from corpus-specific invariant assertions"
```

---

### Task 10: End-to-End Multi-Verse Verification (Genesis 1:1, John 1:1, Revelation 22:21)

**Files:**
- Create: `test/e2e/universal-verse-analysis.spec.ts`
- Modify: `src/features/codices-manuscripts/verse-importer/verse-importer.service.ts`

**Interfaces:**
- Consumes: All generalized utilities across `src/`.
- Produces: An end-to-end integration proof verifying that Genesis 1:1, John 1:1, and Revelation 22:21 can all be ingested, uncialized, transformed into 2D matrices, ray-traced, decomposed into temple shells, and analyzed without throwing or reverting to hardcoded Revelation text.

- [ ] **Step 1: Write the end-to-end integration test**

```typescript
// test/e2e/universal-verse-analysis.spec.ts
import { describe, expect, it } from "bun:test";
import { runSquareGeometricCipher } from "../../src/ray-tracing-2d/index.ts";
import { decomposeTempleStructure } from "../../src/temple/index.ts";
import { calculateKeystoneRadiance } from "../../src/keystone/index.ts";
import { SAMPLE_VERSES, REVELATION_22_21_PRESET } from "../../src/corpora/index.ts";

describe("Universal Multi-Verse Decipherment Pipeline", () => {
  it("should process Genesis 1:1 (LXX) end-to-end through full geometric pipeline", () => {
    const gen1Text = SAMPLE_VERSES["GEN:1:1"]; // "ΕΝ ΑΡΧΗ ΕΠΟΙΗΣΕΝ Ο ΘΕΟΣ..."
    const cipher = runSquareGeometricCipher(gen1Text, { dimension: 4 });

    expect(cipher.cleanedUncial.length).toBe(16);
    expect(cipher.sourceMatrix.length).toBe(4);
    expect(cipher.hebrewMatrix.length).toBe(4);

    // Decompose temple shell
    const temple = decomposeTempleStructure(cipher.hebrewMatrix, cipher.numericalGrid.grid);
    expect(temple.outerWall.cells.length).toBe(12);
    expect(temple.innerSanctuary.cells.length).toBe(4);
    expect(temple.rawTotalSum).toBeGreaterThan(0);

    // Keystone radiance from center
    const radiance = calculateKeystoneRadiance(cipher.hebrewMatrix, cipher.numericalGrid.grid, { row: 1, col: 1 });
    expect(radiance.vectors.length).toBe(16);
  });

  it("should process John 1:1 (LXX) end-to-end through full geometric pipeline", () => {
    const jhn1Text = SAMPLE_VERSES["JHN:1:1"]; // "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ..."
    const cipher = runSquareGeometricCipher(jhn1Text, { dimension: 4 });

    expect(cipher.cleanedUncial.length).toBe(16);
    const temple = decomposeTempleStructure(cipher.hebrewMatrix, cipher.numericalGrid.grid);
    expect(temple.outerWall.cells.length).toBe(12);
    expect(temple.innerSanctuary.cells.length).toBe(4);
  });

  it("should preserve exact historical invariants for Revelation 22:21 Line 2", () => {
    const rev22Text = REVELATION_22_21_PRESET.line2Uncial;
    const cipher = runSquareGeometricCipher(rev22Text, { dimension: 4 });

    expect(cipher.cleanedUncial).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    expect(cipher.numericalGrid.totalSum).toBe(3916);

    const temple = decomposeTempleStructure(cipher.hebrewMatrix, cipher.numericalGrid.grid);
    expect(temple.outerWall.rawSum).toBe(3794);
    expect(temple.innerSanctuary.rawSum).toBe(122);
    expect(temple.rawTotalSum).toBe(3916);
  });
});
```

- [ ] **Step 2: Add Genesis 1:1 and John 1:1 to embedded verses in `verse-importer.service.ts`**

Expand `CANONICAL_EMBEDDED_VERSES` so that offline verse resolution immediately supports Genesis and John alongside Revelation.

- [ ] **Step 3: Run end-to-end integration test**

Run: `bun test test/e2e/universal-verse-analysis.spec.ts`
Expected: PASS

- [ ] **Step 4: Execute full quality gate and typecheck**

Run: `bun run typecheck && bun test`
Expected: 0 type errors, 100% test pass.

- [ ] **Step 5: Commit**

```bash
git add src/features/codices-manuscripts/ test/e2e/universal-verse-analysis.spec.ts
git commit -m "test(e2e): prove universal geometric decipherment across Genesis, John, and Revelation"
```

---

## Plan Review Checklist

1. **Spec Coverage:** Skims all 15 audit areas where Revelation was hardcoded; provides a concrete task to decouple each one.
2. **Step Scan:** Every step contains checkable commands (`bun test <file>`), exact signatures, and expected outputs.
3. **Type Consistency:** Method signatures across tasks maintain unified naming (`MatrixCoordinate`, `GridData`, `decomposeTempleStructure`, `calculateKeystoneRadiance`).
4. **Review Focus Addressed:** Tasks include tests for custom text lengths, $3 \times 3$ and $5 \times 5$ dimensions, non-closed graph cycles, and multi-book verse verification.
5. **No Regressions Guarantee:** Existing tests pass canonical presets, preserving all 7,499 existing assertions.
