# Pre-Compiled Zero-Discovery Context: TB-04 `verifyMatrixAxiom` Component Quad

- **Target Workspace:** `geometry/src/domain/axioms/verify-matrix-axiom/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `verifyMatrixAxiom` operates as the **Structural Matrix Invariant Validator (Core Foundation)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE verifyMatrixAxiom SITS                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [FOUNDATIONAL INVARIANTS] ──► verifyMatrixAxiom validates candidate matrix inputs       │
│                                                                                        │
│ 1. Steps 1–5: Ingestion & Normalization                                                │
│    `newPhrase` ──► `Phrase` ──► `WordGroup` (validates 2D rectangular matrices)        │
│                                                                                        │
│ 2. Steps 11–18: Matrix Optics & Topology                                               │
│    Toroidal wrap $(r \pmod n, c \pmod n)$, Dihedral $D_4$ rotations & reflections       │
│                                                                                        │
│ 3. Steps 31–40: Historical Matrix Ciphers                                              │
│    Hill Cipher $C \equiv K \cdot P \pmod{22}$, Playfair $5\times 5$, Two-Square         │
│                                                                                        │
│ 4. Downstream Consumers:                                                               │
│    ├── Matrix Linear Algebra (`ml-matrix`, `mathjs` determinant & modular inverse)     │
│    ├── Magic Square Solvers (Siamese, Dürer, positive-integer CSP)                     │
│    └── Toroidal Ray-Tracing & Keystone Junctions                                       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Every matrix cipher algorithm in the SDK requires rigorous mathematical guarantees: non-emptiness, rectangularity ($m$ rows, each of uniform length $n$), finite numerical cells ($M_{i,j} \in \mathbb{R}$, neither `NaN` nor $\pm\infty$), and optional squareness constraints ($m = n$).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` require pure functional validation with Effect-TS, avoiding untyped exceptions and offering clear typed error channels.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Effect } from "effect";
import { verifyMatrixAxiom, type Matrix2D } from "@geometry/matrix-sdk";

// 1. Validating Rectangular Numerical Matrices via Effect
const rawGrid = [
  [1, 13, 20],
  [12, 11, 4]
];

const program = Effect.gen(function* () {
  const matrix: Matrix2D = yield* verifyMatrixAxiom(rawGrid, {
    minRows: 2,
    minCols: 3
  });
  return matrix;
});

const result = Effect.runSync(program);
// Returns readonly [readonly [1, 13, 20], readonly [12, 11, 4]]

// 2. Square Matrix Enforcement for Linear Ciphers (e.g. Hill 3x3)
const squareProgram = verifyMatrixAxiom(rawGrid, { square: true });
// Yields MatrixDimensionError: "Matrix is not square: expected 2 columns to match 2 rows, received 3"

// 3. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
// Formula: ((n % 22) + 22) % 22
const safeCell = ((rawGrid[0][1] % 22) + 22) % 22; // 13 (Mem)
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every exported interface and function in `verify-matrix-axiom/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: $M \in \mathbb{R}^{m \times n}$ where $m \ge 1, n \ge 1$, $\forall i,j: M_{i,j} \in \mathbb{R} \setminus \{\text{NaN}, \pm\infty\}$.
- Asymptotic time and space complexity ($O(m \cdot n)$ time, $O(1)$ auxiliary space).
- Explicit parameter descriptions and immutable return value guarantees.
- Runnable `@example` block illustrating Effect pipeline composition.

---

## 4. Pre-Extracted Type Contracts (`verify-matrix-axiom.types.ts`)

```typescript
import type { Effect } from "effect";
import type { MatrixDimensionError } from "../../errors/index.ts";

/**
 * Immutable 2D numerical matrix representation.
 */
export type Matrix2D = readonly (readonly number[])[];

/**
 * Validation options for matrix axiom verification.
 */
export interface MatrixAxiomOptions {
  /** Minimum number of rows required (default 1). */
  readonly minRows?: number;
  /** Minimum number of columns required (default 1). */
  readonly minCols?: number;
  /** Whether the matrix must be strictly square (m === n). */
  readonly square?: boolean;
}

/**
 * Pure functional contract for matrix axiom verification.
 */
export type VerifyMatrixAxiomFn = (
  matrix: unknown,
  options?: MatrixAxiomOptions
) => Effect.Effect<Matrix2D, MatrixDimensionError>;
```

---

## 5. Pre-Extracted Neighboring Contracts (`domain-errors`)

```typescript
import { Schema } from "effect";

export class MatrixDimensionError extends Schema.TaggedError<MatrixDimensionError>()(
  "MatrixDimensionError",
  {
    message: Schema.String,
    expectedRows: Schema.optional(Schema.Number),
    actualRows: Schema.optional(Schema.Number),
    expectedCols: Schema.optional(Schema.Number),
    actualCols: Schema.optional(Schema.Number),
  }
) {}
```

---

## 6. Architectural Guardrails & Invariants

1. **Pure Functional Contract:** Return `Effect.Effect<Matrix2D, MatrixDimensionError>`. Never throw raw JavaScript exceptions.
2. **Deep Immutability:** Return `Matrix2D` with frozen rows (`Object.freeze`).
3. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/domain/axioms/verify-matrix-axiom/`
  - Types: `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.types.ts`
  - Tests: `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.test.ts`
  - Pure Implementation: `geometry/src/domain/axioms/verify-matrix-axiom/verify-matrix-axiom.ts`
  - Barrel Export: `geometry/src/domain/axioms/verify-matrix-axiom/index.ts`
- Neighboring Error Reference:
  - `geometry/src/domain/errors/index.ts`
