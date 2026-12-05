# Pre-Compiled Zero-Discovery Context: TB-20 Toroidal Matrix Geometry & D4 Group Actions

- **Target Workspace:** `geometry/src/core/optics/toroidal-matrix-geometry/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `toroidal-matrix-geometry` serves as the **Toroidal Topology & Spatial Symmetry Engine (Steps 15–18: Matrix Optics & Topology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Toroidal Topology & D4 Actions SIT            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `Phrase.toMatrix()` / `WordGroup.toMatrix()` (Square and rectangular matrices)      │
│                                                                                        │
│ 2. Steps 15–18: Spatial Coordinates & Group Actions:                                  │
│    ├── Step 15: Toroidal Coordinate Wrap $((r \pmod m + m) \pmod m, (c \pmod n + n) \pmod n) │
│    ├── Step 16: Dihedral Group $D_4$ Rotations ($0^\circ, 90^\circ, 180^\circ, 270^\circ$)│
│    ├── Step 17: Dihedral Group $D_4$ Axial Reflections (Horizontal & Vertical)        │
│    └── Step 18: Dihedral Group $D_4$ Diagonal Reflections (Main & Anti-Diagonal)       │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Continuous Ray-Tracing Paths (discrete rays that wrap across borders)           │
│    ├── Magic Square Symmetries (verifying invariant row/column sums under D4)          │
│    └── Keystone Tav & Temple Architecture (Eulerian circuits and pole rotations)       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Toroidal topology treats finite matrices as continuous 2-tori ($\mathbb{T}^2 = S^1 \times S^1$), allowing geometric rays to exit a matrix border and re-enter at the opposite edge without index-out-of-bounds exceptions. Furthermore, square cipher matrices possess natural planar symmetries isomorphic to the Dihedral Group $D_4$ of order 8 ($\{I, R_{90}, R_{180}, R_{270}, H, V, D, D'\}$).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect clean, chainable spatial transformations that maintain deep immutability and mathematical exactness.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  wrapToroidalCoordinate,
  rotate90,
  reflectHorizontal,
  reflectDiagonal
} from "@geometry/matrix-sdk";

// 1. Toroidal Coordinate Wrap-Around
const coord = wrapToroidalCoordinate(-1, 5, 4, 4);
console.log(coord); // { row: 3, col: 1 }

// 2. Dihedral Group D4 Transformations
const squareGrid = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
];

// 90-degree clockwise rotation
const r90 = rotate90(squareGrid);
console.log(r90);
// [[7, 4, 1],
//  [8, 5, 2],
//  [9, 6, 3]]

// Horizontal reflection
const hReflect = reflectHorizontal(squareGrid);
// [[7, 8, 9],
//  [4, 5, 6],
//  [1, 2, 3]]

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const residues = r90.map(row => row.map(val => ((val % 22) + 22) % 22));
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function in `toroidal-matrix-geometry/` must feature comprehensive TSDoc comments containing:
- Mathematical definition:
  - Toroidal wrap: $((r \pmod m) + m) \pmod m$ and $((c \pmod n) + n) \pmod n$.
  - Dihedral group $D_4$ automorphisms satisfying $R_{90}^4 = I$, $H^2 = I$, $H R_{90} = R_{270} H$.
- Asymptotic time and space complexities ($O(1)$ for coordinates, $O(n^2)$ for matrix transformations).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`toroidal-matrix-geometry.types.ts`)

```typescript
/**
 * 2D toroidal coordinate with wrapped row and column indices.
 */
export interface ToroidalCoordinate {
  /** 0-based wrapped row index in [0, numRows - 1]. */
  readonly row: number;
  /** 0-based wrapped column index in [0, numCols - 1]. */
  readonly col: number;
}

/**
 * Pure functional contract for toroidal coordinate wrapping.
 */
export type WrapToroidalCoordinateFn = (
  row: number,
  col: number,
  numRows: number,
  numCols: number
) => ToroidalCoordinate;

/**
 * Pure functional contracts for Dihedral D4 group actions.
 */
export type MatrixTransformFn = <T>(
  matrix: readonly (readonly T[])[]
) => readonly (readonly T[])[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Group Invariant Verification:** The 8 transformations must satisfy Dihedral Group $D_4$ axioms:
   - $\text{rotate90}^4 = I$
   - $\text{reflectHorizontal}^2 = I$
   - $\text{reflectHorizontal} \circ \text{rotate90} = \text{rotate270} \circ \text{reflectHorizontal}$
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned matrices are frozen with `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/optics/toroidal-matrix-geometry/`
  - Types: `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.types.ts`
  - Tests: `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.test.ts`
  - Pure Implementation: `geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.ts`
  - Barrel Export: `geometry/src/core/optics/toroidal-matrix-geometry/index.ts`
- Optics Module Facade:
  - `geometry/src/core/optics/index.ts`
