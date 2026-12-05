export {
  calculateEntropyAndDivergence,
  EntropyDivergenceProfile,
  HEBREW_LETTER_FREQUENCIES_22,
  ENGLISH_LETTER_FREQUENCIES_26,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  DEFAULT_ALPHABET_SIZE,
  DEFAULT_EPSILON,
  DEFAULT_KL_THRESHOLD,
  safeMod22,
  safeMod,
} from "./calculate-entropy-divergence.ts";

export type {
  SymbolDivergenceEntry,
  EntropyOptions,
  EntropyDivergenceProfileInterface,
} from "./calculate-entropy-divergence.types.ts";
