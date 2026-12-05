/**
 * @file cli.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Legacy CLI & Digit Converter Modularization (TB-185).
 * Exports inferred TypeScript types.
 *
 * Rules: Zero business logic. Zero suppressions. Zero : any types.
 */

import { Schema } from "effect";

/**
 * Validates a letter glyph pairing symbol and name.
 */
export const LetterGlyphSchema = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
});

export type LetterGlyphDecoded = Schema.Schema.Type<typeof LetterGlyphSchema>;

/**
 * Validates a lexicon dictionary entry.
 */
export const LexiconEntrySchema = Schema.Struct({
  id: Schema.optional(Schema.Number),
  strong_number: Schema.optional(Schema.String),
  lemma: Schema.String,
  transliteration: Schema.optional(Schema.String),
  definition: Schema.String,
  language: Schema.optional(Schema.String),
  authors: Schema.optional(Schema.String),
});

export type LexiconEntryDecoded = Schema.Schema.Type<typeof LexiconEntrySchema>;

/**
 * Validates a single directional boundary word search result.
 */
export const BoundaryDirectionResultSchema = Schema.Struct({
  pattern: Schema.String,
  startLetter: LetterGlyphSchema,
  endLetter: LetterGlyphSchema,
  totalMatches: Schema.Number,
  matches: Schema.Array(LexiconEntrySchema),
});

export type BoundaryDirectionResultDecoded = Schema.Schema.Type<typeof BoundaryDirectionResultSchema>;

/**
 * Validates bidirectional boundary word search result.
 */
export const BoundaryWordsResultSchema = Schema.Struct({
  forward: BoundaryDirectionResultSchema,
  reverse: BoundaryDirectionResultSchema,
});

export type BoundaryWordsResultDecoded = Schema.Schema.Type<typeof BoundaryWordsResultSchema>;

/**
 * Validates language word data.
 */
export const LanguageWordDataSchema = Schema.Struct({
  word: Schema.String,
  spaced: Schema.String,
  letters: Schema.Array(LetterGlyphSchema),
  dictionaryMatches: Schema.Array(LexiconEntrySchema),
  boundaryWords: Schema.optional(BoundaryWordsResultSchema),
});

export type LanguageWordDataDecoded = Schema.Schema.Type<typeof LanguageWordDataSchema>;

/**
 * Validates distance gematria and numerals.
 */
export const DistanceGematriaSchema = Schema.Struct({
  value: Schema.Number,
  hebrewNumeral: Schema.String,
  greekNumeral: Schema.String,
  symbolicNote: Schema.optional(Schema.String),
});

export type DistanceGematriaDecoded = Schema.Schema.Type<typeof DistanceGematriaSchema>;

/**
 * Validates a zero word chunk.
 */
export const ZeroWordChunkSchema = Schema.Struct({
  chunkIndex: Schema.Number,
  zeroIndex: Schema.Number,
  distance: Schema.Number,
  digits: Schema.String,
  hebrew: LanguageWordDataSchema,
  aramaic: LanguageWordDataSchema,
  greek: LanguageWordDataSchema,
  latin: LanguageWordDataSchema,
  distanceGematria: DistanceGematriaSchema,
  digitSum: Schema.Number,
  digitalRoot: Schema.Number,
});

export type ZeroWordChunkDecoded = Schema.Schema.Type<typeof ZeroWordChunkSchema>;

/**
 * Validates complete zero-split result.
 */
export const ZeroSplitResultSchema = Schema.Struct({
  input: Schema.String,
  totalDigits: Schema.Number,
  totalZeros: Schema.Number,
  totalWords: Schema.Number,
  words: Schema.Array(ZeroWordChunkSchema),
  fullHebrewSentence: Schema.String,
  fullAramaicSentence: Schema.String,
  fullGreekSentence: Schema.String,
  fullLatinSentence: Schema.String,
  intervalVector: Schema.Array(Schema.Number),
  trailingDigits: Schema.optional(Schema.String),
});

export type ZeroSplitResultDecoded = Schema.Schema.Type<typeof ZeroSplitResultSchema>;

/**
 * Validates options for digit conversion.
 */
export const DigitConverterOptionsSchema = Schema.Struct({
  useStigmaForSix: Schema.optional(Schema.Boolean),
  lookupDictionary: Schema.optional(Schema.Boolean),
  boundaryWordsLimit: Schema.optional(Schema.Number),
});

export type DigitConverterOptionsDecoded = Schema.Schema.Type<typeof DigitConverterOptionsSchema>;

/**
 * Validates CLI command name literal.
 */
export const CliCommandNameSchema = Schema.Literal(
  "help",
  "numbers",
  "digits",
  "cipher",
  "cube",
  "keystone",
  "temple",
  "phrases",
  "dual-seal",
  "monograph",
  "visualizer",
  "tesseract",
  "colophon",
  "serve"
);

export type CliCommandNameDecoded = Schema.Schema.Type<typeof CliCommandNameSchema>;

/**
 * Validates mirror axis literal.
 */
export const MirrorAxisSchema = Schema.Literal("horizontal", "vertical", "both", "none");

export type MirrorAxisDecoded = Schema.Schema.Type<typeof MirrorAxisSchema>;

/**
 * Validates parsed CLI command object.
 */
export const CliParsedCommandSchema = Schema.Struct({
  command: CliCommandNameSchema,
  rawArgs: Schema.Array(Schema.String),
  numbers: Schema.optional(Schema.Array(Schema.Number)),
  digitInput: Schema.optional(Schema.String),
  cipherInput: Schema.optional(Schema.String),
  mirrorAxis: Schema.optional(MirrorAxisSchema),
  verbose: Schema.Boolean,
  focusWord: Schema.optional(Schema.Number),
  outputFile: Schema.String,
  port: Schema.optional(Schema.Number),
});

export type CliParsedCommandDecoded = Schema.Schema.Type<typeof CliParsedCommandSchema>;

/**
 * Validates CLI execution result.
 */
export const CliExecutionResultSchema = Schema.Struct({
  command: CliCommandNameSchema,
  exitCode: Schema.Number,
  output: Schema.String,
  error: Schema.optional(Schema.String),
  details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown })),
});

export type CliExecutionResultDecoded = Schema.Schema.Type<typeof CliExecutionResultSchema>;

/**
 * Validates numeral breakdown.
 */
export const NumeralBreakdownSchema = Schema.Struct({
  name: Schema.String,
  symbol: Schema.String,
  value: Schema.Number,
});

export type NumeralBreakdownDecoded = Schema.Schema.Type<typeof NumeralBreakdownSchema>;

/**
 * Validates standard number calculation result.
 */
export const StandardNumberCalculationSchema = Schema.Struct({
  number: Schema.Number,
  hebrew: Schema.Struct({
    numeral: Schema.String,
    plain: Schema.String,
    breakdown: Schema.Array(NumeralBreakdownSchema),
  }),
  greek: Schema.Struct({
    numeral: Schema.String,
    plain: Schema.String,
    breakdown: Schema.Array(NumeralBreakdownSchema),
  }),
});

export type StandardNumberCalculationDecoded = Schema.Schema.Type<typeof StandardNumberCalculationSchema>;
