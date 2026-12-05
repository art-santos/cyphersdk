import type {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  SingularMatrixError,
  UnmappedNumberError,
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  AIEvaluationError,
  EntityNotFoundError,
  HistoryError
} from "./domain-errors.ts";

/**
 * Union of all canonical domain errors across @geometry/matrix-sdk.
 * Every error extends Schema.TaggedError for algebraic pattern matching via Effect.catchTags.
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
