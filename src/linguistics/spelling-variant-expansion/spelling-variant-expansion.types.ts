/**
 * Configuration options for generating morphological spelling variations (Ktiv Male / Ktiv Kaser).
 */
export interface SpellingVariantOptions {
  /** If true, expands defective words by inserting matres lectionis (Vav, Yod). Default true. */
  readonly expandMale?: boolean;
  /** If true, reduces plene words by removing matres lectionis. Default true. */
  readonly reduceKaser?: boolean;
  /** Maximum number of unique variants to return. Default 50. */
  readonly maxVariants?: number;
}

/**
 * Pure functional contract for expanding a Hebrew word into morphological spelling variants.
 */
export type GenerateSpellingVariantsFn = (
  word: string,
  options?: SpellingVariantOptions
) => readonly string[];
