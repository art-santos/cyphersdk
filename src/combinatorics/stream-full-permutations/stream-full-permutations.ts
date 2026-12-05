import { Stream } from "effect";
import type { StreamFullPermutationsFn } from "./stream-full-permutations.types.ts";

/**
 * Iterative generator producing full permutations of an input sequence via Heap's algorithm.
 *
 * Mathematical Foundations:
 * For a finite sequence $S = \langle x_0, x_1, \dots, x_{N-1} \rangle$ of cardinality $N = |S|$,
 * the symmetric group $S_N$ contains $N!$ bijective mappings $\sigma: S \to S$.
 *
 * Heap's algorithm generates every permutation of $N$ elements by systematically swapping a single
 * pair of elements at each step, minimizing data movement and avoiding recursive call stack overhead.
 * At each iteration $i \in [1, N-1]$, state counters $c[i]$ track the number of swaps executed at the
 * current subproblem depth:
 * - If $i$ is odd: element $a[c[i]]$ is swapped with $a[i]$.
 * - If $i$ is even: element $a[0]$ is swapped with $a[i]$.
 *
 * This iterative state machine achieves an optimal amortized time complexity of $O(1)$ per yield,
 * with strictly $O(N)$ working space ($O(1)$ auxiliary overhead relative to the $N!$ output space).
 *
 * @typeParam T - The element type of the sequence.
 * @param items - The source array of elements to permute.
 * @returns An iterator lazily yielding deeply frozen permutation arrays.
 */
function* generatePermutations<T>(
  items: readonly T[]
): Generator<readonly T[], void, unknown> {
  const n = items.length;

  // Base Case: Empty sequence yields exactly one permutation, the empty array []
  if (n === 0) {
    yield Object.freeze([]);
    return;
  }

  // Working copy preserving the immutability of the original input array
  const a: T[] = [...items];
  // Heap's algorithm counter stack tracking recursion state
  const c: number[] = new Array<number>(n).fill(0);

  // Yield initial permutation configuration
  yield Object.freeze([...a]);

  let i = 1;
  while (i < n) {
    const count = c[i];
    if (count !== undefined && count < i) {
      // If i is odd, swap index c[i] with i; if i is even, swap index 0 with i
      const k = i % 2 === 1 ? count : 0;
      const temp = a[k];
      const ai = a[i];

      if (temp !== undefined && ai !== undefined) {
        a[k] = ai;
        a[i] = temp;
      }

      c[i] = count + 1;
      i = 1;

      // Yield frozen copy of current permutation
      yield Object.freeze([...a]);
    } else {
      c[i] = 0;
      i++;
    }
  }
}

/**
 * Generates an $O(1)$-memory lazy stream yielding full factorial permutations of an array.
 *
 * Mathematical Foundations:
 * For an input array of length $N$, the number of full permutations is $N! = \prod_{k=1}^N k$.
 * Eager generation preallocates $N!$ arrays, precipitating rapid heap exhaustion when $N \ge 10$
 * ($10! = 3,628,800$, $20! \approx 2.43 \times 10^{18}$).
 *
 * This function constructs an `effect/Stream` driven by an iterative generator implementing
 * Heap's permutation algorithm. Instead of computing the full combinatorial space eagerly,
 * each permutation is materialized on demand as downstream consumers pull from the stream.
 *
 * Algorithmic Invariants & Guarantees:
 * 1. Base Case Invariant:
 *    - For an empty sequence `[]`, emits exactly one empty sequence `[]`.
 *    - For a single-element sequence `[x]`, emits `[x]`.
 * 2. Cardinality Invariant:
 *    - For an array of $N$ items, emits exactly $N!$ permutations when consumed exhaustively.
 * 3. Lazy Evaluation & Resource Safety:
 *    - Downstream operators (e.g. `Stream.take(k)`, `Stream.filter`) control the rate of execution.
 *    - Early termination halts the underlying generator cleanly without memory leaks or unused allocations.
 * 4. Deep Immutability:
 *    - Every emitted permutation array is defensively frozen via `Object.freeze()`.
 *    - The input `items` sequence is never mutated.
 * 5. Algorithmic Complexity:
 *    - Time Complexity: $O(1)$ amortized time per emitted permutation; $O(N! \cdot N)$ for exhaustive consumption.
 *    - Space Complexity: $O(N)$ working memory, representing $O(1)$ auxiliary overhead relative to $O(N!)$ space.
 *
 * @typeParam T - The element type of the sequence.
 * @param items - The sequence of elements to permute.
 * @returns An Effect Stream lazily emitting frozen permutation arrays.
 *
 * @example
 * ```typescript
 * import { streamFullPermutations } from "./stream-full-permutations.ts";
 * import { Stream, Effect, Chunk } from "effect";
 *
 * // Example 1: Stream full permutations of 3 numbers
 * const stream = streamFullPermutations([1, 2, 3]);
 * const effect = Stream.runCollect(stream);
 * const chunk = Effect.runSync(effect);
 * console.log(chunk.length); // 6
 *
 * // Example 2: Early termination on large space (10! = 3,628,800)
 * const largeStream = streamFullPermutations([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).pipe(
 *   Stream.take(3),
 *   Stream.runCollect
 * );
 * const firstThree = Effect.runSync(largeStream);
 * console.log(firstThree.length); // 3 (computes instantaneously without memory spike)
 * ```
 */
export const streamFullPermutations: StreamFullPermutationsFn = <T>(
  items: readonly T[]
): Stream.Stream<readonly T[], never, never> => {
  return Stream.suspend(() =>
    Stream.fromIterable({
      [Symbol.iterator]: () => generatePermutations(items)
    })
  );
};
