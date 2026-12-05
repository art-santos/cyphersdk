import { generateSpellingVariants } from "../spelling-variant-expansion/index.ts";
import type { TargetPadderOptions } from "./target-length-seal-padder.types.ts";

/**
 * Fits a Hebrew word to a strict target seal dimension by selecting legitimate
 * morphological spelling variants (Ktiv Male plene expansions and Ktiv Kaser defective contractions).
 *
 * Mathematical Formulation:
 * In historical cryptanalysis and magic square seal construction (e.g. $n \times n$ grids for $n \in \{3, 4, 5\}$),
 * rows and columns must strictly match grid dimensions without injecting arbitrary null characters:
 * $$C_n(w) = \{ v \in V \mid |v| = n \}$$
 * where $V = \text{generateSpellingVariants}(w)$ and $|v|$ denotes string character length.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(|V|)$ where $|V|$ is the number of variants produced by morphological expansion ($|V| \le \text{maxVariants}$).
 * - Space Complexity: $O(|C_n(w)|)$ for the filtered and deduplicated candidate collection.
 *
 * Invariants & Guarantees:
 * - Strict Dimension Adherence: Every string $v$ in the returned array satisfies $v.\text{length} === \text{targetLength}$.
 * - Empty Set Defense: Returns an empty frozen array `[]` when no historical variant matches $\text{targetLength}$.
 * - Deep Immutability: The returned array is frozen using `Object.freeze()`.
 *
 * @param word The input Hebrew word to fit to the target seal length.
 * @param targetLength The strict character length $n \in \mathbb{N}^+$ required by the seal dimension.
 * @param options Optional configuration parameters controlling expansion and reduction behavior.
 * @returns A deeply frozen array of unique variant strings matching the target length.
 *
 * @example
 * ```typescript
 * import { padWordToTargetLength } from "./target-length-seal-padder.ts";
 *
 * // Expand "דוד" (length 3) to 4x4 seal dimension
 * const candidates4 = padWordToTargetLength("דוד", 4);
 * console.log(candidates4); // ["דויד"]
 *
 * // Contract "קדוש" (length 4) to 3x3 seal dimension
 * const candidates3 = padWordToTargetLength("קדוש", 3);
 * console.log(candidates3); // ["קדש"]
 *
 * // Fallback returns empty array when dimension is impossible
 * const impossible = padWordToTargetLength("דוד", 10, { allowFallback: false });
 * console.log(impossible); // []
 * ```
 */
export function padWordToTargetLength(
  word: string,
  targetLength: number,
  options?: TargetPadderOptions
): readonly string[] {
  if (typeof word !== "string" || word.trim().length === 0) {
    return Object.freeze([]);
  }

  if (
    typeof targetLength !== "number" ||
    targetLength <= 0 ||
    !Number.isInteger(targetLength)
  ) {
    return Object.freeze([]);
  }

  const clean = word.trim();
  const variants = generateSpellingVariants(clean, options);
  const matched = variants.filter((candidate) => candidate.length === targetLength);
  const unique = Array.from(new Set(matched));

  return Object.freeze(unique);
}
