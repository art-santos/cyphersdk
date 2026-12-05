import type { PermutationOptions } from "./unique-permutations.types.ts";

/**
 * Frequency bucket tracking multiplicity of a distinct element in multiset permutation.
 */
interface FrequencyBucket<T> {
  readonly item: T;
  count: number;
}

/**
 * Generates all unique permutations of a multiset sequence (Gilgul) with duplicate branch pruning.
 *
 * Mathematical Foundations:
 * When generating permutations for a multiset $S = \{x_1^{k_1}, x_2^{k_2}, \dots, x_m^{k_m}\}$
 * where $N = \sum_{i=1}^m k_i$, the total number of distinct unique permutations is governed by
 * the multinomial coefficient:
 *
 * $$\text{Unique Permutations}(S) = \frac{N!}{\prod_{i=1}^m k_i!} = \frac{N!}{k_1! \, k_2! \cdots k_m!}$$
 *
 * Classical permutation generators such as naive Heap's algorithm generate $N!$ leaf nodes, which
 * leads to combinatorial blowup and identical duplicate rows when items contain duplicate values
 * (e.g. for identical items $k_1 = N$, Heap's algorithm unnecessarily evaluates $N!$ branches).
 *
 * This algorithm employs depth-first backtracking over the unique element frequency distribution:
 * 1. Frequency Distribution:
 *    Calculates multiplicity $k_i$ for each unique element $x_i \in S$ using map grouping.
 * 2. Pruned Search Tree:
 *    At recursion depth $d \in [0, N-1]$, iterates strictly over distinct available elements
 *    with positive remaining counts ($k_i > 0$), pruning all redundant permutation branches.
 * 3. Early Termination:
 *    If `options.limit` is provided, halts immediately upon discovering the requested number
 *    of permutations without continuing traversal of the search tree.
 * 4. Deep Immutability:
 *    The returned array and all generated permutation sub-arrays are deeply frozen via
 *    `Object.freeze()`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O\left(\frac{N!}{\prod_{i=1}^m k_i!} \cdot N\right)$ where $N$ is input length.
 * - Space Complexity: $O\left(\frac{N!}{\prod_{i=1}^m k_i!} \cdot N\right)$ to store results,
 *   with $O(N)$ auxiliary recursion stack and $O(m)$ frequency map space ($m \le N$).
 *
 * @typeParam T - The element type of the sequence.
 * @param items - The input sequence of elements to permute.
 * @param options - Optional configuration options, including early-termination `limit`.
 * @returns An immutable array containing unique immutable permutation arrays.
 *
 * @example
 * ```typescript
 * import { uniquePermutations } from "./unique-permutations.ts";
 *
 * // Example 1: Permuting numbers with repeated elements
 * const perms = uniquePermutations([1, 2, 2]);
 * // Output:
 * // [
 * //   [1, 2, 2],
 * //   [2, 1, 2],
 * //   [2, 2, 1]
 * // ] (3! / 2! = 3 unique permutations)
 *
 * // Example 2: Permuting Hebrew letters with search limit
 * const gilgul = uniquePermutations(["א", "א", "ב"], { limit: 2 });
 * // Output:
 * // [
 * //   ["א", "א", "ב"],
 * //   ["א", "ב", "א"]
 * // ]
 * ```
 */
export function uniquePermutations<T>(
  items: readonly T[],
  options?: PermutationOptions
): readonly (readonly T[])[] {
  const limit = options?.limit;

  // If a non-positive limit is specified, terminate immediately with an empty array
  if (limit !== undefined && limit <= 0) {
    return Object.freeze([]);
  }

  const n = items.length;

  // Base case: empty array has exactly 1 permutation, the empty sequence [[]]
  if (n === 0) {
    return Object.freeze([Object.freeze([])]);
  }

  // Build frequency distribution for distinct elements in insertion order
  const frequencyMap = new Map<T, number>();
  for (let i = 0; i < n; i++) {
    const item = items[i]!;
    const currentCount = frequencyMap.get(item) ?? 0;
    frequencyMap.set(item, currentCount + 1);
  }

  // Linearize frequency buckets for fast index-based traversal
  const buckets: FrequencyBucket<T>[] = [];
  for (const [item, count] of frequencyMap.entries()) {
    buckets.push({ item, count });
  }

  const numBuckets = buckets.length;
  const results: (readonly T[])[] = [];
  const currentPath: T[] = new Array<T>(n);

  /**
   * Recursive depth-first search exploring pruned branches.
   *
   * @param depth - Current recursion depth in $[0, N]$.
   * @returns `true` if limit has been reached and traversal should abort, `false` otherwise.
   */
  function backtrack(depth: number): boolean {
    if (depth === n) {
      results.push(Object.freeze([...currentPath]));
      return limit !== undefined && results.length >= limit;
    }

    for (let i = 0; i < numBuckets; i++) {
      const bucket = buckets[i]!;
      if (bucket.count > 0) {
        bucket.count--;
        currentPath[depth] = bucket.item;

        const limitReached = backtrack(depth + 1);

        bucket.count++;

        if (limitReached) {
          return true;
        }
      }
    }

    return false;
  }

  backtrack(0);

  return Object.freeze(results);
}
