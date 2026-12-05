/**
 * @file program.ts
 * @description Demonstration script showing sequence reduction, diagnostic analysis,
 * multi-mode compaction, and recursive fixpoint reduction using SDK utilities
 * from @geometry/matrix-sdk.
 */

import {
  reduceSequences,
  extractSequences,
  analyzeSequences,
  compactAndReinject,
  recursivelyCompactUntilFixpoint,
} from "../src/features/sequence-compaction/sequence-compaction.service.ts";
import type {
  Sequence,
  ReductionMode,
  FixpointIterationSnapshot,
} from "../src/features/sequence-compaction/sequence-compaction.models.ts";

// ============================================================================
// SECTION 1: Codex Vaticanus (B / 03) Raw Diplomatic Number Sequences
// ============================================================================

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Vaticanus (B/03) for the Gospel of Matthew.
 */
export const CODEX_VATICANUS_MATTHEW = [
  14, 14, 14, 2, 40, 40, 2, 2, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 12, 2, 12, 12, 2,
  1, 1, 3, 3, 7, 100, 60, 30, 100, 60, 30, 3, 1, 5, 2, 5000, 12, 4, 3, 7, 4000,
  7, 5, 5000, 12, 7, 4000, 7, 6, 3, 1, 1, 1, 100, 99, 1, 99, 1, 2, 2, 3, 2, 7,
  77, 10000, 100, 2, 1, 1, 3, 6, 9, 11, 11, 1, 1, 1, 12, 2, 1, 1, 10, 2, 2, 2,
  1, 1, 1, 1, 10, 5, 5, 5, 2, 1, 5, 5, 2, 2, 1, 1, 10, 2, 12, 30, 12, 1, 1, 3,
  1, 1, 12, 2, 30, 1, 2, 6, 9, 1, 1,
] as const;

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Vaticanus (B/03) for the Gospel of Mark.
 */
export const CODEX_VATICANUS_MARK = [
  40, 4, 1, 12, 30, 60, 100, 30, 60, 100, 2000, 12, 1, 12, 2, 200, 5, 2, 100,
  50, 5, 2, 12, 5000, 7, 7, 4000, 1, 5, 5000, 12, 7, 4000, 7, 6, 3, 1, 1, 1,
  1, 2, 1, 1, 1, 1, 10, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 2, 3, 1, 1, 1, 1,
  1, 2, 3, 2, 1, 1, 6, 9, 1, 1,
] as const;

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Vaticanus (B/03) for the Gospel of Luke.
 */
export const CODEX_VATICANUS_LUKE = [
  6, 8, 1, 8, 84, 12, 15, 3, 2, 40, 2, 12, 1, 2, 500, 50, 2, 12, 100, 50, 5, 2,
  12, 5000, 8, 2, 3, 72, 2, 72, 1, 3, 7, 10000, 5, 2, 1, 5, 3, 2, 2, 3, 18, 18,
  1, 10000, 20000, 100, 99, 1, 10, 1, 2, 100, 50, 100, 80, 2, 1, 1, 7, 7, 10,
  1, 9, 2, 1, 1, 2, 1, 1, 2, 1, 12, 10, 10, 1, 10, 10, 5, 5, 1, 10, 1, 100, 7,
  1, 2, 3, 7, 2, 12, 1, 2, 1, 1, 1, 2, 1, 6, 9, 1, 1, 2, 11, 2, 60, 3, 11,
] as const;

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Vaticanus (B/03) for the Gospel of John.
 */
export const CODEX_VATICANUS_JOHN = [
  10, 1, 2, 1, 3, 6, 2, 3, 1, 3, 46, 6, 5, 1, 4, 1, 2, 2, 7, 2, 5, 38, 200, 1,
  5, 2, 5000, 12, 5, 25, 30, 1, 12, 1, 1, 12, 1, 1, 2, 1, 50, 1, 1, 1, 1, 2,
  12, 4, 15, 4, 1, 1, 1, 6, 1, 1, 300, 1, 1, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  1, 6, 2, 4, 1, 1, 1, 100, 1, 2, 1, 2, 1, 1, 1, 1, 12, 8, 2, 200, 153, 3, 2,
  3,
] as const;

// ============================================================================
// SECTION 2: Codex Sinaiticus (א / 01) Raw Diplomatic Number Sequences
// ============================================================================

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Sinaiticus (א/01) for the Gospel of Matthew.
 */
export const CODEX_SINAITICUS_MATTHEW = [
  14, 14, 14, 2, 40, 40, 2, 2, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 12, 2, 12, 12, 2,
  1, 1, 3, 3, 7, 100, 60, 30, 100, 60, 30, 3, 1, 5, 2, 5000, 12, 4, 3, 7, 4000,
  7, 5, 5000, 12, 7, 4000, 7, 6, 3, 1, 1, 1, 100, 99, 1, 99, 1, 2, 2, 3, 2, 7,
  77, 10000, 100, 2, 1, 1, 3, 6, 9, 11, 11, 1, 1, 1, 12, 2, 1, 1, 10, 2, 2, 2,
  1, 1, 1, 1, 10, 5, 5, 5, 2, 1, 5, 5, 2, 2, 1, 1, 10, 2, 12, 30, 12, 1, 1, 3,
  1, 1, 12, 2, 30, 1, 2, 6, 9, 1, 1,
] as const;

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Sinaiticus (א/01) for the Gospel of Mark.
 */
export const CODEX_SINAITICUS_MARK = [
  40, 4, 1, 12, 30, 60, 100, 30, 60, 100, 2000, 12, 1, 12, 2, 200, 5, 2, 100,
  50, 5, 2, 12, 5000, 7, 7, 4000, 1, 5, 5000, 12, 7, 4000, 7, 6, 3, 1, 1, 1,
  1, 2, 1, 1, 1, 1, 10, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 3, 1, 1, 1, 1, 1,
  3, 2, 1, 1, 6, 9, 1, 1,
] as const;

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Sinaiticus (א/01) for the Gospel of Luke.
 */
export const CODEX_SINAITICUS_LUKE = [
  6, 8, 1, 8, 84, 12, 15, 3, 2, 40, 2, 12, 1, 2, 500, 50, 2, 12, 100, 50, 5, 2,
  12, 5000, 8, 2, 3, 70, 2, 70, 1, 3, 7, 10000, 5, 2, 1, 5, 3, 2, 2, 3, 18, 18,
  1, 10000, 20000, 100, 99, 1, 10, 1, 2, 100, 50, 100, 80, 2, 1, 1, 7, 7, 10,
  1, 9, 2, 1, 1, 2, 1, 1, 2, 1, 12, 10, 10, 1, 10, 10, 5, 5, 1, 10, 1, 100, 7,
  1, 2, 3, 7, 2, 12, 1, 2, 1, 1, 1, 2, 1, 6, 9, 1, 1, 2, 11, 2, 160, 3, 11,
] as const;

/**
 * Sequential numerical values transcribed directly from the uncial text of
 * Codex Sinaiticus (א/01) for the Gospel of John.
 */
export const CODEX_SINAITICUS_JOHN = [
  10, 1, 2, 1, 3, 6, 2, 3, 1, 3, 46, 6, 5, 1, 4, 1, 2, 2, 7, 2, 5, 38, 200, 1,
  5, 2, 3000, 12, 5, 25, 30, 1, 12, 1, 1, 12, 1, 1, 2, 1, 50, 1, 1, 1, 1, 2,
  12, 4, 15, 4, 1, 1, 1, 6, 1, 1, 300, 1, 1, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  1, 6, 2, 4, 1, 1, 1, 100, 1, 2, 1, 2, 1, 1, 1, 1, 12, 8, 2, 200, 153, 3, 2,
  3,
] as const;

// ============================================================================
// SECTION 3: Grouped Codex Dictionaries
// ============================================================================

/**
 * Grouped dictionary containing the four Gospel number series of Codex Vaticanus (B/03).
 */
export const CODEX_VATICANUS = {
  matthew: CODEX_VATICANUS_MATTHEW,
  mark: CODEX_VATICANUS_MARK,
  luke: CODEX_VATICANUS_LUKE,
  john: CODEX_VATICANUS_JOHN,
} as const;

/**
 * Grouped dictionary containing the four Gospel number series of Codex Sinaiticus (א/01).
 */
export const CODEX_SINAITICUS = {
  matthew: CODEX_SINAITICUS_MATTHEW,
  mark: CODEX_SINAITICUS_MARK,
  luke: CODEX_SINAITICUS_LUKE,
  john: CODEX_SINAITICUS_JOHN,
} as const;

// ============================================================================
// SECTION 4: Demonstration of SDK Utilities across Any Numeric Array
// ============================================================================

const source = CODEX_SINAITICUS.john;

console.log("=== Step 1: Initial Pass Sequence Extraction ===");
const tuplesPass1 = reduceSequences(source);
const seqsPass1 = extractSequences(tuplesPass1);
console.log(`Detected ${seqsPass1.length} contiguous sequence runs in Pass 1.`);

console.log("\n=== Step 2: Diagnostic Analysis (analyzeSequences) ===");
const telemetry = analyzeSequences(seqsPass1);
console.log("Telemetry Summary:", {
  totalSequences: telemetry.totalSequences,
  totalSubsumedElements: telemetry.totalSubsumedElements,
  averageSequenceLength: telemetry.averageSequenceLength,
  maxSequenceLength: telemetry.maxSequenceLength,
  distinctRepeatingValues: telemetry.distinctRepeatingValues,
});

console.log("\n=== Step 3: Recursive Compaction Until Fixpoint ===");
const fixpointResult = recursivelyCompactUntilFixpoint(source, "sum");
console.log(`Fixpoint reached in ${fixpointResult.iterations} iterations!`);
console.log(`Original Length: ${source.length} -> Final Length: ${fixpointResult.finalArray.length}`);

fixpointResult.history.forEach((h: FixpointIterationSnapshot) => {
  console.log(
    `  Pass ${h.pass}: ${h.sequencesDetected} sequences reduced (${h.lengthBefore} -> ${h.lengthAfter} elements)`
  );
});

console.log("\nFinal Fixpoint Array (Zero Adjacent Duplicate Sequences):");
console.log(fixpointResult.finalArray);

