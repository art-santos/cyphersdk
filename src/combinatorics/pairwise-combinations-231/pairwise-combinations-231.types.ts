/**
 * Type definitions and contracts for the 231 Gates pairwise combinations component.
 *
 * Mathematical Foundations:
 * The 231 Gates (*Rla She'arim* / רל״א שערים) represent the complete combinatorial space
 * of unordered pairs formed by the 22 letters of the canonical Hebrew alphabet.
 *
 * The number of gates is determined by the binomial coefficient:
 *
 * $$\binom{22}{2} = \frac{22 \times 21}{2} = 231$$
 *
 * In the circular wheel representation (*Galgal*), the 22 letters are equidistant on the
 * boundary of a circle over the ring $\mathbb{Z}/22\mathbb{Z}$. The circular chord distance
 * between two letters with 1-based ordinals $a, b \in [1 \dots 22]$ is defined by:
 *
 * $$d(a, b) = \min(|a - b|, 22 - |a - b|)$$
 *
 * Safe modular ring arithmetic for modulo 22 is given by:
 *
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

/**
 * Unordered bidirectional pair representing one of the 231 Gates.
 *
 * @typeParam T - The representation type for letter glyphs or ordinals (defaults to `string`).
 */
export interface GatePair<T = string> {
  /**
   * The first token of the pair (letter glyph or numeric ordinal).
   */
  readonly first: T;

  /**
   * The second token of the pair (letter glyph or numeric ordinal).
   */
  readonly second: T;

  /**
   * 1-based ordinal position of the first element in the 22-letter alphabet ($1 \dots 22$).
   */
  readonly firstOrdinal: number;

  /**
   * 1-based ordinal position of the second element in the 22-letter alphabet ($1 \dots 22$).
   */
  readonly secondOrdinal: number;

  /**
   * Linear sum of the two ordinals:
   *
   * $$\text{sum} = \text{firstOrdinal} + \text{secondOrdinal}$$
   */
  readonly sum: number;

  /**
   * Minimal circular chord distance over the Ring $\mathbb{Z}/22\mathbb{Z}$:
   *
   * $$d(a, b) = \min(|a - b|, 22 - |a - b|)$$
   */
  readonly distance: number;
}

/**
 * Options for configuring 231 Gates generation.
 */
export interface PairwiseGatesOptions {
  /**
   * Desired representation format:
   * - `"glyphs"`: Output character glyphs (default).
   * - `"numeric"`: Output 1-based numeric ordinals.
   */
  readonly format?: "glyphs" | "numeric";

  /**
   * Optional custom alphabet sequence.
   * If specified, must contain exactly 22 unique elements.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Public function contract for 231 Gates generation.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant generation of exactly 231 pairs.
 * - Space Complexity: $O(1)$ constant memory allocation for 231 pairs.
 */
export interface PairwiseCombinations231Fn {
  (options: PairwiseGatesOptions & { readonly format: "numeric" }): readonly GatePair<number>[];
  (options?: PairwiseGatesOptions & { readonly format?: "glyphs" }): readonly GatePair<string>[];
  (options?: PairwiseGatesOptions): readonly GatePair<string | number>[];
}
