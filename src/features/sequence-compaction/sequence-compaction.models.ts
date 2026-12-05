/**
 * @file sequence-compaction.models.ts
 * @description The Axioms: Pure TypeScript interfaces and algebraic types for
 * sequence detection, coordinate normalization, compaction, and recursive fixpoint reduction.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Represents a single coordinate position within a numeric sequence, tracking
 * value, spatial indices, and adjacent equivalence flags.
 */
export interface SequenceCoordinate {
  /**
   * Whether the number at this coordinate matches the number at `nextIndex`.
   * When true, this coordinate is part of a consecutive run of identical values.
   */
  readonly isSequence: boolean;
  /**
   * The integer value located at this position within the source sequence.
   * Sentinel `-1` indicates an out-of-bounds or terminal coordinate.
   */
  readonly value: number;
  /**
   * The 0-based linear index of this position in the sequence array.
   * Sentinel `-1` represents a terminal boundary.
   */
  readonly index: number;
  /**
   * The 0-based index of the immediately following element (`index + 1`).
   * Sentinel `-1` indicates no subsequent element exists.
   */
  readonly nextIndex: number;
}

/**
 * Paired coordinate tuple linking the current cell's state with the lookahead state
 * of the adjacent cell. Forms the fundamental building block of the step-crawler.
 */
export interface SequenceCoordinateTuple {
  /** State and sequence classification of the active coordinate. */
  readonly currentCoordinate: SequenceCoordinate;
  /** State and sequence classification of the next adjacent coordinate. */
  readonly nextCoordinate: SequenceCoordinate;
}

/**
 * Encapsulates a contiguous sub-sequence run preserved with exact positional
 * boundaries relative to the originating uncompacted array.
 *
 * Avoids full denormalization by preserving the raw block along with start and
 * end offsets required for precise array surgery and reinjection.
 */
export interface Sequence {
  /** Normalized array of numbers that make up this contiguous block. */
  readonly sequence: readonly number[];
  /** 0-based inclusive index where the sequence begins in the original array. */
  readonly startPosition: number;
  /** 0-based inclusive index where the sequence ends in the original array. */
  readonly endPosition: number;
}

/**
 * Reduction strategies applied to compact a contiguous sequence block into a scalar.
 */
export type ReductionMode = "sum" | "deduplicate" | "count" | "product";

/**
 * Detailed breakdown metrics for an individual contiguous sequence run.
 */
export interface SequenceRunMetric {
  readonly value: number;
  readonly length: number;
  readonly startPosition: number;
  readonly endPosition: number;
  readonly sum: number;
  readonly product: number;
}

/**
 * Summary telemetry produced by analyzing identified sequence blocks within an array.
 */
export interface SequenceAnalysis {
  /** Total count of contiguous sequence runs identified. */
  readonly totalSequences: number;
  /** Total count of raw individual numbers subsumed within sequence blocks. */
  readonly totalSubsumedElements: number;
  /** Average length of an identified sequence run. */
  readonly averageSequenceLength: number;
  /** Length of the longest contiguous sequence run. */
  readonly maxSequenceLength: number;
  /** Unique values that formed repeating runs. */
  readonly distinctRepeatingValues: readonly number[];
  /** Breakdown of each sequence run with its positional and scalar metrics. */
  readonly breakdown: readonly SequenceRunMetric[];
}

/**
 * Snapshot record capturing array state and detected sequence count across an iteration.
 */
export interface FixpointIterationSnapshot {
  readonly pass: number;
  readonly lengthBefore: number;
  readonly lengthAfter: number;
  readonly sequencesDetected: number;
  readonly snapshot: readonly number[];
}

/**
 * Result envelope returned by recursive fixpoint sequence compaction.
 */
export interface FixpointCompactionResult {
  /** Final compacted array containing zero remaining contiguous sequences. */
  readonly finalArray: readonly number[];
  /** Total number of recursive passes executed to reach fixpoint. */
  readonly iterations: number;
  /** History of array snapshots across each iterative reduction pass. */
  readonly history: readonly FixpointIterationSnapshot[];
  /** True if the compaction reached a stable state where no sequences remained. */
  readonly isFixpoint: boolean;
}
