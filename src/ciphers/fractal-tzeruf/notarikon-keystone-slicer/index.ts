/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/notarikon-keystone-slicer
 * @description
 * Barrel exports for the Notarikon Keystone Slicer Quad (Step 38j).
 */

export {
  extractNotarikon,
  notarikonKeystoneSlicer,
  charToHebrewOrdinal,
  charToHebrewGematria,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_ORDINAL_MAP,
  STANDARD_GEMATRIA_VALUES,
} from "./notarikon-keystone-slicer.ts";

export type {
  NotarikonMode,
  NotarikonResult,
  ExtractNotarikonFn,
  NotarikonKeystoneSlicerFn,
} from "./notarikon-keystone-slicer.types.ts";
