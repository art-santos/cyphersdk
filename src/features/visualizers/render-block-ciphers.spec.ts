/**
 * @file render-block-ciphers.spec.ts
 * @description The Empirical Proofs: Outside-In BDD behavioral specifications for
 * TB-173 Playfair Rectangle Corner Swap & Hill Modular Dot-Product Visualizers.
 *
 * Scenarios:
 * 1. Playfair Rectangle Rule Corner Swap (Opposite Corners)
 * 2. Playfair Same-Row Rule (Cyclic Horizontal Shift Encrypt/Decrypt)
 * 3. Playfair Same-Column Rule (Cyclic Vertical Shift Encrypt/Decrypt)
 * 4. Playfair TrueColor 24-Bit Visual Styling & ANSI Escapes
 * 5. Playfair Negative Modulo & Toroidal Boundary Invariants
 * 6. Hill Modular Dot-Product Breakdown over Ring Z/22Z
 * 7. Hill Affine Bias Vector Displacement
 * 8. Hill General Ring Z/mZ & Negative Vector Invariants
 * 9. Hill 3x3 & 4x4 Higher-Dimensional Matrix Dot-Products
 * 10. Effect Schema Validation & I/O Boundary Propositions
 * 11. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable(), Legend)
 * 12. Immutability, Deep Freeze & Offline Purity
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CANONICAL_PLAYFAIR_PALETTE,
  CANONICAL_HILL_PALETTE,
  calculatePlayfairSwap,
  renderPlayfairCornerSwap,
  inspectPlayfairCornerSwap,
  computeHillDotProduct,
  renderHillDotProduct,
  inspectHillDotProduct,
  formatPlayfairCell,
  formatHillMatrixRow,
} from "./render-block-ciphers.service.ts";
import {
  CoordinateSchema,
  HexColorSchema,
  PlayfairGridSchema,
  PlayfairRuleSchema,
  PlayfairRoleSchema,
  PlayfairCellColorSchema,
  PlayfairVisualizerPaletteSchema,
  RenderPlayfairOptionsSchema,
  HillVectorSchema,
  HillKeyMatrixSchema,
  HillCellColorSchema,
  HillVisualizerPaletteSchema,
  RenderHillOptionsSchema,
} from "./render-block-ciphers.schema.ts";
import type {
  PlayfairGrid,
  PlayfairSwapInfo,
  RenderedPlayfairOutput,
  PlayfairInspectionReport,
  HillKeyMatrix,
  HillVector,
  HillDotProductInfo,
  RenderedHillOutput,
  HillInspectionReport,
} from "./render-block-ciphers.models.ts";

describe("TB-173: Playfair Rectangle Corner Swap & Hill Modular Dot-Product Visualizers", () => {
  // Canonical 5x5 Playfair grid derived from keyword "MONARCHY"
  const MONARCHY_5X5_GRID: PlayfairGrid = [
    ["M", "O", "N", "A", "R"],
    ["C", "H", "Y", "B", "D"],
    ["E", "F", "G", "I", "K"],
    ["L", "P", "Q", "S", "T"],
    ["U", "V", "W", "X", "Z"],
  ];

  // Canonical Hebrew 5x5 Grid (22 consonants + 3 sacred marks)
  const HEBREW_5X5_GRID: PlayfairGrid = [
    ["א", "ב", "ג", "ד", "ה"],
    ["ו", "ז", "ח", "ט", "י"],
    ["כ", "ל", "מ", "נ", "ס"],
    ["ע", "פ", "צ", "ק", "ר"],
    ["ש", "ת", "★", "✦", "☩"],
  ];

  // Canonical Hill 2x2 key matrix invertible over Ring Z/22Z (det = 1)
  const CANONICAL_HILL_2X2_KEY: HillKeyMatrix = [
    [3, 2],
    [7, 5],
  ];

  // Canonical Hill 3x3 key matrix invertible over Ring Z/22Z
  const CANONICAL_HILL_3X3_KEY: HillKeyMatrix = [
    [1, 2, 3],
    [0, 1, 4],
    [5, 6, 0],
  ];

  describe("1. Playfair Rectangle Rule Corner Swap (Opposite Corners)", () => {
    it("Given: two letters forming opposite corners of a rectangle, When: calculating swap, Then: identifies rectangle rule and corner coordinates", () => {
      // 'M' at [0, 0], 'G' at [2, 2] -> rectangle corners [0, 0], [0, 2], [2, 0], [2, 2]
      // Swap: c1 = grid[0][2] = 'N', c2 = grid[2][0] = 'E'
      const swap: PlayfairSwapInfo = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["M", "G"], "encrypt");

      expect(swap.rule).toBe("rectangle");
      expect(swap.p1Char).toBe("M");
      expect(swap.p1Coord).toEqual([0, 0]);
      expect(swap.p2Char).toBe("G");
      expect(swap.p2Coord).toEqual([2, 2]);

      expect(swap.c1Char).toBe("N");
      expect(swap.c1Coord).toEqual([0, 2]);
      expect(swap.c2Char).toBe("E");
      expect(swap.c2Coord).toEqual([2, 0]);

      expect(swap.boundingBox).toEqual({
        minRow: 0,
        maxRow: 2,
        minCol: 0,
        maxCol: 2,
      });
    });

    it("Given: string digram input 'MG', When: rendered, Then: produces 5x5 cell grid with correct corner roles", () => {
      const output: RenderedPlayfairOutput = renderPlayfairCornerSwap(
        MONARCHY_5X5_GRID,
        "MG",
        { enableAnsi: false }
      );

      expect(output.dimensions).toEqual({ rows: 5, cols: 5 });
      expect(output.swapInfo.rule).toBe("rectangle");

      // Verify corner cell roles
      const p1Cell = output.cells[0]![0]!;
      expect(p1Cell.char).toBe("M");
      expect(p1Cell.role).toBe("plaintext-1");
      expect(p1Cell.isPlaintext).toBe(true);
      expect(p1Cell.isCorner).toBe(true);

      const c1Cell = output.cells[0]![2]!;
      expect(c1Cell.char).toBe("N");
      expect(c1Cell.role).toBe("ciphertext-1");
      expect(c1Cell.isCiphertext).toBe(true);
      expect(c1Cell.isCorner).toBe(true);

      const c2Cell = output.cells[2]![0]!;
      expect(c2Cell.char).toBe("E");
      expect(c2Cell.role).toBe("ciphertext-2");
      expect(c2Cell.isCiphertext).toBe(true);
      expect(c2Cell.isCorner).toBe(true);

      const p2Cell = output.cells[2]![2]!;
      expect(p2Cell.char).toBe("G");
      expect(p2Cell.role).toBe("plaintext-2");
      expect(p2Cell.isPlaintext).toBe(true);
      expect(p2Cell.isCorner).toBe(true);

      // Non-corner cells inside the bounding box have rectangle-boundary or neutral
      const boxCell = output.cells[0]![1]!;
      expect(boxCell.role).toBe("rectangle-boundary");
      expect(boxCell.isCorner).toBe(false);

      // Cell outside bounding box has neutral role
      const outerCell = output.cells[4]![4]!;
      expect(outerCell.role).toBe("neutral");
      expect(outerCell.isCorner).toBe(false);
    });

    it("Given: rectangle swap in decrypt mode, When: calculated, Then: preserves symmetric corner coordinates", () => {
      // In rectangle rule, decryption performs the same column swap as encryption!
      const encSwap = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["M", "G"], "encrypt");
      const decSwap = calculatePlayfairSwap(MONARCHY_5X5_GRID, [encSwap.c1Char, encSwap.c2Char], "decrypt");

      expect(decSwap.c1Char).toBe("M");
      expect(decSwap.c2Char).toBe("G");
      expect(decSwap.rule).toBe("rectangle");
    });
  });

  describe("2. Playfair Same-Row Rule (Cyclic Horizontal Shift)", () => {
    it("Given: two letters on the same row, When: encrypting, Then: applies cyclic right shift with modular wrap", () => {
      // Row 0: ['M', 'O', 'N', 'A', 'R']
      // 'A' at [0, 3], 'R' at [0, 4] -> shift right: 'A' -> 'R' [0, 4], 'R' -> 'M' [0, 0] (cyclic wrap)
      const swap = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["A", "R"], "encrypt");

      expect(swap.rule).toBe("same-row");
      expect(swap.p1Coord).toEqual([0, 3]);
      expect(swap.p2Coord).toEqual([0, 4]);
      expect(swap.c1Coord).toEqual([0, 4]);
      expect(swap.c1Char).toBe("R");
      expect(swap.c2Coord).toEqual([0, 0]);
      expect(swap.c2Char).toBe("M");
    });

    it("Given: two letters on same row, When: decrypting, Then: applies cyclic left shift with modular wrap", () => {
      // Decrypt 'R', 'M' -> should return 'A', 'R'
      const swap = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["R", "M"], "decrypt");

      expect(swap.rule).toBe("same-row");
      expect(swap.c1Char).toBe("A");
      expect(swap.c1Coord).toEqual([0, 3]);
      expect(swap.c2Char).toBe("R");
      expect(swap.c2Coord).toEqual([0, 4]);
    });
  });

  describe("3. Playfair Same-Column Rule (Cyclic Vertical Shift)", () => {
    it("Given: two letters in the same column, When: encrypting, Then: applies cyclic downward shift", () => {
      // Column 0: M [0,0], C [1,0], E [2,0], L [3,0], U [4,0]
      // Digram ['L', 'U'] -> 'L' (row 3) -> 'U' (row 4), 'U' (row 4) -> 'M' (row 0)
      const swap = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["L", "U"], "encrypt");

      expect(swap.rule).toBe("same-column");
      expect(swap.p1Coord).toEqual([3, 0]);
      expect(swap.p2Coord).toEqual([4, 0]);
      expect(swap.c1Coord).toEqual([4, 0]);
      expect(swap.c1Char).toBe("U");
      expect(swap.c2Coord).toEqual([0, 0]);
      expect(swap.c2Char).toBe("M");
    });

    it("Given: two letters in the same column, When: decrypting, Then: applies cyclic upward shift", () => {
      // Decrypt 'U', 'M' -> should return 'L', 'U'
      const swap = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["U", "M"], "decrypt");

      expect(swap.rule).toBe("same-column");
      expect(swap.c1Char).toBe("L");
      expect(swap.c1Coord).toEqual([3, 0]);
      expect(swap.c2Char).toBe("U");
      expect(swap.c2Coord).toEqual([4, 0]);
    });
  });

  describe("4. Playfair TrueColor 24-Bit Visual Styling & ANSI Escapes", () => {
    it("Given: canonical Playfair palette, When: inspecting colors, Then: has expected 24-bit TrueColor hex values", () => {
      expect(CANONICAL_PLAYFAIR_PALETTE.plaintext1.bg).toBe("#065F46");
      expect(CANONICAL_PLAYFAIR_PALETTE.plaintext1.fg).toBe("#FFFFFF");
      expect(CANONICAL_PLAYFAIR_PALETTE.plaintext1.symbol).toBe("P₁");

      expect(CANONICAL_PLAYFAIR_PALETTE.plaintext2.bg).toBe("#047857");
      expect(CANONICAL_PLAYFAIR_PALETTE.plaintext2.fg).toBe("#F0FDF4");
      expect(CANONICAL_PLAYFAIR_PALETTE.plaintext2.symbol).toBe("P₂");

      expect(CANONICAL_PLAYFAIR_PALETTE.ciphertext1.bg).toBe("#7C2D12");
      expect(CANONICAL_PLAYFAIR_PALETTE.ciphertext1.fg).toBe("#FFEDD5");
      expect(CANONICAL_PLAYFAIR_PALETTE.ciphertext1.symbol).toBe("C₁");

      expect(CANONICAL_PLAYFAIR_PALETTE.ciphertext2.bg).toBe("#991B1B");
      expect(CANONICAL_PLAYFAIR_PALETTE.ciphertext2.fg).toBe("#FEE2E2");
      expect(CANONICAL_PLAYFAIR_PALETTE.ciphertext2.symbol).toBe("C₂");
    });

    it("Given: enableAnsi: true, When: rendered, Then: outputs 24-bit RGB ANSI escape sequences", () => {
      const rendered = renderPlayfairCornerSwap(MONARCHY_5X5_GRID, ["M", "G"], {
        enableAnsi: true,
      });

      expect(rendered.raw).toContain("\x1b[48;2;");
      expect(rendered.raw).toContain("\x1b[38;2;");
      expect(rendered.raw).toContain("\x1b[0m");

      // PlainText must be stripped of ANSI codes
      expect(rendered.plainText).not.toContain("\x1b[48;2;");
      expect(rendered.plainText).not.toContain("\x1b[0m");
      expect(rendered.plainText).toContain("M");
      expect(rendered.plainText).toContain("G");
    });

    it("Given: formatPlayfairCell helper, When: formatting individual cell, Then: generates styled block", () => {
      const cellInfo = {
        coordinate: [0, 0] as const,
        char: "M",
        role: "plaintext-1" as const,
        isCorner: true,
        isPlaintext: true,
        isCiphertext: false,
        color: CANONICAL_PLAYFAIR_PALETTE.plaintext1,
        symbol: "P₁",
      };

      const ansi = formatPlayfairCell(cellInfo, true, 4);
      expect(ansi).toContain("M");
      expect(ansi).toContain("\x1b[");

      const plain = formatPlayfairCell(cellInfo, false, 4);
      expect(plain).not.toContain("\x1b[");
      expect(plain).toContain("M");
    });
  });

  describe("5. Playfair Negative Modulo & Toroidal Boundary Invariants", () => {
    it("Given: Hebrew 5x5 grid with Ring Z/22Z alphabet, When: digram evaluated, Then: correctly processes Semitic glyphs", () => {
      // 'א' at [0, 0], 'ח' at [1, 2] -> rectangle swap
      const swap = calculatePlayfairSwap(HEBREW_5X5_GRID, ["א", "ח"], "encrypt");
      expect(swap.rule).toBe("rectangle");
      expect(swap.c1Char).toBe("ג"); // [0, 2]
      expect(swap.c2Char).toBe("ו"); // [1, 0]
    });

    it("Given: invalid character not in grid, When: calculating swap, Then: throws descriptive Error", () => {
      expect(() => calculatePlayfairSwap(MONARCHY_5X5_GRID, ["M", "?"])).toThrow(/not found|missing/i);
    });

    it("Given: ragged or non-rectangular grid, When: rendered, Then: throws Error", () => {
      const raggedGrid: PlayfairGrid = [
        ["A", "B"],
        ["C"],
      ];
      expect(() => renderPlayfairCornerSwap(raggedGrid, ["A", "B"])).toThrow(/rectangular|ragged|dimension/i);
    });
  });

  describe("6. Hill Modular Dot-Product Breakdown over Ring Z/22Z", () => {
    it("Given: 2x2 key matrix and vector [1, 19], When: computing modular dot-product, Then: evaluates exact step terms and residues", () => {
      // K = [[3, 2], [7, 5]], p = [1, 19], modulus = 22
      // Output component 0: 1*3 + 19*7 = 3 + 133 = 136. 136 % 22 = 4.
      // Output component 1: 1*2 + 19*5 = 2 + 95 = 97. 97 % 22 = 9.
      const dotInfo: HillDotProductInfo = computeHillDotProduct(
        [1, 19],
        CANONICAL_HILL_2X2_KEY,
        { modulus: 22 }
      );

      expect(dotInfo.dimension).toBe(2);
      expect(dotInfo.modulus).toBe(22);
      expect(dotInfo.outputVector).toEqual([4, 9]);
      expect(dotInfo.steps.length).toBe(2);

      // Step 0 breakdown
      const step0 = dotInfo.steps[0]!;
      expect(step0.outputIndex).toBe(0);
      expect(step0.terms).toEqual([
        { index: 0, pVal: 1, kVal: 3, product: 3, productMod: 3 },
        { index: 1, pVal: 19, kVal: 7, product: 133, productMod: 1 }, // 133 % 22 = 1
      ]);
      expect(step0.rawSum).toBe(136);
      expect(step0.totalBeforeMod).toBe(136);
      expect(step0.resultResidue).toBe(4);

      // Step 1 breakdown
      const step1 = dotInfo.steps[1]!;
      expect(step1.outputIndex).toBe(1);
      expect(step1.terms).toEqual([
        { index: 0, pVal: 1, kVal: 2, product: 2, productMod: 2 },
        { index: 1, pVal: 19, kVal: 5, product: 95, productMod: 7 }, // 95 % 22 = 7
      ]);
      expect(step1.rawSum).toBe(97);
      expect(step1.totalBeforeMod).toBe(97);
      expect(step1.resultResidue).toBe(9);
    });

    it("Given: rendered Hill dot-product, When: formatted, Then: provides table of dot products and formulas", () => {
      const rendered: RenderedHillOutput = renderHillDotProduct(
        [1, 19],
        CANONICAL_HILL_2X2_KEY,
        { modulus: 22, enableAnsi: false }
      );

      expect(rendered.dimensions).toEqual({ dimension: 2, modulus: 22 });
      expect(rendered.plainText).toContain("136 ≡ 4 (mod 22)");
      expect(rendered.plainText).toContain("97 ≡ 9 (mod 22)");
      expect(rendered.dotProductInfo.outputVector).toEqual([4, 9]);
    });

    it("Given: enableAnsi: true, When: rendered, Then: includes TrueColor sequences for vectors and matrix", () => {
      const rendered = renderHillDotProduct(
        [1, 19],
        CANONICAL_HILL_2X2_KEY,
        { modulus: 22, enableAnsi: true }
      );

      expect(rendered.raw).toContain("\x1b[48;2;");
      expect(rendered.raw).toContain("\x1b[38;2;");
      expect(rendered.raw).toContain("\x1b[0m");
    });
  });

  describe("7. Hill Affine Bias Vector Displacement", () => {
    it("Given: affine bias vector [1, 2], When: computing dot product, Then: incorporates bias into total before modular reduction", () => {
      // Step 0: 136 + 1 = 137. 137 % 22 = 5
      // Step 1: 97 + 2 = 99. 99 % 22 = 11
      const dotInfo = computeHillDotProduct(
        [1, 19],
        CANONICAL_HILL_2X2_KEY,
        { modulus: 22, bias: [1, 2] }
      );

      expect(dotInfo.outputVector).toEqual([5, 11]);
      expect(dotInfo.steps[0]!.biasVal).toBe(1);
      expect(dotInfo.steps[0]!.totalBeforeMod).toBe(137);
      expect(dotInfo.steps[0]!.resultResidue).toBe(5);

      expect(dotInfo.steps[1]!.biasVal).toBe(2);
      expect(dotInfo.steps[1]!.totalBeforeMod).toBe(99);
      expect(dotInfo.steps[1]!.resultResidue).toBe(11);
    });

    it("Given: bias vector length mismatch, When: computing dot product, Then: throws Error", () => {
      expect(() =>
        computeHillDotProduct([1, 19], CANONICAL_HILL_2X2_KEY, {
          modulus: 22,
          bias: [1], // Expected length 2
        })
      ).toThrow(/dimension|length/i);
    });
  });

  describe("8. Hill General Ring Z/mZ & Negative Vector Invariants", () => {
    it("Given: negative dividend elements, When: reduced modulo m, Then: strictly obeys Euclidean reduction", () => {
      // Vector [-1, -3] over mod 22 -> [21, 19]
      // K = [[3, 2], [7, 5]]
      // col 0: 21*3 + 19*7 = 63 + 133 = 196. 196 % 22 = 20.
      // col 1: 21*2 + 19*5 = 42 + 95 = 137. 137 % 22 = 5.
      const dotInfo = computeHillDotProduct(
        [-1, -3],
        CANONICAL_HILL_2X2_KEY,
        { modulus: 22 }
      );

      expect(dotInfo.inputVector).toEqual([21, 19]);
      expect(dotInfo.outputVector).toEqual([20, 5]);
      expect(dotInfo.steps[0]!.resultResidue).toBe(20);
      expect(dotInfo.steps[1]!.resultResidue).toBe(5);
    });

    it("Given: mod 26 classical Latin alphabet, When: evaluated, Then: computes mod 26 residues correctly", () => {
      const dotInfo = computeHillDotProduct(
        [2, 4],
        [[1, 3], [2, 5]],
        { modulus: 26 }
      );

      // col 0: 2*1 + 4*2 = 10. 10 % 26 = 10
      // col 1: 2*3 + 4*5 = 6 + 20 = 26. 26 % 26 = 0
      expect(dotInfo.outputVector).toEqual([10, 0]);
      expect(dotInfo.modulus).toBe(26);
    });

    it("Given: non-square key matrix or mismatched vector length, When: computed, Then: throws Error", () => {
      const nonSquareMatrix: HillKeyMatrix = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(() => computeHillDotProduct([1, 2], nonSquareMatrix)).toThrow(/square|dimension/i);

      expect(() =>
        computeHillDotProduct([1, 2, 3], CANONICAL_HILL_2X2_KEY)
      ).toThrow(/length|dimension/i);
    });
  });

  describe("9. Hill 3x3 & 4x4 Higher-Dimensional Matrix Dot-Products", () => {
    it("Given: 3x3 key matrix and vector [1, 2, 3], When: computed, Then: derives all 3 dot products", () => {
      // p = [1, 2, 3]
      // K = [[1, 2, 3], [0, 1, 4], [5, 6, 0]]
      // col 0: 1*1 + 2*0 + 3*5 = 1 + 0 + 15 = 16. 16 % 22 = 16
      // col 1: 1*2 + 2*1 + 3*6 = 2 + 2 + 18 = 22. 22 % 22 = 0
      // col 2: 1*3 + 2*4 + 3*0 = 3 + 8 + 0 = 11. 11 % 22 = 11
      const dotInfo = computeHillDotProduct(
        [1, 2, 3],
        CANONICAL_HILL_3X3_KEY,
        { modulus: 22 }
      );

      expect(dotInfo.dimension).toBe(3);
      expect(dotInfo.outputVector).toEqual([16, 0, 11]);
      expect(dotInfo.steps.length).toBe(3);
    });

    it("Given: activeColumnIndex option, When: rendering Hill dot-product, Then: spotlights specified column", () => {
      const rendered = renderHillDotProduct(
        [1, 2, 3],
        CANONICAL_HILL_3X3_KEY,
        { modulus: 22, activeColumnIndex: 1, enableAnsi: false }
      );

      expect(rendered.plainText).toContain("Column 1 Dot-Product");
    });
  });

  describe("10. Effect Schema Validation & I/O Boundary Propositions", () => {
    it("Given: valid and invalid Playfair grids, When: decoded via PlayfairGridSchema, Then: accepts rectangular grids and rejects ragged grids", () => {
      const valid = Schema.decodeUnknownSync(PlayfairGridSchema)(MONARCHY_5X5_GRID);
      expect(valid.length).toBe(5);

      expect(() =>
        Schema.decodeUnknownSync(PlayfairGridSchema)([["A", "B"], ["C"]])
      ).toThrow();
      expect(() =>
        Schema.decodeUnknownSync(PlayfairGridSchema)([])
      ).toThrow();
    });

    it("Given: valid Hill vector and key matrix, When: decoded via schemas, Then: passes validation", () => {
      const validVec = Schema.decodeUnknownSync(HillVectorSchema)([1, 19]);
      expect(validVec).toEqual([1, 19]);

      const validMat = Schema.decodeUnknownSync(HillKeyMatrixSchema)(CANONICAL_HILL_2X2_KEY);
      expect(validMat.length).toBe(2);

      // Non-square rejected
      expect(() =>
        Schema.decodeUnknownSync(HillKeyMatrixSchema)([[1, 2], [3]])
      ).toThrow();
    });

    it("Given: valid and invalid HexColor strings, When: decoded via HexColorSchema, Then: validates format", () => {
      expect(Schema.decodeUnknownSync(HexColorSchema)("#065F46")).toBe("#065F46");
      expect(Schema.decodeUnknownSync(HexColorSchema)("065F46")).toBe("065F46");
      expect(Schema.decodeUnknownSync(HexColorSchema)("#F0A")).toBe("#F0A");
      expect(() => Schema.decodeUnknownSync(HexColorSchema)("not-a-color")).toThrow();
    });
  });

  describe("11. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable(), Legend)", () => {
    it("Given: RenderedPlayfairOutput, When: calling inspection methods, Then: returns formatted representations", () => {
      const output = renderPlayfairCornerSwap(MONARCHY_5X5_GRID, ["M", "G"], {
        enableAnsi: false,
        showLegend: true,
      });

      // .toString()
      const str = output.toString();
      expect(str).toContain("PlayfairCornerSwap");
      expect(str).toContain("rectangle");
      expect(str).toContain("M,G");

      // .toJSON()
      const json = output.toJSON();
      expect(json.dimensions).toEqual({ rows: 5, cols: 5 });
      expect(json.rule).toBe("rectangle");
      expect(json.plaintextDigram).toEqual(["M", "G"]);
      expect(json.ciphertextDigram).toEqual(["N", "E"]);

      // .toDebugTable()
      const table = output.toDebugTable();
      expect(table).toContain("+");
      expect(table).toContain("Coordinate");
      expect(table).toContain("Role");

      // Inspection report
      const report: PlayfairInspectionReport = inspectPlayfairCornerSwap(
        MONARCHY_5X5_GRID,
        ["M", "G"]
      );
      expect(report.rule).toBe("rectangle");
      expect(report.cornerCoordinates.length).toBe(4);
      expect(report.toString()).toContain("PlayfairInspectionReport");
      expect(report.toJSON().rule).toBe("rectangle");
      expect(report.toDebugTable()).toContain("+");
    });

    it("Given: RenderedHillOutput, When: calling inspection methods, Then: returns formatted representations", () => {
      const output = renderHillDotProduct([1, 19], CANONICAL_HILL_2X2_KEY, {
        modulus: 22,
        enableAnsi: false,
      });

      // .toString()
      const str = output.toString();
      expect(str).toContain("HillDotProduct");
      expect(str).toContain("dim=2x2");
      expect(str).toContain("mod=22");

      // .toJSON()
      const json = output.toJSON();
      expect(json.dimension).toBe(2);
      expect(json.modulus).toBe(22);
      expect(json.inputVector).toEqual([1, 19]);
      expect(json.outputVector).toEqual([4, 9]);

      // .toDebugTable()
      const table = output.toDebugTable();
      expect(table).toContain("+");
      expect(table).toContain("Output Index");
      expect(table).toContain("Formula");

      // Inspection report
      const report: HillInspectionReport = inspectHillDotProduct(
        [1, 19],
        CANONICAL_HILL_2X2_KEY,
        { modulus: 22 }
      );
      expect(report.dimension).toBe(2);
      expect(report.modulus).toBe(22);
      expect(report.outputVector).toEqual([4, 9]);
      expect(report.toString()).toContain("HillInspectionReport");
      expect(report.toJSON().outputVector).toEqual([4, 9]);
      expect(report.toDebugTable()).toContain("+");
    });
  });

  describe("12. Immutability, Deep Freeze & Offline Purity", () => {
    it("Given: calculation results and rendered structures, When: checked, Then: all data records are frozen", () => {
      const swap = calculatePlayfairSwap(MONARCHY_5X5_GRID, ["M", "G"]);
      expect(Object.isFrozen(swap)).toBe(true);
      expect(Object.isFrozen(swap.p1Coord)).toBe(true);

      const dotInfo = computeHillDotProduct([1, 19], CANONICAL_HILL_2X2_KEY);
      expect(Object.isFrozen(dotInfo)).toBe(true);
      expect(Object.isFrozen(dotInfo.outputVector)).toBe(true);
      expect(Object.isFrozen(dotInfo.steps)).toBe(true);

      const renderedPlayfair = renderPlayfairCornerSwap(MONARCHY_5X5_GRID, ["M", "G"]);
      expect(Object.isFrozen(renderedPlayfair)).toBe(true);
      expect(Object.isFrozen(renderedPlayfair.cells)).toBe(true);

      const renderedHill = renderHillDotProduct([1, 19], CANONICAL_HILL_2X2_KEY);
      expect(Object.isFrozen(renderedHill)).toBe(true);
    });

    it("Given: original input matrix and vectors, When: processed, Then: inputs are never mutated", () => {
      const originalVec = Object.freeze([1, 19]);
      const originalGrid = Object.freeze(MONARCHY_5X5_GRID.map((r) => Object.freeze([...r])));

      calculatePlayfairSwap(originalGrid, ["M", "G"]);
      expect(originalGrid[0]![0]).toBe("M");

      computeHillDotProduct(originalVec, CANONICAL_HILL_2X2_KEY);
      expect(originalVec[0]).toBe(1);
      expect(originalVec[1]).toBe(19);
    });
  });
});
