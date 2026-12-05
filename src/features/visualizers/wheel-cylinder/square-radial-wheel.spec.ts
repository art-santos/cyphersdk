/**
 * @file square-radial-wheel.spec.ts
 * @description Outside-In BDD Behavioral Specification for TB-170:
 * Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter).
 *
 * Curry-Howard Role: The Empirical Proofs
 * Step 35: Rotor Machine Dial Geometry in 50-Step Deciphering Lifecycle
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CANONICAL_PERIMETER_COORDINATES,
  CANONICAL_RADIAL_PALETTE,
  CORNER_SECTOR_INDICES,
  DEFAULT_ACTIVE_CONTACT_SECTOR,
  HEBREW_ALPHABET_22,
  WHEEL_COLS,
  WHEEL_INTERIOR_CELLS,
  WHEEL_INTERIOR_COLS,
  WHEEL_INTERIOR_ROWS,
  WHEEL_PERIMETER_CELLS,
  WHEEL_ROWS,
  WHEEL_TOTAL_CELLS,
  createSquareRadialWheel,
  getCoordinateSector,
  getSectorCoordinate,
  inspectSquareRadialWheel,
  isCornerSector,
  isInteriorCore,
  isPerimeterCoordinate,
  renderSquareRadialWheel,
} from "./square-radial-wheel.service.ts";
import type {
  MatrixCoordinate,
  SquareRadialWheelOptions,
  SquareRadialWheelPalette,
} from "./square-radial-wheel.models.ts";
import {
  SquareRadialWheelOptionsSchema,
  SquareRadialWheelPaletteSchema,
} from "./square-radial-wheel.schema.ts";

describe("TB-170: Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter)", () => {
  describe("1. Canonical Perimeter Geometry & Topological Invariants", () => {
    it("Given: 5x8 matrix grid, When: geometric bounds evaluated, Then: satisfies 2(R+C)-4 = 22 perimeter and 3x6 = 18 interior hub cells", () => {
      expect(WHEEL_ROWS).toBe(5);
      expect(WHEEL_COLS).toBe(8);
      expect(WHEEL_TOTAL_CELLS).toBe(40);
      expect(WHEEL_PERIMETER_CELLS).toBe(22);
      expect(WHEEL_INTERIOR_ROWS).toBe(3);
      expect(WHEEL_INTERIOR_COLS).toBe(6);
      expect(WHEEL_INTERIOR_CELLS).toBe(18);
      expect(WHEEL_PERIMETER_CELLS + WHEEL_INTERIOR_CELLS).toBe(WHEEL_TOTAL_CELLS);
    });

    it("Given: canonical perimeter coordinates, When: inspected, Then: has exactly 22 coordinates forming a clockwise closed loop", () => {
      expect(CANONICAL_PERIMETER_COORDINATES).toHaveLength(22);

      // North edge (8 cells): row 0, cols 0..7
      for (let c = 0; c < 8; c++) {
        expect(CANONICAL_PERIMETER_COORDINATES[c]).toEqual([0, c]);
      }

      // East edge (3 cells): rows 1..3, col 7
      expect(CANONICAL_PERIMETER_COORDINATES[8]).toEqual([1, 7]);
      expect(CANONICAL_PERIMETER_COORDINATES[9]).toEqual([2, 7]);
      expect(CANONICAL_PERIMETER_COORDINATES[10]).toEqual([3, 7]);

      // South edge (8 cells): row 4, cols 7..0
      expect(CANONICAL_PERIMETER_COORDINATES[11]).toEqual([4, 7]);
      expect(CANONICAL_PERIMETER_COORDINATES[12]).toEqual([4, 6]);
      expect(CANONICAL_PERIMETER_COORDINATES[13]).toEqual([4, 5]);
      expect(CANONICAL_PERIMETER_COORDINATES[14]).toEqual([4, 4]);
      expect(CANONICAL_PERIMETER_COORDINATES[15]).toEqual([4, 3]);
      expect(CANONICAL_PERIMETER_COORDINATES[16]).toEqual([4, 2]);
      expect(CANONICAL_PERIMETER_COORDINATES[17]).toEqual([4, 1]);
      expect(CANONICAL_PERIMETER_COORDINATES[18]).toEqual([4, 0]);

      // West edge (3 cells): rows 3..1, col 0
      expect(CANONICAL_PERIMETER_COORDINATES[19]).toEqual([3, 0]);
      expect(CANONICAL_PERIMETER_COORDINATES[20]).toEqual([2, 0]);
      expect(CANONICAL_PERIMETER_COORDINATES[21]).toEqual([1, 0]);
    });

    it("Given: 4 geometric corners of 5x8 rectangle, When: evaluated, Then: correspond to sector indices 0, 7, 11, 18", () => {
      expect(CORNER_SECTOR_INDICES).toEqual([0, 7, 11, 18]);
      expect(isCornerSector(0)).toBe(true);
      expect(isCornerSector(7)).toBe(true);
      expect(isCornerSector(11)).toBe(true);
      expect(isCornerSector(18)).toBe(true);
      expect(isCornerSector(1)).toBe(false);
      expect(isCornerSector(5)).toBe(false);
    });

    it("Given: coordinate lookups, When: bijectively tested, Then: perimeter coords map to sector indices and interior coords return null", () => {
      expect(getCoordinateSector(0, 0)).toBe(0);
      expect(getCoordinateSector(0, 7)).toBe(7);
      expect(getCoordinateSector(1, 7)).toBe(8);
      expect(getCoordinateSector(4, 7)).toBe(11);
      expect(getCoordinateSector(4, 0)).toBe(18);
      expect(getCoordinateSector(1, 0)).toBe(21);

      // Interior cells return null
      expect(getCoordinateSector(1, 1)).toBeNull();
      expect(getCoordinateSector(2, 4)).toBeNull();
      expect(getCoordinateSector(3, 6)).toBeNull();

      // Reverse lookup
      expect(getSectorCoordinate(0)).toEqual([0, 0]);
      expect(getSectorCoordinate(7)).toEqual([0, 7]);
      expect(getSectorCoordinate(11)).toEqual([4, 7]);
      expect(getSectorCoordinate(18)).toEqual([4, 0]);
    });

    it("Given: interior vs perimeter predicates, When: coordinates tested, Then: correctly classifies boundary vs spindle axle bore", () => {
      expect(isPerimeterCoordinate(0, 3)).toBe(true);
      expect(isPerimeterCoordinate(2, 7)).toBe(true);
      expect(isInteriorCore(2, 3)).toBe(true);
      expect(isInteriorCore(0, 0)).toBe(false);
      expect(isPerimeterCoordinate(2, 3)).toBe(false);
    });
  });

  describe("2. Euclidean Ring Z/22Z Stepping Dynamics & Modulo Bounds", () => {
    it("Given: offset = 0 (home position), When: wheel created, Then: sector i displays letter i of Hebrew alphabet", () => {
      const wheel = createSquareRadialWheel({ offset: 0 });
      expect(wheel.offset).toBe(0);

      const sectors = wheel.sectors;
      expect(sectors).toHaveLength(22);
      expect(sectors[0]?.char).toBe("א");
      expect(sectors[1]?.char).toBe("ב");
      expect(sectors[21]?.char).toBe("ת");
      expect(sectors[0]?.ordinal).toBe(0);
      expect(sectors[21]?.ordinal).toBe(21);
    });

    it("Given: offset = 1 (clockwise 1-step), When: wheel created, Then: letters advance clockwise by 1 sector", () => {
      const wheel = createSquareRadialWheel({ offset: 1 });
      expect(wheel.offset).toBe(1);

      // Letter 'א' (ordinal 0) moved to sector 1
      expect(wheel.sectors[1]?.char).toBe("א");
      expect(wheel.sectors[1]?.ordinal).toBe(0);

      // Sector 0 now contains 'ת' (ordinal 21) which wrapped from sector 21
      expect(wheel.sectors[0]?.char).toBe("ת");
      expect(wheel.sectors[0]?.ordinal).toBe(21);

      // Sector 2 contains 'ב'
      expect(wheel.sectors[2]?.char).toBe("ב");
    });

    it("Given: negative offset -1, When: reduced via Euclidean modulo, Then: equals canonical residue 21", () => {
      const wheel = createSquareRadialWheel({ offset: -1 });
      expect(wheel.offset).toBe(21);

      // Equivalent to shifting 21 steps clockwise, or 1 step counter-clockwise
      // Letter 'א' (ordinal 0) is at sector 21
      expect(wheel.sectors[21]?.char).toBe("א");
      // Sector 0 contains 'ב' (ordinal 1)
      expect(wheel.sectors[0]?.char).toBe("ב");
    });

    it("Given: negative offsets -22, -23, -44, When: created, Then: safe Euclidean reduction strictly enforces [0, 21] residue", () => {
      const wheelNeg22 = createSquareRadialWheel({ offset: -22 });
      expect(wheelNeg22.offset).toBe(0);
      expect(wheelNeg22.sectors[0]?.char).toBe("א");

      const wheelNeg23 = createSquareRadialWheel({ offset: -23 });
      expect(wheelNeg23.offset).toBe(21);
      expect(wheelNeg23.sectors[21]?.char).toBe("א");

      const wheelNeg44 = createSquareRadialWheel({ offset: -44 });
      expect(wheelNeg44.offset).toBe(0);
    });

    it("Given: positive offsets 22, 23, 45, When: created, Then: periodic wrap modulo 22 is preserved", () => {
      const wheel22 = createSquareRadialWheel({ offset: 22 });
      expect(wheel22.offset).toBe(0);

      const wheel23 = createSquareRadialWheel({ offset: 23 });
      expect(wheel23.offset).toBe(1);

      const wheel45 = createSquareRadialWheel({ offset: 45 });
      expect(wheel45.offset).toBe(1);
    });

    it("Given: any integer offset, When: evaluated, Then: all 22 letters of alphabet are conserved without duplication", () => {
      const testOffsets = [-50, -22, -1, 0, 1, 7, 21, 22, 88];
      for (const offset of testOffsets) {
        const wheel = createSquareRadialWheel({ offset });
        const chars = wheel.sectors.map((s) => s.char);
        const uniqueChars = new Set(chars);
        expect(uniqueChars.size).toBe(22);
        for (const letter of HEBREW_ALPHABET_22) {
          expect(uniqueChars.has(letter)).toBe(true);
        }
      }
    });

    it("Given: mutable stepping operations, When: step() and setOffset() called, Then: returns new immutable wheel instance", () => {
      const wheel0 = createSquareRadialWheel({ offset: 0 });
      const wheel1 = wheel0.step(1);
      const wheelNeg = wheel1.step(-2);
      const wheelReset = wheelNeg.setOffset(5);

      expect(wheel0.offset).toBe(0);
      expect(wheel1.offset).toBe(1);
      expect(wheelNeg.offset).toBe(21);
      expect(wheelReset.offset).toBe(5);
    });
  });

  describe("3. Active Read Contact & DevEx Optical Standards", () => {
    it("Given: default configuration, When: active contact evaluated, Then: defaults to sector 0 at coordinate [0, 0] with Vivid Electric Cyan fill", () => {
      const wheel = createSquareRadialWheel();
      const contact = wheel.activeContact;

      expect(contact.sector).toBe(DEFAULT_ACTIVE_CONTACT_SECTOR);
      expect(contact.coordinate).toEqual([0, 0]);
      expect(contact.char).toBe("א");
      expect(contact.ordinal).toBe(0);
      expect(contact.color.bg).toBe(CANONICAL_RADIAL_PALETTE.activeContact.bg); // #082F49
      expect(contact.color.fg).toBe(CANONICAL_RADIAL_PALETTE.activeContact.fg); // #38BDF8
    });

    it("Given: custom active contact sector 11 (bottom-right corner [4, 7]), When: evaluated, Then: contact tracks sector 11", () => {
      const wheel = createSquareRadialWheel({
        offset: 0,
        activeContactSector: 11,
      });

      const contact = wheel.activeContact;
      expect(contact.sector).toBe(11);
      expect(contact.coordinate).toEqual([4, 7]);
      expect(contact.char).toBe(HEBREW_ALPHABET_22[11]!);
      expect(contact.ordinal).toBe(11);
    });

    it("Given: stepped rotor with offset = 3, When: active contact read, Then: reads correct shifted glyph and residue", () => {
      const wheel = createSquareRadialWheel({
        offset: 3,
        activeContactSector: 0,
      });

      // At sector 0 with offset 3: letter is alphabet[safeMod22(0 - 3)] = alphabet[19] = 'ר'
      const contact = wheel.activeContact;
      expect(contact.sector).toBe(0);
      expect(contact.char).toBe(HEBREW_ALPHABET_22[19]!);
      expect(contact.ordinal).toBe(19);
    });
  });

  describe("4. 24-Bit TrueColor vs PlainText Visual Rendering", () => {
    it("Given: enableAnsi = true, When: rendered, Then: contains ANSI TrueColor escape sequences for active contact and perimeter", () => {
      const rendered = renderSquareRadialWheel({
        offset: 0,
        enableAnsi: true,
      });

      expect(rendered.raw).toContain("\x1b[38;2;");
      expect(rendered.raw).toContain("\x1b[48;2;");
      expect(rendered.raw).toContain("\x1b[0m");

      // Verify dimensions
      expect(rendered.dimensions.rows).toBe(5);
      expect(rendered.dimensions.cols).toBe(8);
      expect(rendered.cells).toHaveLength(5);
      expect(rendered.cells[0]).toHaveLength(8);
    });

    it("Given: enableAnsi = false, When: rendered, Then: plainText contains zero ANSI codes and has correct 5x8 layout", () => {
      const rendered = renderSquareRadialWheel({
        offset: 0,
        enableAnsi: false,
      });

      expect(rendered.plainText).not.toContain("\x1b[");
      const lines = rendered.plainText.trim().split("\n");
      expect(lines.length).toBeGreaterThanOrEqual(5);

      // Check perimeter characters appear in plain text
      expect(rendered.plainText).toContain("א");
      expect(rendered.plainText).toContain("ת");
    });

    it("Given: interior Spindle Axle Bore hub cells (rows 1..3, cols 1..6), When: rendered, Then: hub cells receive interior styling and symbols", () => {
      const rendered = renderSquareRadialWheel({
        offset: 0,
        hubLabel: "AXLE",
      });

      // Check cell [2, 3] is inside interior hub
      const centerCell = rendered.cells[2]?.[3];
      expect(centerCell?.isInterior).toBe(true);
      expect(centerCell?.isPerimeter).toBe(false);
      expect(centerCell?.color.bg).toBe(CANONICAL_RADIAL_PALETTE.interiorHub.bg);
    });

    it("Given: custom color palette override, When: rendered, Then: custom colors are applied to output cells", () => {
      const customPalette: Partial<SquareRadialWheelPalette> = {
        activeContact: { bg: "#10B981", fg: "#ECFDF5", bold: true },
      };

      const rendered = renderSquareRadialWheel({
        customPalette,
        enableAnsi: true,
      });

      const contactCell = rendered.cells[0]?.[0];
      expect(contactCell?.color.bg).toBe("#10B981");
      expect(contactCell?.color.fg).toBe("#ECFDF5");
    });
  });

  describe("5. DevEx Inspection Methods & Reporting", () => {
    it("Given: rendered output, When: toString(), toJSON(), toDebugTable() called, Then: returns rich inspection data", () => {
      const rendered = renderSquareRadialWheel({ offset: 0 });

      // toString()
      const str = rendered.toString();
      expect(str).toContain("SquareRadialWheel");
      expect(str).toContain("offset=0");

      // toJSON()
      const json = rendered.toJSON();
      expect(json).toBeDefined();
      expect(json["offset"]).toBe(0);
      expect(json["dimensions"]).toEqual({ rows: 5, cols: 8 });
      expect(Array.isArray(json["sectors"])).toBe(true);

      // toDebugTable()
      const table = rendered.toDebugTable();
      expect(table).toContain("SECTOR");
      expect(table).toContain("COORD");
      expect(table).toContain("GLYPH");
      expect(table).toContain("ORDINAL");
      expect(table).toContain("ROLE");
    });

    it("Given: inspectSquareRadialWheel(), When: inspected, Then: produces complete DevEx inspection report", () => {
      const report = inspectSquareRadialWheel({ offset: 5 });

      expect(report.offset).toBe(5);
      expect(report.activeSector).toBe(0);
      expect(report.activeGlyph).toBe(HEBREW_ALPHABET_22[safeMod22(0 - 5)]!);
      expect(report.perimeterCells).toBe(22);
      expect(report.interiorCells).toBe(18);
      expect(report.totalCells).toBe(40);

      expect(report.toString()).toContain("SquareRadialWheelInspection");
      expect(report.toJSON()).toHaveProperty("offset", 5);
      expect(report.toDebugTable()).toContain("PROPERTY");
    });
  });

  describe("6. Effect Schema Validation", () => {
    it("Given: valid options, When: decoded via SquareRadialWheelOptionsSchema, Then: validates successfully with defaults", () => {
      const valid = {
        offset: 3,
        activeContactSector: 0,
        enableAnsi: true,
        cellWidth: 3,
      };

      const decoded = Schema.decodeUnknownSync(SquareRadialWheelOptionsSchema)(valid);
      expect(decoded.offset).toBe(3);
      expect(decoded.activeContactSector).toBe(0);
      expect(decoded.enableAnsi).toBe(true);
    });

    it("Given: invalid sector index or negative cellWidth, When: decoded, Then: throws schema parse error", () => {
      const invalidSector = {
        activeContactSector: 25, // must be 0..21
      };

      expect(() =>
        Schema.decodeUnknownSync(SquareRadialWheelOptionsSchema)(invalidSector)
      ).toThrow();

      const invalidColor = {
        customPalette: {
          activeContact: { bg: "not-a-hex", fg: "#FFFFFF" },
        },
      };

      expect(() =>
        Schema.decodeUnknownSync(SquareRadialWheelOptionsSchema)(invalidColor)
      ).toThrow();
    });
  });
});

/** Helper for Euclidean safe reduction in tests */
function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}
