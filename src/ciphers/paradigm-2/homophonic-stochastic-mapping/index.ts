export {
  HomophonicCipher,
  homophonicStochasticMapping,
  decryptHomophonicMapping,
  safeMod,
  safeMod22,
  HEBREW_LETTER_FREQUENCIES_22,
} from "./homophonic-stochastic-mapping.ts";

export {
  OverlappingTokenError,
} from "./homophonic-stochastic-mapping.types.ts";

export type {
  HomophoneToken,
  HomophoneTable,
  UnknownTokenStrategy,
  UnmappedCharStrategy,
  HomophonicOptions,
  HomophonicCipherInterface,
} from "./homophonic-stochastic-mapping.types.ts";
