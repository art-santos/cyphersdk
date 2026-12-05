import { Stream } from "effect";

/**
 * Public function contract for lazy, memory-bounded permutation streaming.
 *
 * Mathematical Foundations:
 * For an input sequence $S$ of cardinality $N = |S|$, the total number of sequential
 * permutations is governed by the factorial function:
 *
 * $$P(N) = N! = \prod_{k=1}^N k$$
 *
 * In cryptographic and combinatorial search spaces (e.g. $N \ge 10$), buffering all $N!$
 * permutations in memory causes exponential heap exhaustion ($10! \approx 3.6 \times 10^6$ arrays,
 * $20! \approx 2.4 \times 10^{18}$ arrays).
 *
 * By utilizing an `effect/Stream`, permutations are generated iteratively on demand with $O(1)$
 * auxiliary heap overhead beyond the active sequence vector, enabling consumers to apply early
 * termination (`Stream.take`), on-the-fly filtration (`Stream.filter`), and backpressure without
 * evaluating unvisited branches of the combinatorial tree.
 *
 * Mathematical Invariants:
 * 1. Cardinality Invariant:
 *    When consumed completely, the stream emits exactly $N!$ permutations for an array of length $N$.
 *    For $N = 0$, the stream emits exactly 1 permutation: the empty sequence `[]`.
 *
 * 2. Algorithmic Complexity:
 *    - Memory Complexity: $O(1)$ auxiliary space beyond the single state vector and tracking counters ($O(N)$ working state).
 *    - Time Complexity: $O(N! \cdot N)$ total time for exhaustive consumption, or $O(k \cdot N)$ for taking $k$ elements.
 *
 * 3. Deep Immutability:
 *    Every emitted permutation array is deeply frozen via `Object.freeze()`.
 *
 * @typeParam T - The element type of the sequence to permute.
 * @param items - The input sequence of elements.
 * @returns An `effect/Stream` lazily yielding deeply frozen permutation arrays.
 *
 * @example
 * ```typescript
 * import { streamFullPermutations } from "./stream-full-permutations.ts";
 * import { Stream, Effect } from "effect";
 *
 * // 1. Stream permutations lazily without heap blowup:
 * const stream = streamFullPermutations([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
 *
 * // 2. Consume first 5 permutations with early termination:
 * const pipeline = stream.pipe(
 *   Stream.take(5),
 *   Stream.runCollect
 * );
 *
 * const chunk = Effect.runSync(pipeline);
 * console.log(chunk.length); // 5
 * ```
 */
export type StreamFullPermutationsFn = <T>(
  items: readonly T[]
) => Stream.Stream<readonly T[], never, never>;
