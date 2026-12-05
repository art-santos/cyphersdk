# Pre-Compiled Zero-Discovery Context: TB-90 `Grid` Base Class Quad

- **Target Workspace:** `geometry/src/core/grid/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `Grid` is the foundational spatial matrix abstraction operating at **Step 36 (Magic Square Generation & 2D Spatial Optics)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Grid SITS                                     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│   ├── Step 36: [Grid Base Class] ──► Spatial indexing, overlays, coordinate extraction │
│   ├── Step 37: [Standard Squares] ──► Siamese (odd), Dürer (doubly), Strachey (singly) │
│   ├── Step 38: [Positive CSP Solver] ──► Backtracking solver with locked Hebrew seals   │
│   ├── Step 39: [Seal Builder API] ──► Fluent chaining DSL for geometric constraints    │
│   └── Step 40: [Modular Multiplier] ──► Matrix dot product over Ring Z/22Z             │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Pattern Engine) │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Raw numeric 2D arrays, `WordGroup` matrices, generated standard magic squares, and solved CSP configurations.
- **Downstream Consumers:** 
  - `generateStandardSquare`: Returns standard squares wrapped in `Grid`.
  - `solveSealedSquare`: Emits solved positive-integer configurations as `Grid`.
  - `matrixMultiplier`: Computes linear matrix products over `Grid` instances.
  - `PatternEngine`: Extracts ray paths, keystone junctions, and polygon symmetries from `Grid` coordinates.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Grid, type Coordinate } from "@geometry/matrix-sdk";

// 1. Flexible Construction Overloads
const grid1 = new Grid([
  [8, 1, 6],
  [3, 5, 7],
  [4, 9, 2]
]);
const grid2 = Grid.fromDimensions(3, 3, (r, c) => r * 3 + c + 1);

// 2. Dimensional Inspection & Metrics
const { rows, cols } = grid1;                             // 3, 3
const isSquare = grid1.isSquare;                           // true

// 3. Safe Coordinate Extraction (Option Semantics)
const path: readonly Coordinate[] = [[0, 0], [1, 1], [2, 2]];
const diagonal = grid1.extract(path);                     // Option.some([8, 5, 2])
const invalid = grid1.extract([[0, 0], [5, 5]]);          // Option.none()

// 4. Fluent Cell Overlay Pairing
const textMatrix = [
  ["א", "ב", "ג"],
  ["ד", "ה", "ו"],
  ["ז", "ח", "ט"]
];
const overlaid = grid1.overlay(textMatrix);
// readonly [{ coordinate: [0, 0], value: "א", gridNumber: 8 }, ...]

// 5. Linear Matrix Multiplication
const multiplied = grid1.multiply(grid2);                 // returns new Grid instance

// 6. Native Iterable Ergonomics & Diagnostics
for (const row of grid1) {
  console.log(row);                                       // native for...of row iteration
}
console.log(grid1.toString());                            // "Grid(3x3, 9 cells)"
console.log(grid1.toDebugTable());                        // Clean ASCII formatted matrix
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$).
- Algorithmic complexity ($O(N)$, $O(rows \times cols)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`grid.types.ts`)

```typescript
import { Option } from "effect";

/**
 * 0-indexed Cartesian coordinate [row, col].
 */
export type Coordinate = readonly [row: number, col: number];

/**
 * Deep-frozen 2D numeric matrix representation.
 */
export type GridData = readonly (readonly number[])[];

/**
 * Cell overlay pair binding text elements to spatial grid numbers.
 */
export interface CellOverlayTuple<T = string> {
  readonly coordinate: Coordinate;
  readonly value: T;
  readonly gridNumber: number;
}

/**
 * Public interface defining the complete contract of the Grid base entity.
 */
export interface GridInterface extends Iterable<readonly number[]> {
  readonly rows: number;
  readonly cols: number;
  readonly data: GridData;
  readonly isSquare: boolean;
  readonly cellCount: number;

  at(row: number, col: number): number | undefined;
  hasCoordinate(coord: Coordinate): boolean;
  extract(coords: readonly Coordinate[]): Option.Option<readonly number[]>;
  overlay<T>(matrix: readonly (readonly T[])[]): readonly CellOverlayTuple<T>[];
  multiply(other: GridData | GridInterface): GridInterface;
  toMatrix(): readonly (readonly number[])[];
  toString(): string;
  toDebugTable(): string;
}
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Deep Immutability:** Internal data matrix is frozen using `Object.freeze()`.
4. **Defensive Copying:** Constructor deeply copies and validates rectangular bounds before freezing.
5. **Deterministic Testing:** BDD assertions verify rectangular consistency, bounds rejection, out-of-range extraction, and dimension mismatches.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/core/grid/`
  - Types: `geometry/src/core/grid/grid.types.ts`
  - Tests: `geometry/src/core/grid/grid.test.ts`
  - Implementation: `geometry/src/core/grid/grid.ts`
  - Barrel Export: `geometry/src/core/grid/index.ts`
- **Domain Errors:** `geometry/src/domain/errors/index.ts`
