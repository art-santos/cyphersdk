export {
  calculateAutocorrelation,
  AutocorrelationProfile,
  safeMod22,
  safeMod,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  DEFAULT_MAX_LAG,
  DEFAULT_PEAK_Z_THRESHOLD,
  DEFAULT_ALPHABET_SIZE,
} from "./calculate-autocorrelation.ts";

export type {
  AutocorrelationLagResult,
  AutocorrelationOptions,
  AutocorrelationProfileInterface,
} from "./calculate-autocorrelation.types.ts";
