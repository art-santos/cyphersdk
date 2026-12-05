export {
  NonCoprimeMultiplierError,
  type AffineKey,
  type AffineTransformOptions,
  type AffineOptions,
  type AffineConfig,
  type AffineCandidateResult,
  type ExtendedGCDResult,
  type ModularAffineCipherInterface,
} from "./modular-affine-mapping.types.ts";

export {
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
  BASE_TO_SOFIT_MAP,
  safeMod,
  safeMod22,
  extendedGCD,
  ModularAffineCipher,
  modularAffineMapping,
  decryptModularAffineMapping,
  crackAffine,
} from "./modular-affine-mapping.ts";
