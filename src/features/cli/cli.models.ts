/**
 * @file cli.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Legacy CLI & Digit Converter Modularization (TB-185).
 *
 * Models command-line argument parsing, multi-tier command dispatching,
 * zero-interval digit conversions across 4 ancient languages (Hebrew, Aramaic, Greek, Latin),
 * boundary word patterns, and DevEx system inspection contracts.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Elementary letter glyph pairing a display character and phonetic name.
 */
export interface LetterGlyph {
  readonly symbol: string;
  readonly name: string;
}

/**
 * Numerical token mapped to its 4-language script representations.
 */
export interface DigitToken {
  readonly digit: number;
  readonly hebrew: LetterGlyph;
  readonly aramaic: LetterGlyph;
  readonly greek: LetterGlyph;
  readonly latin: LetterGlyph;
}

/**
 * Compatible alias for DigitToken.
 */
export type LetterToken = DigitToken;

/**
 * Lexicon dictionary entry representation.
 */
export interface LexiconEntry {
  readonly id?: number;
  readonly strong_number?: string;
  readonly lemma: string;
  readonly transliteration?: string;
  readonly definition: string;
  readonly language?: string;
  readonly authors?: string;
}

/**
 * Result of a single directional boundary word search (A -> B or B -> A).
 */
export interface BoundaryDirectionResult {
  readonly pattern: string;
  readonly startLetter: LetterGlyph;
  readonly endLetter: LetterGlyph;
  readonly totalMatches: number;
  readonly matches: readonly LexiconEntry[];
}

/**
 * Bidirectional boundary word search result (forward and reverse).
 */
export interface BoundaryWordsResult {
  readonly forward: BoundaryDirectionResult;
  readonly reverse: BoundaryDirectionResult;
}

/**
 * Linguistic synthesis for a formed word in a specific script.
 */
export interface LanguageWordData {
  readonly word: string;
  readonly spaced: string;
  readonly letters: readonly LetterGlyph[];
  readonly dictionaryMatches: readonly LexiconEntry[];
  readonly boundaryWords?: BoundaryWordsResult;
}

/**
 * Gematria and numeral evaluation for the chunk distance.
 */
export interface DistanceGematria {
  readonly value: number;
  readonly hebrewNumeral: string;
  readonly greekNumeral: string;
  readonly symbolicNote?: string;
}

/**
 * Single word chunk sealed by a zero delimiter in the digit stream.
 */
export interface ZeroWordChunk {
  readonly chunkIndex: number;
  readonly zeroIndex: number;
  readonly distance: number;
  readonly digits: string;
  readonly hebrew: LanguageWordData;
  readonly aramaic: LanguageWordData;
  readonly greek: LanguageWordData;
  readonly latin: LanguageWordData;
  readonly distanceGematria: DistanceGematria;
  readonly digitSum: number;
  readonly digitalRoot: number;
}

/**
 * Complete result of digit-wise zero-interval analysis.
 */
export interface ZeroSplitResult {
  readonly input: string;
  readonly totalDigits: number;
  readonly totalZeros: number;
  readonly totalWords: number;
  readonly words: readonly ZeroWordChunk[];
  readonly fullHebrewSentence: string;
  readonly fullAramaicSentence: string;
  readonly fullGreekSentence: string;
  readonly fullLatinSentence: string;
  readonly intervalVector: readonly number[];
  readonly trailingDigits?: string;
}

/**
 * Configuration options for digit conversion.
 */
export interface DigitConverterOptions {
  readonly useStigmaForSix?: boolean;
  readonly lookupDictionary?: boolean;
  readonly boundaryWordsLimit?: number;
}

/**
 * Supported CLI command names.
 */
export type CliCommandName =
  | "help"
  | "numbers"
  | "digits"
  | "cipher"
  | "cube"
  | "keystone"
  | "temple"
  | "phrases"
  | "dual-seal"
  | "monograph"
  | "visualizer"
  | "tesseract"
  | "colophon"
  | "serve";

/**
 * Supported mirror reflection axes for cipher calculations.
 */
export type MirrorAxis = "horizontal" | "vertical" | "both" | "none";

/**
 * Structured CLI argument parse result.
 */
export interface CliParsedCommand {
  readonly command: CliCommandName;
  readonly rawArgs: readonly string[];
  readonly numbers?: readonly number[];
  readonly digitInput?: string;
  readonly cipherInput?: string;
  readonly mirrorAxis?: MirrorAxis;
  readonly verbose: boolean;
  readonly focusWord?: number;
  readonly outputFile: string;
  readonly port?: number;
}

/**
 * Pure execution result from a CLI command invocation.
 */
export interface CliExecutionResult {
  readonly command: CliCommandName;
  readonly exitCode: number;
  readonly output: string;
  readonly error?: string;
  readonly details?: Record<string, unknown>;
}

/**
 * Options for configuring CliSystem.
 */
export interface CliSystemOptions {
  readonly defaultOutputFile?: string;
  readonly verbose?: boolean;
  readonly useStigmaForSix?: boolean;
}

/**
 * Structured JSON representation of CliSystem inspection.
 */
export interface CliSystemJSON {
  readonly name: string;
  readonly step: number;
  readonly package: string;
  readonly ringModulus: number;
  readonly supportedCommands: readonly CliCommandName[];
}

/**
 * Breakdown element of an integer into its constituent ancient numeral character, name, and value.
 */
export interface NumeralBreakdown {
  readonly name: string;
  readonly symbol: string;
  readonly value: number;
}

/**
 * Standard number calculation result displaying Hebrew and Greek numerals and breakdowns.
 */
export interface StandardNumberCalculation {
  readonly number: number;
  readonly hebrew: {
    readonly numeral: string;
    readonly plain: string;
    readonly breakdown: readonly NumeralBreakdown[];
  };
  readonly greek: {
    readonly numeral: string;
    readonly plain: string;
    readonly breakdown: readonly NumeralBreakdown[];
  };
}
