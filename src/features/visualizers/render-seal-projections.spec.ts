/**
 * @file render-seal-projections.spec.ts
 * @description The Empirical Proofs: Outside-In BDD behavioral specifications for TB-175
 * 3D Cube Slices & 4D Tesseract Temple Partition Visualizers.
 *
 * Curry-Howard Role: The Empirical Proofs
 * Steps 44-45 (Dual-Seal Geometry & Invariant Projections) in 50-Step Deciphering Lifecycle.
 *
 * Invariants Tested:
 * - Line 1 3D Cube (3x3x3 = 27 nodes): Layer sums 1689, 1218, 2150 -> Grand Total 5057.
 * - Line 1 Centroid (1, 1, 1): Greek 'Ο' (Omicron) = 70.
 * - Line 1 Space Diagonals: 4 diagonals through centroid summing to 478, 371, 970, 540.
 * - Line 2 4D Tesseract Temple Partition:
 *   - Inner Sanctuary (4 cells): Raw sum 122 -> Consecrated 742 (or Paschal 153).
 *   - Outer Wall (12 cells): Raw sum 3794 -> Consecrated 3174 (or Paschal balance 3763).
 *   - Grand Total Invariant: 3916 (conserved in raw, consecrated, and Paschal modes).
 *   - Dual Centroid Balance: Inner (0,0,0,0) and Outer (0,0,0,0) in centered coordinates.
 *   - 8 Cubic Hyper-Facets (W-, W+, Z-, Z+, Y-, Y+, X-, X+).
 * - Combined Dual-Seal Invariant Energy: 5057 + 3916 = 8973.
 * - Ring Z/22Z Euclidean safe reduction: ((n % 22) + 22) % 22 in [0, 21].
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CANONICAL_SEAL_PALETTE,
  LINE_1_CANONICAL_GREEK_CUBE,
  LINE_2_CANONICAL_HEBREW_MATRIX,
  LINE_2_CANONICAL_NUMERICAL_GRID,
  renderCubeSlices,
  renderTesseractTemple,
  renderSealProjections,
  inspectSealProjections,
} from "./render-seal-projections.service.ts";
import {
  CubeCoordinateSchema,
  MatrixCoordinateSchema,
  Vector4DSchema,
  SealCellColorSchema,
  SealVisualizerPaletteSchema,
  RenderSealProjectionsOptionsSchema,
  CubeSlicesOutputSchema,
  TesseractTempleOutputSchema,
  DualSealProjectionsOutputSchema,
} from "./render-seal-projections.schema.ts";
import type {
  CubeSlicesOutput,
  TesseractTempleOutput,
  DualSealProjectionsOutput,
  RenderSealProjectionsOptions,
} from "./render-seal-projections.models.ts";

describe("TB-175: 3D Cube Slices & 4D Tesseract Temple Partition Visualizers", () => {
  describe("1. Canonical Palette & 24-Bit TrueColor Styling Constants", () => {
    it("Given: canonical seal palette, When: inspected, Then: matches prescribed TrueColor hex values and symbols", () => {
      // Inner Sanctuary: Celestial Blue
      expect(CANONICAL_SEAL_PALETTE.innerSanctuary.bg).toBe("#1E3A8A");
      expect(CANONICAL_SEAL_PALETTE.innerSanctuary.fg).toBe("#93C5FD");
      expect(CANONICAL_SEAL_PALETTE.innerSanctuary.symbol).toBe("⛯");
      expect(CANONICAL_SEAL_PALETTE.innerSanctuary.bold).toBe(true);

      // Outer Wall: Amber Gold
      expect(CANONICAL_SEAL_PALETTE.outerWall.bg).toBe("#78350F");
      expect(CANONICAL_SEAL_PALETTE.outerWall.fg).toBe("#FDE68A");
      expect(CANONICAL_SEAL_PALETTE.outerWall.symbol).toBe("☩");
      expect(CANONICAL_SEAL_PALETTE.outerWall.bold).toBe(true);

      // Keystone Tav: Royal Purple
      expect(CANONICAL_SEAL_PALETTE.keystoneTav.bg).toBe("#581C87");
      expect(CANONICAL_SEAL_PALETTE.keystoneTav.fg).toBe("#E9D5FF");
      expect(CANONICAL_SEAL_PALETTE.keystoneTav.symbol).toBe("ת");
      expect(CANONICAL_SEAL_PALETTE.keystoneTav.bold).toBe(true);

      // Cube Centroid: Sunburst Gold
      expect(CANONICAL_SEAL_PALETTE.cubeCentroid.bg).toBe("#B45309");
      expect(CANONICAL_SEAL_PALETTE.cubeCentroid.fg).toBe("#FEF08A");
      expect(CANONICAL_SEAL_PALETTE.cubeCentroid.symbol).toBe("◉");
      expect(CANONICAL_SEAL_PALETTE.cubeCentroid.bold).toBe(true);

      // Space Diagonal: Deep Cyan
      expect(CANONICAL_SEAL_PALETTE.spaceDiagonal.bg).toBe("#0E7490");
      expect(CANONICAL_SEAL_PALETTE.spaceDiagonal.fg).toBe("#CFFAFE");
      expect(CANONICAL_SEAL_PALETTE.spaceDiagonal.symbol).toBe("◈");

      // Neutral / Background: Slate Dimmed
      expect(CANONICAL_SEAL_PALETTE.neutral.bg).toBe("#0F172A");
      expect(CANONICAL_SEAL_PALETTE.neutral.fg).toBe("#94A3B8");
      expect(CANONICAL_SEAL_PALETTE.neutral.dim).toBe(true);

      // Status Badges: Satisfied Emerald & Violated Crimson
      expect(CANONICAL_SEAL_PALETTE.satisfied.bg).toBe("#064E3B");
      expect(CANONICAL_SEAL_PALETTE.satisfied.fg).toBe("#6EE7B7");
      expect(CANONICAL_SEAL_PALETTE.violated.bg).toBe("#7F1D1D");
      expect(CANONICAL_SEAL_PALETTE.violated.fg).toBe("#FCA5A5");
    });
  });

  describe("2. 3D Cube Slices Visualizer (renderCubeSlices)", () => {
    it("Given: canonical Line 1 Greek cube, When: rendered with default options, Then: computes layers, centroid, diagonals and sums", () => {
      const output: CubeSlicesOutput = renderCubeSlices({
        cube: LINE_1_CANONICAL_GREEK_CUBE,
        enableAnsi: false,
      });

      // Layer sums
      expect(output.layerSums.layer0).toBe(1689);
      expect(output.layerSums.layer1).toBe(1218);
      expect(output.layerSums.layer2).toBe(2150);
      expect(output.layerSums.grandTotal).toBe(5057);
      expect(output.layerSums.layers).toEqual([1689, 1218, 2150]);

      // Modulo 22 invariant reduction
      expect(output.layerSums.grandTotalMod22).toBe(((5057 % 22) + 22) % 22); // 5057 % 22 = 19
      expect(output.layerSums.layer0Mod22).toBe(((1689 % 22) + 22) % 22); // 17
      expect(output.layerSums.layer1Mod22).toBe(((1218 % 22) + 22) % 22); // 8
      expect(output.layerSums.layer2Mod22).toBe(((2150 % 22) + 22) % 22); // 16

      // Centroid cell at (1, 1, 1)
      expect(output.centroid.coordinate).toEqual([1, 1, 1]);
      expect(output.centroid.char).toBe("Ο");
      expect(output.centroid.value).toBe(70);
      expect(output.centroid.valueMod22).toBe(4); // 70 % 22 = 4

      // 4 Space Diagonals passing through centroid
      expect(output.spaceDiagonals.length).toBe(4);
      const diagSums = output.spaceDiagonals.map((d) => d.sum);
      expect(diagSums).toContain(478);
      expect(diagSums).toContain(371);
      expect(diagSums).toContain(970);
      expect(diagSums).toContain(540);

      // Verify each diagonal contains exactly 3 coordinates and includes centroid (1, 1, 1)
      for (const diag of output.spaceDiagonals) {
        expect(diag.coordinates.length).toBe(3);
        expect(diag.coordinates[1]).toEqual([1, 1, 1]);
        expect(diag.sumMod22).toBe(((diag.sum % 22) + 22) % 22);
      }

      // ASCII formatting checks
      expect(output.plainText).toContain("Layer 0 (z = 0)");
      expect(output.plainText).toContain("Layer 1 (z = 1)");
      expect(output.plainText).toContain("Layer 2 (z = 2)");
      expect(output.plainText).toContain("5057");
      expect(output.plainText).toContain("Ο:70");
    });

    it("Given: custom 3D numeric cube with negative values, When: rendered, Then: Euclidean modulo 22 reduces all residues into [0, 21]", () => {
      const negativeCube: number[][][] = [
        [
          [-5, 0, 25],
          [10, -22, 44],
          [3, -1, 7],
        ],
        [
          [1, 2, 3],
          [4, -10, 6],
          [7, 8, 9],
        ],
        [
          [11, -15, 13],
          [14, 15, -30],
          [17, 18, 19],
        ],
      ];

      const output = renderCubeSlices({
        numericCube: negativeCube,
        enableAnsi: false,
      });

      expect(output.centroid.coordinate).toEqual([1, 1, 1]);
      expect(output.centroid.value).toBe(-10);
      expect(output.centroid.valueMod22).toBe(12); // ((-10 % 22) + 22) % 22 = 12

      // All 27 cell residues must be in [0, 21]
      for (const layer of output.layers) {
        for (const cell of layer.cells) {
          expect(cell.valueMod22).toBeGreaterThanOrEqual(0);
          expect(cell.valueMod22).toBeLessThan(22);
        }
      }
    });

    it("Given: enableAnsi = true, When: rendered, Then: contains 24-bit TrueColor ANSI escape sequences", () => {
      const output = renderCubeSlices({
        cube: LINE_1_CANONICAL_GREEK_CUBE,
        enableAnsi: true,
      });

      expect(output.raw).toContain("\x1b[38;2;");
      expect(output.raw).toContain("\x1b[48;2;");
      expect(output.plainText).not.toContain("\x1b[");
    });

    it("Given: includeDiagonals = false, When: rendered, Then: omits space diagonals section from plainText and raw", () => {
      const output = renderCubeSlices({
        cube: LINE_1_CANONICAL_GREEK_CUBE,
        includeDiagonals: false,
      });

      expect(output.plainText).not.toMatch(/Space Diagonals Passing Through Centroid/i);
    });
  });

  describe("3. 4D Tesseract Temple Partition Visualizer (renderTesseractTemple)", () => {
    it("Given: canonical 4x4 Hebrew matrix and numerical grid, When: rendered in canonical mode, Then: verifies Temple partition invariants", () => {
      const output: TesseractTempleOutput = renderTesseractTemple({
        matrix: LINE_2_CANONICAL_HEBREW_MATRIX,
        numGrid: LINE_2_CANONICAL_NUMERICAL_GRID,
        enableAnsi: false,
      });

      // 4 Inner Sanctuary cells
      expect(output.innerSanctuary.coordinates.length).toBe(4);
      expect(output.innerSanctuary.indices).toEqual([5, 6, 9, 10]);
      expect(output.innerSanctuary.rawSum).toBe(122);
      expect(output.innerSanctuary.keterTransfer).toBe(620);
      expect(output.innerSanctuary.consecratedSum).toBe(742);
      expect(output.innerSanctuary.centroid).toEqual({ x: 0, y: 0, z: 0, w: 0 });

      // 12 Outer Wall cells
      expect(output.outerWall.coordinates.length).toBe(12);
      expect(output.outerWall.indices).toEqual([0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15]);
      expect(output.outerWall.rawSum).toBe(3794);
      expect(output.outerWall.keterTransfer).toBe(-620);
      expect(output.outerWall.consecratedSum).toBe(3174);
      expect(output.outerWall.centroid).toEqual({ x: 0, y: 0, z: 0, w: 0 });

      // Grand Total Conservation: 122 + 3794 = 3916 and 742 + 3174 = 3916
      expect(output.grandTotalSum).toBe(3916);
      expect(output.isConserved).toBe(true);
      expect(output.grandTotalMod22).toBe(((3916 % 22) + 22) % 22); // 3916 % 22 = 0

      // Keystone Tav at (0, 2)
      expect(output.keystone.coordinate).toEqual([0, 2]);
      expect(output.keystone.char).toBe("ת");
      expect(output.keystone.value).toBe(400);

      // 8 Cubic Hyper-Facets (W-, W+, Z-, Z+, Y-, Y+, X-, X+)
      expect(output.hyperFacets.length).toBe(8);
      for (const facet of output.hyperFacets) {
        expect(facet.vertexIndices.length).toBe(8);
        expect(["X", "Y", "Z", "W"]).toContain(facet.axis);
        expect([-1, 1]).toContain(facet.sign);
      }

      // ASCII rendering assertions
      expect(output.plainText).toContain("TEMPLE ARCHITECTURE DECOMPOSITION");
      expect(output.plainText).toContain("Outer Wall (12 Perimeter Gates):");
      expect(output.plainText).toContain("3794");
      expect(output.plainText).toContain("3174");
      expect(output.plainText).toContain("Inner Sanctuary (4 Core Cells - Holy of Holies):");
      expect(output.plainText).toContain("122");
      expect(output.plainText).toContain("742");
      expect(output.plainText).toContain("3916");
    });

    it("Given: paschal Lamb mode (mode = 'paschal-lamb'), When: rendered, Then: verifies Inner Sanctuary = 153 and Outer Wall = 3763", () => {
      const output: TesseractTempleOutput = renderTesseractTemple({
        matrix: LINE_2_CANONICAL_HEBREW_MATRIX,
        numGrid: LINE_2_CANONICAL_NUMERICAL_GRID,
        mode: "paschal-lamb",
        enableAnsi: false,
      });

      // Inner Sanctuary: 153 (הַפֶּסַח ha-Pesach)
      expect(output.innerSanctuary.rawSum).toBe(153);
      expect(output.innerSanctuary.title).toContain("Paschal Lamb");

      // Outer Wall: 3763 (3916 - 153 = 3763)
      expect(output.outerWall.rawSum).toBe(3763);

      // Grand Total Conservation: 153 + 3763 = 3916
      expect(output.grandTotalSum).toBe(3916);
      expect(output.isConserved).toBe(true);

      // PlainText mentions 153 and 3763
      expect(output.plainText).toContain("153");
      expect(output.plainText).toContain("3763");
    });

    it("Given: colophon mode (mode = 'colophon-seal'), When: rendered, Then: verifies Inner Sanctuary = 153 and Outer Wall = 2648 (Total = 2801)", () => {
      const output = renderTesseractTemple({
        mode: "colophon-seal",
        enableAnsi: false,
      });

      expect(output.innerSanctuary.rawSum).toBe(153);
      expect(output.outerWall.rawSum).toBe(2648);
      expect(output.grandTotalSum).toBe(2801);
      expect(output.isConserved).toBe(true);
      expect(output.plainText).toContain("2801");
    });

    it("Given: custom user palette override, When: rendered, Then: applies custom colors to cell outputs", () => {
      const customOutput = renderTesseractTemple({
        customPalette: {
          innerSanctuary: { bg: "#0000FF", fg: "#FFFFFF", symbol: "★" },
        },
        enableAnsi: true,
      });

      expect(customOutput.raw).toContain("\x1b[48;2;0;0;255m");
      expect(customOutput.raw).toContain("★");
    });
  });

  describe("4. Integrated Dual-Seal Projections Visualizer (renderSealProjections)", () => {
    it("Given: default parameters, When: renderSealProjections invoked, Then: produces combined 3D Cube and 4D Tesseract report with 8973 invariant", () => {
      const output: DualSealProjectionsOutput = renderSealProjections({
        enableAnsi: false,
      });

      expect(output.cube).toBeDefined();
      expect(output.tesseract).toBeDefined();

      // Combined Invariant Energy: 5057 (Cube) + 3916 (Tesseract) = 8973
      expect(output.combinedEnergySum).toBe(8973);
      expect(output.isCombinedEnergyConserved).toBe(true);
      expect(output.combinedEnergyMod22).toBe(((8973 % 22) + 22) % 22); // 8973 % 22 = 19

      // Report content checks
      expect(output.plainText).toContain("THE DUAL-GEOMETRIC SEALS OF REVELATION 22:21");
      expect(output.plainText).toContain("Combined Invariant Energy Sum: 8973");
      expect(output.plainText).toContain("LINE 1: 3D CUBE OF GRACE");
      expect(output.plainText).toContain("TEMPLE ARCHITECTURE DECOMPOSITION");
      expect(output.plainText).toContain("END OF VISUALIZER REPORT");
    });
  });

  describe("5. DevEx Inspection Primitives & Immutability", () => {
    it("Given: rendered seal projections output, When: inspecting methods, Then: toString, toJSON, and toDebugTable function correctly", () => {
      const output = renderSealProjections({ enableAnsi: false });

      // toString()
      expect(output.toString()).toBe(output.raw);

      // toJSON()
      const json = output.toJSON();
      expect(json.combinedEnergySum).toBe(8973);
      expect(json.isCombinedEnergyConserved).toBe(true);
      expect(typeof json.cube).toBe("object");
      expect(typeof json.tesseract).toBe("object");

      // toDebugTable()
      const debugTable = output.toDebugTable();
      expect(typeof debugTable).toBe("string");
      expect(debugTable).toContain("Component");
      expect(debugTable).toContain("5057");
      expect(debugTable).toContain("3916");
      expect(debugTable).toContain("8973");
    });

    it("Given: inspectSealProjections helper, When: called, Then: returns inspection report with pass/fail metrics", () => {
      const report = inspectSealProjections();
      expect(report.cubeSum).toBe(5057);
      expect(report.tesseractSum).toBe(3916);
      expect(report.combinedSum).toBe(8973);
      expect(report.isAllInvariantsValid).toBe(true);
      expect(report.toDebugTable()).toContain("PASS");
    });

    it("Given: output objects, When: mutation attempted, Then: object is deeply frozen", () => {
      const output = renderSealProjections();
      expect(Object.isFrozen(output)).toBe(true);
      expect(Object.isFrozen(output.cube)).toBe(true);
      expect(Object.isFrozen(output.tesseract)).toBe(true);
      expect(Object.isFrozen(output.cube.layerSums)).toBe(true);
      expect(Object.isFrozen(output.tesseract.innerSanctuary)).toBe(true);
    });

    it("Given: multiple invocations, When: executed offline, Then: generates 100% deterministic identical outputs", () => {
      const res1 = renderSealProjections({ enableAnsi: false });
      const res2 = renderSealProjections({ enableAnsi: false });
      expect(res1.plainText).toBe(res2.plainText);
      expect(res1.combinedEnergySum).toBe(res2.combinedEnergySum);
    });
  });

  describe("6. Effect Schema Validation & I/O Boundary Propositions", () => {
    it("Given: valid coordinates and vectors, When: decoded through Effect schemas, Then: succeeds", () => {
      const validCubeCoord = [1, 2, 0];
      const validMatrixCoord = [0, 2];
      const validVector4 = { x: 0, y: 0, z: 0, w: 0 };

      expect(Schema.decodeUnknownSync(CubeCoordinateSchema)(validCubeCoord)).toEqual([1, 2, 0]);
      expect(Schema.decodeUnknownSync(MatrixCoordinateSchema)(validMatrixCoord)).toEqual([0, 2]);
      expect(Schema.decodeUnknownSync(Vector4DSchema)(validVector4)).toEqual({ x: 0, y: 0, z: 0, w: 0 });
    });

    it("Given: invalid coordinate inputs, When: decoded through Effect schemas, Then: throws ParseResult error", () => {
      expect(() => Schema.decodeUnknownSync(CubeCoordinateSchema)([1, -2, 0])).toThrow();
      expect(() => Schema.decodeUnknownSync(CubeCoordinateSchema)([1, 2])).toThrow(); // not length 3
      expect(() => Schema.decodeUnknownSync(MatrixCoordinateSchema)([-1, 2])).toThrow();
    });

    it("Given: valid and invalid render options, When: validated via Effect schema, Then: validates accurately", () => {
      const validOptions: RenderSealProjectionsOptions = {
        enableAnsi: true,
        includeDiagonals: true,
        cellWidth: 10,
        mode: "canonical",
      };
      expect(Schema.decodeUnknownSync(RenderSealProjectionsOptionsSchema)(validOptions)).toBeDefined();

      const invalidOptions = {
        cellWidth: -5, // invalid negative cell width
      };
      expect(() => Schema.decodeUnknownSync(RenderSealProjectionsOptionsSchema)(invalidOptions)).toThrow();
    });

    it("Given: complete output data structures, When: checked against schemas, Then: passes schema checks", () => {
      const output = renderSealProjections({ enableAnsi: false });
      expect(Schema.decodeUnknownSync(CubeSlicesOutputSchema)(output.cube)).toBeDefined();
      expect(Schema.decodeUnknownSync(TesseractTempleOutputSchema)(output.tesseract)).toBeDefined();
      expect(Schema.decodeUnknownSync(DualSealProjectionsOutputSchema)(output)).toBeDefined();
    });
  });
});
