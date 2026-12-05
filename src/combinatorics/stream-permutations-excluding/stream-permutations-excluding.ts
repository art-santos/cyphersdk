import { Stream } from "effect";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import type {
  ConstrainedStreamConfig,
  StreamPermutationsExcludingFn,
} from "./stream-permutations-excluding.types.ts";

/**
 * Generator producing constrained permutations by interleaving invariant fixed coordinates
 * with systematically generated permutations of free pool items via Heap's algorithm.
 *
 * Mathematical Foundations:
 * Let the target sequence be indexed by $\mathcal{I} = \{0, 1, \dots, N-1\}$ where $N = \text{totalLength}$.
 * The index set is partitioned into disjoint subsets:
 * 1. Fixed Coordinates: $\mathcal{I}_{\text{fixed}} = \{ i \in \mathcal{I} \mid \text{fixed.has}(i) \}$
 * 2. Free Coordinates: $\mathcal{I}_{\text{free}} = \mathcal{I} \setminus \mathcal{I}_{\text{fixed}}$
 *
 * For $K = |\mathcal{I}_{\text{free}}| = |\text{pool}|$ free positions, the symmetric group $S_K$
 * consists of $K! = \prod_{j=1}^K j$ bijective mappings $\sigma: \mathcal{P} \to \mathcal{P}$.
 *
 * Heap's algorithm generates every permutation of the $K$ free pool items via systematic
 * minimal-swap transitions:
 * - At depth $i \in [1, K-1]$, state counters $c[i]$ track swap progress.
 * - If $i$ is odd, swap element $p[c[i]]$ with $p[i]$.
 * - If $i$ is even, swap element $p[0]$ with $p[i]$.
 *
 * In each yielded configuration, fixed entries are restored at their predetermined coordinates
 * and the current permutation vector of free items is mapped into the remaining sorted free index slots.
 *
 * Algorithmic Invariants & Guarantees:
 * - Fixed Coordinate Invariance: For every yielded candidate $A$, $A[idx] \equiv \text{fixed.get}(idx)$.
 * - Deep Immutability: Every yielded candidate array is sealed via `Object.freeze()`.
 * - Memory Boundedness: $O(N)$ working state ($O(1)$ auxiliary memory relative to $K!$ output space).
 *
 * @typeParam T - The element type of the sequence.
 * @param totalLength - The total length $N$ of the assembled candidate arrays.
 * @param fixed - Map of locked index-to-value pairs.
 * @param pool - Array of free elements to permute across remaining coordinates.
 * @param freeIndices - Sorted array of zero-indexed positions available for free elements.
 * @returns An iterator lazily yielding deeply frozen constrained permutation arrays.
 */
function* generateConstrainedPermutations<T>(
  totalLength: number,
  fixed: ReadonlyMap<number, T>,
  pool: readonly T[],
  freeIndices: readonly number[]
): Generator<readonly T[], void, unknown> {
  const k = pool.length;

  // Base Case: If pool has 0 elements, assemble the single candidate consisting solely of fixed elements.
  // When totalLength === 0, this yields the empty array [].
  if (k === 0) {
    const single: T[] = new Array<T>(totalLength);
    for (const [idx, val] of fixed.entries()) {
      single[idx] = val;
    }
    yield Object.freeze(single);
    return;
  }

  // Working copy of pool preserving input immutability
  const p: T[] = [...pool];
  // Heap's algorithm recursion stack counter
  const c: number[] = new Array<number>(k).fill(0);

  /**
   * Materializes and seals the candidate array by interleaving fixed elements
   * and current pool permutation items.
   */
  const assembleCandidate = (): readonly T[] => {
    const candidate: T[] = new Array<T>(totalLength);

    // Place invariant locked items at fixed coordinates
    for (const [idx, val] of fixed.entries()) {
      candidate[idx] = val;
    }

    // Place permuted pool items at free coordinates
    for (let j = 0; j < k; j++) {
      const freeIdx = freeIndices[j];
      const poolVal = p[j];
      if (freeIdx !== undefined && poolVal !== undefined) {
        candidate[freeIdx] = poolVal;
      }
    }

    return Object.freeze(candidate);
  };

  // Yield initial configuration
  yield assembleCandidate();

  let i = 1;
  while (i < k) {
    const count = c[i];
    if (count !== undefined && count < i) {
      const swapIdx = i % 2 === 1 ? count : 0;
      const temp = p[swapIdx];
      const pi = p[i];

      if (temp !== undefined && pi !== undefined) {
        p[swapIdx] = pi;
        p[i] = temp;
      }

      c[i] = count + 1;
      i = 1;

      yield assembleCandidate();
    } else {
      c[i] = 0;
      i++;
    }
  }
}

/**
 * Generates an $O(1)$-memory lazy stream yielding permutations of free pool elements
 * across remaining unfilled positions while locking designated fixed coordinates invariant.
 *
 * Mathematical Foundations & Lifecycle Context:
 * Operating at Step 41 of the 50-step deciphering lifecycle (Combinatorics & Constrained
 * Lazy Permutation Streams over Fixed Coordinates), this function generates candidate sequences
 * by interleaving invariant locked coordinates with permutations of free pool elements.
 *
 * In cryptanalysis of historical matrix ciphers and magic square seals, key cells (such as
 * perimeter corners, Hebrew seal letters, or center hubs) are frequently locked by external
 * mathematical constraints (e.g. magic constant $\mu = 34$ or grand total sum $3916$).
 * Exploring candidate grids requires permuting only the unconstrained free cells while
 * guaranteeing coordinate invariance for the locked positions.
 *
 * Combinatorial Counting & Complexity:
 * For $K = |\text{pool}|$ free positions, the cardinality of the search space is:
 *
 * $$P(K) = K! = \prod_{j=1}^K j$$
 *
 * Auxiliary Space Complexity:
 * Rather than eagerly allocating $K!$ arrays (which precipitates fatal heap exhaustion for
 * $K \ge 10$, where $10! \approx 3.6 \times 10^6$), this function returns an `effect/Stream`
 * driven by an iterative Heap's state machine. The auxiliary memory overhead is strictly
 * bounded by $O(N)$ working space, representing $O(1)$ auxiliary overhead relative to the
 * $K!$ output space.
 *
 * Mathematical & Operational Invariants:
 * 1. Fixed Coordinate Invariance:
 *    For every emitted candidate $A$ and every pair $(idx, val) \in \text{config.fixed}$,
 *    $A[idx] \equiv val$.
 * 2. Dimension Conservation:
 *    Emitted array length must equal `config.totalLength`. If:
 *    - $\text{fixed.size} + \text{pool.length} \ne \text{totalLength}$,
 *    - `totalLength < 0` or is non-integer,
 *    - any fixed coordinate falls outside $[0, \text{totalLength}-1]$ or is non-integer,
 *    the stream dies defectively with `MatrixDimensionError`.
 * 3. Lazy Evaluation & Backpressure:
 *    Permutations are evaluated on demand as downstream consumers pull from the stream.
 *    Early termination operators (`Stream.take`, `Stream.filter`) halt generation cleanly
 *    without unused memory overhead.
 * 4. Deep Immutability:
 *    Every emitted candidate array is defensively frozen via `Object.freeze()`.
 *    The caller's `pool` array and `fixed` map are never mutated.
 *
 * @typeParam T - The element type of the sequence.
 * @param config - Constrained permutation streaming configuration.
 * @returns An Effect Stream lazily emitting deeply frozen candidate arrays.
 *
 * @example
 * ```typescript
 * import { streamPermutationsExcluding } from "./stream-permutations-excluding.ts";
 * import { Stream, Effect } from "effect";
 *
 * // 1. Stream Hebrew cipher permutations with fixed seal terminals:
 * const stream = streamPermutationsExcluding({
 *   totalLength: 5,
 *   fixed: new Map([
 *     [0, "א"], // Aleph locked at index 0
 *     [4, "ת"]  // Tav locked at index 4
 *   ]),
 *   pool: ["ב", "ג", "ד"] // Free elements across indices 1, 2, 3
 * });
 *
 * // 2. Consume first 3 candidates lazily:
 * const pipeline = stream.pipe(
 *   Stream.take(3),
 *   Stream.runCollect
 * );
 *
 * const chunk = await Effect.runPromise(pipeline);
 * console.log(chunk.length); // 3
 * ```
 */
export const streamPermutationsExcluding: StreamPermutationsExcludingFn = <T>(
  config: ConstrainedStreamConfig<T>
): Stream.Stream<readonly T[], never, never> => {
  const { totalLength, fixed, pool } = config;

  // 1. Dimension conservation check
  if (
    totalLength < 0 ||
    !Number.isInteger(totalLength) ||
    fixed.size + pool.length !== totalLength
  ) {
    return Stream.die(
      new MatrixDimensionError({
        message: `Constrained stream dimension mismatch: fixed elements count (${fixed.size}) + pool length (${pool.length}) must equal totalLength (${totalLength})`,
        expectedCols: totalLength,
        actualCols: fixed.size + pool.length,
      })
    );
  }

  // 2. Fixed index bounds check
  for (const idx of fixed.keys()) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= totalLength) {
      return Stream.die(
        new MatrixDimensionError({
          message: `Fixed index out of bounds: index ${idx} is outside valid range [0, ${totalLength - 1}]`,
          expectedCols: totalLength,
          actualCols: idx,
        })
      );
    }
  }

  // 3. Compute sorted free index coordinates
  const freeIndices: number[] = [];
  for (let i = 0; i < totalLength; i++) {
    if (!fixed.has(i)) {
      freeIndices.push(i);
    }
  }

  // 4. Return lazy Stream wrapping generator iterator
  return Stream.suspend(() =>
    Stream.fromIterable({
      [Symbol.iterator]: () =>
        generateConstrainedPermutations(totalLength, fixed, pool, freeIndices),
    })
  );
};
