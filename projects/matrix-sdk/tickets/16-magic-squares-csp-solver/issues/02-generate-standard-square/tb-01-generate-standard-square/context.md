# Pre-Compiled Zero-Discovery Context: TB-91 Standard Square Generators Quad

- **Target Workspace:** `geometry/src/magic-square/generate-standard-square/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, standard magic square generation sits at **Step 37 (Deterministic Standard Magic Square Synthesis)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE generateStandardSquare SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│   ├── Step 36: [Grid Base Class] ──► Foundational 2D spatial coordinate system         │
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
- **Upstream Producers:** Order requests from `cyphersdk.newMagicSquare(n)` and configuration parameters.
- **Downstream Consumers:**
  - `Grid`: Generated matrices are encapsulated into immutable `Grid` instances.
  - `matrixMultiplier`: Standard square matrices serve as operands for modular transformations over $\mathbb{Z}/22\mathbb{Z}$.
  - `PatternEngine`: Validates magic constants $M(n)$ and polygon symmetries.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { generateStandardSquare, type StandardSquareOutput } from "@geometry/matrix-sdk";

// 1. Generate Odd Order Square (Siamese Method, n=3)
const square3 = generateStandardSquare(3);
console.log(square3.magicConstant);                       // 15
console.log(square3.matrix);
// [
//   [8, 1, 6],
//   [3, 5, 7],
//   [4, 9, 2]
// ]

// 2. Generate Doubly Even Order Square (Dürer Diagonal Inversion, n=4)
const square4 = generateStandardSquare(4);
console.log(square4.magicConstant);                       // 34
console.log(square4.isMagic());                           // true (validates row/col/diag sums)

// 3. Generate Singly Even Order Square (Strachey / LUX Method, n=6)
const square6 = generateStandardSquare(6);
console.log(square6.magicConstant);                       // 111

// 4. Grid Conversion & Fluent Operations
const grid = square3.toGrid();                            // Converts to Grid instance
const rowSums = square3.getRowSums();                     // readonly [15, 15, 15]
const colSums = square3.getColSums();                     // readonly [15, 15, 15]
const diagSums = square3.getDiagonalSums();               // { main: 15, anti: 15 }
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical algorithm (Siamese, Dürer diagonal inversion, Strachey method).
- Formula for the magic constant $M(n) = \frac{n(n^2 + 1)}{2}$.
- Algorithmic complexity ($O(n^2)$ time and space).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`generate-standard-square.types.ts`)

```typescript
import type { GridInterface } from "../../core/grid/grid.types.ts";

/**
 * Diagnostic verification report of a magic square configuration.
 */
export interface MagicSquareVerification {
  readonly isValid: boolean;
  readonly magicConstant: number;
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
  readonly mainDiagonalSum: number;
  readonly antiDiagonalSum: number;
}

/**
 * Public output contract for generated standard magic squares.
 */
export interface StandardSquareOutput {
  readonly size: number;
  readonly magicConstant: number;
  readonly matrix: readonly (readonly number[])[];
  readonly orderType: "odd" | "doubly-even" | "singly-even";

  getRowSums(): readonly number[];
  getColSums(): readonly number[];
  getDiagonalSums(): { readonly main: number; readonly anti: number };
  isMagic(): boolean;
  verify(): MagicSquareVerification;
  toGrid(): GridInterface;
}
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Deep Immutability:** Generated matrices are deep-frozen via `Object.freeze()`.
4. **Dimension Protection:** Rejects orders $n < 3$ or $n = 2$ throwing `MatrixDimensionError` or `InvalidModulusError`.
5. **Deterministic Verification:** Asserts row, column, main diagonal, and anti-diagonal sums equal $M(n) = \frac{n(n^2 + 1)}{2}$.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/magic-square/generate-standard-square/`
  - Types: `geometry/src/magic-square/generate-standard-square/generate-standard-square.types.ts`
  - Tests: `geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`
  - Implementation: `geometry/src/magic-square/generate-standard-square/generate-standard-square.ts`
  - Barrel Export: `geometry/src/magic-square/generate-standard-square/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/index.ts`
  - `geometry/src/domain/errors/index.ts`
