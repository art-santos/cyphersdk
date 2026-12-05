/**
 * @file Hebrew Lexical Dictionary Component Barrel
 * @module @geometry/matrix-sdk/linguistics/lexical-dictionary
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Lexical Dictionary)
 *
 * Provides in-memory, offline biblical Hebrew dictionary lookup and phonetic soundex
 * cluster matching as an Effect-TS service layer.
 */

export {
  CANONICAL_BIBLICAL_HEBREW_WORDS,
  HebrewDictionaryLive,
  createHebrewDictionaryService,
  makeHebrewDictionaryTestLayer,
  safeModuloRing22,
} from "./lexical-dictionary.ts";

export {
  HebrewDictionary,
} from "./lexical-dictionary.types.ts";

export type {
  CreateHebrewDictionaryServiceFn,
  HebrewDictionaryLiveLayer,
  HebrewDictionaryService,
  MakeHebrewDictionaryTestLayerFn,
  SafeModuloRing22Fn,
} from "./lexical-dictionary.types.ts";
