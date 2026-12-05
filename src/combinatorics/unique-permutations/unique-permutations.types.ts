/**
 * Configuration options for multiset permutation generation.
 *
 * Mathematical Foundations:
 * When permuting a multiset $S = \{x_1^{k_1}, x_2^{k_2}, \dots, x_m^{k_m}\}$ of total cardinality
 * $N = \sum_{i=1}^m k_i$, the total number of distinct unique permutations is given by the
 * multinomial coefficient:
 *
 * $$\text{Unique Permutations}(S) = \frac{N!}{\prod_{i=1}^m k_i!} = \frac{N!}{k_1! \, k_2! \cdots k_m!}$$
 *
 * The options permit setting search limits for early termination in combinatorial pipelines,
 * preventing memory exhaustion or combinatorial explosions when processing large multisets.
 */
export interface PermutationOptions {
  /**
   * Maximum number of unique permutations to generate before terminating the search.
   *
   * If specified and non-negative, at most `limit` unique permutations are produced.
   * If `limit <= 0`, an empty array is returned immediately without traversing the search tree.
   * If omitted or undefined, all unique multiset permutations are generated exhaustively.
   */
  readonly limit?: number;
}

/**
 * Public function contract for generating unique multiset permutations (Gilgul).
 *
 * Mathematical Invariants:
 * 1. Exact Multiset Cardinality:
 *    $$\text{Unique Permutations}(S) = \frac{N!}{\prod_{i=1}^m k_i!}$$
 *    For distinct elements ($k_i = 1$ for all $i$), this reduces to the classical factorial $N!$.
 *    For repeated elements, branch pruning guarantees that zero duplicate permutation arrays are produced.
 *
 * 2. Algorithmic Complexity:
 *    - Time Complexity: $O\left(\frac{N!}{\prod k_i!} \cdot N\right)$ where $N$ is the number of elements.
 *    - Space Complexity: $O\left(\frac{N!}{\prod k_i!} \cdot N\right)$ to store the result, with $O(N)$ auxiliary recursion stack.
 *
 * 3. Deep Immutability:
 *    Both the outer array of permutations and each individual permutation sequence are frozen
 *    via `Object.freeze()`, ensuring defensive immutability.
 *
 * @typeParam T - The element type of the sequence (e.g. number, string, character, or object).
 * @param items - The input sequence of elements to permute.
 * @param options - Optional configuration parameters including early-termination `limit`.
 * @returns A deeply frozen array of deeply frozen unique permutation arrays.
 *
 * @example
 * ```typescript
 * import { uniquePermutations } from "./unique-permutations.ts";
 *
 * // Permuting a multiset of numbers with duplicates:
 * const perms = uniquePermutations([1, 2, 2]);
 * // Returns: [[1, 2, 2], [2, 1, 2], [2, 2, 1]] (exactly 3! / 2! = 3 items)
 *
 * // Permuting Hebrew characters with limit:
 * const letters = uniquePermutations(["א", "מ", "ת"], { limit: 2 });
 * // Returns first 2 unique permutations of the 3! = 6 total
 * ```
 */
export type UniquePermutationsFn = <T>(
  items: readonly T[],
  options?: PermutationOptions
) => readonly (readonly T[])[];
