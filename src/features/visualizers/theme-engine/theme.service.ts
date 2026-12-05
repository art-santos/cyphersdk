/**
 * @file theme.service.ts
 * @description The Constructive Proof: Pure deterministic 24-bit TrueColor parsing,
 * ANSI terminal escape sequence formatting, visible width calculations, safe padding,
 * and Ring Z/22Z modular palette selection.
 *
 * Preserves 100% offline purity, zero mutable state, and zero type-checking suppressions.
 */

import { safeMod22 } from "../../../shared/ring-z22z.ts";
import type {
  AnsiPaddingOptions,
  AnsiStyleOptions,
  RgbColorTuple,
  RgbInput,
  ThemeInspection,
} from "./theme.models.ts";

/**
 * Standard ANSI reset escape sequence.
 */
export const ANSI_RESET = "\x1b[0m" as const;

/**
 * Regular expression matching ANSI escape sequences across all standardized terminal protocols.
 */
export const ANSI_ESCAPE_REGEX = /\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])/g;

/**
 * Canonical 22-color TrueColor palette for Ring Z/22Z Semitic alphabet glyphs.
 * Every letter index $i \in [0, 21]$ corresponds to a unique, harmonious 24-bit TrueColor hex code.
 */
export const CANONICAL_Z22_PALETTE: readonly string[] = Object.freeze([
  "#E63946", "#F1FAEE", "#A8DADC", "#457B9D", "#1D3557",
  "#2A9D8F", "#E9C46A", "#F4A261", "#E76F51", "#264653",
  "#6A4C93", "#1982C4", "#8AC926", "#FFCA3A", "#FF595E",
  "#0077B6", "#00B4D8", "#90E0EF", "#03045E", "#7209B7",
  "#F72585", "#4CC9F0",
]);

/**
 * Parses a hex color string into an immutable RGB color tuple with named `.r`, `.g`, `.b` properties.
 *
 * Supports both 3-digit shorthand (`#F0A` -> `[255, 0, 170]`) and 6-digit standard (`#2A9D8F` -> `[42, 157, 143]`),
 * with or without a leading hash character.
 *
 * @param hex Hexadecimal color string.
 * @returns Immutable RGB tuple `[r, g, b]` with `.r`, `.g`, `.b` named channel properties.
 * @throws {TypeError} If input is not a string.
 * @throws {RangeError} If input is not a valid 3-digit or 6-digit hexadecimal format.
 *
 * @complexity $O(1)$ constant time string extraction.
 *
 * @example
 * ```typescript
 * import { parseHexColor } from "./theme.service.ts";
 *
 * const rgb = parseHexColor("#2A9D8F");
 * console.log(rgb[0], rgb.r); // 42, 42
 * ```
 */
export function parseHexColor(hex: string): RgbColorTuple {
  if (typeof hex !== "string") {
    throw new TypeError(`Expected hex color string, received: ${typeof hex}`);
  }

  const clean = hex.startsWith("#") ? hex.slice(1) : hex;

  let r = 0;
  let g = 0;
  let b = 0;

  if (clean.length === 3) {
    const rChar = clean[0];
    const gChar = clean[1];
    const bChar = clean[2];
    if (!rChar || !gChar || !bChar) {
      throw new RangeError(`Invalid 3-character hex string: "${hex}"`);
    }
    const rVal = parseInt(rChar + rChar, 16);
    const gVal = parseInt(gChar + gChar, 16);
    const bVal = parseInt(bChar + bChar, 16);
    if (Number.isNaN(rVal) || Number.isNaN(gVal) || Number.isNaN(bVal)) {
      throw new RangeError(`Invalid hexadecimal digits in string: "${hex}"`);
    }
    r = rVal;
    g = gVal;
    b = bVal;
  } else if (clean.length === 6) {
    const rStr = clean.slice(0, 2);
    const gStr = clean.slice(2, 4);
    const bStr = clean.slice(4, 6);
    const rVal = parseInt(rStr, 16);
    const gVal = parseInt(gStr, 16);
    const bVal = parseInt(bStr, 16);
    if (Number.isNaN(rVal) || Number.isNaN(gVal) || Number.isNaN(bVal)) {
      throw new RangeError(`Invalid hexadecimal digits in string: "${hex}"`);
    }
    r = rVal;
    g = gVal;
    b = bVal;
  } else {
    throw new RangeError(`Hex string must be 3 or 6 characters, received: "${hex}"`);
  }

  const tuple = [r, g, b] as unknown as [number, number, number] & {
    r: number;
    g: number;
    b: number;
  };

  Object.defineProperties(tuple, {
    r: { value: r, enumerable: true, writable: false, configurable: false },
    g: { value: g, enumerable: true, writable: false, configurable: false },
    b: { value: b, enumerable: true, writable: false, configurable: false },
  });

  return Object.freeze(tuple) as unknown as RgbColorTuple;
}

/**
 * Alias for `parseHexColor`.
 */
export const hexToRgb = parseHexColor;

/**
 * Resolves polymorphic RGB color input representations into discrete `[r, g, b]` channel integers.
 *
 * @param input Hex string, numeric tuple `[r, g, b]`, or discrete `{ r, g, b }` record.
 * @returns Immutable array of discrete channel numbers `[r, g, b]`.
 * @throws {TypeError} If parameter is unrecognized or invalid.
 *
 * @complexity $O(1)$ constant time evaluation.
 */
function resolveRgbChannels(input: RgbInput): readonly [number, number, number] {
  if (typeof input === "string") {
    const parsed = parseHexColor(input);
    return [parsed[0], parsed[1], parsed[2]];
  }

  if (Array.isArray(input)) {
    const arr = input as readonly number[];
    const r = Math.max(0, Math.min(255, Math.round(arr[0] ?? 0)));
    const g = Math.max(0, Math.min(255, Math.round(arr[1] ?? 0)));
    const b = Math.max(0, Math.min(255, Math.round(arr[2] ?? 0)));
    return [r, g, b];
  }

  if (
    typeof input === "object" &&
    input !== null &&
    "r" in input &&
    "g" in input &&
    "b" in input
  ) {
    const r = Math.max(0, Math.min(255, Math.round(input.r)));
    const g = Math.max(0, Math.min(255, Math.round(input.g)));
    const b = Math.max(0, Math.min(255, Math.round(input.b)));
    return [r, g, b];
  }

  throw new TypeError(`Unrecognized RGB color parameter: ${String(input)}`);
}

/**
 * Converts discrete RGB channels to a canonical `#RRGGBB` uppercase hex string.
 *
 * Clamps input channels to $[0, 255]$ and rounds to the nearest integer.
 *
 * @param r Red channel value in [0, 255].
 * @param g Green channel value in [0, 255].
 * @param b Blue channel value in [0, 255].
 * @returns Canonical uppercase 7-character `#RRGGBB` hex string.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { rgbToHex } from "./theme.service.ts";
 *
 * console.log(rgbToHex(255, 0, 128)); // "#FF0080"
 * ```
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const rHex = Math.max(0, Math.min(255, Math.round(r))).toString(16).padStart(2, "0");
  const gHex = Math.max(0, Math.min(255, Math.round(g))).toString(16).padStart(2, "0");
  const bHex = Math.max(0, Math.min(255, Math.round(b))).toString(16).padStart(2, "0");
  return `#${rHex}${gHex}${bHex}`.toUpperCase();
}

/**
 * Formats an ANSI 24-bit Truecolor foreground escape sequence.
 *
 * Produces standard ISO/IEC 6429 24-bit direct color sequence `\x1b[38;2;R;G;Bm`.
 * If text is provided, wraps the text with the color escape sequence and appends `\x1b[0m`.
 *
 * @param color Hex string, `[r, g, b]` tuple, or `{ r, g, b }` record.
 * @param text Optional text to wrap with color sequence and ANSI reset code.
 * @returns ANSI colored string or bare escape sequence prefix.
 *
 * @complexity $O(1)$ constant time string formatting.
 *
 * @example
 * ```typescript
 * import { formatTrueColorFg } from "./theme.service.ts";
 *
 * const colored = formatTrueColorFg("#2A9D8F", "Keystone");
 * console.log(colored);
 * ```
 */
export function formatTrueColorFg(color: RgbInput, text?: string): string {
  const [r, g, b] = resolveRgbChannels(color);
  const escape = `\x1b[38;2;${r};${g};${b}m`;
  if (text !== undefined) {
    return `${escape}${text}${ANSI_RESET}`;
  }
  return escape;
}

/**
 * Formats an ANSI 24-bit Truecolor background escape sequence.
 *
 * Produces standard ISO/IEC 6429 24-bit direct background color sequence `\x1b[48;2;R;G;Bm`.
 * If text is provided, wraps the text with the background color escape sequence and appends `\x1b[0m`.
 *
 * @param color Hex string, `[r, g, b]` tuple, or `{ r, g, b }` record.
 * @param text Optional text to wrap with background color sequence and ANSI reset code.
 * @returns ANSI background colored string or bare escape sequence prefix.
 *
 * @complexity $O(1)$ constant time string formatting.
 *
 * @example
 * ```typescript
 * import { formatTrueColorBg } from "./theme.service.ts";
 *
 * const cell = formatTrueColorBg("#1D3557", "Cell");
 * console.log(cell);
 * ```
 */
export function formatTrueColorBg(color: RgbInput, text?: string): string {
  const [r, g, b] = resolveRgbChannels(color);
  const escape = `\x1b[48;2;${r};${g};${b}m`;
  if (text !== undefined) {
    return `${escape}${text}${ANSI_RESET}`;
  }
  return escape;
}

/**
 * Applies multiple ANSI text styles, colors, and modifiers in a unified call.
 *
 * When no styling options are supplied, the text is returned unmodified without extra escape codes.
 *
 * @param text String content to style.
 * @param options Styling options (color, background, bold, dim, italic, underline, inverse).
 * @returns Styled text terminated with `\x1b[0m`, or original text if options are empty.
 *
 * @complexity $O(1)$ constant time escape construction.
 *
 * @example
 * ```typescript
 * import { styleAnsi } from "./theme.service.ts";
 *
 * const styled = styleAnsi("Heading", { color: "#FF8000", bold: true });
 * console.log(styled);
 * ```
 */
export function styleAnsi(text: string, options: AnsiStyleOptions): string {
  const codes: string[] = [];

  if (options.bold) codes.push("\x1b[1m");
  if (options.dim) codes.push("\x1b[2m");
  if (options.italic) codes.push("\x1b[3m");
  if (options.underline) codes.push("\x1b[4m");
  if (options.inverse) codes.push("\x1b[7m");

  if (options.color) {
    const [r, g, b] = resolveRgbChannels(options.color);
    codes.push(`\x1b[38;2;${r};${g};${b}m`);
  }

  if (options.background) {
    const [r, g, b] = resolveRgbChannels(options.background);
    codes.push(`\x1b[48;2;${r};${g};${b}m`);
  }

  if (codes.length === 0) {
    return text;
  }

  return `${codes.join("")}${text}${ANSI_RESET}`;
}

/**
 * Strips all ANSI escape sequences from a string.
 *
 * @param text String potentially containing ANSI styling sequences.
 * @returns Plain text stripped of all ANSI escape codes.
 *
 * @complexity $O(N)$ linear regex replace where $N$ is text length.
 *
 * @example
 * ```typescript
 * import { stripAnsi, formatTrueColorFg } from "./theme.service.ts";
 *
 * const styled = formatTrueColorFg("#E76F51", "Stele");
 * console.log(stripAnsi(styled)); // "Stele"
 * ```
 */
export function stripAnsi(text: string): string {
  if (text.length === 0) return "";
  return text.replace(ANSI_ESCAPE_REGEX, "");
}

/**
 * Computes the visible character column width of a string in a terminal,
 * ignoring all ANSI escape and styling sequences.
 *
 * @param text String containing plain characters and/or ANSI escape sequences.
 * @returns The visible column count of the string.
 *
 * @complexity $O(N)$ linear sweep where $N$ is string length.
 *
 * @example
 * ```typescript
 * import { visibleWidth, formatTrueColorFg } from "./theme.service.ts";
 *
 * const styled = formatTrueColorFg("#E76F51", "Stele");
 * console.log(visibleWidth(styled)); // 5
 * ```
 */
export function visibleWidth(text: string): number {
  if (text.length === 0) return 0;
  return stripAnsi(text).length;
}

/**
 * Right-pads a string to a desired visible width without corrupting ANSI layout.
 *
 * Standard `.padEnd()` counts raw escape bytes, causing misaligned columns in terminal tables.
 * This function calculates visible width and appends padding characters accordingly.
 *
 * @param text String to pad.
 * @param width Target minimum visible column width.
 * @param padChar Padding character (defaults to standard space `" "`).
 * @returns Padded string preserving visual alignment.
 *
 * @complexity $O(N)$ where $N$ is string length.
 *
 * @example
 * ```typescript
 * import { padRightAnsi, formatTrueColorFg } from "./theme.service.ts";
 *
 * const colored = formatTrueColorFg("#E9C46A", "Node");
 * const padded = padRightAnsi(colored, 10);
 * console.log(padded.length > colored.length); // true
 * ```
 */
export function padRightAnsi(text: string, width: number, padChar: string = " "): string {
  const currentWidth = visibleWidth(text);
  if (currentWidth >= width) {
    return text;
  }
  const fill = padChar.repeat(width - currentWidth);
  return `${text}${fill}`;
}

/**
 * Left-pads a string to a desired visible width without corrupting ANSI layout.
 *
 * Prepends padding characters based on visible column length.
 *
 * @param text String to pad.
 * @param width Target minimum visible column width.
 * @param padChar Padding character (defaults to standard space `" "`).
 * @returns Padded string preserving visual alignment.
 *
 * @complexity $O(N)$ where $N$ is string length.
 *
 * @example
 * ```typescript
 * import { padLeftAnsi } from "./theme.service.ts";
 *
 * const padded = padLeftAnsi("123", 6);
 * console.log(padded); // "   123"
 * ```
 */
export function padLeftAnsi(text: string, width: number, padChar: string = " "): string {
  const currentWidth = visibleWidth(text);
  if (currentWidth >= width) {
    return text;
  }
  const fill = padChar.repeat(width - currentWidth);
  return `${fill}${text}`;
}

/**
 * Center-pads a string within a desired visible column width.
 *
 * Distributes padding evenly on the left and right of the text.
 * If padding is odd, the extra pad character is placed on the right.
 *
 * @param text String to pad.
 * @param width Target visible column width.
 * @param padChar Padding character (defaults to standard space `" "`).
 * @returns Centered string preserving visual column alignment.
 *
 * @complexity $O(N)$ where $N$ is string length.
 *
 * @example
 * ```typescript
 * import { padCenterAnsi } from "./theme.service.ts";
 *
 * const centered = padCenterAnsi("Odd", 7);
 * console.log(centered); // "  Odd  "
 * ```
 */
export function padCenterAnsi(text: string, width: number, padChar: string = " "): string {
  const currentWidth = visibleWidth(text);
  if (currentWidth >= width) {
    return text;
  }
  const totalPad = width - currentWidth;
  const leftPad = Math.floor(totalPad / 2);
  const rightPad = totalPad - leftPad;
  return `${padChar.repeat(leftPad)}${text}${padChar.repeat(rightPad)}`;
}

/**
 * Pads a string according to comprehensive options including alignment and truncation.
 *
 * @param text String to format.
 * @param options Padding options (width, alignment, padChar, truncate).
 * @returns Formatted and aligned string.
 *
 * @complexity $O(N)$ where $N$ is string length.
 *
 * @example
 * ```typescript
 * import { padAnsi } from "./theme.service.ts";
 *
 * const aligned = padAnsi("Title", { width: 10, align: "center" });
 * console.log(aligned);
 * ```
 */
export function padAnsi(text: string, options: AnsiPaddingOptions): string {
  const width = options.width;
  const align = options.align ?? "left";
  const padChar = options.padChar ?? " ";

  let content = text;
  if (options.truncate && visibleWidth(content) > width) {
    content = stripAnsi(content).slice(0, width);
  }

  switch (align) {
    case "right":
      return padLeftAnsi(content, width, padChar);
    case "center":
      return padCenterAnsi(content, width, padChar);
    case "left":
    default:
      return padRightAnsi(content, width, padChar);
  }
}

/**
 * Calculates ITU-R BT.709 relative luminance $Y \in [0.0, 1.0]$.
 *
 * Formula:
 * $$Y = 0.2126 \left(\frac{R}{255}\right) + 0.7152 \left(\frac{G}{255}\right) + 0.0722 \left(\frac{B}{255}\right)$$
 *
 * @param color Color input (hex string, tuple, or record).
 * @returns Relative luminance scalar between 0.0 (pure black) and 1.0 (pure white).
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { calculateLuminance } from "./theme.service.ts";
 *
 * const lum = calculateLuminance("#FFFFFF"); // 1.0
 * ```
 */
export function calculateLuminance(color: RgbInput): number {
  const [r, g, b] = resolveRgbChannels(color);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (Math.abs(lum - 1) < 1e-12) return 1;
  if (Math.abs(lum) < 1e-12) return 0;
  return lum;
}

/**
 * Calculates WCAG 2.1 relative contrast ratio between two colors.
 *
 * Formula:
 * $$\text{CR} = \frac{\max(L_1, L_2) + 0.05}{\min(L_1, L_2) + 0.05} \in [1.0, 21.0]$$
 *
 * @param color1 First color input.
 * @param color2 Second color input.
 * @returns Contrast ratio from 1.0 (identical) to 21.0 (black vs white).
 *
 * @complexity $O(1)$ constant time evaluation.
 *
 * @example
 * ```typescript
 * import { calculateContrastRatio } from "./theme.service.ts";
 *
 * const contrast = calculateContrastRatio("#000000", "#FFFFFF"); // ~21.0
 * ```
 */
export function calculateContrastRatio(color1: RgbInput, color2: RgbInput): number {
  const lum1 = calculateLuminance(color1);
  const lum2 = calculateLuminance(color2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Dims a color by a scaling factor to create visual contrast or work isolation.
 *
 * Directly supports TB-169 Luminance-Driven Work Isolation (e.g. 100% Active Spotlight vs 30% Dimmed Slate).
 *
 * @param color Color input to dim.
 * @param factor Luminance factor $\in [0.0, 1.0]$ (defaults to 0.3 for 30% slate).
 * @returns Formatted 7-character `#RRGGBB` hex string.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { dimColor } from "./theme.service.ts";
 *
 * const dimmed = dimColor("#FFFFFF", 0.3); // "#4D4D4D"
 * ```
 */
export function dimColor(color: RgbInput, factor: number = 0.3): string {
  const [r, g, b] = resolveRgbChannels(color);
  const clampedFactor = Math.max(0, Math.min(1, factor));
  const dimmedR = Math.round(r * clampedFactor);
  const dimmedG = Math.round(g * clampedFactor);
  const dimmedB = Math.round(b * clampedFactor);
  return rgbToHex(dimmedR, dimmedG, dimmedB);
}

/**
 * Linearly interpolates between two colors in RGB space across parameter $t \in [0.0, 1.0]$.
 *
 * Enables smooth color gradient trajectories without requiring ASCII connector arrows.
 *
 * @param colorA Starting color ($t = 0$).
 * @param colorB Ending color ($t = 1$).
 * @param t Interpolation scalar clamped to $[0.0, 1.0]$.
 * @returns Blended `#RRGGBB` hex string.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { interpolateColor } from "./theme.service.ts";
 *
 * const mid = interpolateColor("#000000", "#FFFFFF", 0.5); // "#808080"
 * ```
 */
export function interpolateColor(colorA: RgbInput, colorB: RgbInput, t: number): string {
  const clampedT = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = resolveRgbChannels(colorA);
  const [r2, g2, b2] = resolveRgbChannels(colorB);

  const r = Math.round(r1 + (r2 - r1) * clampedT);
  const g = Math.round(g1 + (g2 - g1) * clampedT);
  const b = Math.round(b1 + (b2 - b1) * clampedT);

  return rgbToHex(r, g, b);
}

/**
 * Evaluates Euclidean Ring $\mathbb{Z}/22\mathbb{Z}$ reduction to deterministically map an alphabet
 * ordinal or residue index to a 24-bit TrueColor palette entry.
 *
 * Preserves the monorepo invariant:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param alphabetOrdinalOrIndex Character residue or ordinal (negative, zero, or positive).
 * @param palette Optional custom palette array of at least 22 entries (defaults to CANONICAL_Z22_PALETTE).
 * @returns Canonical 24-bit TrueColor hex code corresponding to the reduced residue.
 *
 * @complexity $O(1)$ constant time modular reduction and array lookup.
 *
 * @example
 * ```typescript
 * import { mod22PaletteColor } from "./theme.service.ts";
 *
 * const alephColor = mod22PaletteColor(0);
 * const tavColor = mod22PaletteColor(-1); // Ring wrap-around to index 21
 * ```
 */
export function mod22PaletteColor(
  alphabetOrdinalOrIndex: number,
  palette: readonly string[] = CANONICAL_Z22_PALETTE
): string {
  const residue = safeMod22(alphabetOrdinalOrIndex);
  return palette[residue] ?? CANONICAL_Z22_PALETTE[residue]!;
}

/**
 * Inspects a color input and constructs a DevEx inspection report equipped with
 * `.toString()`, `.toJSON()`, and `.toDebugTable()` inspection methods.
 *
 * @param input Color representation (hex string, tuple `[r, g, b]`, or record `{ r, g, b }`).
 * @returns Immutable DevEx inspection object.
 *
 * @complexity $O(1)$ constant time evaluation.
 *
 * @example
 * ```typescript
 * import { inspectThemeColor } from "./theme.service.ts";
 *
 * const inspection = inspectThemeColor("#2A9D8F");
 * console.log(inspection.toString());
 * console.log(inspection.toDebugTable());
 * ```
 */
export function inspectThemeColor(input: RgbInput): ThemeInspection {
  const [r, g, b] = resolveRgbChannels(input);
  const hex = typeof input === "string" && input.startsWith("#") && input.length === 7
    ? input.toUpperCase()
    : rgbToHex(r, g, b);

  const ansiFg = `\x1b[38;2;${r};${g};${b}m`;
  const ansiBg = `\x1b[48;2;${r};${g};${b}m`;
  const luminance = calculateLuminance([r, g, b]);

  const report: ThemeInspection = {
    hex,
    rgb: [r, g, b],
    ansiFg,
    ansiBg,
    luminance,
    isTrueColor: true,

    toString(): string {
      return `ThemeColor[${this.hex}]`;
    },

    toJSON(): Record<string, unknown> {
      return {
        hex: this.hex,
        rgb: [this.rgb[0], this.rgb[1], this.rgb[2]],
        ansiFg: this.ansiFg,
        ansiBg: this.ansiBg,
        luminance: this.luminance,
        isTrueColor: this.isTrueColor,
      };
    },

    toDebugTable(): string {
      const colWidths = { field: 18, value: 28 };
      const sep = `+${"-".repeat(colWidths.field + 2)}+${"-".repeat(colWidths.value + 2)}+`;
      const header = `| ${"PROPERTY".padEnd(colWidths.field)} | ${"VALUE".padEnd(colWidths.value)} |`;
      const rows = [
        `| ${"HEX".padEnd(colWidths.field)} | ${this.hex.padEnd(colWidths.value)} |`,
        `| ${"RGB CHANNELS".padEnd(colWidths.field)} | ${`[${this.rgb[0]}, ${this.rgb[1]}, ${this.rgb[2]}]`.padEnd(colWidths.value)} |`,
        `| ${"LUMINANCE".padEnd(colWidths.field)} | ${this.luminance.toFixed(4).padEnd(colWidths.value)} |`,
        `| ${"FG ESCAPE".padEnd(colWidths.field)} | ${JSON.stringify(this.ansiFg).slice(1, -1).padEnd(colWidths.value)} |`,
        `| ${"BG ESCAPE".padEnd(colWidths.field)} | ${JSON.stringify(this.ansiBg).slice(1, -1).padEnd(colWidths.value)} |`,
        `| ${"TRUECOLOR 24BIT".padEnd(colWidths.field)} | ${String(this.isTrueColor).padEnd(colWidths.value)} |`,
      ];
      return [sep, header, sep, ...rows, sep].join("\n");
    },
  };

  return Object.freeze(report);
}
