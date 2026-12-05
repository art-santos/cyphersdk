/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Matrix Creation Test Suite
 *
 * Mathematical & Geometric Specifications:
 * - Arranges a 27-element sequence into an isometric 3x3x3 spatial tensor T ∈ Σ^{3 × 3 × 3}
 *   via the canonical unvectorization isomorphism:
 *   vec_{3 × 3 × 3}^{-1}: ℳ_{1 × 27}(Σ) -> ℳ_{3 × 3 × 3}(Σ)
 *   where T_{z, y, x} = w_{z · 9 + y · 3 + x} for 0 ≤ z, y, x < 3.
 * - Invariants for Revelation 22:21 Line 1:
 *   * Canonical text: "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uncials)
 *   * Centroid: coordinate (1, 1, 1) = 'Ο' (Omicron, isopsephy 70)
 *   * 8 Corners: (0,0,0)='Η', (0,0,2)='Α', (0,2,0)='Τ', (0,2,2)='Υ',
 *                (2,0,0)='Ο', (2,0,2)='Χ', (2,2,0)='Τ', (2,2,2)='Υ'
 *   * Error on length ≠ 27: ERR_INVALID_CUBE_LENGTH
 */

import { describe, it, expect } from "bun:test";
import { create3DCubeMatrix } from "./create-3d-cube-matrix.ts";
import { LINE_1_CANONICAL_UNCIAL } from "../normalize-line-1-uncial/index.ts";
import type {
  Cube3D,
  Create3DCubeMatrixInput,
  Create3DCubeMatrixParams,
  Create3DCubeMatrixResult,
} from "./create-3d-cube-matrix.types.ts";

describe("create3DCubeMatrix component (3D Tensor Grid Embedding)", () => {
  const EXPECTED_CANONICAL_CUBE: string[][][] = [
    // Layer 0: z = 0 (Top Sheet)
    [
      ["Η", "Χ", "Α"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
    // Layer 1: z = 1 (Middle Sheet)
    [
      ["Κ", "Υ", "Ρ"],
      ["Ι", "Ο", "Υ"],
      ["Ι", "Η", "Σ"],
    ],
    // Layer 2: z = 2 (Bottom Sheet)
    [
      ["Ο", "Υ", "Χ"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
  ];

  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct string positional argument: create3DCubeMatrix(sequence)", () => {
      const result: Create3DCubeMatrixResult = create3DCubeMatrix(
        LINE_1_CANONICAL_UNCIAL
      );
      expect(result).toBeDefined();
      expect(result.length).toBe(3);
      expect(result).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("supports parameter object argument: create3DCubeMatrix({ sequence })", () => {
      const params: Create3DCubeMatrixParams = {
        sequence: LINE_1_CANONICAL_UNCIAL,
      };
      const result: Create3DCubeMatrixResult = create3DCubeMatrix(params);
      expect(result).toBeDefined();
      expect(result.length).toBe(3);
      expect(result).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("produces identical outputs between positional and parameter object signatures", () => {
      const direct = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      const wrapped = create3DCubeMatrix({
        sequence: LINE_1_CANONICAL_UNCIAL,
      });
      expect(direct).toEqual(wrapped);
    });

    it("handles typed union Create3DCubeMatrixInput seamlessly", () => {
      const strInput: Create3DCubeMatrixInput = LINE_1_CANONICAL_UNCIAL;
      const objInput: Create3DCubeMatrixInput = {
        sequence: LINE_1_CANONICAL_UNCIAL,
      };
      const arrInput: Create3DCubeMatrixInput = EXPECTED_CANONICAL_CUBE;

      expect(create3DCubeMatrix(strInput)).toEqual(EXPECTED_CANONICAL_CUBE);
      expect(create3DCubeMatrix(objInput)).toEqual(EXPECTED_CANONICAL_CUBE);
      expect(create3DCubeMatrix(arrInput)).toEqual(EXPECTED_CANONICAL_CUBE);
    });
  });

  // ============================================================================
  // 2. 3D CARTESIAN INDEX MAPPING (idx = z * 9 + y * 3 + x)
  // ============================================================================
  describe("3D Cartesian Index Mapping (idx = z * 9 + y * 3 + x)", () => {
    it("satisfies the canonical unvectorization isomorphism: cube[z][y][x] === text[z * 9 + y * 3 + x]", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);

      for (let z = 0; z < 3; z++) {
        for (let y = 0; y < 3; y++) {
          for (let x = 0; x < 3; x++) {
            const expectedIdx = z * 9 + y * 3 + x;
            const expectedChar = LINE_1_CANONICAL_UNCIAL[expectedIdx];
            expect(cube[z]![y]![x]).toBe(expectedChar);
          }
        }
      }
    });

    it("bijectively reconstructs the canonical 27-letter uncial text when flattened", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      const flattened = cube.flat(2).join("");
      expect(flattened).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(flattened.length).toBe(27);
    });

    it("verifies dimensional tensor bounds [3][3][3]", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      expect(cube.length).toBe(3); // 3 sheets (z = 0, 1, 2)
      for (let z = 0; z < 3; z++) {
        expect(cube[z]!.length).toBe(3); // 3 rows per sheet (y = 0, 1, 2)
        for (let y = 0; y < 3; y++) {
          expect(cube[z]![y]!.length).toBe(3); // 3 columns per row (x = 0, 1, 2)
        }
      }
    });
  });

  // ============================================================================
  // 3. LAYER PARTITIONING & CORNER/CENTROID COORDINATES
  // ============================================================================
  describe("Layer Partitioning & Node Coordinates", () => {
    it("partitions Layer 0 (z=0, Top Sheet) into 'ΗΧΑΡΙΣΤΟΥ'", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      expect(cube[0]).toEqual([
        ["Η", "Χ", "Α"],
        ["Ρ", "Ι", "Σ"],
        ["Τ", "Ο", "Υ"],
      ]);
      expect(cube[0]!.flat().join("")).toBe("ΗΧΑΡΙΣΤΟΥ");
    });

    it("partitions Layer 1 (z=1, Middle Sheet) into 'ΚΥΡΙΟΥΙΗΣ'", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      expect(cube[1]).toEqual([
        ["Κ", "Υ", "Ρ"],
        ["Ι", "Ο", "Υ"],
        ["Ι", "Η", "Σ"],
      ]);
      expect(cube[1]!.flat().join("")).toBe("ΚΥΡΙΟΥΙΗΣ");
    });

    it("partitions Layer 2 (z=2, Bottom Sheet) into 'ΟΥΧΡΙΣΤΟΥ'", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      expect(cube[2]).toEqual([
        ["Ο", "Υ", "Χ"],
        ["Ρ", "Ι", "Σ"],
        ["Τ", "Ο", "Υ"],
      ]);
      expect(cube[2]!.flat().join("")).toBe("ΟΥΧΡΙΣΤΟΥ");
    });

    it("verifies the 8 outer spatial vertex corners", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);

      expect(cube[0]![0]![0]).toBe("Η"); // Corner 0: (0,0,0)
      expect(cube[0]![0]![2]).toBe("Α"); // Corner 1: (0,0,2)
      expect(cube[0]![2]![0]).toBe("Τ"); // Corner 2: (0,2,0)
      expect(cube[0]![2]![2]).toBe("Υ"); // Corner 3: (0,2,2)
      expect(cube[2]![0]![0]).toBe("Ο"); // Corner 4: (2,0,0)
      expect(cube[2]![0]![2]).toBe("Χ"); // Corner 5: (2,0,2)
      expect(cube[2]![2]![0]).toBe("Τ"); // Corner 6: (2,2,0)
      expect(cube[2]![2]![2]).toBe("Υ"); // Corner 7: (2,2,2)
    });

    it("verifies the central spatial centroid at coordinate (1, 1, 1)", () => {
      const cube = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      expect(cube[1]![1]![1]).toBe("Ο"); // Centroid: (1,1,1) -> Omicron
    });
  });

  // ============================================================================
  // 4. RAW GREEK TEXT NORMALIZATION INTEGRATION
  // ============================================================================
  describe("Raw Greek Text Normalization Integration", () => {
    it("accepts un-normalized raw Greek text with breathings and accents", () => {
      const raw = "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ";
      const cube = create3DCubeMatrix(raw);
      expect(cube).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("accepts punctuated raw Greek text", () => {
      const punctuated = "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.";
      const cube = create3DCubeMatrix(punctuated);
      expect(cube).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("accepts parameter object with raw Greek text", () => {
      const cube = create3DCubeMatrix({
        sequence: "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ",
      });
      expect(cube).toEqual(EXPECTED_CANONICAL_CUBE);
    });
  });

  // ============================================================================
  // 5. EXISTING 3x3x3 ARRAY INPUT & DEEP CLONING
  // ============================================================================
  describe("Existing 3x3x3 Array Input & Deep Cloning", () => {
    it("accepts existing 3x3x3 Cube3D array and produces identical structure", () => {
      const result = create3DCubeMatrix(EXPECTED_CANONICAL_CUBE);
      expect(result).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("accepts existing 3x3x3 Cube3D array wrapped in parameter object", () => {
      const result = create3DCubeMatrix({
        sequence: EXPECTED_CANONICAL_CUBE,
      });
      expect(result).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("returns a fresh deep copy isolated from future mutations of the input array", () => {
      const inputGrid: string[][][] = [
        [
          ["Η", "Χ", "Α"],
          ["Ρ", "Ι", "Σ"],
          ["Τ", "Ο", "Υ"],
        ],
        [
          ["Κ", "Υ", "Ρ"],
          ["Ι", "Ο", "Υ"],
          ["Ι", "Η", "Σ"],
        ],
        [
          ["Ο", "Υ", "Χ"],
          ["Ρ", "Ι", "Σ"],
          ["Τ", "Ο", "Υ"],
        ],
      ];

      const cloned = create3DCubeMatrix(inputGrid);
      expect(cloned).toEqual(inputGrid);

      // Mutate returned cube
      cloned[0]![0]![0] = "Ω";
      expect(cloned[0]![0]![0]).toBe("Ω");
      expect(inputGrid[0]![0]![0]).toBe("Η"); // Input must remain untouched!

      // Mutate input cube
      inputGrid[1]![1]![1] = "Α";
      expect(cloned[1]![1]![1]).toBe("Ο"); // Cloned must remain untouched!
    });
  });

  // ============================================================================
  // 6. INVALID LENGTH ERROR HANDLING (ERR_INVALID_CUBE_LENGTH)
  // ============================================================================
  describe("Invalid Length Error Handling (ERR_INVALID_CUBE_LENGTH)", () => {
    const ERROR_REGEX =
      /Line 1 must contain exactly 27 letters for a 3x3x3 cube \(ERR_INVALID_CUBE_LENGTH\)\. Received .* characters\./;

    it("throws Error matching pattern when given short text (5 characters)", () => {
      expect(() => create3DCubeMatrix("SHORT")).toThrow(ERROR_REGEX);
      expect(() => create3DCubeMatrix("SHORT")).toThrow(
        "Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received 5 characters."
      );
    });

    it("throws Error matching pattern when given Line 2 (16 characters)", () => {
      const line2 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      expect(() => create3DCubeMatrix(line2)).toThrow(ERROR_REGEX);
      expect(() => create3DCubeMatrix(line2)).toThrow(
        "Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received 16 characters."
      );
    });

    it("throws Error matching pattern when 26 characters (one short)", () => {
      const text26 = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟ";
      expect(text26.length).toBe(26);
      expect(() => create3DCubeMatrix(text26)).toThrow(ERROR_REGEX);
      expect(() => create3DCubeMatrix(text26)).toThrow(
        "Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received 26 characters."
      );
    });

    it("throws Error matching pattern when 28 characters (one excess)", () => {
      const text28 = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥΑ";
      expect(text28.length).toBe(28);
      expect(() => create3DCubeMatrix(text28)).toThrow(ERROR_REGEX);
      expect(() => create3DCubeMatrix(text28)).toThrow(
        "Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received 28 characters."
      );
    });

    it("throws Error matching pattern when given an empty string", () => {
      expect(() => create3DCubeMatrix("")).toThrow(ERROR_REGEX);
      expect(() => create3DCubeMatrix("")).toThrow(
        "Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received 0 characters."
      );
    });

    it("throws Error matching pattern when given an empty array", () => {
      expect(() => create3DCubeMatrix([])).toThrow(ERROR_REGEX);
    });

    it("throws Error matching pattern when given an invalid 3D array (e.g., 2 layers instead of 3)", () => {
      const invalidArray: Cube3D<string> = [
        [
          ["Α", "Β", "Γ"],
          ["Δ", "Ε", "Ζ"],
          ["Η", "Θ", "Ι"],
        ],
        [
          ["Κ", "Λ", "Μ"],
          ["Ν", "Ξ", "Ο"],
          ["Π", "Ρ", "Σ"],
        ],
      ];
      expect(() => create3DCubeMatrix(invalidArray)).toThrow(ERROR_REGEX);
    });

    it("throws identical Error matching pattern when invoked via parameter object", () => {
      const params: Create3DCubeMatrixParams = { sequence: "SHORT" };
      expect(() => create3DCubeMatrix(params)).toThrow(ERROR_REGEX);
      expect(() => create3DCubeMatrix(params)).toThrow(
        "Line 1 must contain exactly 27 letters for a 3x3x3 cube (ERR_INVALID_CUBE_LENGTH). Received 5 characters."
      );
    });
  });

  // ============================================================================
  // 7. IMMUTABILITY, PURITY & DETERMINISM
  // ============================================================================
  describe("Immutability, Purity & Determinism", () => {
    it("operates safely on deeply frozen parameter objects", () => {
      const frozenParams: Create3DCubeMatrixParams = Object.freeze({
        sequence: LINE_1_CANONICAL_UNCIAL,
      });

      const cube = create3DCubeMatrix(frozenParams);
      expect(cube).toEqual(EXPECTED_CANONICAL_CUBE);
      expect(Object.isFrozen(frozenParams)).toBe(true);
    });

    it("operates safely on deeply frozen 3D array inputs", () => {
      const frozenCube: Cube3D<string> = Object.freeze(
        EXPECTED_CANONICAL_CUBE.map((layer) =>
          Object.freeze(layer.map((row) => Object.freeze([...row])))
        )
      );

      const cube = create3DCubeMatrix(frozenCube);
      expect(cube).toEqual(EXPECTED_CANONICAL_CUBE);
    });

    it("is strictly deterministic: multiple executions return identical matrices", () => {
      const res1 = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      const res2 = create3DCubeMatrix(LINE_1_CANONICAL_UNCIAL);
      const res3 = create3DCubeMatrix({ sequence: LINE_1_CANONICAL_UNCIAL });

      expect(res1).toEqual(res2);
      expect(res2).toEqual(res3);
      expect(res1).toEqual(EXPECTED_CANONICAL_CUBE);
    });
  });
});
