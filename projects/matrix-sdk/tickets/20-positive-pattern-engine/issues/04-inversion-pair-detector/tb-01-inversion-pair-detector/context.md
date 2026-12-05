# Pre-Compiled Zero-Discovery Context: TB-113 Inversion Pair Central Symmetry Detector Quad

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `inversionPairDetector` operates at **Step 45 (Positive Pattern Discovery & Central Inversion Symmetry Pairs)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE inversionPairDetector SITS                   │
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
- **Upstream Producers:** Candidate linear rays, polygons, and word paths from cipher matrix decryptions.
- **Downstream Consumers:**
  - `fingerprintMatcher`: Factors discovered inversion pairs into the balance metric.
  - Visualization modules: Highlights mirrored pairs on interactive grids.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  detectInversionPairs,
  type InversionDetectionResult,
  type GeometricPath
} from "@geometry/matrix-sdk";

// 1. Define Candidate Paths with Values
const paths: readonly GeometricPath[] = [
  { id: "p1", coordinates: [[0, 0], [0, 1]], value: 50 },
  { id: "p2", coordinates: [[3, 3], [3, 2]], value: 50 }  // Central 180° inverse
];

// 2. Detect Central Inversion Pairs on 4x4 Grid
const result: InversionDetectionResult = detectInversionPairs(paths, {
  gridSize: [4, 4],
  allowReversedOrder: true
});

console.log("Matched Inversion Pairs:", result.pairs.length); // 1
console.log("Symmetry Balance Score:", result.balanceScore); // e.g. 1.0
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- 180° rotational central inversion formula:
  $$r' = R - 1 - r, \quad c' = C - 1 - c$$
- Path symmetry balance metric ($B = \frac{2 \times |\text{paired paths}|}{|\text{total paths}|}$).
- Algorithmic complexity ($O(N^2 \cdot L)$ where $N$ is path count and $L$ is path length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`inversion-pair-detector.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Geometric path across a matrix grid.
 */
export interface GeometricPath {
  readonly id: string;
  readonly coordinates: readonly Coordinate[];
  readonly value: number;
}

/**
 * Detected central inversion pair.
 */
export interface InversionPairRecord {
  readonly pathA: GeometricPath;
  readonly pathB: GeometricPath;
  readonly valueDifference: number;
  readonly isValueConserved: boolean;
}

/**
 * Summary result of inversion pair detection.
 */
export interface InversionDetectionResult {
  readonly pairs: readonly InversionPairRecord[];
  readonly unpairedPaths: readonly GeometricPath[];
  readonly balanceScore: number;
}

/**
 * Options configuring inversion pair detection.
 */
export interface InversionDetectorOptions {
  readonly gridSize: readonly [rows: number, cols: number];
  readonly allowReversedOrder?: boolean;
}

/**
 * Public function contract for inversion pair detection.
 */
export type DetectInversionPairsFn = (
  paths: readonly GeometricPath[],
  options: InversionDetectorOptions
) => InversionDetectionResult;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Exact 180° Inversion:** Coordinate pairs must strictly satisfy $(r', c') = (R - 1 - r, C - 1 - c)$.
2. **Deep Immutability:** Output result and child records are deep-frozen via `Object.freeze()`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/`
  - Types: `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.types.ts`
  - Tests: `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`
  - Implementation: `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.ts`
  - Barrel Export: `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
