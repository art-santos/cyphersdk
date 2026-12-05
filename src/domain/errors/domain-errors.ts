import { Schema } from "effect";

/**
 * 1. Matrix Dimension Incompatibility or Ragged Rows.
 * Thrown when a matrix violates rectangularity, expected row/column constraints, or squareness.
 *
 * @example
 * ```typescript
 * const error = new MatrixDimensionError({
 *   message: "Matrix column mismatch: expected 3, received 2",
 *   expectedCols: 3,
 *   actualCols: 2
 * });
 * ```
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
 * Thrown when two vectors have incompatible lengths for inner products or alignment.
 *
 * @example
 * ```typescript
 * const error = new VectorDimensionMismatchError({
 *   message: "Vector dimension mismatch: expected 4, received 3",
 *   expectedLength: 4,
 *   actualLength: 3
 * });
 * ```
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
 * Thrown when attempting to invert a matrix whose determinant shares common factors with the modulus.
 *
 * @example
 * ```typescript
 * const error = new SingularMatrixError({
 *   message: "Matrix is singular under modulus 22: det=11, gcd(11, 22)=11 != 1",
 *   determinant: 11,
 *   modulus: 22
 * });
 * ```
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
 * Thrown when a numerical ordinal or character cannot be mapped within an alphabet table.
 *
 * @example
 * ```typescript
 * const error = new UnmappedNumberError({
 *   message: "Index 25 out of bounds for Hebrew alphabet (1..22)",
 *   value: 25,
 *   alphabetName: "Hebrew"
 * });
 * ```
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
 * Thrown when an invalid modulus is specified for modular arithmetic.
 *
 * @example
 * ```typescript
 * const error = new InvalidModulusError({
 *   message: "Modulus must be >= 2, received 1",
 *   modulus: 1
 * });
 * ```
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
 * Thrown when constraint satisfaction search exhausts all branches without finding a valid assignment.
 *
 * @example
 * ```typescript
 * const error = new ConstraintUnsatisfiableError({
 *   message: "No magic square seal assignment possible with given constraints",
 *   constraintName: "MagicSum34"
 * });
 * ```
 */
export class ConstraintUnsatisfiableError extends Schema.TaggedError<ConstraintUnsatisfiableError>()(
  "ConstraintUnsatisfiableError",
  {
    message: Schema.String,
    constraintName: Schema.optional(Schema.String),
    details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
    partialState: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * 7. Local or Remote AI Semantic Evaluation Failure.
 * Thrown when linguistic evaluation or model verification fails or times out.
 *
 * @example
 * ```typescript
 * const error = new AIEvaluationError({
 *   message: "AI evaluator failed to score candidate root",
 *   modelName: "local-evaluator"
 * });
 * ```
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
 * Thrown when an expected entity, lemma, or cipher state is not found.
 *
 * @example
 * ```typescript
 * const error = new EntityNotFoundError({
 *   message: "Lemma 'מלך' not found in lexical dictionary",
 *   entityType: "Lemma",
 *   identifier: "מלך"
 * });
 * ```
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
 * Thrown on invalid branch switching, divergent DAG references, or invalid parent commits.
 *
 * @example
 * ```typescript
 * const error = new HistoryError({
 *   message: "Branch 'hypothesis-b' does not exist in event store",
 *   branchName: "hypothesis-b"
 * });
 * ```
 */
export class HistoryError extends Schema.TaggedError<HistoryError>()(
  "HistoryError",
  {
    message: Schema.String,
    branchName: Schema.optional(Schema.String),
    commitId: Schema.optional(Schema.String),
  }
) {}
