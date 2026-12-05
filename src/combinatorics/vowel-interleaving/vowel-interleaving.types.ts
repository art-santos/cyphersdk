/**
 * Configuration input for vowel interleaving Cartesian expansion.
 *
 * Mathematical Foundations:
 * Given a sequence of $N$ consonantal tokens $C = (c_0, c_1, \dots, c_{N-1})$ and $k$ vowel slots
 * $V = (V_0, V_1, \dots, V_{k-1})$ where each slot $V_i$ contains a finite set of vowel candidate
 * alternatives, the total number of vocalized candidate words is governed by the Cartesian product
 * cardinality:
 *
 * $$|\text{Candidates}| = \prod_{i=0}^{k-1} |V_i|$$
 *
 * In historical Hebrew cryptanalysis (*Niqqud Permutation*), unpointed consonantal roots are expanded
 * across potential vocalization layers to reconstruct lexical candidate tokens prior to dictionary
 * filtration.
 *
 * @typeParam T - The token representation type (defaults to `string`, supporting unicode characters,
 *                grapheme clusters, or numeric alphabet ordinals).
 */
export interface VowelInterleavingInput<T = string> {
  /**
   * The ordered sequence of consonantal root characters or tokens.
   */
  readonly consonants: readonly T[];

  /**
   * The ordered sequence of vowel candidate alternatives for each interstice slot.
   * Slot $i$ attaches immediately after consonant $i$.
   */
  readonly vowelSlots: readonly (readonly T[])[];
}

/**
 * Public function contract for vowel interleaving Cartesian expansion.
 *
 * Mathematical Invariants:
 * 1. Cartesian Product Cardinality:
 *    $$|\text{Candidates}| = \prod_{i=0}^{k-1} |V_i|$$
 *    If $k = 0$ (no vowel slots), $|\text{Candidates}| = 1$, returning the original consonant sequence.
 *    If any slot $V_i$ is empty ($|V_i| = 0$), $|\text{Candidates}| = 0$, returning an empty array.
 *
 * 2. Slot Matching Invariant:
 *    The number of vowel slots $k$ must not exceed the available consonant interstices:
 *    $$k \le |C| + 1$$
 *    If $k > |C| + 1$, a `VectorDimensionMismatchError` is raised.
 *
 * 3. Algorithmic Complexity:
 *    - Time Complexity: $O\left((|C| + k) \cdot \prod_{i=0}^{k-1} |V_i|\right)$.
 *    - Space Complexity: $O\left((|C| + k) \cdot \prod_{i=0}^{k-1} |V_i|\right)$ to store results.
 *
 * 4. Defensive Immutability:
 *    The outer returned array and all candidate token sequences are deeply frozen via `Object.freeze()`.
 *
 * @typeParam T - The token representation type.
 * @param input - The consonantal sequence and vowel slot candidate sets.
 * @returns A deeply frozen array of deeply frozen vocalized token sequences.
 *
 * @example
 * ```typescript
 * import { vowelInterleaving } from "./vowel-interleaving.ts";
 *
 * // Expand Hebrew root B-R-A with candidate vowels:
 * const candidates = vowelInterleaving({
 *   consonants: ["ב", "ר", "א"],
 *   vowelSlots: [
 *     ["ַ", "ָ"], // Patach, Kamatz after 'ב'
 *     ["ֵ", "ְ"]  // Tsere, Sheva after 'ר'
 *   ]
 * });
 * // Produces 2 * 2 = 4 candidates:
 * // [["ב", "ַ", "ר", "ֵ", "א"], ["ב", "ַ", "ר", "ְ", "א"], ["ב", "ָ", "ר", "ֵ", "א"], ["ב", "ָ", "ר", "ְ", "א"]]
 * ```
 */
export type VowelInterleavingFn = <T = string>(
  input: VowelInterleavingInput<T>
) => readonly (readonly T[])[];
