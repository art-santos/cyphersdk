export interface NumeralBreakdown {
  readonly name: string;
  readonly symbol: string;
  readonly value: number;
}

export interface HebrewResult {
  readonly number: number;
  readonly numeral: string;
  readonly plain: string;
  readonly letters: readonly string[];
  readonly breakdown: readonly NumeralBreakdown[];
}

export interface GreekResult {
  readonly number: number;
  readonly numeral: string;
  readonly plain: string;
  readonly letters: readonly string[];
  readonly breakdown: readonly NumeralBreakdown[];
}

export interface CalculationResult {
  readonly number: number;
  readonly hebrew: HebrewResult;
  readonly greek: GreekResult;
}

export interface HebrewOptions {
  readonly punctuation?: boolean;
  readonly useFinalLettersForHundreds?: boolean;
  readonly special1516?: boolean;
}

export interface GreekOptions {
  readonly punctuation?: boolean;
  readonly useStigmaForSix?: boolean;
}

export interface CalculatorOptions {
  readonly hebrew?: HebrewOptions;
  readonly greek?: GreekOptions;
}

import {
  formatHebrewPunctuation,
  toHebrew,
  toGreek as baseToGreek,
  fromHebrew,
  fromGreek,
  calculate as baseCalculate,
} from "./src/features/ancient-numerals/numerals.service.ts";

export function toGreek(num: number, options?: GreekOptions): GreekResult {
  return baseToGreek(num, { useStigmaForSix: false, ...options });
}

export function calculate(num: number, options?: CalculatorOptions): CalculationResult {
  return baseCalculate(num, {
    hebrew: options?.hebrew,
    greek: { useStigmaForSix: false, ...options?.greek },
  });
}

export { formatHebrewPunctuation, toHebrew, fromHebrew, fromGreek };


/**
 * Calculator class providing an object-oriented interface.
 */
export class Calculator {
  private options: CalculatorOptions;

  constructor(options: CalculatorOptions = {}) {
    this.options = options;
  }

  public calculate(num: number, options?: CalculatorOptions): CalculationResult {
    return calculate(num, { ...this.options, ...options });
  }

  public toHebrew(num: number, options?: HebrewOptions): HebrewResult {
    return toHebrew(num, { ...this.options.hebrew, ...options });
  }

  public toGreek(num: number, options?: GreekOptions): GreekResult {
    return toGreek(num, { ...this.options.greek, ...options });
  }

  public fromHebrew(text: string): number {
    return fromHebrew(text);
  }

  public fromGreek(text: string): number {
    return fromGreek(text);
  }
}
