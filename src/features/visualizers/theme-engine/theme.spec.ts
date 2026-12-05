/**
 * @file theme.spec.ts
 * @description The Empirical Proofs: Exhaustive Outside-In BDD behavioral specification
 * for the 24-Bit TrueColor Hex Parser & ANSI-Safe Width Padding Formatter (TB-166).
 *
 * Covers:
 * 1. 24-Bit TrueColor Hex Parsing (6-digit, 3-digit shorthand, hash prefix tolerance)
 * 2. ANSI 24-Bit TrueColor Foreground & Background Escape Sequences
 * 3. Visible Width Calculations (stripping escape codes)
 * 4. ANSI-Safe Width Padding (left, right, center, truncation, custom pad character)
 * 5. Optical Luminance, Dimming & Interpolation Calculations
 * 6. Ring Z/22Z Modular Palette Conservation & Negative Residue Reductions
 * 7. Effect Schema Propositions & Boundary Validations
 * 8. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable())
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  ANSI_RESET,
  CANONICAL_Z22_PALETTE,
  calculateContrastRatio,
  calculateLuminance,
  dimColor,
  formatTrueColorBg,
  formatTrueColorFg,
  hexToRgb,
  inspectThemeColor,
  interpolateColor,
  mod22PaletteColor,
  padAnsi,
  padCenterAnsi,
  padLeftAnsi,
  padRightAnsi,
  parseHexColor,
  rgbToHex,
  stripAnsi,
  styleAnsi,
  visibleWidth,
} from "./theme.service.ts";
import {
  AnsiPaddingOptionsSchema,
  AnsiStyleOptionsSchema,
  HexColorSchema,
  RgbChannelSchema,
  RgbColorRecordSchema,
  RgbColorTupleSchema,
  ThemePaletteSchema,
} from "./theme.schema.ts";

describe("TB-166: 24-Bit TrueColor Hex Parser & ANSI-Safe Width Padding Formatter", () => {
  describe("1. 24-Bit TrueColor Hex Parser", () => {
    it("Given: standard 6-digit hex '#2A9D8F', When: parsed via parseHexColor, Then: returns immutable RGB channels", () => {
      const rgb = parseHexColor("#2A9D8F");
      expect(rgb[0]).toBe(0x2a);
      expect(rgb[1]).toBe(0x9d);
      expect(rgb[2]).toBe(0x8f);
      expect(rgb.r).toBe(42);
      expect(rgb.g).toBe(157);
      expect(rgb.b).toBe(143);
      expect(Object.isFrozen(rgb)).toBe(true);
    });

    it("Given: 6-digit hex without leading hash 'E76F51', When: parsed, Then: parses identically", () => {
      const rgb = parseHexColor("E76F51");
      expect(rgb.r).toBe(231);
      expect(rgb.g).toBe(111);
      expect(rgb.b).toBe(81);
    });

    it("Given: 3-digit shorthand hex '#F5A', When: parsed, Then: expands to duplicate hex nibbles (#FF55AA)", () => {
      const rgb = parseHexColor("#F5A");
      expect(rgb.r).toBe(0xff);
      expect(rgb.g).toBe(0x55);
      expect(rgb.b).toBe(0xaa);
      expect(rgb[0]).toBe(255);
      expect(rgb[1]).toBe(85);
      expect(rgb[2]).toBe(170);
    });

    it("Given: 3-digit shorthand hex without hash '0F8', When: parsed, Then: expands to #00FF88", () => {
      const rgb = parseHexColor("0F8");
      expect(rgb.r).toBe(0);
      expect(rgb.g).toBe(255);
      expect(rgb.b).toBe(136);
    });

    it("Given: boundary black and white hex codes, When: parsed, Then: extracts exact extrema [0, 0, 0] and [255, 255, 255]", () => {
      const black = parseHexColor("#000000");
      expect(black.r).toBe(0);
      expect(black.g).toBe(0);
      expect(black.b).toBe(0);

      const white = parseHexColor("#ffffff");
      expect(white.r).toBe(255);
      expect(white.g).toBe(255);
      expect(white.b).toBe(255);
    });

    it("Given: invalid hex strings, When: parsed, Then: throws descriptive RangeError or TypeError", () => {
      expect(() => parseHexColor("")).toThrow(RangeError);
      expect(() => parseHexColor("#12")).toThrow(RangeError);
      expect(() => parseHexColor("#1234")).toThrow(RangeError);
      expect(() => parseHexColor("#1234567")).toThrow(RangeError);
      expect(() => parseHexColor("#XYZ123")).toThrow(RangeError);
      expect(() => parseHexColor(null as unknown as string)).toThrow(TypeError);
      expect(() => parseHexColor(undefined as unknown as string)).toThrow(TypeError);
    });

    it("Given: hexToRgb alias, When: called, Then: behaves identically to parseHexColor", () => {
      const rgb1 = hexToRgb("#3A86FF");
      const rgb2 = parseHexColor("#3A86FF");
      expect(rgb1.r).toBe(rgb2.r);
      expect(rgb1.g).toBe(rgb2.g);
      expect(rgb1.b).toBe(rgb2.b);
    });

    it("Given: RGB channel values, When: converted via rgbToHex, Then: yields uppercase 7-character hex string", () => {
      expect(rgbToHex(255, 0, 128)).toBe("#FF0080");
      expect(rgbToHex(0, 0, 0)).toBe("#000000");
      expect(rgbToHex(255, 255, 255)).toBe("#FFFFFF");
      expect(rgbToHex(-10, 300, 14.8)).toBe("#00FF0F");
    });
  });

  describe("2. ANSI 24-Bit TrueColor Formatting", () => {
    it("Given: hex color and text, When: formatTrueColorFg called, Then: outputs 38;2 escape sequence with text and reset", () => {
      const colored = formatTrueColorFg("#FF8000", "Glyph");
      expect(colored).toBe("\x1b[38;2;255;128;0mGlyph\x1b[0m");
    });

    it("Given: numeric channels, When: formatTrueColorFg called without text, Then: returns bare escape sequence prefix", () => {
      const code = formatTrueColorFg([64, 128, 255]);
      expect(code).toBe("\x1b[38;2;64;128;255m");
    });

    it("Given: color and text, When: formatTrueColorBg called, Then: outputs 48;2 background sequence with text and reset", () => {
      const colored = formatTrueColorBg("#00FF88", "Cell");
      expect(colored).toBe("\x1b[48;2;0;255;136mCell\x1b[0m");
    });

    it("Given: style options with fg, bg, bold, underline, When: styleAnsi called, Then: composes all styles and resets", () => {
      const styled = styleAnsi("Matrix", {
        color: "#E63946",
        background: "#1D3557",
        bold: true,
        underline: true,
      });

      expect(styled).toContain("\x1b[1m"); // bold
      expect(styled).toContain("\x1b[4m"); // underline
      expect(styled).toContain("\x1b[38;2;230;57;70m"); // fg
      expect(styled).toContain("\x1b[48;2;29;53;87m"); // bg
      expect(styled.endsWith(ANSI_RESET)).toBe(true);
      expect(styled).toContain("Matrix");
    });

    it("Given: empty style options, When: styleAnsi called, Then: returns text unchanged", () => {
      const plain = styleAnsi("Unchanged", {});
      expect(plain).toBe("Unchanged");
    });
  });

  describe("3. ANSI-Safe Width & Visible Character Sweep", () => {
    it("Given: plain text without escapes, When: visibleWidth called, Then: returns string length", () => {
      expect(visibleWidth("Hello World")).toBe(11);
      expect(visibleWidth("")).toBe(0);
    });

    it("Given: string heavily decorated with 24-bit TrueColor and SGR escapes, When: visibleWidth called, Then: ignores escape bytes", () => {
      const colored = formatTrueColorFg("#E76F51", "Stele") + " " + formatTrueColorBg("#264653", "Keystone");
      expect(visibleWidth(colored)).toBe(14); // "Stele Keystone" = 14 chars
    });

    it("Given: ANSI escape decorated string, When: stripAnsi called, Then: returns pure unstyled text", () => {
      const colored = formatTrueColorFg("#FF0000", "Cipher") + " " + formatTrueColorBg("#00FF00", "Matrix");
      expect(stripAnsi(colored)).toBe("Cipher Matrix");
    });
  });

  describe("4. ANSI-Safe Width Padding Formatter", () => {
    it("Given: styled string shorter than target width, When: padRightAnsi invoked, Then: adds spaces while preserving visible alignment", () => {
      const colored = formatTrueColorFg("#E9C46A", "Node");
      const padded = padRightAnsi(colored, 10);
      expect(visibleWidth(padded)).toBe(10);
      expect(padded).toBe(colored + "      "); // 4 visible chars + 6 spaces = 10
    });

    it("Given: styled string equal or longer than target width, When: padRightAnsi invoked, Then: returns string unmodified", () => {
      const colored = formatTrueColorFg("#E9C46A", "TenLetters");
      expect(padRightAnsi(colored, 10)).toBe(colored);
      expect(padRightAnsi(colored, 5)).toBe(colored);
    });

    it("Given: custom pad character, When: padRightAnsi invoked, Then: uses specified character", () => {
      const padded = padRightAnsi("Node", 8, ".");
      expect(padded).toBe("Node....");
      expect(visibleWidth(padded)).toBe(8);
    });

    it("Given: styled string, When: padLeftAnsi invoked, Then: prepends padding preserving visible width", () => {
      const colored = formatTrueColorFg("#F4A261", "123");
      const padded = padLeftAnsi(colored, 6);
      expect(visibleWidth(padded)).toBe(6);
      expect(padded).toBe("   " + colored);
    });

    it("Given: styled string, When: padCenterAnsi invoked, Then: centers text with balanced padding", () => {
      const colored = formatTrueColorFg("#2A9D8F", "Odd");
      const padded = padCenterAnsi(colored, 7);
      expect(visibleWidth(padded)).toBe(7);
      // 7 - 3 = 4 spaces total -> 2 left, 2 right
      expect(padded).toBe("  " + colored + "  ");

      const evenPadded = padCenterAnsi("Even", 7);
      expect(visibleWidth(evenPadded)).toBe(7);
      // 7 - 4 = 3 spaces -> 1 left, 2 right
      expect(evenPadded).toBe(" Even  ");
    });

    it("Given: padAnsi options object, When: invoked with alignment and truncation, Then: pads or truncates appropriately", () => {
      const leftPadded = padAnsi("Test", { width: 8, align: "left" });
      expect(leftPadded).toBe("Test    ");

      const rightPadded = padAnsi("Test", { width: 8, align: "right" });
      expect(rightPadded).toBe("    Test");

      const truncated = padAnsi("LongStringHere", { width: 8, truncate: true });
      expect(visibleWidth(truncated)).toBe(8);
      expect(truncated).toBe("LongStri");
    });
  });

  describe("5. Optical Luminance, Dimming & Interpolation", () => {
    it("Given: black, white, and primary colors, When: calculateLuminance called, Then: computes accurate ITU-R BT.709 relative luminance", () => {
      expect(calculateLuminance("#000000")).toBe(0);
      expect(calculateLuminance("#FFFFFF")).toBe(1);

      // Green has highest perceived luminance (~0.7152), Blue lowest (~0.0722)
      const lumRed = calculateLuminance("#FF0000");
      const lumGreen = calculateLuminance("#00FF00");
      const lumBlue = calculateLuminance("#0000FF");

      expect(lumRed).toBeCloseTo(0.2126, 4);
      expect(lumGreen).toBeCloseTo(0.7152, 4);
      expect(lumBlue).toBeCloseTo(0.0722, 4);
    });

    it("Given: two colors, When: calculateContrastRatio evaluated, Then: computes WCAG contrast between 1:1 and 21:1", () => {
      const contrastBW = calculateContrastRatio("#000000", "#FFFFFF");
      expect(contrastBW).toBeCloseTo(21.0, 1);

      const contrastIdentical = calculateContrastRatio("#123456", "#123456");
      expect(contrastIdentical).toBeCloseTo(1.0, 1);
    });

    it("Given: active spotlight color, When: dimColor called with 0.3 factor (TB-169 isolation), Then: darkens channels to 30%", () => {
      const dimmed = dimColor("#FFFFFF", 0.3);
      const rgb = parseHexColor(dimmed);
      expect(rgb.r).toBe(Math.round(255 * 0.3));
      expect(rgb.g).toBe(Math.round(255 * 0.3));
      expect(rgb.b).toBe(Math.round(255 * 0.3));
    });

    it("Given: start and end colors, When: interpolateColor called across [0, 1], Then: linearly interpolates RGB channels", () => {
      const start = "#000000";
      const end = "#FFFFFF";

      expect(interpolateColor(start, end, 0)).toBe("#000000");
      expect(interpolateColor(start, end, 1)).toBe("#FFFFFF");

      const mid = interpolateColor(start, end, 0.5);
      const midRgb = parseHexColor(mid);
      expect(midRgb.r).toBe(128);
      expect(midRgb.g).toBe(128);
      expect(midRgb.b).toBe(128);
    });
  });

  describe("6. Ring Z/22Z Modular Palette Conservation", () => {
    it("Given: canonical Z/22Z palette, When: verified, Then: contains exactly 22 distinct valid hex colors", () => {
      expect(CANONICAL_Z22_PALETTE.length).toBe(22);
      const uniqueColors = new Set(CANONICAL_Z22_PALETTE);
      expect(uniqueColors.size).toBe(22);

      for (const color of CANONICAL_Z22_PALETTE) {
        expect(Schema.is(HexColorSchema)(color)).toBe(true);
      }
    });

    it("Given: indices in [0, 21], When: mod22PaletteColor evaluated, Then: returns 1:1 mapped palette color", () => {
      for (let i = 0; i < 22; i++) {
        expect(mod22PaletteColor(i)).toBe(CANONICAL_Z22_PALETTE[i]!);
      }
    });

    it("Given: negative indices, When: mod22PaletteColor evaluated, Then: applies Euclidean reduction ((n % 22) + 22) % 22", () => {
      expect(mod22PaletteColor(-1)).toBe(CANONICAL_Z22_PALETTE[21]!);
      expect(mod22PaletteColor(-22)).toBe(CANONICAL_Z22_PALETTE[0]!);
      expect(mod22PaletteColor(-23)).toBe(CANONICAL_Z22_PALETTE[21]!);
      expect(mod22PaletteColor(-44)).toBe(CANONICAL_Z22_PALETTE[0]!);
    });

    it("Given: invariant grand total 3916, When: reduced via mod22PaletteColor, Then: maps to residue 0", () => {
      expect(3916 % 22).toBe(0);
      expect(mod22PaletteColor(3916)).toBe(CANONICAL_Z22_PALETTE[0]!);
      expect(mod22PaletteColor(-3916)).toBe(CANONICAL_Z22_PALETTE[0]!);
    });
  });

  describe("7. DevEx Inspection Primitives", () => {
    it("Given: valid hex color '#2A9D8F', When: inspectThemeColor called, Then: returns inspection report with toString, toJSON, toDebugTable", () => {
      const inspection = inspectThemeColor("#2A9D8F");
      expect(inspection.hex).toBe("#2A9D8F");
      expect(inspection.rgb).toEqual([42, 157, 143]);
      expect(inspection.isTrueColor).toBe(true);
      expect(inspection.luminance).toBeGreaterThan(0);
      expect(inspection.ansiFg).toContain("\x1b[38;2;42;157;143m");
      expect(inspection.ansiBg).toContain("\x1b[48;2;42;157;143m");

      const str = inspection.toString();
      expect(str).toContain("ThemeColor[#2A9D8F]");

      const json = inspection.toJSON();
      expect(json.hex).toBe("#2A9D8F");
      expect(json.rgb).toEqual([42, 157, 143]);
      expect(json.isTrueColor).toBe(true);

      const table = inspection.toDebugTable();
      expect(table).toContain("HEX");
      expect(table).toContain("#2A9D8F");
      expect(table).toContain("LUMINANCE");
    });
  });

  describe("8. Effect Schema Propositions", () => {
    it("Given: HexColorSchema, When: tested against valid and invalid strings, Then: validates accurately", () => {
      expect(Schema.is(HexColorSchema)("#2A9D8F")).toBe(true);
      expect(Schema.is(HexColorSchema)("2A9D8F")).toBe(true);
      expect(Schema.is(HexColorSchema)("#F0A")).toBe(true);
      expect(Schema.is(HexColorSchema)("F0A")).toBe(true);
      expect(Schema.is(HexColorSchema)("#12345")).toBe(false);
      expect(Schema.is(HexColorSchema)("GGGGGG")).toBe(false);
    });

    it("Given: RgbChannelSchema, When: tested against numbers, Then: restricts to integer [0, 255]", () => {
      expect(Schema.is(RgbChannelSchema)(0)).toBe(true);
      expect(Schema.is(RgbChannelSchema)(255)).toBe(true);
      expect(Schema.is(RgbChannelSchema)(128)).toBe(true);
      expect(Schema.is(RgbChannelSchema)(-1)).toBe(false);
      expect(Schema.is(RgbChannelSchema)(256)).toBe(false);
      expect(Schema.is(RgbChannelSchema)(12.5)).toBe(false);
    });

    it("Given: RgbColorTupleSchema & RgbColorRecordSchema, When: tested, Then: asserts shape and channel bounds", () => {
      expect(Schema.is(RgbColorTupleSchema)([255, 128, 0])).toBe(true);
      expect(Schema.is(RgbColorTupleSchema)([255, 128])).toBe(false);
      expect(Schema.is(RgbColorTupleSchema)([255, 128, 300])).toBe(false);

      expect(Schema.is(RgbColorRecordSchema)({ r: 255, g: 128, b: 0 })).toBe(true);
      expect(Schema.is(RgbColorRecordSchema)({ r: 255, g: 128 })).toBe(false);
      expect(Schema.is(RgbColorRecordSchema)({ r: 255, g: 128, b: -1 })).toBe(false);
    });

    it("Given: AnsiStyleOptionsSchema, When: tested, Then: validates optional styling flags", () => {
      expect(Schema.is(AnsiStyleOptionsSchema)({})).toBe(true);
      expect(
        Schema.is(AnsiStyleOptionsSchema)({
          color: "#FFFFFF",
          background: "#000000",
          bold: true,
          dim: false,
        })
      ).toBe(true);
      expect(Schema.is(AnsiStyleOptionsSchema)({ bold: "invalid" as unknown as boolean })).toBe(false);
    });

    it("Given: AnsiPaddingOptionsSchema, When: tested, Then: validates width and alignment", () => {
      expect(Schema.is(AnsiPaddingOptionsSchema)({ width: 10 })).toBe(true);
      expect(
        Schema.is(AnsiPaddingOptionsSchema)({
          width: 20,
          align: "center",
          padChar: " ",
          truncate: true,
        })
      ).toBe(true);
      expect(Schema.is(AnsiPaddingOptionsSchema)({ width: -5 })).toBe(false);
    });

    it("Given: ThemePaletteSchema, When: tested, Then: validates complete palette specification", () => {
      const validPalette = {
        name: "EmeraldTerminal",
        colors: {
          primary: "#2A9D8F",
          secondary: "#E76F51",
          background: "#264653",
        },
        ringAlphabetColors: CANONICAL_Z22_PALETTE,
      };

      expect(Schema.is(ThemePaletteSchema)(validPalette)).toBe(true);
      expect(Schema.is(ThemePaletteSchema)({ name: "Invalid" })).toBe(false);
    });
  });
});
