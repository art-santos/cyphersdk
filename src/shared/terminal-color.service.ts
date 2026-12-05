/**
 * @file terminal-color.service.ts
 * @description The Constructive Proof: ANSI Truecolor (24-bit RGB) formatting primitives,
 * visible column calculations, safe padding, and DevEx inspection reports.
 *
 * Preserves 100% offline purity, zero mutable state, and zero type-checking suppressions.
 */

import type {
  RgbColorTuple,
  RgbInput,
  TerminalColorInspection,
} from "./terminal-color.models.ts";

/**
 * Standard ANSI reset escape sequence.
 */
export const ANSI_RESET = "\x1b[0m" as const;

/**
 * Regular expression matching ANSI escape sequences across all standardized terminal protocols.
 */
export const ANSI_ESCAPE_REGEX = /\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])/g;

/**
 * Parses a hex color string (e.g. "#FF8000", "00FF00", "#F0A", "F0A") into
 * an immutable RGB color tuple with both indexed and named channel access.
 *
 * @param hex Hex color code with or without leading '#'.
 * @returns Immutable RGB tuple `[r, g, b]` with `.r`, `.g`, `.b` properties.
 * @throws {TypeError} If `hex` is not a string.
 * @throws {RangeError} If `hex` is not a valid 3-character or 6-character hex representation.
 *
 * @complexity $O(1)$ constant time string parsing.
 *
 * @example
 * ```typescript
 * import { hexToRgb } from "./terminal-color.service.ts";
 *
 * const rgb = hexToRgb("#FF8000");
 * console.log(rgb[0], rgb.r); // 255 255
 * ```
 */
export function hexToRgb(hex: string): RgbColorTuple {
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
      throw new RangeError(`Invalid 3-digit hex string: "${hex}"`);
    }
    const rVal = parseInt(rChar + rChar, 16);
    const gVal = parseInt(gChar + gChar, 16);
    const bVal = parseInt(bChar + bChar, 16);
    if (Number.isNaN(rVal) || Number.isNaN(gVal) || Number.isNaN(bVal)) {
      throw new RangeError(`Invalid characters in hex string: "${hex}"`);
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
      throw new RangeError(`Invalid characters in hex string: "${hex}"`);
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
 * Resolves polymorphic RGB color input representations into discrete `[r, g, b]` numbers.
 *
 * @param colorOrR Hex string, tuple, record, or numeric red channel.
 * @param gMaybe Optional green channel number or text string.
 * @param bMaybe Optional blue channel number.
 * @returns Discrete `[r, g, b]` channel array.
 * @throws {TypeError} If parameter is unrecognized or invalid.
 */
function resolveRgbChannels(
  colorOrR: RgbInput | number,
  gMaybe?: number | string,
  bMaybe?: number
): readonly [number, number, number] {
  if (typeof colorOrR === "number") {
    const r = colorOrR;
    const g = typeof gMaybe === "number" ? gMaybe : 0;
    const b = typeof bMaybe === "number" ? bMaybe : 0;
    return [r, g, b];
  }

  if (typeof colorOrR === "string") {
    const parsed = hexToRgb(colorOrR);
    return [parsed[0], parsed[1], parsed[2]];
  }

  if (
    typeof colorOrR === "object" &&
    colorOrR !== null &&
    "r" in colorOrR &&
    "g" in colorOrR &&
    "b" in colorOrR
  ) {
    return [colorOrR.r, colorOrR.g, colorOrR.b];
  }

  if (Array.isArray(colorOrR)) {
    const arr = colorOrR as readonly number[];
    const r = arr[0] ?? 0;
    const g = arr[1] ?? 0;
    const b = arr[2] ?? 0;
    return [r, g, b];
  }

  throw new TypeError(`Unrecognized RGB color parameter: ${String(colorOrR)}`);
}

/**
 * Formats an ANSI 24-bit Truecolor foreground escape sequence.
 *
 * @param r Red channel value (0-255).
 * @param g Green channel value (0-255).
 * @param b Blue channel value (0-255).
 * @param text Optional text content to wrap with color and reset codes.
 * @returns ANSI colored string or escape code prefix.
 *
 * @complexity $O(1)$ constant time escape construction.
 *
 * @example
 * ```typescript
 * import { rgbFg } from "./terminal-color.service.ts";
 *
 * const colored = rgbFg(255, 0, 128, "Glyph");
 * console.log(colored);
 * ```
 */
export function rgbFg(r: number, g: number, b: number, text?: string): string;
/**
 * Formats an ANSI 24-bit Truecolor foreground escape sequence from hex, tuple, or record.
 *
 * @param color Hex string, `[r, g, b]` tuple, or `{ r, g, b }` record.
 * @param text Optional text content to wrap with color and reset codes.
 * @returns ANSI colored string or escape code prefix.
 *
 * @complexity $O(1)$ constant time escape construction.
 *
 * @example
 * ```typescript
 * import { rgbFg } from "./terminal-color.service.ts";
 *
 * const colored = rgbFg("#00FF00", "Node");
 * console.log(colored);
 * ```
 */
export function rgbFg(color: RgbInput, text?: string): string;
export function rgbFg(
  colorOrR: RgbInput | number,
  gOrText?: number | string,
  b?: number,
  text?: string
): string {
  let targetText: string | undefined;

  if (typeof colorOrR === "number") {
    targetText = text;
  } else if (typeof gOrText === "string") {
    targetText = gOrText;
  }

  const [red, green, blue] = resolveRgbChannels(colorOrR, gOrText, b);
  const escape = `\x1b[38;2;${red};${green};${blue}m`;

  if (targetText !== undefined) {
    return `${escape}${targetText}${ANSI_RESET}`;
  }

  return escape;
}

/**
 * Formats an ANSI 24-bit Truecolor background escape sequence.
 *
 * @param r Red channel value (0-255).
 * @param g Green channel value (0-255).
 * @param b Blue channel value (0-255).
 * @param text Optional text content to wrap with background color and reset codes.
 * @returns ANSI background colored string or escape code prefix.
 *
 * @complexity $O(1)$ constant time escape construction.
 *
 * @example
 * ```typescript
 * import { rgbBg } from "./terminal-color.service.ts";
 *
 * const colored = rgbBg(64, 128, 255, "Cell");
 * console.log(colored);
 * ```
 */
export function rgbBg(r: number, g: number, b: number, text?: string): string;
/**
 * Formats an ANSI 24-bit Truecolor background escape sequence from hex, tuple, or record.
 *
 * @param color Hex string, `[r, g, b]` tuple, or `{ r, g, b }` record.
 * @param text Optional text content to wrap with background color and reset codes.
 * @returns ANSI background colored string or escape code prefix.
 *
 * @complexity $O(1)$ constant time escape construction.
 *
 * @example
 * ```typescript
 * import { rgbBg } from "./terminal-color.service.ts";
 *
 * const colored = rgbBg("#FFFFFF", "Matrix");
 * console.log(colored);
 * ```
 */
export function rgbBg(color: RgbInput, text?: string): string;
export function rgbBg(
  colorOrR: RgbInput | number,
  gOrText?: number | string,
  b?: number,
  text?: string
): string {
  let targetText: string | undefined;

  if (typeof colorOrR === "number") {
    targetText = text;
  } else if (typeof gOrText === "string") {
    targetText = gOrText;
  }

  const [red, green, blue] = resolveRgbChannels(colorOrR, gOrText, b);
  const escape = `\x1b[48;2;${red};${green};${blue}m`;

  if (targetText !== undefined) {
    return `${escape}${targetText}${ANSI_RESET}`;
  }

  return escape;
}

/**
 * Computes the visible character width of a string in a terminal,
 * ignoring all ANSI escape and styling sequences.
 *
 * @param text String containing plain characters and/or ANSI escape sequences.
 * @returns The visible column count of the string.
 *
 * @complexity $O(N)$ linear string sweep.
 *
 * @example
 * ```typescript
 * import { rgbFg, visibleWidth } from "./terminal-color.service.ts";
 *
 * const colored = rgbFg(255, 0, 0, "Test");
 * visibleWidth(colored); // 4
 * ```
 */
export function visibleWidth(text: string): number {
  if (text.length === 0) return 0;
  return text.replace(ANSI_ESCAPE_REGEX, "").length;
}

/**
 * Right-pads a string to a desired visible width without corrupting ANSI layout.
 *
 * Standard `.padEnd()` counts raw characters including ANSI escape bytes, causing
 * misaligned columns in terminal tables. This function measures visible character
 * length and appends padding accordingly.
 *
 * @param text String to pad.
 * @param targetWidth Minimum visible character width.
 * @param padChar Padding character (defaults to standard space `" "`).
 * @returns Padded string preserving visual alignment.
 *
 * @complexity $O(N)$ where $N$ is text length.
 *
 * @example
 * ```typescript
 * import { rgbFg, padRightAnsi, visibleWidth } from "./terminal-color.service.ts";
 *
 * const cell = rgbFg(0, 255, 0, "OK");
 * const padded = padRightAnsi(cell, 6);
 * visibleWidth(padded); // 6
 * ```
 */
export function padRightAnsi(
  text: string,
  targetWidth: number,
  padChar: string = " "
): string {
  const currentWidth = visibleWidth(text);
  if (currentWidth >= targetWidth) {
    return text;
  }
  const fill = padChar.repeat(targetWidth - currentWidth);
  return `${text}${fill}`;
}

/**
 * Converts discrete RGB channels to a canonical `#RRGGBB` uppercase hex string.
 *
 * @param r Red channel value in [0, 255].
 * @param g Green channel value in [0, 255].
 * @param b Blue channel value in [0, 255].
 * @returns Formatted 7-character hex string.
 *
 * @complexity $O(1)$ constant time string formatting.
 */
function channelsToHex(r: number, g: number, b: number): string {
  const rHex = Math.max(0, Math.min(255, Math.round(r))).toString(16).padStart(2, "0");
  const gHex = Math.max(0, Math.min(255, Math.round(g))).toString(16).padStart(2, "0");
  const bHex = Math.max(0, Math.min(255, Math.round(b))).toString(16).padStart(2, "0");
  return `#${rHex}${gHex}${bHex}`.toUpperCase();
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
 * import { inspectTerminalColor } from "./terminal-color.service.ts";
 *
 * const inspection = inspectTerminalColor("#FF8000");
 * console.log(inspection.toString());
 * console.log(inspection.toJSON());
 * console.log(inspection.toDebugTable());
 * ```
 */
export function inspectTerminalColor(input: RgbInput): TerminalColorInspection {
  const [r, g, b] = resolveRgbChannels(input);
  const hex = typeof input === "string" && input.startsWith("#") && input.length === 7
    ? input.toUpperCase()
    : channelsToHex(r, g, b);

  const rgbTuple = [r, g, b] as unknown as [number, number, number] & {
    r: number;
    g: number;
    b: number;
  };
  Object.defineProperties(rgbTuple, {
    r: { value: r, enumerable: true, writable: false, configurable: false },
    g: { value: g, enumerable: true, writable: false, configurable: false },
    b: { value: b, enumerable: true, writable: false, configurable: false },
  });
  const frozenRgb = Object.freeze(rgbTuple) as unknown as RgbColorTuple;

  const fgCode = `\x1b[38;2;${r};${g};${b}m`;
  const bgCode = `\x1b[48;2;${r};${g};${b}m`;

  const report: TerminalColorInspection = {
    hex,
    rgb: frozenRgb,
    fgCode,
    bgCode,
    isTrueColor: true,

    toString(): string {
      return `TerminalColor[${this.hex} -> rgb(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b})]`;
    },

    toJSON(): Record<string, unknown> {
      return {
        hex: this.hex,
        rgb: [this.rgb.r, this.rgb.g, this.rgb.b],
        fgCode: this.fgCode,
        bgCode: this.bgCode,
        isTrueColor: this.isTrueColor,
      };
    },

    toDebugTable(): string {
      const colWidths = { field: 18, value: 24 };
      const sep = `+${"-".repeat(colWidths.field + 2)}+${"-".repeat(colWidths.value + 2)}+`;
      const header = `| ${"PROPERTY".padEnd(colWidths.field)} | ${"VALUE".padEnd(colWidths.value)} |`;
      const rows = [
        `| ${"HEX".padEnd(colWidths.field)} | ${this.hex.padEnd(colWidths.value)} |`,
        `| ${"RGB CHANNELS".padEnd(colWidths.field)} | ${`[${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}]`.padEnd(colWidths.value)} |`,
        `| ${"FG ESCAPE".padEnd(colWidths.field)} | ${JSON.stringify(this.fgCode).slice(1, -1).padEnd(colWidths.value)} |`,
        `| ${"BG ESCAPE".padEnd(colWidths.field)} | ${JSON.stringify(this.bgCode).slice(1, -1).padEnd(colWidths.value)} |`,
        `| ${"TRUECOLOR 24BIT".padEnd(colWidths.field)} | ${String(this.isTrueColor).padEnd(colWidths.value)} |`,
      ];
      return [sep, header, sep, ...rows, sep].join("\n");
    },
  };

  return Object.freeze(report);
}
