/**
 * @file theme.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for 24-bit TrueColor parsing, ANSI-safe styling, visual width metrics, and terminal themes.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Single 8-bit RGB color channel scalar restricted to [0, 255].
 */
export type RgbChannel = number;

/**
 * Immutable RGB color tuple enriched with named channel accessors.
 */
export type RgbColorTuple = readonly [r: RgbChannel, g: RgbChannel, b: RgbChannel] & {
  readonly r: RgbChannel;
  readonly g: RgbChannel;
  readonly b: RgbChannel;
};

/**
 * Structured RGB color record with discrete red, green, and blue fields.
 */
export interface RgbColorRecord {
  readonly r: RgbChannel;
  readonly g: RgbChannel;
  readonly b: RgbChannel;
}

/**
 * Polymorphic color input representation accepted across theme and color formatters.
 */
export type RgbInput =
  | string
  | readonly [number, number, number]
  | RgbColorRecord;

/**
 * Text styling options for ANSI terminal formatting.
 */
export interface AnsiStyleOptions {
  readonly color?: string | RgbColorRecord;
  readonly background?: string | RgbColorRecord;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  readonly inverse?: boolean;
}

/**
 * Alignment options for ANSI-safe string width padding.
 */
export type PaddingAlignment = "left" | "right" | "center";

/**
 * Configuration options for ANSI-safe string width padding and truncation.
 */
export interface AnsiPaddingOptions {
  readonly width: number;
  readonly align?: PaddingAlignment;
  readonly padChar?: string;
  readonly truncate?: boolean;
}

/**
 * Comprehensive optical luminance and contrast metrics for a 24-bit color.
 */
export interface ColorLuminanceMetrics {
  readonly hex: string;
  readonly rgb: RgbColorRecord;
  readonly luminance: number;
  readonly isDark: boolean;
  readonly contrastAgainstWhite: number;
  readonly contrastAgainstBlack: number;
}

/**
 * Theme color palette mapping semantic tokens and Ring Z/22Z alphabet colors.
 */
export interface ThemePalette {
  readonly name: string;
  readonly colors: Readonly<Record<string, string>>;
  readonly ringAlphabetColors: readonly string[];
}

/**
 * DevEx inspection report interface providing human-readable, JSON, and ASCII table views.
 */
export interface ThemeInspection {
  readonly hex: string;
  readonly rgb: readonly [number, number, number];
  readonly ansiFg: string;
  readonly ansiBg: string;
  readonly luminance: number;
  readonly isTrueColor: boolean;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
