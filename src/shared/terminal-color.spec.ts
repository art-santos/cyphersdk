/**
 * @file terminal-color.spec.ts
 * @description The Empirical Proofs: Exhaustive BDD test suite for Shared Mathematical Axioms,
 * Ring Z/22Z invariants, Deep Immutability, and ANSI Truecolor Primitives (TB-154).
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  ALPHABET_SIZE_HEBREW,
  RING_ORDER_Z22,
  safeMod22,
  safeModM,
} from "./ring-z22z.ts";
import {
  CANONICAL_ANTI_DIAGONAL_SUM,
  CANONICAL_CIPHER_MATRIX,
  CANONICAL_CORNER_SUM,
  CANONICAL_GRAND_TOTAL,
  CANONICAL_MAIN_DIAGONAL_SUM,
  auditGrandInvariants,
  calculateAntiDiagonal,
  calculateCornerSum,
  calculateGrandTotal,
  calculateMainDiagonal,
} from "./matrix-invariants.ts";
import { deepFreeze } from "./deep-freeze.ts";
import {
  ANSI_RESET,
  hexToRgb,
  inspectTerminalColor,
  padRightAnsi,
  rgbBg,
  rgbFg,
  visibleWidth,
} from "./terminal-color.service.ts";
import {
  HexColorSchema,
  PadRightAnsiOptionsSchema,
  RgbChannelSchema,
  RgbInputSchema,
  RgbRecordSchema,
  RgbTupleSchema,
} from "./terminal-color.schema.ts";

describe("Shared Mathematical Axioms & Terminal Primitives (TB-154)", () => {
  describe("Module: ring-z22z", () => {
    it("Given: canonical Hebrew constants, When: inspected, Then: reflects order 22", () => {
      expect(RING_ORDER_Z22).toBe(22);
      expect(ALPHABET_SIZE_HEBREW).toBe(22);
    });

    it("Given: positive residues, When: safeMod22 evaluated, Then: reduces into [0, 21]", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(44)).toBe(0);
    });

    it("Given: negative dividend residues, When: safeMod22 evaluated, Then: computes Euclidean reduction", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-21)).toBe(1);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-45)).toBe(21);
    });

    it("Given: large integer values, When: safeMod22 evaluated, Then: preserves modular boundary", () => {
      expect(safeMod22(3916)).toBe(0);
      expect(safeMod22(-3916)).toBe(0);
      expect(safeMod22(1690)).toBe(18);
      expect(safeMod22(-1690)).toBe(4);
    });

    it("Given: arbitrary modulus m, When: safeModM evaluated, Then: preserves canonical positive residues", () => {
      expect(safeModM(15, 10)).toBe(5);
      expect(safeModM(-3, 10)).toBe(7);
      expect(safeModM(-10, 10)).toBe(0);
      expect(safeModM(0, 7)).toBe(0);
      expect(safeModM(7, 7)).toBe(0);
      expect(safeModM(-1, 7)).toBe(6);
    });

    it("Given: invalid modulus (<= 0 or non-integer), When: safeModM called, Then: throws descriptive error", () => {
      expect(() => safeModM(5, 0)).toThrow();
      expect(() => safeModM(5, -2)).toThrow();
      expect(() => safeModM(5, 2.5)).toThrow();
    });
  });

  describe("Module: matrix-invariants", () => {
    it("Given: canonical invariant constants, When: evaluated, Then: matches monorepo specification", () => {
      expect(CANONICAL_GRAND_TOTAL).toBe(3916);
      expect(CANONICAL_CORNER_SUM).toBe(1690);
      expect(CANONICAL_ANTI_DIAGONAL_SUM).toBe(92);
      expect(CANONICAL_MAIN_DIAGONAL_SUM).toBe(1720);
    });

    it("Given: 2D matrix, When: calculateGrandTotal evaluated, Then: sums all scalar cells", () => {
      expect(calculateGrandTotal(CANONICAL_CIPHER_MATRIX)).toBe(3916);
      expect(calculateGrandTotal([])).toBe(0);
      expect(calculateGrandTotal([[], []])).toBe(0);
      expect(
        calculateGrandTotal([
          [1, 2],
          [3, 4],
        ])
      ).toBe(10);
    });

    it("Given: 2D matrix, When: calculateCornerSum evaluated, Then: sums four extreme vertices", () => {
      expect(calculateCornerSum(CANONICAL_CIPHER_MATRIX)).toBe(1690);
      expect(calculateCornerSum([])).toBe(0);
      expect(calculateCornerSum([[]])).toBe(0);
      expect(
        calculateCornerSum([
          [10, 20],
          [30, 40],
        ])
      ).toBe(100);
      expect(calculateCornerSum([[42]])).toBe(168);
    });

    it("Given: 2D matrix, When: calculateAntiDiagonal evaluated, Then: sums anti-diagonal trace", () => {
      expect(calculateAntiDiagonal(CANONICAL_CIPHER_MATRIX)).toBe(92);
      expect(calculateAntiDiagonal([])).toBe(0);
      expect(calculateAntiDiagonal([[]])).toBe(0);
      expect(
        calculateAntiDiagonal([
          [1, 2],
          [3, 4],
        ])
      ).toBe(5);
    });

    it("Given: 2D matrix, When: calculateMainDiagonal evaluated, Then: sums main diagonal trace", () => {
      expect(calculateMainDiagonal(CANONICAL_CIPHER_MATRIX)).toBe(1720);
      expect(calculateMainDiagonal([])).toBe(0);
      expect(calculateMainDiagonal([[]])).toBe(0);
      expect(
        calculateMainDiagonal([
          [5, 2],
          [3, 7],
        ])
      ).toBe(12);
    });

    it("Given: canonical cipher matrix, When: auditGrandInvariants audited, Then: verifies all four invariants", () => {
      const report = auditGrandInvariants(CANONICAL_CIPHER_MATRIX);
      expect(report.grandTotal).toBe(3916);
      expect(report.cornerSum).toBe(1690);
      expect(report.antiDiagonalSum).toBe(92);
      expect(report.mainDiagonalSum).toBe(1720);
      expect(report.isGrandTotalValid).toBe(true);
      expect(report.isCornerSumValid).toBe(true);
      expect(report.isAntiDiagonalValid).toBe(true);
      expect(report.isModuloPreserved).toBe(true);
      expect(Object.isFrozen(report)).toBe(true);
    });

    it("Given: non-canonical candidate matrix, When: audited, Then: flags invalid invariants", () => {
      const corruptedMatrix = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];
      const report = auditGrandInvariants(corruptedMatrix);
      expect(report.isGrandTotalValid).toBe(false);
      expect(report.isCornerSumValid).toBe(false);
      expect(report.isAntiDiagonalValid).toBe(false);
      expect(report.isModuloPreserved).toBe(true);
    });
  });

  describe("Module: deep-freeze", () => {
    it("Given: deeply nested object graph, When: deepFreeze invoked, Then: all levels are recursively frozen", () => {
      const obj = {
        level1: {
          level2: {
            value: 42,
          },
          array: [1, 2, 3],
        },
      };
      const frozen = deepFreeze(obj);
      expect(frozen).toBe(obj);
      expect(Object.isFrozen(frozen)).toBe(true);
      expect(Object.isFrozen(frozen.level1)).toBe(true);
      expect(Object.isFrozen(frozen.level1.level2)).toBe(true);
      expect(Object.isFrozen(frozen.level1.array)).toBe(true);
    });

    it("Given: primitives or null/undefined, When: deepFreeze invoked, Then: passes through unchanged", () => {
      expect(deepFreeze(42)).toBe(42);
      expect(deepFreeze("hebrew")).toBe("hebrew");
      expect(deepFreeze(null)).toBe(null);
      expect(deepFreeze(undefined)).toBe(undefined);
      expect(deepFreeze(true)).toBe(true);
    });

    it("Given: cyclic reference graph, When: deepFreeze invoked, Then: avoids infinite loop and freezes graph", () => {
      interface CyclicNode {
        name: string;
        self?: CyclicNode;
      }
      const cyclic: CyclicNode = { name: "ouroboros" };
      cyclic.self = cyclic;

      const frozen = deepFreeze(cyclic);
      expect(Object.isFrozen(frozen)).toBe(true);
      expect(frozen.self).toBe(frozen);
    });
  });

  describe("Module: terminal-color", () => {
    it("Given: 6-digit hex color '#FF8000', When: parsed via hexToRgb, Then: returns tuple and named channels", () => {
      const rgb = hexToRgb("#FF8000");
      expect(rgb[0]).toBe(255);
      expect(rgb[1]).toBe(128);
      expect(rgb[2]).toBe(0);
      expect(rgb.r).toBe(255);
      expect(rgb.g).toBe(128);
      expect(rgb.b).toBe(0);
    });

    it("Given: 3-digit shorthand hex '#F0A', When: parsed via hexToRgb, Then: expands to 6-digit values", () => {
      const rgb = hexToRgb("#F0A");
      expect(rgb[0]).toBe(255);
      expect(rgb[1]).toBe(0);
      expect(rgb[2]).toBe(170);
      expect(rgb.r).toBe(255);
      expect(rgb.g).toBe(0);
      expect(rgb.b).toBe(170);
    });

    it("Given: hex string without leading hash '00FF00', When: parsed, Then: parses accurately", () => {
      const rgb = hexToRgb("00FF00");
      expect(rgb.r).toBe(0);
      expect(rgb.g).toBe(255);
      expect(rgb.b).toBe(0);
    });

    it("Given: invalid or non-hex string, When: parsed, Then: throws RangeError or TypeError", () => {
      expect(() => hexToRgb("invalid")).toThrow();
      expect(() => hexToRgb("#12345")).toThrow();
      expect(() => hexToRgb("#GG0000")).toThrow();
    });

    it("Given: RGB values or hex, When: rgbFg invoked, Then: formats ANSI 24-bit foreground sequence", () => {
      const colored = rgbFg(255, 0, 128, "Glyph");
      expect(colored).toBe(`\x1b[38;2;255;0;128mGlyph${ANSI_RESET}`);

      const hexColored = rgbFg("#00FF00", "Node");
      expect(hexColored).toBe(`\x1b[38;2;0;255;0mNode${ANSI_RESET}`);

      const codeOnly = rgbFg(10, 20, 30);
      expect(codeOnly).toBe("\x1b[38;2;10;20;30m");
    });

    it("Given: RGB values or hex, When: rgbBg invoked, Then: formats ANSI 24-bit background sequence", () => {
      const colored = rgbBg(64, 128, 255, "Cell");
      expect(colored).toBe(`\x1b[48;2;64;128;255mCell${ANSI_RESET}`);

      const hexColored = rgbBg("#FFFFFF", "Matrix");
      expect(hexColored).toBe(`\x1b[48;2;255;255;255mMatrix${ANSI_RESET}`);

      const codeOnly = rgbBg(1, 2, 3);
      expect(codeOnly).toBe("\x1b[48;2;1;2;3m");
    });

    it("Given: string with ANSI escapes, When: visibleWidth called, Then: returns visible character length", () => {
      expect(visibleWidth("Plain text")).toBe(10);
      expect(visibleWidth("")).toBe(0);

      const colored = rgbFg(255, 0, 0, "Red") + " " + rgbBg(0, 255, 0, "Green");
      expect(visibleWidth(colored)).toBe(9);
    });

    it("Given: string with ANSI escapes, When: padRightAnsi invoked, Then: preserves visible terminal width", () => {
      const colored = rgbFg(255, 255, 0, "TAG");
      const padded = padRightAnsi(colored, 8);
      expect(visibleWidth(padded)).toBe(8);
      expect(padded).toBe(colored + "     ");

      expect(padRightAnsi(colored, 3)).toBe(colored);
      expect(padRightAnsi(colored, 2)).toBe(colored);

      const paddedDots = padRightAnsi("Test", 7, ".");
      expect(paddedDots).toBe("Test...");
    });
  });

  describe("Module: terminal-color DevEx Inspection Methods", () => {
    it("Given: color input, When: inspectTerminalColor called, Then: returns inspection report with toString, toJSON, toDebugTable", () => {
      const inspection = inspectTerminalColor("#FF8000");

      expect(inspection.hex).toBe("#FF8000");
      expect(inspection.rgb.r).toBe(255);
      expect(inspection.rgb.g).toBe(128);
      expect(inspection.rgb.b).toBe(0);
      expect(inspection.isTrueColor).toBe(true);

      const str = inspection.toString();
      expect(str).toContain("TerminalColor[#FF8000 -> rgb(255, 128, 0)]");

      const json = inspection.toJSON();
      expect(json).toEqual({
        hex: "#FF8000",
        rgb: [255, 128, 0],
        fgCode: "\x1b[38;2;255;128;0m",
        bgCode: "\x1b[48;2;255;128;0m",
        isTrueColor: true,
      });

      const debugTable = inspection.toDebugTable();
      expect(debugTable).toContain("HEX");
      expect(debugTable).toContain("RGB CHANNELS");
      expect(debugTable).toContain("#FF8000");
    });
  });

  describe("Module: terminal-color Effect Schema Validation", () => {
    it("Given: valid and invalid inputs, When: evaluated against Effect schemas, Then: validates accurately", () => {
      expect(Schema.is(HexColorSchema)("#FF8000")).toBe(true);
      expect(Schema.is(HexColorSchema)("#F0A")).toBe(true);
      expect(Schema.is(HexColorSchema)("00FF00")).toBe(true);
      expect(Schema.is(HexColorSchema)("GG0000")).toBe(false);
      expect(Schema.is(HexColorSchema)("#12345")).toBe(false);

      expect(Schema.is(RgbChannelSchema)(0)).toBe(true);
      expect(Schema.is(RgbChannelSchema)(255)).toBe(true);
      expect(Schema.is(RgbChannelSchema)(-1)).toBe(false);
      expect(Schema.is(RgbChannelSchema)(256)).toBe(false);

      expect(Schema.is(RgbTupleSchema)([255, 128, 0])).toBe(true);
      expect(Schema.is(RgbTupleSchema)([255, 128])).toBe(false);
      expect(Schema.is(RgbTupleSchema)([255, 128, 300])).toBe(false);

      expect(Schema.is(RgbRecordSchema)({ r: 255, g: 128, b: 0 })).toBe(true);
      expect(Schema.is(RgbRecordSchema)({ r: 255, g: 128 })).toBe(false);

      expect(Schema.is(RgbInputSchema)("#FF8000")).toBe(true);
      expect(Schema.is(RgbInputSchema)([255, 128, 0])).toBe(true);
      expect(Schema.is(RgbInputSchema)({ r: 255, g: 128, b: 0 })).toBe(true);

      expect(Schema.is(PadRightAnsiOptionsSchema)({ targetWidth: 10 })).toBe(true);
      expect(Schema.is(PadRightAnsiOptionsSchema)({ targetWidth: 10, padChar: "." })).toBe(true);
      expect(Schema.is(PadRightAnsiOptionsSchema)({ targetWidth: -1 })).toBe(false);
    });
  });
});
