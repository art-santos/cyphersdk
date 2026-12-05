# Pre-Compiled Zero-Discovery Context: TB-112 Polygon Symmetry & Orthogonal Chevron Detector Quad

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `polygonSymmetryDetector` operates at **Step 45 (Positive Pattern Discovery & Geometric Polygon Symmetries)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE polygonSymmetryDetector SITS                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–43: Combinatorics, Linguistic Filtration & Negative Sieve                     │
│                                                                                        │
│ Steps 44–45: Positive Pattern Discovery & Invariant Verification Engine                │
│   ├── Step 44: [Algebraic Invariants & Number Harmonies]                               │
│   └── Step 45: [Geometric Symmetries & Fingerprint]                                   │
│       ├── [Polygon Symmetries] ──► Scalene/Isosceles/Equilateral & Orthogonal chevrons │
│       ├── [Inversion Pair Detector] ──► Central 180° geometric & arithmetic pairs      │
│       ├── [Keystone Analyzer] ──► Topological nodal degree D(r,c) analysis             │
│       ├── [Eulerian Circuit] ──► Head-to-tail connected graph validation               │
│       └── [Fingerprint Matcher] ──► Unified CipherFingerprint statistical scoring     │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Coordinate sets from surviving lemma cards, polygons, and vector rays.
- **Downstream Consumers:**
  - `fingerprintMatcher`: Synthesizes geometric symmetry counts into `CipherFingerprint`.
  - Mandala and fractal visualizers: Renders classified polygons with accurate geometric shaders.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  detectPolygonSymmetries,
  type PolygonClassification,
  type ChevronPair
} from "@geometry/matrix-sdk";

// 1. Classify 3-Point Triangle Polygon
const triangleCoords = [[0, 0], [0, 3], [3, 0]];
const poly: PolygonClassification = detectPolygonSymmetries(triangleCoords);

console.log("Classification:", poly.type);               // "right-isosceles"
console.log("Side Lengths:", poly.sideLengths);          // [3, 3, 4.2426...]
console.log("Perimeter:", poly.perimeter);

// 2. Identify 90° Orthogonal Chevrons (Dot Product v1 . v2 == 0)
console.log("Contains Orthogonal Chevron:", poly.chevrons.length > 0);
console.log("Chevron Apex:", poly.chevrons[0].apex);     // [0, 0]
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Euclidean distance and vector dot-product formulas:
  $$d(p_1, p_2) = \sqrt{(r_2 - r_1)^2 + (c_2 - c_1)^2}$$
  $$\mathbf{v}_1 \cdot \mathbf{v}_2 = (r_1 - r_a)(r_2 - r_a) + (c_1 - c_a)(c_2 - c_a) = 0 \iff 90^\circ$$
- Triangle classification rules (scalene, isosceles, equilateral, right).
- Algorithmic complexity ($O(k)$ where $k$ is polygon vertex count).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`polygon-symmetry-detector.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * 90° orthogonal chevron formed by two rays meeting at a common apex.
 */
export interface ChevronPair {
  readonly apex: Coordinate;
  readonly arm1: Coordinate;
  readonly arm2: Coordinate;
  readonly dotProduct: number; // Exactly 0 for 90° orthogonal
}

/**
 * Geometric classification of a polygon formed by a coordinate path.
 */
export interface PolygonClassification {
  readonly vertexCount: number;
  readonly type: "equilateral" | "isosceles" | "right-isosceles" | "right-scalene" | "scalene" | "polygon";
  readonly sideLengths: readonly number[];
  readonly perimeter: number;
  readonly chevrons: readonly ChevronPair[];
  readonly isEquilateral: boolean;
  readonly isIsosceles: boolean;
  readonly hasRightAngle: boolean;
}

/**
 * Public function contract for polygon symmetry detection.
 */
export type DetectPolygonSymmetriesFn = (
  vertices: readonly Coordinate[]
) => PolygonClassification;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Vertex Validation:** Requires at least 3 vertices to form a valid polygon.
2. **Floating-Point Epsilon:** Comparisons between side lengths or dot products use $\epsilon = 1e-9$.
3. **Deep Immutability:** Output classification and child arrays are frozen with `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/`
  - Types: `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.types.ts`
  - Tests: `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`
  - Implementation: `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.ts`
  - Barrel Export: `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/domain/errors/index.ts`
