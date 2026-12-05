import { Stream } from "effect";

/**
 * Configuration options for constrained permutation streaming.
 *
 * Mathematical Foundations:
 * In combinatorial search spaces and cryptanalytic grid reconstruction, a sequence of
 * length $N$ is partitioned into two disjoint index subsets:
 * 1. Fixed Coordinates $\mathcal{I}_{\text{fixed}} \subset \{0, 1, \dots, N-1\}$ where
 *    each coordinate $i \in \mathcal{I}_{\text{fixed}}$ is locked to a predetermined value $f_i \in T$.
 * 2. Free Coordinate Slots $\mathcal{I}_{\text{free}} = \{0, 1, \dots, N-1\} \setminus \mathcal{I}_{\text{fixed}}$
 *    of cardinality $K = |\mathcal{I}_{\text{free}}| = N - |\mathcal{I}_{\text{fixed}}|$.
 *
 * The pool sequence $\mathcal{P} = \langle p_0, p_1, \dots, p_{K-1} \rangle$ supplies elements
 * to be permuted across the free slots. The total number of valid constrained sequences is:
 *
 * $$P(K) = |\mathcal{P}|! = K!$$
 *
 * @typeParam T - The element type of the sequence.
 */
export interface ConstrainedStreamConfig<T> {
  /**
   * The total length $N$ of every emitted permutation array.
   * Must satisfy the dimension conservation equality:
   * $$N = |\text{fixed}| + |\text{pool}|$$
   */
  readonly totalLength: number;

  /**
   * Immutable mapping of zero-indexed positions to locked invariant values.
   * Elements at these indices will never change position across any generated candidate.
   */
  readonly fixed: ReadonlyMap<number, T>;

  /**
   * Available elements to be permuted across all remaining unfilled indices.
   * The cardinality $|\text{pool}|$ must exactly equal $\text{totalLength} - \text{fixed.size}$.
   */
  readonly pool: readonly T[];
}

/**
 * Public function contract for lazy, memory-bounded constrained permutation streaming.
 *
 * Mathematical Foundations & Lifecycle Context:
 * Operating at Step 41 of the 50-step deciphering lifecycle (Combinatorics & Constrained
 * Lazy Permutation Streams over Fixed Coordinates), this function generates candidate sequences
 * by interleaving invariant locked coordinates with permutations of the free pool elements.
 *
 * Combinatorial Complexity:
 * For $K = |\text{pool}|$ free positions, there exist $K!$ distinct permutations:
 *
 * $$P(\text{free}) = K! = \prod_{j=1}^K j$$
 *
 * Emitting all $K!$ arrays into memory would precipitate heap exhaustion for $K \ge 10$.
 * By utilizing an `effect/Stream`, permutations are produced lazily and iteratively with $O(1)$
 * auxiliary memory overhead relative to the factorial state space. Downstream consumers can apply
 * backpressure, early termination (`Stream.take`), or linguistic/algebraic filters (`Stream.filter`)
 * without evaluating unexplored combinatorial branches.
 *
 * Mathematical & Operational Invariants:
 * 1. Fixed Invariance:
 *    For every emitted candidate $A$ and every pair $(idx, val) \in \text{config.fixed}$,
 *    $A[idx] \equiv val$.
 * 2. Dimension Conservation:
 *    Every emitted array has length exactly equal to `config.totalLength`.
 *    If $\text{config.fixed.size} + \text{config.pool.length} \ne \text{config.totalLength}$,
 *    or if any fixed index is out of bounds $[0, \text{totalLength}-1]$, the stream dies
 *    defectively with `MatrixDimensionError`.
 * 3. Deep Immutability:
 *    Every emitted permutation array is deeply frozen via `Object.freeze()`.
 *    The input configuration and its collections are never mutated.
 * 4. Memory Boundedness:
 *    Maintains $O(N)$ working state ($O(1)$ auxiliary overhead) rather than buffering $K!$ candidates.
 *
 * @typeParam T - The element type of the sequence to permute.
 * @param config - The constrained permutation streaming configuration.
 * @returns An `effect/Stream` lazily yielding deeply frozen constrained permutation arrays.
 *
 * @example
 * ```typescript
 * import { streamPermutationsExcluding } from "./stream-permutations-excluding.ts";
 * import { Stream, Effect } from "effect";
 *
 * const stream = streamPermutationsExcluding({
 *   totalLength: 5,
 *   fixed: new Map([[0, "א"], [4, "ת"]]),
 *   pool: ["ב", "ג", "ד"]
 * });
 *
 * const pipeline = stream.pipe(
 *   Stream.take(3),
 *   Stream.runCollect
 * );
 *
 * const chunk = Effect.runSync(pipeline);
 * console.log(chunk.length); // 3
 * ```
 */
export type StreamPermutationsExcludingFn = <T>(
  config: ConstrainedStreamConfig<T>
) => Stream.Stream<readonly T[], never, never>;
