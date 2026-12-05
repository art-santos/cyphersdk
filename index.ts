export { greekMathLookup, hebrewMathLookup } from "./tables.ts";

export {
  Calculator,
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  formatHebrewPunctuation
} from "./calculator.ts";

export type {
  NumeralBreakdown,
  HebrewResult,
  GreekResult,
  CalculationResult,
  HebrewOptions,
  GreekOptions,
  CalculatorOptions
} from "./calculator.ts";

export {
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter
} from "./dictionary.ts";

export type {
  LexiconEntry,
  SearchOptions,
  LetterSearchOptions,
  ResolvedLetter
} from "./dictionary.ts";

export {
  splitByZeroWords,
  formatReport,
  saveReport
} from "./digit-converter.ts";

export type {
  DigitToken,
  LetterToken,
  ZeroWordChunk,
  ZeroSplitResult,
  DigitConverterOptions,
  BoundaryDirectionResult,
  BoundaryWordsResult,
  LanguageWordData
} from "./digit-converter.ts";

export * from "./cipher-matrix.ts";
export * from "./src/visualization/index.ts";
export * from "./src/index.ts";

import { greekMathLookup, hebrewMathLookup } from "./tables.ts";
import {
  Calculator,
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  formatHebrewPunctuation
} from "./calculator.ts";
import {
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter
} from "./dictionary.ts";
import {
  splitByZeroWords,
  formatReport,
  saveReport
} from "./digit-converter.ts";
import * as cipherMatrix from "./cipher-matrix.ts";

export default {
  Calculator,
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  formatHebrewPunctuation,
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter,
  splitByZeroWords,
  formatReport,
  saveReport,
  ...cipherMatrix,
  greekMathLookup,
  hebrewMathLookup,
  greek: greekMathLookup,
  hebrew: hebrewMathLookup
};
