import { describe, expect, it } from "bun:test";
import { run3DCubeCipher, DEFAULT_LINE_1_RAW_TEXT } from "./run-3d-cube-cipher.ts";
import type {
  Cube3DMatrixResult,
  Run3DCubeCipherParams,
} from "./run-3d-cube-cipher.types.ts";
import { LINE_1_CANONICAL_UNCIAL } from "../normalize-line-1-uncial/index.ts";

describe("run3DCubeCipher component (High-Level 3D Cube Cipher Pipeline)", () => {
  // Expected canonical plaintext 3D cube for Revelation 22:21 Line 1:
  const expectedCubePlaintext: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0)
    [
      ["Η", "Χ", "Α"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
    // Layer 1 (z=1)
    [
      ["Κ", "Υ", "Ρ"],
      ["Ι", "Ο", "Υ"],
      ["Ι", "Η", "Σ"],
    ],
    // Layer 2 (z=2)
    [
      ["Ο", "Υ", "Χ"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
  ];

  // Expected 3D Greek Atbash Matrix 3x3x3:
  const expectedCubeAtbash: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0)
    [
      ["Σ", "Γ", "Ω"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
    // Layer 1 (z=1)
    [
      ["Ο", "Ε", "Θ"],
      ["Π", "Κ", "Ε"],
      ["Π", "Σ", "Η"],
    ],
    // Layer 2 (z=2)
    [
      ["Κ", "Ε", "Γ"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
  ];

  // ============================================================================
  // 1. CANONICAL LINE 1 PIPELINE EXECUTION
  // ============================================================================
  describe("Canonical Line 1 Pipeline Execution", () => {
    it("executes complete 3D cube cipher pipeline on canonical Line 1 default text", () => {
      const result: Cube3DMatrixResult = run3DCubeCipher(DEFAULT_LINE_1_RAW_TEXT);

      // Text representations
      expect(result.rawText).toBe(DEFAULT_LINE_1_RAW_TEXT);
      expect(result.uncial).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(result.dimension).toBe(3);

      // 3D Cubes
      expect(result.cube).toEqual(expectedCubePlaintext);
      expect(result.atbashCube).toEqual(expectedCubeAtbash);

      // Layer Sums & Grand Totals
      expect(result.layerSums.layer0).toBe(1689);
      expect(result.layerSums.layer1).toBe(1218);
      expect(result.layerSums.layer2).toBe(2150);
      expect(result.layerSums.grandTotal).toBe(5057);
      expect(result.grandTotal).toBe(5057);

      expect(result.atbashLayerSums.layer0).toBe(1132);
      expect(result.atbashLayerSums.layer1).toBe(477);
      expect(result.atbashLayerSums.layer2).toBe(157);
      expect(result.atbashLayerSums.grandTotal).toBe(1766);
      expect(result.atbashGrandTotal).toBe(1766);

      // Centroids
      expect(result.centroid.char).toBe("Ο");
      expect(result.centroid.value).toBe(70);
      expect(result.centroid.coordinates).toEqual({ z: 1, y: 1, x: 1 });

      expect(result.atbashCentroid.char).toBe("Κ");
      expect(result.atbashCentroid.value).toBe(20);
      expect(result.atbashCentroid.coordinates).toEqual({ z: 1, y: 1, x: 1 });

      // Space Diagonals
      expect(Array.isArray(result.spaceDiagonals)).toBe(true);
      expect(result.spaceDiagonals.length).toBe(8);

      // Rays
      expect(Array.isArray(result.rays)).toBe(true);
      expect(result.rays.length).toBe(178);
    });

    it("executes default pipeline when called with no arguments", () => {
      const result = run3DCubeCipher();

      expect(result.rawText).toBe(DEFAULT_LINE_1_RAW_TEXT);
      expect(result.uncial).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(result.grandTotal).toBe(5057);
      expect(result.atbashGrandTotal).toBe(1766);
      expect(result.rays.length).toBe(178);
      expect(result.spaceDiagonals.length).toBe(8);
    });
  });

  // ============================================================================
  // 2. DUAL INVOCATION SIGNATURES
  // ============================================================================
  describe("Dual Invocation Signatures", () => {
    it("accepts parameter object: { rawText }", () => {
      const params: Run3DCubeCipherParams = {
        rawText: DEFAULT_LINE_1_RAW_TEXT,
      };
      const result = run3DCubeCipher(params);

      expect(result.rawText).toBe(DEFAULT_LINE_1_RAW_TEXT);
      expect(result.grandTotal).toBe(5057);
      expect(result.atbashGrandTotal).toBe(1766);
      expect(result.rays.length).toBe(178);
    });

    it("accepts empty parameter object: {}", () => {
      const result = run3DCubeCipher({});

      expect(result.rawText).toBe(DEFAULT_LINE_1_RAW_TEXT);
      expect(result.grandTotal).toBe(5057);
      expect(result.rays.length).toBe(178);
    });

    it("produces identical results between direct string and parameter object", () => {
      const resDirect = run3DCubeCipher(DEFAULT_LINE_1_RAW_TEXT);
      const resObject = run3DCubeCipher({ rawText: DEFAULT_LINE_1_RAW_TEXT });

      expect(resDirect).toEqual(resObject);
    });
  });

  // ============================================================================
  // 3. CUSTOM INPUT HANDLING
  // ============================================================================
  describe("Custom Input Handling", () => {
    it("executes 3D cube cipher for custom 27-character Greek uncial text", () => {
      const custom27 = "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑΙΟΛΟΓΟΣΗΝΠΡ"; // 27 characters
      const result = run3DCubeCipher(custom27);

      expect(result).toBeDefined();
      expect(result.uncial).toBe(custom27);
      expect(result.cube.length).toBe(3);
      expect(result.rays.length).toBe(178);
      expect(typeof result.grandTotal).toBe("number");
      expect(result.grandTotal).toBeGreaterThan(0);
      expect(result.spaceDiagonals.length).toBe(8);
    });

    it("falls back gracefully to canonical uncial if custom text cannot form 27 letters", () => {
      const shortText = "ΑΒΓ";
      const result = run3DCubeCipher(shortText);

      expect(result.uncial).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(result.cube).toEqual(expectedCubePlaintext);
      expect(result.grandTotal).toBe(5057);
      expect(result.rays.length).toBe(178);
    });
  });
});
