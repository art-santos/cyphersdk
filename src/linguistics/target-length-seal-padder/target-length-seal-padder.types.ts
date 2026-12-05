import type { SpellingVariantOptions } from "../spelling-variant-expansion/index.ts";

/**
 * Options configuring target length seal padding.
 *
 * Extends {@link SpellingVariantOptions} to inherit plene (Ktiv Male) and defective (Ktiv Kaser)
 * expansion settings, adding control over fallback behavior when no historical morphological variant
 * satisfies the requested matrix dimension.
 */
export interface TargetPadderOptions extends SpellingVariantOptions {
  /**
   * If true and no morphological variant matches, allow fallback padding.
   * Default false.
   */
  readonly allowFallback?: boolean;
}

/**
 * Pure functional contract for filtering spelling variants to a strict target seal length.
 *
 * Mathematical formulation:
 * Given an input word $w \in \Sigma^*$ and target seal dimension $n \in \mathbb{N}^+$,
 * selects candidate set:
 * $$C_n(w) = \{ v \in \text{generateSpellingVariants}(w) \mid |v| = n \}$$
 *
 * Every candidate string $v$ returned by implementations of this contract MUST strictly satisfy
 * $|v| = n$, preventing coordinate misalignment and non-square deformations in magic square seals.
 *
 * @param word The input Hebrew word to fit to the seal dimension.
 * @param targetLength The exact target character length $n \in \mathbb{N}^+$.
 * @param options Configuration options for morphological expansion and fallback.
 * @returns A deeply frozen array of unique candidate variant strings satisfying $|v| = n$.
 */
export type PadWordToTargetLengthFn = (
  word: string,
  targetLength: number,
  options?: TargetPadderOptions
) => readonly string[];
