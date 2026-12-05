# Pre-Compiled Zero-Discovery Context: TB-93 Fluent Seal Builder Quad

- **Target Workspace:** `geometry/src/magic-square/seal-builder/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the fluent seal builder operates at **Step 39 (Fluent Seal Builder & Geometric Constraint Composition)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE SealBuilder SITS                              │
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
- **Upstream Producers:** Hebrew strings (*Metatron*, *YHWH*, *Shaddai*), numeric ordinal letter values, coordinate paths, and `solveSealedSquare`.
- **Downstream Consumers:**
  - `Grid`: Solved sealed configurations are packaged as `GridInterface` instances.
  - `cyphersdk`: Exposed on the root client as `cyphersdk.newSealBuilder(size)`.
  - `PatternEngine`: Validates sealed geometric symmetries.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { SealBuilder, type ISealBuilder } from "@geometry/matrix-sdk";
import { Effect } from "effect";

// 1. Fluent Builder Instantiation for Order-3 Square
const builder = new SealBuilder(3)
  .seal("אמת")                                             // Hebrew word "EMET" (1, 13, 22)
  .at([[0, 0], [1, 1], [2, 2]])                           // Invariant along main diagonal
  .withSum(36)                                            // Target constant sum
  .withDuplicates(false);                                 // Distinct cell values

// 2. Solve and Unwrap Grid
const program = builder.solve();

Effect.runPromise(program)
  .then((grid) => {
    console.log("Sealed Grid rows:", grid.rows);
    console.log(grid.toDebugTable());
  })
  .catch((err) => {
    console.error("Builder constraint failure:", err);
  });
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical mapping from Hebrew graphemes to positive integers ($\mathbb{Z}^+$).
- Coordinate binding rules ($0 \le r < n, 0 \le c < n$).
- Algorithmic complexity ($O(L)$ for seal mapping, $O(D^{n^2})$ for underlying CSP solver).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`seal-builder.types.ts`)

```typescript
import { Effect } from "effect";
import type { Coordinate, GridInterface } from "../../core/grid/grid.types.ts";
import type { ConstraintUnsatisfiableError, MatrixDimensionError } from "../../domain/errors/index.ts";

/**
 * Fluent builder interface for composing sealed magic square constraints.
 */
export interface ISealBuilder {
  readonly size: number;
  readonly targetSum?: number;

  seal(wordOrValues: string | readonly number[]): this;
  at(coords: readonly Coordinate[]): this;
  withSum(sum: number): this;
  withDuplicates(allow: boolean): this;
  solve(): Effect.Effect<GridInterface, ConstraintUnsatisfiableError | MatrixDimensionError>;
}
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Length Invariant:** Sealed word or value length MUST strictly match the number of specified coordinates.
2. **Dimension Invariant:** All coordinates must fall within $[0 \dots size-1]$.
3. **Pure Effect Return:** `.solve()` returns `Effect.Effect<GridInterface, E>`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/magic-square/seal-builder/`
  - Types: `geometry/src/magic-square/seal-builder/seal-builder.types.ts`
  - Tests: `geometry/src/magic-square/seal-builder/seal-builder.test.ts`
  - Implementation: `geometry/src/magic-square/seal-builder/seal-builder.ts`
  - Barrel Export: `geometry/src/magic-square/seal-builder/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/index.ts`
  - `geometry/src/magic-square/solve-sealed-square/index.ts`
  - `geometry/src/domain/errors/index.ts`
