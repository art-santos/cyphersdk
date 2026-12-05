# Pre-Compiled Zero-Discovery Context: TB-92 Positive-Integer CSP Backtracking Solver Quad

- **Target Workspace:** `geometry/src/magic-square/solve-sealed-square/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the positive-integer CSP backtracking solver operates at **Step 38 (Positive-Integer CSP Backtracking Solver with Locked Hebrew Seals)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE solveSealedSquare SITS                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│   ├── Step 36: [Grid Base Class] ──► Spatial indexing and coordinate abstraction       │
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
- **Upstream Producers:** Pre-fixed cell coordinates from Hebrew word seals (e.g., *Metatron*, *Shem HaMephorash*), target magic sums $S$, and grid dimensions $n$.
- **Downstream Consumers:**
  - `SealBuilder`: Fluent builder wrapping this solver.
  - `Grid`: Solved configurations are encapsulated into `Grid` instances.
  - `PatternEngine`: Discovered squares feed invariant verification and polygon symmetry detectors.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { solveSealedSquare, type SealedSquareProblem } from "@geometry/matrix-sdk";
import { Effect } from "effect";

// 1. Define Sealed Magic Square Problem (e.g. 3x3 with locked center cell)
const problem: SealedSquareProblem = {
  size: 3,
  targetSum: 15,
  fixedCells: [
    { coord: [1, 1], value: 5 }, // Center locked to 5
    { coord: [0, 0], value: 8 }  // Corner locked to 8
  ],
  allowDuplicates: false
};

// 2. Solve via Effect Run
const program = solveSealedSquare(problem);

Effect.runPromise(program)
  .then((gridData) => {
    console.log("Solved Square:", gridData);
    // [
    //   [8, 1, 6],
    //   [3, 5, 7],
    //   [4, 9, 2]
    // ]
  })
  .catch((err) => {
    console.error("No valid solution found:", err._tag);
  });
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical CSP constraint equations for rows, columns, and diagonals.
- Positive integer domain guarantee ($\mathbb{Z}^+, x_{r,c} \ge 1$).
- Algorithmic complexity ($O(D^{n^2})$ worst-case with forward-checking and constraint propagation).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`solve-sealed-square.types.ts`)

```typescript
import { Effect, Schema } from "effect";
import type { Coordinate, GridData } from "../../core/grid/grid.types.ts";
import type { MatrixDimensionError } from "../../domain/errors/index.ts";

/**
 * Fixed cell binding specifying invariant coordinates and pre-assigned value.
 */
export interface FixedCell {
  readonly coord: Coordinate;
  readonly value: number;
}

/**
 * Input configuration for a sealed magic square constraint satisfaction problem.
 */
export interface SealedSquareProblem {
  readonly size: number;
  readonly targetSum: number;
  readonly fixedCells: readonly FixedCell[];
  readonly allowDuplicates?: boolean;
}

/**
 * Error indicating that no valid positive-integer solution satisfies all constraints.
 */
export class ConstraintUnsatisfiableError extends Schema.TaggedError<ConstraintUnsatisfiableError>()(
  "ConstraintUnsatisfiableError",
  {
    message: Schema.String,
    details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown }))
  }
) {}

/**
 * Public function contract for the CSP backtracking solver.
 */
export type SolveSealedSquareFn = (
  problem: SealedSquareProblem
) => Effect.Effect<GridData, ConstraintUnsatisfiableError | MatrixDimensionError>;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Strictly Positive Integers:** Every cell value must satisfy $x_{r, c} \ge 1$ ($x_{r, c} \in \mathbb{Z}^+$). Zero or negative values are strictly prohibited.
2. **Effect Channel Governance:** Return failures via typed `ConstraintUnsatisfiableError` or `MatrixDimensionError`. Never throw untyped exceptions.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Deep Immutability:** Resulting matrix is deeply frozen via `Object.freeze()`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/magic-square/solve-sealed-square/`
  - Types: `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.types.ts`
  - Tests: `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.test.ts`
  - Implementation: `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.ts`
  - Barrel Export: `geometry/src/magic-square/solve-sealed-square/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/domain/errors/index.ts`
