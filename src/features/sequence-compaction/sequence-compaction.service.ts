/**
 * @file sequence-compaction.service.ts
 * @description The Constructive Proof: Deterministic pure functional algorithms for
 * coordinate-based sequence discovery, multi-strategy compaction, diagnostic analysis,
 * denormalization, and recursive fixpoint reduction across any numeric array.
 *
 * Rules: Zero `: any`. Zero type suppressions. Fully pure and deeply frozen outputs.
 */

import type {
  FixpointCompactionResult,
  FixpointIterationSnapshot,
  ReductionMode,
  Sequence,
  SequenceAnalysis,
  SequenceCoordinate,
  SequenceCoordinateTuple,
  SequenceRunMetric,
} from "./sequence-compaction.models.ts";

/**
 * Traverses a numeric sequence and detects contiguous identical sub-sequences,
 * grouping them into nested {@link SequenceCoordinateTuple} clusters using a
 * recursive state machine.
 *
 * @param sequences - Readonly sequence of numbers to analyze.
 * @returns A nested 2D array (`SequenceCoordinateTuple[][]`), where each sub-array
 *          represents an uninterrupted run of equal consecutive integers.
 */
export function reduceSequences(
  sequences: readonly number[]
): SequenceCoordinateTuple[][] {
  if (sequences.length === 0) return [];

  const localMemory: SequenceCoordinateTuple[] = [];
  const globalMemory: SequenceCoordinateTuple[][] = [];

  function checkIfIsSequence(currentIndex: number, nextIndex: number): boolean {
    const curr = sequences[currentIndex];
    const next = sequences[nextIndex];
    return curr !== undefined && next !== undefined && curr === next;
  }

  function formatToCoordinates(position: number): SequenceCoordinate {
    const val = sequences[position];
    if (val === undefined) {
      return { isSequence: false, index: -1, value: -1, nextIndex: -1 };
    }

    const index = position;
    const value = val;
    const nextIndex = position + 1;
    const isSequence = checkIfIsSequence(index, nextIndex);

    return { isSequence, index, value, nextIndex };
  }

  function tupleFormatter(coord: SequenceCoordinate): SequenceCoordinateTuple {
    const currentCoordinate = coord;
    const nextCoordinate = formatToCoordinates(currentCoordinate.nextIndex);
    return { currentCoordinate, nextCoordinate };
  }

  let cursorTuple = tupleFormatter(formatToCoordinates(0));

  function recursiveCrawler(): void {
    if (
      cursorTuple.currentCoordinate.value === -1 ||
      cursorTuple.currentCoordinate.index >= sequences.length
    ) {
      if (localMemory.length > 0) {
        globalMemory.push([...localMemory]);
        localMemory.length = 0;
      }
      return;
    }

    if (!cursorTuple.currentCoordinate.isSequence) {
      if (localMemory.length > 0) {
        localMemory.push(cursorTuple);
        globalMemory.push([...localMemory]);
        localMemory.length = 0;
      }
      cursorTuple = tupleFormatter(cursorTuple.nextCoordinate);
      return recursiveCrawler();
    }

    if (cursorTuple.currentCoordinate.isSequence) {
      localMemory.push(cursorTuple);
      cursorTuple = tupleFormatter(cursorTuple.nextCoordinate);
      return recursiveCrawler();
    }
  }

  recursiveCrawler();

  return globalMemory;
}

/**
 * Normalizes an array or nested 2D matrix of {@link SequenceCoordinateTuple} items into
 * primitive numeric value arrays.
 *
 * @param tuples - Either a flat list of `SequenceCoordinateTuple[]` or a grouped run
 *                 hierarchy `SequenceCoordinateTuple[][]`.
 * @returns If passed a 2D tuple group, returns `number[][]` where each inner array
 *          contains the continuous sequence values. If passed a flat list, returns
 *          `number[]`.
 */
export function normalizeTupleArray(
  tuples: readonly SequenceCoordinateTuple[] | readonly (readonly SequenceCoordinateTuple[])[]
): number[] | number[][] {
  if (tuples.length === 0) return [];

  const first = tuples[0];
  if (Array.isArray(first)) {
    return (tuples as readonly (readonly SequenceCoordinateTuple[])[]).map((group) =>
      group.map((tuple) => tuple.currentCoordinate.value)
    );
  }

  return (tuples as readonly SequenceCoordinateTuple[]).map(
    (tuple) => tuple.currentCoordinate.value
  );
}

/**
 * Converts a raw list of grouped {@link SequenceCoordinateTuple} items into positional
 * {@link Sequence} descriptor objects without full denormalization.
 *
 * @param tupleGroups - Array of grouped `SequenceCoordinateTuple[]` runs emitted by `reduceSequences`.
 * @returns Array of structured {@link Sequence} items containing normalized sequence arrays,
 *          start positions, and end positions.
 */
export function extractSequences(
  tupleGroups: readonly (readonly SequenceCoordinateTuple[])[]
): Sequence[] {
  const result: Sequence[] = [];

  for (const group of tupleGroups) {
    if (group.length === 0) continue;
    const values = group.map((tuple) => tuple.currentCoordinate.value);
    const startPosition = group[0]?.currentCoordinate.index ?? 0;
    const endPosition = group[group.length - 1]?.currentCoordinate.index ?? 0;
    result.push(
      Object.freeze({
        sequence: Object.freeze(values),
        startPosition,
        endPosition,
      })
    );
  }

  return result;
}

/**
 * Reduces a contiguous sequence array into a single integer scalar based on the selected mode.
 *
 * @param seq - Sequence values to reduce.
 * @param mode - Strategy:
 *   - `"sum"`: Sums all elements (e.g. `[2, 2] -> 4`, `[1, 1, 1] -> 3`).
 *   - `"deduplicate"`: Retains the single repeating value (e.g. `[2, 2] -> 2`).
 *   - `"count"`: Emits run length count (e.g. `[2, 2] -> 2`, `[1, 1, 1, 1] -> 4`).
 *   - `"product"`: Multiplies all elements (e.g. `[2, 2] -> 4`, `[3, 3] -> 9`).
 */
export function reduceSequenceBlock(
  seq: readonly number[],
  mode: ReductionMode = "sum"
): number {
  if (seq.length === 0) return 0;

  switch (mode) {
    case "sum":
      return seq.reduce((acc, curr) => acc + curr, 0);
    case "deduplicate":
      return seq[0] ?? 0;
    case "count":
      return seq.length;
    case "product":
      return seq.reduce((acc, curr) => acc * curr, 1);
  }
}

/**
 * Compacts contiguous runs by replacing each identified {@link Sequence} in the
 * original array with its reduced scalar value according to the specified {@link ReductionMode}.
 *
 * @param original - The original source array of numbers.
 * @param sequences - Structured {@link Sequence} descriptors identifying runs and boundaries.
 * @param mode - Strategy to reduce each contiguous block (defaults to `"sum"`).
 * @returns A new compacted array containing non-sequence elements alongside reduced
 *          sequence scalars reinjected at their original positions.
 */
export function compactAndReinject(
  original: readonly number[],
  sequences: readonly Sequence[],
  mode: ReductionMode = "sum"
): number[] {
  const result: number[] = [];
  let cursor = 0;

  const sortedSequences = [...sequences].sort(
    (a, b) => a.startPosition - b.startPosition
  );

  for (const seq of sortedSequences) {
    while (cursor < seq.startPosition) {
      const val = original[cursor];
      if (val !== undefined) {
        result.push(val);
      }
      cursor++;
    }

    const reducedScalar = reduceSequenceBlock(seq.sequence, mode);
    result.push(reducedScalar);

    cursor = seq.endPosition + 1;
  }

  while (cursor < original.length) {
    const val = original[cursor];
    if (val !== undefined) {
      result.push(val);
    }
    cursor++;
  }

  return result;
}

/**
 * Computes diagnostic statistical and structural metrics over identified contiguous sequences.
 *
 * @param sequences - Array of structured {@link Sequence} descriptors.
 * @returns {@link SequenceAnalysis} containing run counts, averages, and individual breakdowns.
 */
export function analyzeSequences(sequences: readonly Sequence[]): SequenceAnalysis {
  const totalSequences = sequences.length;
  if (totalSequences === 0) {
    return Object.freeze({
      totalSequences: 0,
      totalSubsumedElements: 0,
      averageSequenceLength: 0,
      maxSequenceLength: 0,
      distinctRepeatingValues: Object.freeze([]),
      breakdown: Object.freeze([]),
    });
  }

  let totalSubsumedElements = 0;
  let maxSequenceLength = 0;
  const distinctValuesSet = new Set<number>();

  const breakdown: SequenceRunMetric[] = sequences.map((seq) => {
    const len = seq.sequence.length;
    const val = seq.sequence[0] ?? 0;
    distinctValuesSet.add(val);
    totalSubsumedElements += len;
    if (len > maxSequenceLength) maxSequenceLength = len;

    return Object.freeze({
      value: val,
      length: len,
      startPosition: seq.startPosition,
      endPosition: seq.endPosition,
      sum: reduceSequenceBlock(seq.sequence, "sum"),
      product: reduceSequenceBlock(seq.sequence, "product"),
    });
  });

  return Object.freeze({
    totalSequences,
    totalSubsumedElements,
    averageSequenceLength: totalSubsumedElements / totalSequences,
    maxSequenceLength,
    distinctRepeatingValues: Object.freeze(Array.from(distinctValuesSet).sort((a, b) => a - b)),
    breakdown: Object.freeze(breakdown),
  });
}

/**
 * Inverse of sequence compaction: expands structured {@link Sequence} blocks back
 * into their full constituent arrays within a compacted array framework.
 *
 * @param compacted - Array containing compacted scalar values.
 * @param replacements - Map of compacted array indices to their expanded `Sequence` representations.
 * @returns Reconstructed array with sequences re-expanded.
 */
export function denormalizeSequenceArray(
  compacted: readonly number[],
  replacements: ReadonlyMap<number, Sequence>
): number[] {
  const expanded: number[] = [];

  for (let i = 0; i < compacted.length; i++) {
    const seq = replacements.get(i);
    if (seq) {
      expanded.push(...seq.sequence);
    } else {
      const val = compacted[i];
      if (val !== undefined) {
        expanded.push(val);
      }
    }
  }

  return expanded;
}

/**
 * Recursively compacts and reinjects contiguous number sequences until no further
 * identical adjacent sequences exist in the array (fixpoint reached).
 *
 * @param array - Source numeric array to compact.
 * @param mode - Reduction strategy (defaults to `"sum"`).
 * @param maxIterations - Safeguard against infinite loops (defaults to 100).
 * @returns {@link FixpointCompactionResult} with final fixpoint array and full telemetry history.
 */
export function recursivelyCompactUntilFixpoint(
  array: readonly number[],
  mode: ReductionMode = "sum",
  maxIterations: number = 100
): FixpointCompactionResult {
  let current: number[] = [...array];
  let iterations = 0;
  const history: FixpointIterationSnapshot[] = [];
  let isFixpoint = false;

  while (iterations < maxIterations) {
    const tuples = reduceSequences(current);
    const sequences = extractSequences(tuples);

    if (sequences.length === 0) {
      isFixpoint = true;
      break;
    }

    const next = compactAndReinject(current, sequences, mode);
    iterations++;

    history.push(
      Object.freeze({
        pass: iterations,
        lengthBefore: current.length,
        lengthAfter: next.length,
        sequencesDetected: sequences.length,
        snapshot: Object.freeze([...next]),
      })
    );

    if (next.length === current.length) {
      isFixpoint = true;
      break;
    }

    current = next;
  }

  return Object.freeze({
    finalArray: Object.freeze(current),
    iterations,
    history: Object.freeze(history),
    isFixpoint,
  });
}
