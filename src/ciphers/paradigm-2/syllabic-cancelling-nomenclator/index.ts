/**
 * @file Public Barrel for Syllabic Cancelling Nomenclator (The Great Cipher of Louis XIV).
 * @module @geometry/matrix-sdk/ciphers/paradigm-2/syllabic-cancelling-nomenclator
 *
 * Step 33 in the 50-step deciphering lifecycle.
 */

export {
  CancellingNomenclatorResult,
  GreatCipherNomenclator,
  safeMod,
  safeMod22,
  syllabicCancellingNomenclator,
} from "./syllabic-cancelling-nomenclator.ts";

export type {
  CancellingNomenclatorResultInterface,
  CancellingOptions,
  DecipherStepTrace,
  GreatCipherDictionary,
  GreatCipherNomenclatorInterface,
} from "./syllabic-cancelling-nomenclator.types.ts";
