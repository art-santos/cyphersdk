/**
 * Universal Linguistic Matrix Model (ULMM) - Square Segment Extraction Test Suite
 *
 * Mathematical & Geometric Specifications:
 * - Maps an arbitrary linguistic sequence vector w of length |w| ≥ d² to an
 *   isometric sub-vector w_{0..d²-1} ∈ ℳ_{1 × d²}(Σ).
 * - Validates the exact quadratic planar embedding invariant: L = d².
 * - Extracts canonical d × d versicle segments:
 *   * Keystone Matrix (d = 4): 16 uncials from "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" (Grand Total 3916)
 *   * Sub-matrices for d ∈ {1, 2, 3, 5}
 */

import { describe, it, expect } from "bun:test";
import { extractSquareSegment } from "./extract-square-segment.ts";
import type {
  ExtractSquareSegmentParams,
  ExtractSquareSegmentResult,
  SquareSegment,
} from "./extract-square-segment.types.ts";

describe("extractSquareSegment component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct positional signature with default dimension: extractSquareSegment(text)", () => {
      const result: ExtractSquareSegmentResult = extractSquareSegment("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result).toBeDefined();
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.dimension).toBe(4);
      expect(result.length).toBe(16);
      expect(result.isExactSquare).toBe(true);
    });

    it("supports direct positional signature with explicit dimension: extractSquareSegment(text, dimension)", () => {
      const result: ExtractSquareSegmentResult = extractSquareSegment("ΑΒΓΔΕΖΗΘΙΚΛ", 3);
      expect(result).toBeDefined();
      expect(result.text).toBe("ΑΒΓΔΕΖΗΘΙ");
      expect(result.dimension).toBe(3);
      expect(result.length).toBe(9);
      expect(result.isExactSquare).toBe(true);
    });

    it("supports parameter object signature with default dimension: extractSquareSegment({ text })", () => {
      const params: ExtractSquareSegmentParams = { text: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" };
      const result: ExtractSquareSegmentResult = extractSquareSegment(params);
      expect(result).toBeDefined();
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.dimension).toBe(4);
      expect(result.length).toBe(16);
      expect(result.isExactSquare).toBe(true);
    });

    it("supports parameter object signature with explicit dimension: extractSquareSegment({ text, dimension })", () => {
      const params: ExtractSquareSegmentParams = {
        text: "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ",
        dimension: 5,
      };
      const result: ExtractSquareSegmentResult = extractSquareSegment(params);
      expect(result).toBeDefined();
      expect(result.text).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤ");
      expect(result.dimension).toBe(5);
      expect(result.length).toBe(25);
      expect(result.isExactSquare).toBe(true);
    });

    it("produces identical outputs between positional and parameter object signatures", () => {
      const testCases: [string, number | undefined][] = [
        ["ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", undefined],
        ["ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4],
        ["ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ", 4],
        ["ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ", 5],
        ["ΑΒΓΔΕΖΗΘΙΚΛΜΝ", 3],
        ["ΑΒΓΔΕ", 2],
      ];

      for (const [text, dim] of testCases) {
        const direct =
          dim !== undefined
            ? extractSquareSegment(text, dim)
            : extractSquareSegment(text);
        const wrapped =
          dim !== undefined
            ? extractSquareSegment({ text, dimension: dim })
            : extractSquareSegment({ text });

        expect(direct).toEqual(wrapped);
      }
    });

    it("returns objects strictly conforming to the SquareSegment interface contract", () => {
      const result: SquareSegment = extractSquareSegment("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(typeof result.text).toBe("string");
      expect(typeof result.length).toBe("number");
      expect(typeof result.dimension).toBe("number");
      expect(typeof result.isExactSquare).toBe("boolean");
    });
  });

  // ============================================================================
  // 2. DEFAULT DIMENSION 4 (THE 4x4 KEYSTONE MATRIX INVARIANT)
  // ============================================================================
  describe("Default Dimension 4 (The 4x4 Keystone Matrix Invariant)", () => {
    it("extracts canonical 16 uncials from Line 2: 'ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ' with default dimension 4", () => {
      // Line 2 of Revelation 22:21 embeds into the 4x4 Keystone Matrix M ∈ ℳ_{4 × 4}(Σ)
      const input = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const result = extractSquareSegment(input);

      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.dimension).toBe(4);
      expect(result.length).toBe(16);
      expect(result.isExactSquare).toBe(true);
      expect(result.length).toBe(result.dimension * result.dimension);
    });

    it("extracts 16 uncials with explicit dimension 4 argument matching default dimension behavior", () => {
      const input = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const withDefault = extractSquareSegment(input);
      const withExplicit = extractSquareSegment(input, 4);

      expect(withDefault).toEqual(withExplicit);
      expect(withExplicit.dimension).toBe(4);
      expect(withExplicit.length).toBe(16);
      expect(withExplicit.isExactSquare).toBe(true);
    });
  });

  // ============================================================================
  // 3. LONGER SEQUENCES (SLICING EXACTLY d * d CHARACTERS)
  // ============================================================================
  describe("Longer Sequence Slicing (Slices Exactly d² Characters)", () => {
    it("slices exactly 16 characters from 27-character Line 1 sequence when dimension is 4", () => {
      // Line 1 has 27 characters; for dimension 4, exactly 4² = 16 characters must be extracted
      const line1 = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ"; // 27 characters
      expect(line1.length).toBe(27);

      const result = extractSquareSegment(line1, 4);

      expect(result.text).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙ");
      expect(result.length).toBe(16);
      expect(result.dimension).toBe(4);
      expect(result.isExactSquare).toBe(true);
      expect(result.text.length).toBe(4 * 4);
    });

    it("slices exactly 16 characters from 17-character sequence", () => {
      const seq17 = "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑΙ"; // 17 characters
      expect(seq17.length).toBe(17);

      const result = extractSquareSegment(seq17, 4);

      expect(result.text).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑ");
      expect(result.length).toBe(16);
      expect(result.dimension).toBe(4);
      expect(result.isExactSquare).toBe(true);
    });

    it("slices exactly 25 characters from 27-character Line 1 sequence when dimension is 5", () => {
      const line1 = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ"; // 27 characters
      const result = extractSquareSegment(line1, 5);

      expect(result.text).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤ");
      expect(result.length).toBe(25);
      expect(result.dimension).toBe(5);
      expect(result.isExactSquare).toBe(true);
      expect(result.length).toBe(5 * 5);
    });

    it("slices exactly 9 characters from 20-character sequence when dimension is 3", () => {
      const longText = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥ"; // 20 characters
      const result = extractSquareSegment(longText, 3);

      expect(result.text).toBe("ΑΒΓΔΕΖΗΘΙ");
      expect(result.length).toBe(9);
      expect(result.dimension).toBe(3);
      expect(result.isExactSquare).toBe(true);
      expect(result.length).toBe(3 * 3);
    });

    it("slices exactly 4 characters from 10-character sequence when dimension is 2", () => {
      const text = "ΑΒΓΔΕΖΗΘΙΚ"; // 10 characters
      const result = extractSquareSegment(text, 2);

      expect(result.text).toBe("ΑΒΓΔ");
      expect(result.length).toBe(4);
      expect(result.dimension).toBe(2);
      expect(result.isExactSquare).toBe(true);
      expect(result.length).toBe(2 * 2);
    });

    it("slices exactly 36 characters from 50-character sequence when dimension is 6", () => {
      const alphabet50 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΑΒ";
      const result = extractSquareSegment(alphabet50, 6);

      expect(result.text.length).toBe(36);
      expect(result.length).toBe(36);
      expect(result.dimension).toBe(6);
      expect(result.isExactSquare).toBe(true);
    });
  });

  // ============================================================================
  // 4. INSUFFICIENT SEQUENCE ERROR HANDLING
  // ============================================================================
  describe("Insufficient Sequence Error Handling", () => {
    it("throws descriptive Error matching 'Text length (.*) is shorter than required square dimension' when text length is 15 for dimension 4", () => {
      const text15 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗ"; // 15 characters, required 16
      expect(text15.length).toBe(15);

      expect(() => extractSquareSegment(text15, 4)).toThrow(
        /Text length \(15\) is shorter than required square dimension 4x4 \(16 characters\)/
      );
      expect(() => extractSquareSegment(text15)).toThrow(
        /Text length (.*) is shorter than required square dimension/
      );
    });

    it("throws descriptive Error matching pattern when given an empty string for default dimension 4", () => {
      expect(() => extractSquareSegment("")).toThrow(
        /Text length \(0\) is shorter than required square dimension 4x4 \(16 characters\)/
      );
      expect(() => extractSquareSegment("")).toThrow(
        /Text length (.*) is shorter than required square dimension/
      );
    });

    it("throws descriptive Error when text length is 8 for dimension 3 (required 9)", () => {
      const text8 = "ΑΒΓΔΕΖΗΘ"; // 8 characters
      expect(() => extractSquareSegment(text8, 3)).toThrow(
        /Text length \(8\) is shorter than required square dimension 3x3 \(9 characters\)/
      );
      expect(() => extractSquareSegment(text8, 3)).toThrow(
        /Text length (.*) is shorter than required square dimension/
      );
    });

    it("throws descriptive Error when text length is 3 for dimension 2 (required 4)", () => {
      const text3 = "ΑΒΓ"; // 3 characters
      expect(() => extractSquareSegment(text3, 2)).toThrow(
        /Text length \(3\) is shorter than required square dimension 2x2 \(4 characters\)/
      );
      expect(() => extractSquareSegment(text3, 2)).toThrow(
        /Text length (.*) is shorter than required square dimension/
      );
    });

    it("throws descriptive Error when text length is 24 for dimension 5 (required 25)", () => {
      const text24 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ"; // 24 characters
      expect(() => extractSquareSegment(text24, 5)).toThrow(
        /Text length \(24\) is shorter than required square dimension 5x5 \(25 characters\)/
      );
      expect(() => extractSquareSegment(text24, 5)).toThrow(
        /Text length (.*) is shorter than required square dimension/
      );
    });

    it("throws identical descriptive Error when invoked via parameter object signature", () => {
      const params: ExtractSquareSegmentParams = {
        text: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗ",
        dimension: 4,
      };

      expect(() => extractSquareSegment(params)).toThrow(
        /Text length \(15\) is shorter than required square dimension 4x4 \(16 characters\)/
      );
      expect(() => extractSquareSegment(params)).toThrow(
        /Text length (.*) is shorter than required square dimension/
      );
    });
  });

  // ============================================================================
  // 5. CUSTOM DIMENSIONS (1x1, 2x2, 3x3, 5x5, 6x6)
  // ============================================================================
  describe("Custom Dimensions (1, 2, 3, 5, 6)", () => {
    it("handles dimension 1 (1x1 scalar matrix in M_{1x1}(Sigma))", () => {
      const result = extractSquareSegment("ΩMEGA", 1);
      expect(result.text).toBe("Ω");
      expect(result.dimension).toBe(1);
      expect(result.length).toBe(1);
      expect(result.isExactSquare).toBe(true);
    });

    it("handles dimension 2 (2x2 planar matrix in M_{2x2}(Sigma))", () => {
      const result = extractSquareSegment("ΑΒΓΔ", 2);
      expect(result.text).toBe("ΑΒΓΔ");
      expect(result.dimension).toBe(2);
      expect(result.length).toBe(4);
      expect(result.isExactSquare).toBe(true);
    });

    it("handles dimension 3 (3x3 planar matrix in M_{3x3}(Sigma))", () => {
      const result = extractSquareSegment("ΑΒΓΔΕΖΗΘΙ", 3);
      expect(result.text).toBe("ΑΒΓΔΕΖΗΘΙ");
      expect(result.dimension).toBe(3);
      expect(result.length).toBe(9);
      expect(result.isExactSquare).toBe(true);
    });

    it("handles dimension 5 (5x5 planar matrix in M_{5x5}(Sigma))", () => {
      const alpha25 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΑ"; // 25 characters
      const result = extractSquareSegment(alpha25, 5);
      expect(result.text).toBe(alpha25);
      expect(result.dimension).toBe(5);
      expect(result.length).toBe(25);
      expect(result.isExactSquare).toBe(true);
    });

    it("handles dimension 6 (6x6 planar matrix in M_{6x6}(Sigma))", () => {
      const text36 = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΑΒΓΔΕΖΗΘΙΚΛΜ"; // 36 characters
      const result = extractSquareSegment(text36, 6);
      expect(result.text).toBe(text36);
      expect(result.dimension).toBe(6);
      expect(result.length).toBe(36);
      expect(result.isExactSquare).toBe(true);
    });
  });

  // ============================================================================
  // 6. MATRIX MULTIPLICATION PARADIGM & GEOMETRIC INVARIANTS
  // ============================================================================
  describe("Matrix Multiplication Paradigm & Geometric Invariants", () => {
    it("preserves exact quadratic length invariant: length === dimension * dimension for all dimensions", () => {
      const testCases: [string, number][] = [
        ["Α", 1],
        ["ΑΒΓΔ", 2],
        ["ΑΒΓΔΕΖΗΘΙ", 3],
        ["ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4],
        ["ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤ", 5],
      ];

      for (const [text, dim] of testCases) {
        const seg = extractSquareSegment(text, dim);
        expect(seg.length).toBe(dim * dim);
        expect(Math.sqrt(seg.length)).toBe(dim);
        expect(Number.isInteger(Math.sqrt(seg.length))).toBe(true);
        expect(seg.isExactSquare).toBe(true);
      }
    });

    it("produces isometric row vector w_{0..d²-1} suitable for planar transformation M in M_{d × d}(Sigma)", () => {
      // 16 uncials decompose into exactly 4 rows of 4 cells each
      const line2Segment = extractSquareSegment("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4);
      expect(line2Segment.length).toBe(16);

      const rows: string[] = [];
      for (let r = 0; r < line2Segment.dimension; r++) {
        const start = r * line2Segment.dimension;
        const end = start + line2Segment.dimension;
        rows.push(line2Segment.text.slice(start, end));
      }

      expect(rows).toEqual(["ΜΕΤΑ", "ΤΩΝΑ", "ΓΙΩΝ", "ΑΜΗΝ"]);
    });

    it("verifies 16-character segment matches cell count required for bilinear sum 1^T M 1 = 3916", () => {
      const segment = extractSquareSegment("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4);
      expect(segment.length).toBe(16);
      expect(segment.text.length).toBe(16);
      // Row count = 4, Col count = 4 -> exactly 16 cells for 1^T M 1
      expect(segment.dimension).toBe(4);
    });
  });

  // ============================================================================
  // 7. IMMUTABILITY, PURITY & DETERMINISM
  // ============================================================================
  describe("Immutability, Purity & Determinism", () => {
    it("never mutates frozen parameter objects", () => {
      const frozenParams: ExtractSquareSegmentParams = Object.freeze({
        text: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ",
        dimension: 4,
      });

      const result = extractSquareSegment(frozenParams);
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(frozenParams.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(frozenParams.dimension).toBe(4);
      expect(Object.isFrozen(frozenParams)).toBe(true);
    });

    it("is purely deterministic: repeated executions return deep-equal results", () => {
      const text = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ";
      const call1 = extractSquareSegment(text, 4);
      const call2 = extractSquareSegment(text, 4);
      const call3 = extractSquareSegment({ text, dimension: 4 });

      expect(call1).toEqual(call2);
      expect(call2).toEqual(call3);
    });

    it("has zero side-effects on original input string variables", () => {
      const input = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      const copy = input.slice();
      extractSquareSegment(input, 4);

      expect(input).toBe(copy);
      expect(input).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });
  });
});
