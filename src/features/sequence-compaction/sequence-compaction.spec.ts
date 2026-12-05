/**
 * @file sequence-compaction.spec.ts
 * @description The Empirical Proofs: Comprehensive unit tests and property verifications
 * for the Sequence Compaction subsystem.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  analyzeSequences,
  compactAndReinject,
  denormalizeSequenceArray,
  extractSequences,
  normalizeTupleArray,
  recursivelyCompactUntilFixpoint,
  reduceSequenceBlock,
  reduceSequences,
} from "./sequence-compaction.service.ts";
import {
  FixpointCompactionResultSchema,
  SequenceAnalysisSchema,
  SequenceSchema,
} from "./sequence-compaction.schema.ts";
import type { Sequence } from "./sequence-compaction.models.ts";

describe("Sequence Compaction Feature (Curry-Howard Empirical Proofs)", () => {
  describe("reduceSequences & extractSequences", () => {
    it("handles empty arrays gracefully", () => {
      const tuples = reduceSequences([]);
      expect(tuples).toEqual([]);
      const seqs = extractSequences(tuples);
      expect(seqs).toEqual([]);
    });

    it("handles arrays with no duplicate adjacent elements", () => {
      const input = [1, 2, 3, 4, 5];
      const tuples = reduceSequences(input);
      expect(tuples).toEqual([]);
      const seqs = extractSequences(tuples);
      expect(seqs).toEqual([]);
    });

    it("identifies contiguous pairs and triplets with exact positional bounds", () => {
      const input = [10, 2, 2, 5, 1, 1, 1, 9];
      const tuples = reduceSequences(input);
      expect(tuples.length).toBe(2);

      const seqs = extractSequences(tuples);
      expect(seqs.length).toBe(2);

      expect(seqs[0]).toEqual({
        sequence: [2, 2],
        startPosition: 1,
        endPosition: 2,
      });

      expect(seqs[1]).toEqual({
        sequence: [1, 1, 1],
        startPosition: 4,
        endPosition: 6,
      });

      // Validate through Effect schema
      for (const s of seqs) {
        expect(() => Schema.decodeUnknownSync(SequenceSchema)(s)).not.toThrow();
      }
    });

    it("handles an array of entirely identical elements", () => {
      const input = [7, 7, 7, 7];
      const tuples = reduceSequences(input);
      const seqs = extractSequences(tuples);
      expect(seqs.length).toBe(1);
      expect(seqs[0]).toEqual({
        sequence: [7, 7, 7, 7],
        startPosition: 0,
        endPosition: 3,
      });
    });
  });

  describe("normalizeTupleArray", () => {
    it("returns empty array for empty inputs", () => {
      expect(normalizeTupleArray([])).toEqual([]);
    });

    it("extracts 2D values from nested coordinate tuple groups", () => {
      const tuples = reduceSequences([4, 4, 9, 3, 3, 3]);
      const normalized = normalizeTupleArray(tuples);
      expect(normalized).toEqual([[4, 4], [3, 3, 3]]);
    });
  });

  describe("reduceSequenceBlock (Multi-Strategy Compaction)", () => {
    const block = [3, 3, 3];

    it("reduces via sum mode", () => {
      expect(reduceSequenceBlock(block, "sum")).toBe(9);
    });

    it("reduces via deduplicate mode", () => {
      expect(reduceSequenceBlock(block, "deduplicate")).toBe(3);
    });

    it("reduces via count mode", () => {
      expect(reduceSequenceBlock(block, "count")).toBe(3);
    });

    it("reduces via product mode", () => {
      expect(reduceSequenceBlock(block, "product")).toBe(27);
    });

    it("handles empty blocks", () => {
      expect(reduceSequenceBlock([])).toBe(0);
    });
  });

  describe("compactAndReinject", () => {
    it("compacts multiple runs via sum mode into single scalars", () => {
      const raw = [10, 2, 2, 5, 1, 1, 1, 9];
      const seqs: Sequence[] = [
        { sequence: [2, 2], startPosition: 1, endPosition: 2 },
        { sequence: [1, 1, 1], startPosition: 4, endPosition: 6 },
      ];

      const compacted = compactAndReinject(raw, seqs, "sum");
      expect(compacted).toEqual([10, 4, 5, 3, 9]);
    });

    it("compacts via deduplicate mode", () => {
      const raw = [10, 2, 2, 5, 1, 1, 1, 9];
      const seqs: Sequence[] = [
        { sequence: [2, 2], startPosition: 1, endPosition: 2 },
        { sequence: [1, 1, 1], startPosition: 4, endPosition: 6 },
      ];

      const compacted = compactAndReinject(raw, seqs, "deduplicate");
      expect(compacted).toEqual([10, 2, 5, 1, 9]);
    });

    it("preserves untouched arrays when no sequences are supplied", () => {
      const raw = [1, 2, 3];
      expect(compactAndReinject(raw, [])).toEqual([1, 2, 3]);
    });
  });

  describe("analyzeSequences (Utility 2: Diagnostics & Telemetry)", () => {
    it("computes accurate aggregate metrics and breakdowns", () => {
      const raw = [2, 2, 9, 5, 5, 5, 5];
      const tuples = reduceSequences(raw);
      const seqs = extractSequences(tuples);
      const telemetry = analyzeSequences(seqs);

      expect(telemetry.totalSequences).toBe(2);
      expect(telemetry.totalSubsumedElements).toBe(6);
      expect(telemetry.averageSequenceLength).toBe(3);
      expect(telemetry.maxSequenceLength).toBe(4);
      expect(telemetry.distinctRepeatingValues).toEqual([2, 5]);

      expect(() => Schema.decodeUnknownSync(SequenceAnalysisSchema)(telemetry)).not.toThrow();
    });

    it("handles empty sequence analysis", () => {
      const telemetry = analyzeSequences([]);
      expect(telemetry.totalSequences).toBe(0);
      expect(telemetry.totalSubsumedElements).toBe(0);
      expect(telemetry.distinctRepeatingValues).toEqual([]);
    });
  });

  describe("denormalizeSequenceArray (Utility 3: Inverse Expander)", () => {
    it("faithfully re-expands compacted scalars back into original arrays", () => {
      const raw = [10, 2, 2, 5, 1, 1, 1, 9];
      const tuples = reduceSequences(raw);
      const seqs = extractSequences(tuples);
      const compacted = compactAndReinject(raw, seqs, "sum"); // [10, 4, 5, 3, 9]

      // Map compacted indices to their expanded sequences: index 1 was [2,2], index 3 was [1,1,1]
      const replacements = new Map<number, Sequence>([
        [1, seqs[0]!],
        [3, seqs[1]!],
      ]);

      const restored = denormalizeSequenceArray(compacted, replacements);
      expect(restored).toEqual(raw);
    });
  });

  describe("recursivelyCompactUntilFixpoint", () => {
    it("performs cascade multi-pass compaction to a stable fixpoint", () => {
      // Cascading test case: [1, 1, 2, 4] -> pass 1: [2, 2, 4] -> pass 2: [4, 4] -> pass 3: [8]
      const cascading = [1, 1, 2, 4];
      const result = recursivelyCompactUntilFixpoint(cascading, "sum");

      expect(result.isFixpoint).toBe(true);
      expect(result.iterations).toBe(3);
      expect(result.finalArray).toEqual([8]);

      // Schema verification
      expect(() =>
        Schema.decodeUnknownSync(FixpointCompactionResultSchema)(result)
      ).not.toThrow();
    });

    it("returns immediately on an already stable array", () => {
      const stable = [1, 2, 3, 4];
      const result = recursivelyCompactUntilFixpoint(stable);
      expect(result.iterations).toBe(0);
      expect(result.finalArray).toEqual(stable);
      expect(result.isFixpoint).toBe(true);
    });
  });
});
