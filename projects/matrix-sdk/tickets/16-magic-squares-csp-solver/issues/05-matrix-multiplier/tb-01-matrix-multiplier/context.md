# Pre-Compiled Zero-Discovery Context: TB-94 Magic Square Matrix Multiplier Quad

- **Target Workspace:** `geometry/src/magic-square/matrix-multiplier/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the magic square matrix multiplier operates at **Step 40 (Linear Algebraic Matrix Dot Product over Modulo Ring $\mathbb{Z}/22\mathbb{Z}$)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE matrixMultiplier SITS                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│   ├── Step 36: [Grid Base Class] ──► Foundational 2D spatial coordinate system         │
│   ├── Step 37: [Standard Squares] ──► Normal magic square generators                   │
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
- **Upstream Producers:** Magic squares from `generateStandardSquare` or `solveSealedSquare`, text matrices from `WordGroup`, and numerical vectors.
- **Downstream Consumers:**
  - `PatternEngine`: Uses modular matrix products for calculating algebraic invariants.
  - Polygraphic ciphers (e.g. Hill cipher variants over magic squares).
  - Unified `CipherSDK` (`cyphersdk.multiplyMatrices(a, b, { modulus: 22 })`).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { multiplyMatrices, type MatrixMultiplyOptions } from "@geometry/matrix-sdk";

// 1. Standard Linear Matrix Product
const a = [
  [8, 1, 6],
  [3, 5, 7],
  [4, 9, 2]
];
const b = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1]
];
const identityProduct = multiplyMatrices(a, b);
// Returns deeply frozen identical 3x3 matrix

// 2. Modulo Ring Z/22Z Matrix Multiplication
const options: MatrixMultiplyOptions = { modulus: 22 };
const modularProduct = multiplyMatrices(a, a, options);
// Computes (A * A) mod 22 using safe ring arithmetic

// 3. Vector Multiplications
const vector = [1, 2, 3];
const vectorProduct = multiplyMatrices(a, [vector], options);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical matrix multiplication definition:
  $$C_{i,j} = \left( \sum_{k=0}^{P-1} A_{i,k} \cdot B_{k,j} \right) \pmod m$$
- Safe negative modulo ring $\mathbb{Z}/22\mathbb{Z}$ reduction.
- Algorithmic complexity ($O(m \cdot p \cdot n)$ time, $O(m \cdot n)$ space).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`matrix-multiplier.types.ts`)

```typescript
import type { GridData } from "../../core/grid/grid.types.ts";

/**
 * Options configuring matrix multiplication behavior.
 */
export interface MatrixMultiplyOptions {
  /** Optional modulus for modular ring reduction (e.g. 22 for Hebrew alphabet). */
  readonly modulus?: number;
}

/**
 * Public function contract for linear and modular matrix multiplication.
 */
export type MatrixMultiplierFn = (
  a: GridData,
  b: GridData,
  options?: MatrixMultiplyOptions
) => GridData;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Inner Dimension Equality:** Enforces $\text{cols}(A) == \text{rows}(B)$; throws `MatrixDimensionError` otherwise.
2. **Safe Modulo Reduction:** When modulus is specified, applies `((n % mod) + mod) % mod`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Deep Immutability:** Output matrix is deeply frozen via `Object.freeze()`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/magic-square/matrix-multiplier/`
  - Types: `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.types.ts`
  - Tests: `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.test.ts`
  - Implementation: `geometry/src/magic-square/matrix-multiplier/matrix-multiplier.ts`
  - Barrel Export: `geometry/src/magic-square/matrix-multiplier/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/domain/errors/index.ts`
