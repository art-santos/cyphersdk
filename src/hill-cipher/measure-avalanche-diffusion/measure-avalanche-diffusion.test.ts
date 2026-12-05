/**
 * Universal Linguistic Matrix Model (ULMM) - Avalanche & Diffusion Measurement Tests
 *
 * Exhaustive cryptanalytic test suite verifying:
 * - Method 4: Diffusion & Avalanche Effect Comparison (HILL_CIPHER_ANALYSIS.md)
 * - Classical Hill Cipher (n = 4): Linear algebraic mixing where altering 1 character
 *   in a 4-element block affects all 4 elements in that block (100% block diffusion,
 *   blockChangeRatio = 1.0), with zero diffusion across block boundaries (25% grid diffusion).
 * - Geometric Matrix Cipher: Exact coordinate preservation (coordinateTransparency = 1.0, delta = 0),
 *   with non-linear topological diffusion across 4 spatial tiers (36 Linear Rays,
 *   6 Serpent Ribbons, 3106 Symmetrical Polygons, 32 ELS Skips; 3180 total trajectories).
 * - Dual call signatures: measureAvalancheDiffusion() and measureAvalancheDiffusion({ ... }).
 * - Determinism, purity, immutability, and boundary validation.
 */

import { describe, expect, it } from "bun:test";
import { measureAvalancheDiffusion } from "./measure-avalanche-diffusion.ts";
import {
  CANONICAL_HILL_DIFFUSION,
  CANONICAL_GEOMETRIC_TIER_COVERAGE,
  CANONICAL_PATH_DIVERSITY_COUNT,
  CANONICAL_COORDINATE_TRANSPARENCY,
  type AvalancheComparisonResult,
  type MeasureAvalancheDiffusionParams,
} from "./measure-avalanche-diffusion.types.ts";
import {
  CANONICAL_GREEK_MATRIX,
  CANONICAL_HEBREW_MATRIX,
} from "../verify-affine-hill-equivalence/index.ts";

describe("measureAvalancheDiffusion component (Hill Cipher Method 4)", () => {
  // ============================================================================
  // 1. CLASSICAL LINEAR HILL CIPHER DIFFUSION
  // ============================================================================
  describe("Linear Hill Cipher Diffusion (n = 4)", () => {
    it("proves altering 1 character in a 4-element block affects all 4 elements in that block (100% block diffusion)", () => {
      const result = measureAvalancheDiffusion();

      // Within the perturbed 4-element block, all 4 elements change
      expect(result.hillCipherDiffusion.blockChangeRatio).toBe(1.0);
      expect(result.hillCipherDiffusion.totalChangedCells).toBe(4);
      expect(result.hillCipherDiffusion.totalCells).toBe(16);
      expect(result.hillCipherDiffusion.avalanchePercentage).toBe(25.0);
    });

    it("matches canonical Hill diffusion metrics", () => {
      const result = measureAvalancheDiffusion();

      expect(result.hillCipherDiffusion).toEqual(CANONICAL_HILL_DIFFUSION);
    });

    it("verifies linear block diffusion across different perturbation coordinates", () => {
      // Perturb at (0, 0)
      const res00 = measureAvalancheDiffusion({ perturbedRow: 0, perturbedCol: 0, delta: 1 });
      expect(res00.hillCipherDiffusion.blockChangeRatio).toBe(1.0);
      expect(res00.hillCipherDiffusion.totalChangedCells).toBe(4);

      // Perturb at (1, 2)
      const res12 = measureAvalancheDiffusion({ perturbedRow: 1, perturbedCol: 2, delta: 3 });
      expect(res12.hillCipherDiffusion.blockChangeRatio).toBe(1.0);
      expect(res12.hillCipherDiffusion.totalChangedCells).toBe(4);

      // Perturb at (3, 3)
      const res33 = measureAvalancheDiffusion({ perturbedRow: 3, perturbedCol: 3, delta: 5 });
      expect(res33.hillCipherDiffusion.blockChangeRatio).toBe(1.0);
      expect(res33.hillCipherDiffusion.totalChangedCells).toBe(4);
    });

    it("confirms zero inter-block diffusion (avalanchePercentage = 25% for 4x4 matrix)", () => {
      const result = measureAvalancheDiffusion();

      // Exactly 4 out of 16 cells change because ECB mode isolates blocks
      expect(result.hillCipherDiffusion.totalChangedCells / result.hillCipherDiffusion.totalCells).toBe(0.25);
      expect(result.hillCipherDiffusion.avalanchePercentage).toBe(25.0);
    });
  });

  // ============================================================================
  // 2. GEOMETRIC MATRIX CIPHER TOPOLOGICAL DIFFUSION & COORDINATE TRANSPARENCY
  // ============================================================================
  describe("Geometric Matrix Cipher Diffusion & Coordinate Transparency", () => {
    it("preserves exact coordinate identity (100% coordinate transparency, delta = 0)", () => {
      const result = measureAvalancheDiffusion();

      expect(result.geometricCipherDiffusion.coordinateTransparency).toBe(
        CANONICAL_COORDINATE_TRANSPARENCY
      );
      expect(result.geometricCipherDiffusion.coordinateTransparency).toBe(1.0);
    });

    it("demonstrates multi-tier spatial diffusion across all 4 canonical tiers", () => {
      const result = measureAvalancheDiffusion();
      const { tierCoverage } = result.geometricCipherDiffusion;

      // Tier 1: Linear Rays (rows, columns, diagonals, offsets)
      expect(tierCoverage.tier1LinearRays).toBe(36);

      // Tier 2: Serpent Ribbon (Hamiltonian Boustrophedon paths)
      expect(tierCoverage.tier2SerpentRibbons).toBe(6);

      // Tier 3: Symmetrical Polygons (Discrete Triangles + Diamonds + Spirals)
      expect(tierCoverage.tier3Polygons).toBe(3106);

      // Tier 4: Equidistant Letter Sequences (ELS skips)
      expect(tierCoverage.tier4ELS).toBe(32);
    });

    it("verifies total path diversity count is the exact sum of all 4 tiers (3180 paths)", () => {
      const result = measureAvalancheDiffusion();
      const { tierCoverage, pathDiversityCount } = result.geometricCipherDiffusion;

      const sumTiers =
        tierCoverage.tier1LinearRays +
        tierCoverage.tier2SerpentRibbons +
        tierCoverage.tier3Polygons +
        tierCoverage.tier4ELS;

      expect(pathDiversityCount).toBe(CANONICAL_PATH_DIVERSITY_COUNT);
      expect(pathDiversityCount).toBe(3180);
      expect(sumTiers).toBe(pathDiversityCount);
    });

    it("matches canonical geometric tier coverage", () => {
      const result = measureAvalancheDiffusion();

      expect(result.geometricCipherDiffusion.tierCoverage).toEqual(
        CANONICAL_GEOMETRIC_TIER_COVERAGE
      );
    });

    it("operates identically on Greek plaintext matrix and Hebrew grid", () => {
      const hebrewResult = measureAvalancheDiffusion({ matrix: CANONICAL_HEBREW_MATRIX });
      const greekResult = measureAvalancheDiffusion({ matrix: CANONICAL_GREEK_MATRIX });

      expect(hebrewResult.geometricCipherDiffusion.pathDiversityCount).toBe(3180);
      expect(greekResult.geometricCipherDiffusion.pathDiversityCount).toBe(3180);
      expect(hebrewResult.geometricCipherDiffusion.tierCoverage).toEqual(
        greekResult.geometricCipherDiffusion.tierCoverage
      );
    });
  });

  // ============================================================================
  // 3. CRYPTANALYTIC SYNTHESIS ANALYSIS TEXT
  // ============================================================================
  describe("Cryptanalytic Synthesis Analysis", () => {
    it("provides comprehensive comparative analysis text referencing Method 4 criteria", () => {
      const result = measureAvalancheDiffusion();

      expect(typeof result.analysis).toBe("string");
      expect(result.analysis.length).toBeGreaterThan(100);
      expect(result.analysis).toContain("Hill");
      expect(result.analysis).toContain("diffusion");
      expect(result.analysis).toContain("coordinate transparency");
      expect(result.analysis).toContain("100%");
      expect(result.analysis).toContain("3180");
    });
  });

  // ============================================================================
  // 4. DUAL CALL SIGNATURES
  // ============================================================================
  describe("Dual Call Signatures", () => {
    it("supports parameterless call signature: measureAvalancheDiffusion()", () => {
      const result: AvalancheComparisonResult = measureAvalancheDiffusion();

      expect(result).toBeDefined();
      expect(result.hillCipherDiffusion).toBeDefined();
      expect(result.geometricCipherDiffusion).toBeDefined();
      expect(result.analysis).toBeDefined();
    });

    it("supports parameter object call signature: measureAvalancheDiffusion({ ... })", () => {
      const params: MeasureAvalancheDiffusionParams = {
        matrix: CANONICAL_HEBREW_MATRIX,
        perturbedRow: 0,
        perturbedCol: 1,
        delta: 2,
      };
      const result: AvalancheComparisonResult = measureAvalancheDiffusion(params);

      expect(result).toBeDefined();
      expect(result.hillCipherDiffusion.blockChangeRatio).toBe(1.0);
    });

    it("treats empty parameter object identically to parameterless invocation", () => {
      const defaultRes = measureAvalancheDiffusion();
      const emptyObjRes = measureAvalancheDiffusion({});

      expect(defaultRes.hillCipherDiffusion).toEqual(emptyObjRes.hillCipherDiffusion);
      expect(defaultRes.geometricCipherDiffusion).toEqual(emptyObjRes.geometricCipherDiffusion);
      expect(defaultRes.analysis).toEqual(emptyObjRes.analysis);
    });

    it("supports partial parameters with defaults", () => {
      const resOnlyRow = measureAvalancheDiffusion({ perturbedRow: 2 });
      expect(resOnlyRow.hillCipherDiffusion.blockChangeRatio).toBe(1.0);

      const resOnlyDelta = measureAvalancheDiffusion({ delta: 4 });
      expect(resOnlyDelta.hillCipherDiffusion.blockChangeRatio).toBe(1.0);
    });
  });

  // ============================================================================
  // 5. DETERMINISM, PURITY & IMMUTABILITY
  // ============================================================================
  describe("Determinism, Purity & Immutability", () => {
    it("is strictly deterministic: identical inputs yield identical results", () => {
      const run1 = measureAvalancheDiffusion();
      const run2 = measureAvalancheDiffusion();

      expect(run1).toEqual(run2);
      expect(run1.hillCipherDiffusion).toEqual(run2.hillCipherDiffusion);
      expect(run1.geometricCipherDiffusion).toEqual(run2.geometricCipherDiffusion);
      expect(run1.analysis).toBe(run2.analysis);
    });

    it("does not mutate input matrix", () => {
      const inputCopy = CANONICAL_HEBREW_MATRIX.map(row => [...row]);
      const frozenMatrix = Object.freeze(
        CANONICAL_HEBREW_MATRIX.map(row => Object.freeze([...row]))
      );

      measureAvalancheDiffusion({ matrix: frozenMatrix, perturbedRow: 1, perturbedCol: 1, delta: 3 });

      expect(CANONICAL_HEBREW_MATRIX).toEqual(inputCopy);
    });

    it("returns deeply frozen immutable result objects", () => {
      const result = measureAvalancheDiffusion();

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.hillCipherDiffusion)).toBe(true);
      expect(Object.isFrozen(result.geometricCipherDiffusion)).toBe(true);
      expect(Object.isFrozen(result.geometricCipherDiffusion.tierCoverage)).toBe(true);
    });
  });

  // ============================================================================
  // 6. INPUT VALIDATION & ERROR HANDLING
  // ============================================================================
  describe("Input Validation & Error Handling", () => {
    it("throws error for empty matrix", () => {
      expect(() => measureAvalancheDiffusion({ matrix: [] })).toThrow(/empty/i);
    });

    it("throws error for ragged matrix", () => {
      const ragged = [
        ["א", "ב", "ג", "ד"],
        ["ה", "ו"],
        ["ז", "ח", "ט", "י"],
        ["כ", "ל", "מ", "נ"],
      ];
      expect(() => measureAvalancheDiffusion({ matrix: ragged })).toThrow(/ragged|irregular/i);
    });

    it("throws error for negative perturbedRow", () => {
      expect(() => measureAvalancheDiffusion({ perturbedRow: -1 })).toThrow(/row/i);
    });

    it("throws error for out-of-bounds perturbedRow", () => {
      expect(() => measureAvalancheDiffusion({ perturbedRow: 4 })).toThrow(/row/i);
    });

    it("throws error for negative perturbedCol", () => {
      expect(() => measureAvalancheDiffusion({ perturbedCol: -1 })).toThrow(/col/i);
    });

    it("throws error for out-of-bounds perturbedCol", () => {
      expect(() => measureAvalancheDiffusion({ perturbedCol: 4 })).toThrow(/col/i);
    });

    it("throws error for zero delta (no perturbation)", () => {
      expect(() => measureAvalancheDiffusion({ delta: 0 })).toThrow(/delta/i);
    });

    it("throws error for non-integer delta", () => {
      expect(() => measureAvalancheDiffusion({ delta: 1.5 })).toThrow(/delta|integer/i);
    });
  });
});
