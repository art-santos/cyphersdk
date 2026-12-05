/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/canonical-miluy-triad
 * @description
 * Barrel exports for the Canonical Miluy Triad Expander Quad (Step 38a).
 */

export {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  CANONICAL_MILUY_TRIADS,
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_GEMATRIA_VALUES,
} from "./canonical-miluy-triad.ts";

export type {
  MiluyTriadTuple,
  MiluyTriadRecord,
  ExpandMiluyTriadOptions,
  ExpandLetterToTriadFn,
} from "./canonical-miluy-triad.types.ts";
