import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";

/**
 * Keystone junction node indicating spatial intersection degree and passing paths.
 * Encapsulates the 0-indexed Cartesian coordinate of the intersection hub,
 * the nodal intersection degree $D(r, c)$, and the list of intersecting lemma card IDs.
 *
 * Mathematical Invariants:
 * - The nodal degree formula:
 *   $$D(r, c) = |\{ \text{card} \mid (r, c) \in \text{card.coordinates} \}|$$
 * - Invariant: $\text{degree} = |\text{intersectingCardIds}| \ge \text{minDegree}$.
 * - Deeply immutable structure via `Object.freeze()`.
 *
 * @example
 * ```typescript
 * const junction: KeystoneJunction = {
 *   coordinate: [1, 1],
 *   degree: 3,
 *   intersectingCardIds: ["card-01", "card-02", "card-03"],
 * };
 * ```
 */
export interface KeystoneJunction {
  /**
   * 0-indexed Cartesian coordinate tuple [row, col] of the nodal junction hub.
   */
  readonly coordinate: Coordinate;

  /**
   * Nodal intersection degree $D(r, c)$ representing the count of distinct lemma cards passing through this cell.
   */
  readonly degree: number;

  /**
   * Deterministic list of unique identifiers for lemma cards intersecting at this coordinate.
   */
  readonly intersectingCardIds: readonly string[];
}

/**
 * Configuration options for keystone junction detection.
 */
export interface KeystoneOptions {
  /**
   * Minimum intersection degree required to qualify as a keystone junction (default 3).
   * Only coordinates where at least `minDegree` distinct lemma card paths intersect will be emitted.
   */
  readonly minDegree?: number;
}

/**
 * Public function contract for keystone junction detection.
 *
 * @param cards - Array of candidate lemma cards containing spatial coordinate paths
 * @param options - Optional configuration options including minimum degree threshold
 * @returns Deeply frozen array of keystone junctions sorted by degree descending
 */
export type KeystoneJunctionDetectorFn = (
  cards: readonly LemmaCard[],
  options?: KeystoneOptions
) => readonly KeystoneJunction[];
