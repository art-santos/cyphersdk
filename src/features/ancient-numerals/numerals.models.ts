/**
 * @file numerals.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Ancient Numerals and Gematria / Isopsephy calculations.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Breakdown element of a number into its constituent ancient numeral character, name, and value.
 */
export interface NumeralBreakdown {
  readonly name: string;
  readonly symbol: string;
  readonly value: number;
}

/**
 * Configuration options for Hebrew numeral conversion.
 */
export interface HebrewNumeralOptions {
  readonly punctuation?: boolean;
  readonly useFinalLettersForHundreds?: boolean;
  readonly special1516?: boolean;
}

/**
 * Configuration options for Greek numeral conversion.
 */
export interface GreekNumeralOptions {
  readonly punctuation?: boolean;
  readonly useStigmaForSix?: boolean;
}

/**
 * Combined options for both Hebrew and Greek numeral calculation.
 */
export interface CalculatorOptions {
  readonly hebrew?: HebrewNumeralOptions;
  readonly greek?: GreekNumeralOptions;
}

/**
 * Result of dual Hebrew and Greek calculation.
 */
export interface CalculationResult {
  readonly number: number;
  readonly hebrew: ToHebrewResult;
  readonly greek: ToGreekResult;
}

/**
 * Result of converting an integer to Hebrew numerals.
 */
export interface ToHebrewResult {
  readonly number: number;
  readonly numeral: string;
  readonly plain: string;
  readonly letters: readonly string[];
  readonly breakdown: readonly NumeralBreakdown[];
}

/**
 * Result of converting an integer to Greek Milesian numerals.
 */
export interface ToGreekResult {
  readonly number: number;
  readonly numeral: string;
  readonly plain: string;
  readonly letters: readonly string[];
  readonly breakdown: readonly NumeralBreakdown[];
}

/**
 * Comprehensive result of calculating Hebrew gematria for a string.
 */
export interface GematriaResult {
  readonly text: string;
  readonly normalized: string;
  readonly value: number;
  readonly letterCount: number;
  readonly breakdown: readonly NumeralBreakdown[];
}

/**
 * Comprehensive result of calculating Greek isopsephy for a string.
 */
export interface IsopsephyResult {
  readonly text: string;
  readonly normalized: string;
  readonly value: number;
  readonly letterCount: number;
  readonly breakdown: readonly NumeralBreakdown[];
}

/**
 * Place-value breakdown card for terminal visualizer.
 */
export interface PlaceValueCard {
  readonly place: "thousands" | "hundreds" | "tens" | "units";
  readonly value: number;
  readonly symbol: string;
  readonly name: string;
}
