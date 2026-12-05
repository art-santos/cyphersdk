/**
 * @file terminal-color.models.ts
 * @description The Axioms: Pure TypeScript type definitions and interfaces for
 * ANSI Truecolor (24-bit RGB) terminal formatting and DevEx inspection primitives.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Single RGB color channel scalar [0, 255].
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
 * Structured RGB color record with discrete channel fields.
 */
export interface RgbColorRecord {
  readonly r: RgbChannel;
  readonly g: RgbChannel;
  readonly b: RgbChannel;
}

/**
 * RGB input representation accepted by color formatting functions.
 */
export type RgbInput =
  | string
  | readonly [number, number, number]
  | RgbColorRecord;

/**
 * DevEx inspection report interface providing human-readable, JSON, and ASCII table views.
 */
export interface TerminalColorInspection {
  readonly hex: string;
  readonly rgb: RgbColorTuple;
  readonly fgCode: string;
  readonly bgCode: string;
  readonly isTrueColor: boolean;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Options for ANSI-safe string padding.
 */
export interface PadRightAnsiOptions {
  readonly targetWidth: number;
  readonly padChar?: string;
}
