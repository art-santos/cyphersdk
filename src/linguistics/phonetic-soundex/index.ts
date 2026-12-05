/**
 * @file Hebrew Phonetic Soundex Component Barrel
 * @module @geometry/matrix-sdk/linguistics/phonetic-soundex
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Phonetic Soundex)
 *
 * Provides anatomical point-of-articulation phonetic classification (Sefer Yetzirah)
 * for ancient Hebrew cryptanalysis, homophone matching, and scribal error tolerance.
 */

export {
  HEBREW_SPEECH_ORGAN_MAP,
  phoneticSoundex,
  safeModuloRing22,
  soundexDistance,
} from "./phonetic-soundex.ts";

export type {
  HebrewOrganMap,
  PhoneticSoundexFn,
  SoundexDistanceFn,
  SpeechOrganCategory,
  SpeechOrganCode,
} from "./phonetic-soundex.types.ts";
