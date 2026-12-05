/**
 * @file sequence-compaction.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining
 * data contracts for sequence segmentation, compaction, analysis, and fixpoint operations.
 *
 * Rules: Zero business logic. Strict Effect Schema specifications.
 */

import { Schema } from "effect";

/**
 * Reduction mode literal schema.
 */
export const ReductionModeSchema = Schema.Literal("sum", "deduplicate", "count", "product");

/**
 * Effect schema validating a SequenceCoordinate contract.
 */
export const SequenceCoordinateSchema = Schema.Struct({
  isSequence: Schema.Boolean,
  value: Schema.Number,
  index: Schema.Number,
  nextIndex: Schema.Number,
});

/**
 * Effect schema validating a paired SequenceCoordinateTuple contract.
 */
export const SequenceCoordinateTupleSchema = Schema.Struct({
  currentCoordinate: SequenceCoordinateSchema,
  nextCoordinate: SequenceCoordinateSchema,
});

/**
 * Effect schema validating a bounded Sequence record.
 */
export const SequenceSchema = Schema.Struct({
  sequence: Schema.Array(Schema.Number),
  startPosition: Schema.Number,
  endPosition: Schema.Number,
});

/**
 * Effect schema validating an individual sequence run metric breakdown.
 */
export const SequenceRunMetricSchema = Schema.Struct({
  value: Schema.Number,
  length: Schema.Number,
  startPosition: Schema.Number,
  endPosition: Schema.Number,
  sum: Schema.Number,
  product: Schema.Number,
});

/**
 * Effect schema validating the overall SequenceAnalysis diagnostic report.
 */
export const SequenceAnalysisSchema = Schema.Struct({
  totalSequences: Schema.Number,
  totalSubsumedElements: Schema.Number,
  averageSequenceLength: Schema.Number,
  maxSequenceLength: Schema.Number,
  distinctRepeatingValues: Schema.Array(Schema.Number),
  breakdown: Schema.Array(SequenceRunMetricSchema),
});

/**
 * Effect schema validating a single iteration snapshot in fixpoint reduction.
 */
export const FixpointIterationSnapshotSchema = Schema.Struct({
  pass: Schema.Number,
  lengthBefore: Schema.Number,
  lengthAfter: Schema.Number,
  sequencesDetected: Schema.Number,
  snapshot: Schema.Array(Schema.Number),
});

/**
 * Effect schema validating the complete FixpointCompactionResult envelope.
 */
export const FixpointCompactionResultSchema = Schema.Struct({
  finalArray: Schema.Array(Schema.Number),
  iterations: Schema.Number,
  history: Schema.Array(FixpointIterationSnapshotSchema),
  isFixpoint: Schema.Boolean,
});
