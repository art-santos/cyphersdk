/**
 * @file jefferson-spindle.spec.ts
 * @description Outside-In BDD Behavioral Specification for TB-171:
 * Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands.
 *
 * Curry-Howard Role: The Empirical Proofs
 * Step 35: M-94 Spindle Axle Optics in 50-Step Deciphering Lifecycle
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CANONICAL_JEFFERSON_PALETTE,
  CANONICAL_SPINDLE_DISKS_22,
  DEFAULT_CIPHER_OFFSET,
  DEFAULT_GUIDE_ROW,
  DEFAULT_SPINDLE_LENGTH,
  alignDisksToPlaintext,
  createJeffersonSpindle,
  getDiskRimCharacter,
  inspectJeffersonSpindle,
  renderJeffersonSpindle,
} from "./jefferson-spindle.service.ts";
import type {
  JeffersonSpindleOptions,
  JeffersonSpindlePalette,
} from "./jefferson-spindle.models.ts";
import {
  JeffersonSpindleOptionsSchema,
  JeffersonSpindlePaletteSchema,
} from "./jefferson-spindle.schema.ts";
import { HEBREW_ALPHABET_22 } from "./square-radial-wheel.service.ts";

describe("TB-171: Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands", () => {
  describe("1. Canonical Spindle Axle Geometry & Euclidean Ring Invariants", () => {
    it("Given: default configuration, When: instantiated, Then: maintains canonical spindle defaults of length 10, offset 3, and Ring Z/22Z", () => {
      const spindle = createJeffersonSpindle();
      expect(spindle.spindleLength).toBe(DEFAULT_SPINDLE_LENGTH);
      expect(spindle.offset).toBe(DEFAULT_CIPHER_OFFSET);
      expect(spindle.alphabetSize).toBe(22);
      expect(spindle.guideRow).toBe(DEFAULT_GUIDE_ROW);
      expect(spindle.cipherRow).toBe((DEFAULT_GUIDE_ROW + DEFAULT_CIPHER_OFFSET) % 22);
      expect(spindle.diskOrder).toHaveLength(DEFAULT_SPINDLE_LENGTH);
    });

    it("Given: negative rotational offset, When: evaluated, Then: normalizes via Euclidean reduction ((n % 22) + 22) % 22", () => {
      const spindleNeg = createJeffersonSpindle({ offset: -1 });
      expect(spindleNeg.offset).toBe(21);
      expect(spindleNeg.cipherRow).toBe(21);

      const spindleLargeNeg = createJeffersonSpindle({ offset: -47 });
      // -47 mod 22: -47 = -3*22 + 19 => 19
      expect(spindleLargeNeg.offset).toBe(19);

      const spindleLargePos = createJeffersonSpindle({ offset: 45 });
      // 45 mod 22: 1
      expect(spindleLargePos.offset).toBe(1);
    });

    it("Given: canonical disk bank, When: inspected, Then: contains at least 10 distinct valid permutations of Ring Z/22Z", () => {
      expect(CANONICAL_SPINDLE_DISKS_22.length).toBeGreaterThanOrEqual(10);
      for (const disk of CANONICAL_SPINDLE_DISKS_22) {
        expect(disk).toHaveLength(22);
        // Each disk must be a bijection (permutation) of unique characters
        const uniqueChars = new Set(disk);
        expect(uniqueChars.size).toBe(22);
      }
    });

    it("Given: custom alphabet and custom disk order, When: instantiated, Then: preserves assigned disk mapping and alphabet order", () => {
      const customOrder = [4, 3, 2, 1, 0];
      const spindle = createJeffersonSpindle({
        diskOrder: customOrder,
      });
      expect(spindle.spindleLength).toBe(5);
      expect(spindle.diskOrder).toEqual(customOrder);
    });
  });

  describe("2. Cyan and Magenta Band TrueColor Styling Invariants", () => {
    it("Given: canonical palette, When: checked, Then: provides Vivid Electric Cyan for Guide Plain and Vivid Magenta for Cipher Offset", () => {
      expect(CANONICAL_JEFFERSON_PALETTE.guidePlain.bg).toBe("#082F49");
      expect(CANONICAL_JEFFERSON_PALETTE.guidePlain.fg).toBe("#38BDF8");
      expect(CANONICAL_JEFFERSON_PALETTE.guidePlain.bold).toBe(true);

      expect(CANONICAL_JEFFERSON_PALETTE.cipherOffset.bg).toBe("#4A044E");
      expect(CANONICAL_JEFFERSON_PALETTE.cipherOffset.fg).toBe("#F472B6");
      expect(CANONICAL_JEFFERSON_PALETTE.cipherOffset.bold).toBe(true);

      expect(CANONICAL_JEFFERSON_PALETTE.ambientRow.bg).toBe("#0F172A");
      expect(CANONICAL_JEFFERSON_PALETTE.ambientRow.fg).toBe("#94A3B8");
    });

    it("Given: rendered cylinder with ANSI enabled, When: rows evaluated, Then: guide row contains Cyan ANSI codes and cipher row contains Magenta ANSI codes", () => {
      const rendered = renderJeffersonSpindle({
        offset: 3,
        guideRow: 0,
        enableAnsi: true,
      });

      // Guide line (row 0) should have cyan band
      const guideRowInfo = rendered.rows.find((r) => r.isGuideRow);
      expect(guideRowInfo).toBeDefined();
      expect(guideRowInfo?.bandRole).toBe("plain-cyan");

      // Cipher line (row 3) should have magenta band
      const cipherRowInfo = rendered.rows.find((r) => r.isCipherRow);
      expect(cipherRowInfo).toBeDefined();
      expect(cipherRowInfo?.bandRole).toBe("cipher-magenta");

      // Raw ANSI text must include TrueColor escape codes for Cyan (rgb of #38BDF8 is 56, 189, 248)
      expect(rendered.raw).toContain("38;2;56;189;248");
      // Raw ANSI text must include TrueColor escape codes for Magenta (rgb of #F472B6 is 244, 114, 182)
      expect(rendered.raw).toContain("38;2;244;114;182");
    });

    it("Given: rendered cylinder with ANSI disabled, When: plain text checked, Then: contains zero ANSI escape sequences", () => {
      const rendered = renderJeffersonSpindle({
        offset: 4,
        enableAnsi: false,
      });
      expect(rendered.plainText).not.toContain("\x1b[");
      expect(rendered.raw).not.toContain("\x1b[");
    });

    it("Given: custom palette overrides, When: rendered, Then: merges custom overrides with defaults", () => {
      const customPalette: Partial<JeffersonSpindlePalette> = {
        guidePlain: { bg: "#003366", fg: "#00FFFF", bold: true },
      };
      const rendered = renderJeffersonSpindle({
        customPalette,
        enableAnsi: true,
      });
      expect(rendered.options.customPalette?.guidePlain?.fg).toBe("#00FFFF");
      // 00FFFF is 0, 255, 255
      expect(rendered.raw).toContain("38;2;0;255;255");
    });
  });

  describe("3. Plaintext Alignment & Rotational Cipher Output", () => {
    it("Given: target plaintext word, When: aligned across spindle disks, Then: plain guide line reads target word exactly", () => {
      const plaintext = "בראשית";
      const spindle = createJeffersonSpindle({
        plaintext,
        offset: 5,
        diskOrder: [0, 1, 2, 3, 4, 5],
      });

      expect(spindle.plainString).toBe("בראשית");
      expect(spindle.spindleLength).toBe(6);

      const rendered = spindle.render();
      expect(rendered.plainString).toBe("בראשית");
      const guideRow = rendered.rows.find((r) => r.isGuideRow);
      expect(guideRow?.chars.join("")).toBe("בראשית");
    });

    it("Given: aligned plaintext and offset delta, When: reading cipher row, Then: cipher text corresponds to rim rotation (p + delta) mod 22", () => {
      const plaintext = "שלום";
      const offset = 4;
      const spindle = createJeffersonSpindle({
        plaintext,
        offset,
        diskOrder: [0, 1, 2, 3],
      });

      const rendered = spindle.render();
      const cipherRow = rendered.rows.find((r) => r.isCipherRow);
      expect(cipherRow).toBeDefined();
      expect(rendered.cipherString).toBe(cipherRow!.chars.join(""));
      expect(rendered.cipherString.length).toBe(4);

      // Verify each character matches the physical disk rim at rotation + offset
      for (let i = 0; i < 4; i++) {
        const diskIdx = spindle.diskOrder[i]!;
        const disk = CANONICAL_SPINDLE_DISKS_22[diskIdx]!;
        const rot = spindle.rotations[i]!;
        const expectedChar = getDiskRimCharacter(disk, rot, offset);
        expect(cipherRow!.chars[i]).toBe(expectedChar);
      }
    });

    it("Given: alignment helper function, When: aligning across disks, Then: returns minimal non-negative rotations in [0, 21]", () => {
      const disks = CANONICAL_SPINDLE_DISKS_22.slice(0, 3);
      const target = "אבג";
      const rotations = alignDisksToPlaintext(disks, target, 0);
      expect(rotations).toHaveLength(3);
      for (let i = 0; i < 3; i++) {
        const disk = disks[i]!;
        const rot = rotations[i]!;
        expect(rot).toBeGreaterThanOrEqual(0);
        expect(rot).toBeLessThan(22);
        expect(getDiskRimCharacter(disk, rot, 0)).toBe(target[i]!);
      }
    });
  });

  describe("4. Dynamic Rotor Stepping & Axle Operations", () => {
    it("Given: active spindle cipher, When: stepping offset by delta, Then: returns fresh immutable instance with updated cipher row", () => {
      const initial = createJeffersonSpindle({ offset: 3 });
      const stepped = initial.stepOffset(5);

      expect(initial.offset).toBe(3);
      expect(stepped.offset).toBe(8);
      expect(stepped.cipherRow).toBe((stepped.guideRow + 8) % 22);

      const steppedBack = stepped.stepOffset(-10);
      // 8 - 10 = -2 => 20
      expect(steppedBack.offset).toBe(20);
    });

    it("Given: active spindle cipher, When: rotating single disk, Then: only that disk rotation changes", () => {
      const initial = createJeffersonSpindle({
        rotations: [0, 0, 0, 0],
        diskOrder: [0, 1, 2, 3],
      });
      const rotated = initial.rotateDisk(2, 7);

      expect(initial.rotations).toEqual([0, 0, 0, 0]);
      expect(rotated.rotations).toEqual([0, 0, 7, 0]);
    });

    it("Given: active spindle cipher, When: setting new disk order, Then: preserves immutability and mounts new disks", () => {
      const initial = createJeffersonSpindle({ diskOrder: [0, 1, 2] });
      const reordered = initial.setDiskOrder([2, 0, 1]);

      expect(initial.diskOrder).toEqual([0, 1, 2]);
      expect(reordered.diskOrder).toEqual([2, 0, 1]);
      expect(reordered.spindleLength).toBe(3);
    });
  });

  describe("5. Effect Schema Validation (The I/O Propositions)", () => {
    it("Given: valid configuration object, When: parsed with JeffersonSpindleOptionsSchema, Then: succeeds cleanly", () => {
      const validConfig: JeffersonSpindleOptions = {
        offset: 3,
        guideRow: 0,
        visibleRows: 7,
        enableAnsi: true,
        cellWidth: 4,
        showAxle: true,
        showDiskIndices: true,
      };
      const decoded = Schema.decodeSync(JeffersonSpindleOptionsSchema)(validConfig);
      expect(decoded.offset).toBe(3);
      expect(decoded.visibleRows).toBe(7);
    });

    it("Given: invalid negative visibleRows or invalid hex color, When: parsed with schemas, Then: throws validation errors", () => {
      expect(() => {
        Schema.decodeSync(JeffersonSpindleOptionsSchema)({
          visibleRows: -5,
        });
      }).toThrow();

      expect(() => {
        Schema.decodeSync(JeffersonSpindlePaletteSchema)({
          guidePlain: { bg: "not-a-hex", fg: "#38BDF8" },
        } as unknown as JeffersonSpindlePalette);
      }).toThrow();
    });
  });

  describe("6. DevEx Inspection & Terminal Projection Formats", () => {
    it("Given: rendered spindle output, When: inspected via DevEx methods, Then: toString, toJSON, and toDebugTable produce rich outputs", () => {
      const rendered = renderJeffersonSpindle({
        plaintext: "ירושלם",
        offset: 3,
        diskOrder: [0, 1, 2, 3, 4, 5],
        visibleRows: 5,
      });

      // toString()
      const str = rendered.toString();
      expect(str).toContain("JeffersonSpindle");
      expect(str).toContain("PLAIN");
      expect(str).toContain("CIPHER");

      // toJSON()
      const json = rendered.toJSON();
      expect(json.spindleLength).toBe(6);
      expect(json.offset).toBe(3);
      expect(json.plainString).toBe("ירושלם");
      expect(json.cipherString).toBeDefined();
      expect(Array.isArray(json.rows)).toBe(true);

      // toDebugTable()
      const table = rendered.toDebugTable();
      expect(table).toContain("+");
      expect(table).toContain("ROW");
      expect(table).toContain("OFFSET");
      expect(table).toContain("ROLE");
      expect(table).toContain("CHARS");
    });

    it("Given: inspectJeffersonSpindle function, When: called, Then: returns high-level diagnostic report", () => {
      const report = inspectJeffersonSpindle({
        plaintext: "מנצפך",
        offset: 7,
      });

      expect(report.spindleLength).toBe(5);
      expect(report.offset).toBe(7);
      expect(report.plainString).toBe("מנצפך");
      expect(report.alphabetSize).toBe(22);

      const table = report.toDebugTable();
      expect(table).toContain("SPINDLE LENGTH");
      expect(table).toContain("CIPHER OFFSET");
      expect(table).toContain("PLAIN STRING");

      const json = report.toJSON();
      expect(json.offset).toBe(7);
      expect(json.plainString).toBe("מנצפך");
    });

    it("Given: horizontal spindle rendering with showAxle true, When: rendered, Then: includes visual axle collar and shaft elements", () => {
      const rendered = renderJeffersonSpindle({
        plaintext: "שלום",
        showAxle: true,
        enableAnsi: false,
      });

      // Contains axle bearings or shaft markers
      expect(rendered.plainText).toMatch(/[═=━]/);
      expect(rendered.plainText).toContain("AXLE");
    });
  });
});
