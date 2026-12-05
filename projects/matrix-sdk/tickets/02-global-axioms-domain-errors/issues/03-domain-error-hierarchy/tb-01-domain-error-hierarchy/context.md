# Pre-Compiled Zero-Discovery Context: TB-06 Domain Error Hierarchy Component Quad

- **Target Workspace:** `geometry/src/domain/errors/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the Domain Error Hierarchy serves as the **Universal Algebraic Failure System**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Domain Error Hierarchy SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [UNIVERSAL ERROR SYSTEM] ──► Schema.TaggedError classes model all failure modes        │
│                                                                                        │
│ 1. Steps 1–5: Ingestion & Normalization (`UnmappedNumberError`, `MatrixDimensionError`)│
│ 2. Steps 6–10: Morphology (`ConstraintUnsatisfiableError` for seal length mismatches)   │
│ 3. Steps 11–18: Matrix Optics (`VectorDimensionMismatchError`, `MatrixDimensionError`)  │
│ 4. Steps 19–30: Cryptanalysis & Profiling (`InvalidModulusError`, `SingularMatrixError`)│
│ 5. Steps 31–40: Historical Ciphers (`SingularMatrixError` when gcd(det(K), 22) != 1)   │
│ 6. Steps 41–45: AI Filtration & Lexicons (`AIEvaluationError`, `EntityNotFoundError`)   │
│ 7. Steps 46–50: Branching Tree & Recipes (`HistoryError` for invalid fork/checkout)    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Upstream Producers: All SDK subsystems raising typed domain exceptions                 │
│ Downstream Consumers: Effect-TS runtime handlers, API consumers, and UI wrappers        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The SDK strictly forbids untyped JavaScript exceptions (`throw new Error(...)`). Every failure is modeled as a strongly-typed, pattern-matchable tagged error via Effect's `Schema.TaggedError`, enabling predictable algebraic error accumulation and railway-oriented programming.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` interact with typed errors using Effect-TS pattern matching, structural equality, and JSON serialization.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Effect } from "effect";
import {
  MatrixDimensionError,
  SingularMatrixError,
  UnmappedNumberError
} from "@geometry/matrix-sdk";

// 1. Instantiating Strongly-Typed Domain Errors
const dimError = new MatrixDimensionError({
  message: "Matrix column mismatch: expected 3, received 2",
  expectedCols: 3,
  actualCols: 2
});

// 2. Pattern Matching via Effect.catchTags
const recoverableEffect = Effect.fail(dimError).pipe(
  Effect.catchTags({
    MatrixDimensionError: (err) =>
      Effect.succeed(`Handled dimension error: ${err.message}`),
    SingularMatrixError: (err) =>
      Effect.succeed(`Handled singular matrix with det=${err.determinant}`)
  })
);

// 3. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
// Formula: ((n % 22) + 22) % 22
const rawIndex = -1;
const residue = ((rawIndex % 22) + 22) % 22; // 21 (Tav)

// 4. Inspection & Serialization
console.log(dimError._tag); // "MatrixDimensionError"
console.log(JSON.stringify(dimError)); // Serializes fields accurately
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every error class in `geometry/src/domain/errors/` must be decorated with comprehensive TSDoc comments containing:
- Failure condition explanation and associated mathematical context (e.g. $\gcd(\det(M), m) \ne 1$ for `SingularMatrixError`).
- Schema parameter descriptions and default behaviors.
- Runnable `@example` block demonstrating Effect-TS error recovery.

---

## 4. Pre-Extracted Type Contracts (`domain-errors.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * 1. Matrix Dimension Incompatibility or Ragged Rows.
 */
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

/**
 * 2. Vector Length Mismatch in Dot/Outer Products or Crib Windows.
 */
export class VectorDimensionMismatchError extends Schema.TaggedError<VectorDimensionMismatchError>()(
  "VectorDimensionMismatchError",
  {
    message: Schema.String,
    expectedLength: Schema.Number,
    actualLength: Schema.Number,
  }
) {}

/**
 * 3. Matrix Non-Invertibility in Modular Arithmetic (gcd(det, modulus) !== 1).
 */
export class SingularMatrixError extends Schema.TaggedError<SingularMatrixError>()(
  "SingularMatrixError",
  {
    message: Schema.String,
    determinant: Schema.Number,
    modulus: Schema.optional(Schema.Number),
  }
) {}

/**
 * 4. Character or Number Out of Bounds for Specified Alphabet.
 */
export class UnmappedNumberError extends Schema.TaggedError<UnmappedNumberError>()(
  "UnmappedNumberError",
  {
    message: Schema.String,
    value: Schema.Number,
    alphabetName: Schema.optional(Schema.String),
  }
) {}

/**
 * 5. Modulus Below Minimum Valid Ring Order (m < 2).
 */
export class InvalidModulusError extends Schema.TaggedError<InvalidModulusError>()(
  "InvalidModulusError",
  {
    message: Schema.String,
    modulus: Schema.Number,
  }
) {}

/**
 * 6. Constraint Satisfaction Backtracking Dead-End (e.g. Magic Square CSP).
 */
export class ConstraintUnsatisfiableError extends Schema.TaggedError<ConstraintUnsatisfiableError>()(
  "ConstraintUnsatisfiableError",
  {
    message: Schema.String,
    constraintName: Schema.String,
    partialState: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * 7. Local or Remote AI Semantic Evaluation Failure.
 */
export class AIEvaluationError extends Schema.TaggedError<AIEvaluationError>()(
  "AIEvaluationError",
  {
    message: Schema.String,
    modelName: Schema.optional(Schema.String),
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * 8. Lookup Failure in Repository or Lexicon.
 */
export class EntityNotFoundError extends Schema.TaggedError<EntityNotFoundError>()(
  "EntityNotFoundError",
  {
    message: Schema.String,
    entityType: Schema.String,
    identifier: Schema.String,
  }
) {}

/**
 * 9. Branching History Tree Fork/Checkout Violation.
 */
export class HistoryError extends Schema.TaggedError<HistoryError>()(
  "HistoryError",
  {
    message: Schema.String,
    branchName: Schema.optional(Schema.String),
    commitId: Schema.optional(Schema.String),
  }
) {}

/**
 * Union of all canonical domain errors across the SDK.
 */
export type DomainError =
  | MatrixDimensionError
  | VectorDimensionMismatchError
  | SingularMatrixError
  | UnmappedNumberError
  | InvalidModulusError
  | ConstraintUnsatisfiableError
  | AIEvaluationError
  | EntityNotFoundError
  | HistoryError;
```

---

## 5. Architectural Guardrails & Invariants

1. **Schema TaggedError Requirement:** Every error class must inherit from `Schema.TaggedError` to ensure seamless schema validation, tagged discrimination, and serialization.
2. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
3. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
4. **Ring Arithmetic Integrity:** Hebrew modular operations conform to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/domain/errors/`
  - Types: `geometry/src/domain/errors/domain-errors.types.ts`
  - Tests: `geometry/src/domain/errors/domain-errors.test.ts`
  - Implementation: `geometry/src/domain/errors/domain-errors.ts`
  - Barrel Export: `geometry/src/domain/errors/index.ts`
