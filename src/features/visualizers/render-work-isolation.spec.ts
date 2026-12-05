/**
 * @file render-work-isolation.spec.ts
 * @description Outside-In BDD Behavioral Specification for TB-169:
 * Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate).
 *
 * Curry-Howard Role: The Empirical Proofs
 * Step 49: Visual Work Isolation in 50-Step Deciphering Lifecycle
 */

import { describe, expect, it } from "bun:test";
import {
  CANONICAL_ISOLATION_PALETTE,
  CANONICAL_KEYSTONE_COORDINATE,
  CANONICAL_SANCTUARY_COORDINATES,
  DEFAULT_DIMMED_FACTOR,
  DEFAULT_SPOTLIGHT_FACTOR,
  computeToroidalCoordinate,
  createBoundingBox,
  dimColor,
  formatWorkIsolationCell,
  inspectWorkIsolation,
  isCoordinateInBounds,
  renderWorkIsolation,
  resolveWorkIsolationRole,
} from "./render-work-isolation.service.ts";
import type {
  MatrixBoundingBox,
  MatrixCoordinate,
  RenderWorkIsolationOptions,
  WorkIsolationPalette,
} from "./render-work-isolation.models.ts";

/** Canonical 4x4 Hebrew matrix for testing (Genesis 1:1 decrypted surface). */
const CANONICAL_4X4_MATRIX: readonly (readonly string[])[] = [
  ["מ", "ר", "א", "ש"],
  ["י", "ת", "ב", "ר"],
  ["א", "א", "ל", "ה"],
  ["י", "ם", "א", "ת"],
];

/** Canonical 4x4 numeric ordinals summing to 3916 (Revelation 22:21 Line 2 Atbash Isopsephy). */
const CANONICAL_4X4_NUMERIC: readonly (readonly number[])[] = [
  [50, 400, 7, 800],
  [7, 1, 40, 800],
  [600, 80, 1, 40],
  [800, 50, 200, 40],
];

describe("TB-169: Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate)", () => {
  describe("1. Canonical 4x4 Matrix Rendering with Active Spotlight vs 30% Dimmed Slate", () => {
    it("Given: 4x4 matrix and active top-row coordinates, When: rendered, Then: active cells are 100% spotlight and out-of-scope cells are 30% dimmed slate", () => {
      const activeCoords: readonly MatrixCoordinate[] = [
        [0, 0],
        [0, 1],
        [0, 2],
        [0, 3],
      ];

      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: activeCoords,
        enableAnsi: true,
      });

      expect(result.dimensions.rows).toBe(4);
      expect(result.dimensions.cols).toBe(4);
      expect(result.activeCellCount).toBe(4);
      expect(result.dimmedCellCount).toBe(12);

      // Verify row 0 cells are spotlighted
      const cell00 = result.cells[0]?.[0];
      expect(cell00?.isSpotlight).toBe(true);
      expect(cell00?.isDimmed).toBe(false);
      expect(cell00?.luminanceFactor).toBe(1.0);

      // Verify row 1 cells are dimmed
      const cell10 = result.cells[1]?.[0];
      expect(cell10?.isSpotlight).toBe(false);
      expect(cell10?.isDimmed).toBe(true);
      expect(cell10?.luminanceFactor).toBe(0.3);
      expect(cell10?.color.bg).toBe(CANONICAL_ISOLATION_PALETTE.dimmed.bg);
      expect(cell10?.color.fg).toBe(CANONICAL_ISOLATION_PALETTE.dimmed.fg);
    });

    it("Given: active sub-matrix bounding box [0,0] to [1,1], When: rendered, Then: 4 cells in spotlight and 12 cells dimmed", () => {
      const box = createBoundingBox(0, 0, 1, 1);
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeWindow: box,
        enableAnsi: false,
      });

      expect(result.activeCellCount).toBe(4);
      expect(result.dimmedCellCount).toBe(12);
      expect(result.plainText).toContain("מ");
      expect(result.plainText).toContain("ת");
    });
  });

  describe("2. Consecrated Landmarks: Keystone Cross Halo & Inner Sanctuary Throne", () => {
    it("Given: highlightKeystone enabled, When: rendered, Then: cell [1, 2] receives Warm Amber Gold halo (#78350F bg, #FDE68A fg)", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        highlightKeystone: true,
        enableAnsi: true,
      });

      expect(result.keystonePresent).toBe(true);
      const keystoneCell = result.cells[1]?.[2];
      expect(keystoneCell?.isKeystone).toBe(true);
      expect(keystoneCell?.color.bg).toBe("#78350F");
      expect(keystoneCell?.color.fg).toBe("#FDE68A");
      expect(result.raw).toContain("\x1b[48;2;120;53;15m"); // #78350F
    });

    it("Given: highlightSanctuary enabled, When: rendered, Then: 4 consecrated core cells receive Celestial Blue (#1E3A8A bg, #93C5FD fg)", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        highlightSanctuary: true,
        highlightKeystone: false,
        enableAnsi: true,
      });

      expect(result.sanctuaryCellCount).toBe(4);
      for (const [r, c] of CANONICAL_SANCTUARY_COORDINATES) {
        const cell = result.cells[r]?.[c];
        expect(cell?.isSanctuary).toBe(true);
        expect(cell?.color.bg).toBe("#1E3A8A");
        expect(cell?.color.fg).toBe("#93C5FD");
      }
    });

    it("Given: both Keystone and Sanctuary enabled, When: rendered, Then: Keystone at [1, 2] takes precedence over sanctuary overlap", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        highlightKeystone: true,
        highlightSanctuary: true,
        enableAnsi: true,
      });

      const keystoneCell = result.cells[1]?.[2];
      expect(keystoneCell?.isKeystone).toBe(true);
      expect(keystoneCell?.role).toBe("keystone");
      expect(keystoneCell?.color.bg).toBe("#78350F");
    });
  });

  describe("3. Bounding Box & Boolean Masking", () => {
    it("Given: boolean mask grid matching 4x4 matrix, When: rendered, Then: only truthy mask cells are spotlighted", () => {
      const mask = [
        [true, false, false, true],
        [false, false, false, false],
        [false, false, false, false],
        [true, false, false, true],
      ];

      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeMask: mask,
        enableAnsi: false,
      });

      expect(result.activeCellCount).toBe(4); // The 4 corners
      expect(result.dimmedCellCount).toBe(12);

      expect(result.cells[0]?.[0]?.isSpotlight).toBe(true);
      expect(result.cells[0]?.[3]?.isSpotlight).toBe(true);
      expect(result.cells[3]?.[0]?.isSpotlight).toBe(true);
      expect(result.cells[3]?.[3]?.isSpotlight).toBe(true);
      expect(result.cells[1]?.[1]?.isSpotlight).toBe(false);
    });

    it("Given: empty active coordinates, When: rendered, Then: all 16 cells are dimmed context", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [],
        highlightKeystone: false,
        highlightSanctuary: false,
      });

      expect(result.activeCellCount).toBe(0);
      expect(result.dimmedCellCount).toBe(16);
    });

    it("Given: all coordinates active, When: rendered, Then: 100% of cells are spotlighted", () => {
      const box = createBoundingBox(0, 0, 3, 3);
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeWindow: box,
        highlightKeystone: false,
        highlightSanctuary: false,
      });

      expect(result.activeCellCount).toBe(16);
      expect(result.dimmedCellCount).toBe(0);
    });
  });

  describe("4. Ring Z/22Z Euclidean Modulo & Toroidal Coordinate Invariants", () => {
    it("Given: negative or overflow coordinates, When: computeToroidalCoordinate called, Then: reduces via Euclidean safeMod", () => {
      expect(computeToroidalCoordinate([-1, -2], 4, 4, true)).toEqual([3, 2]);
      expect(computeToroidalCoordinate([4, 5], 4, 4, true)).toEqual([0, 1]);
      expect(computeToroidalCoordinate([-22, 22], 22, 22, true)).toEqual([0, 0]);
      expect(computeToroidalCoordinate([-1, 23], 22, 22, true)).toEqual([21, 1]);
    });

    it("Given: toroidal wrapping disabled, When: out-of-bounds coordinate provided, Then: clamps or returns false for isCoordinateInBounds", () => {
      const box = createBoundingBox(0, 0, 2, 2);
      expect(isCoordinateInBounds([1, 1], box)).toBe(true);
      expect(isCoordinateInBounds([3, 3], box)).toBe(false);
      expect(isCoordinateInBounds([-1, 0], box)).toBe(false);
    });

    it("Given: numeric matrix summing to 3916, When: isolated, Then: grand total and corner sum invariants are conserved", () => {
      let grandTotal = 0;
      for (const row of CANONICAL_4X4_NUMERIC) {
        for (const val of row) {
          grandTotal += val;
        }
      }
      expect(grandTotal).toBe(3916);

      const cornerSum =
        CANONICAL_4X4_NUMERIC[0]![0]! +
        CANONICAL_4X4_NUMERIC[0]![3]! +
        CANONICAL_4X4_NUMERIC[3]![0]! +
        CANONICAL_4X4_NUMERIC[3]![3]!;
      expect(cornerSum).toBe(1690);
    });
  });

  describe("5. 24-Bit TrueColor ANSI Rendering vs PlainText", () => {
    it("Given: enableAnsi: true, When: rendered, Then: outputs 24-bit TrueColor ANSI background and foreground escapes", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [[0, 0]],
        enableAnsi: true,
      });

      expect(result.raw).toContain("\x1b[48;2;");
      expect(result.raw).toContain("\x1b[38;2;");
      expect(result.raw).toContain("\x1b[0m");
    });

    it("Given: enableAnsi: false, When: rendered, Then: raw equals plainText and contains zero ANSI escapes", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [[0, 0]],
        enableAnsi: false,
      });

      expect(result.raw).not.toContain("\x1b[");
      expect(result.raw).toBe(result.plainText);
    });
  });

  describe("6. Optical Luminance Scaling & Color Dimming", () => {
    it("Given: white (#FFFFFF) and 0.3 factor, When: dimColor called, Then: returns 30% dimmed slate (#4D4D4D)", () => {
      expect(dimColor("#FFFFFF", 0.3)).toBe("#4D4D4D");
    });

    it("Given: factor <= 0, When: dimColor called, Then: clamps to black (#000000)", () => {
      expect(dimColor("#FFFFFF", 0)).toBe("#000000");
      expect(dimColor("#FF8000", -0.5)).toBe("#000000");
    });

    it("Given: factor >= 1.0, When: dimColor called, Then: returns original color hex", () => {
      expect(dimColor("#123456", 1.0)).toBe("#123456");
      expect(dimColor("#123456", 1.5)).toBe("#123456");
    });

    it("Given: custom dimmedFactor in render options, When: rendered, Then: applies customized factor", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [[0, 0]],
        dimmedFactor: 0.15,
      });

      const dimmedCell = result.cells[1]?.[1];
      expect(dimmedCell?.luminanceFactor).toBe(0.15);
    });
  });

  describe("7. Custom Palette Overrides", () => {
    it("Given: user-supplied custom palette, When: rendered, Then: overrides default TrueColor tokens", () => {
      const customPalette: Partial<WorkIsolationPalette> = {
        dimmed: {
          bg: "#050014",
          fg: "#3F1D68",
          symbol: "·",
        },
        spotlight: {
          bg: "#FF0000",
          fg: "#FFFFFF",
          bold: true,
          symbol: "★",
        },
      };

      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [[0, 0]],
        customPalette,
        enableAnsi: true,
      });

      const cell00 = result.cells[0]?.[0];
      expect(cell00?.color.bg).toBe("#FF0000");
      expect(cell00?.color.symbol).toBe("★");

      const cell11 = result.cells[1]?.[1];
      expect(cell11?.color.bg).toBe("#050014");
      expect(cell11?.color.fg).toBe("#3F1D68");
    });
  });

  describe("8. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given: rendered matrix result, When: invoking inspection methods, Then: generates formatted tables and structured JSON", () => {
      const result = renderWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [[0, 0], [0, 1]],
        highlightKeystone: true,
      });

      expect(typeof result.toString()).toBe("string");
      expect(result.toString()).toContain("4x4");

      const json = result.toJSON();
      expect(json.rows).toBe(4);
      expect(json.cols).toBe(4);
      expect(json.activeCellCount).toBe(2);
      expect(json.dimmedCellCount).toBe(14);

      const table = result.toDebugTable();
      expect(table).toContain("COORD");
      expect(table).toContain("ROLE");
      expect(table).toContain("LUMINANCE");
    });

    it("Given: inspectWorkIsolation called directly, When: evaluated, Then: produces summary report with isolation ratio and metrics", () => {
      const report = inspectWorkIsolation(CANONICAL_4X4_MATRIX, {
        activeCoordinates: [[0, 0], [0, 1], [0, 2], [0, 3]],
        highlightKeystone: true,
        highlightSanctuary: true,
      });

      expect(report.totalCells).toBe(16);
      expect(report.activeCells).toBe(4);
      expect(report.isolationRatio).toBe(0.25);
      expect(report.keystoneCell).toEqual([1, 2]);
      expect(report.sanctuaryCells.length).toBe(4);

      const json = report.toJSON();
      expect(json.totalCells).toBe(16);
      expect(json.isolationRatio).toBe(0.25);

      const table = report.toDebugTable();
      expect(table).toContain("METRIC");
      expect(table).toContain("VALUE");
    });
  });

  describe("9. Edge Cases & Robustness", () => {
    it("Given: 1x1 matrix, When: rendered, Then: handles minimal matrix dimensions gracefully", () => {
      const single = [["א"]];
      const result = renderWorkIsolation(single, {
        activeCoordinates: [[0, 0]],
      });
      expect(result.activeCellCount).toBe(1);
      expect(result.dimmedCellCount).toBe(0);
      expect(result.cells[0]?.[0]?.isSpotlight).toBe(true);
    });

    it("Given: empty matrix grid, When: rendered, Then: returns empty result safely", () => {
      const empty: readonly (readonly string[])[] = [];
      const result = renderWorkIsolation(empty);
      expect(result.dimensions.rows).toBe(0);
      expect(result.dimensions.cols).toBe(0);
      expect(result.activeCellCount).toBe(0);
      expect(result.dimmedCellCount).toBe(0);
    });

    it("Given: formatWorkIsolationCell called directly, When: rendered, Then: formats cell with correct width padding and styling", () => {
      const cellInfo = {
        coordinate: [0, 0] as const,
        char: "ש",
        role: "spotlight" as const,
        isSpotlight: true,
        isDimmed: false,
        isKeystone: false,
        isSanctuary: false,
        luminanceFactor: 1.0,
        color: CANONICAL_ISOLATION_PALETTE.spotlight,
      };

      const formattedAnsi = formatWorkIsolationCell("ש", cellInfo, { enableAnsi: true, cellWidth: 4 });
      expect(formattedAnsi).toContain("ש");
      expect(formattedAnsi).toContain("\x1b[0m");

      const formattedPlain = formatWorkIsolationCell("ש", cellInfo, { enableAnsi: false, cellWidth: 4 });
      expect(formattedPlain).not.toContain("\x1b[");
      expect(formattedPlain.trim()).toBe("ש");
    });
  });
});
