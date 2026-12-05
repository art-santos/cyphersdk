import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";
import type {
  KeystoneJunction,
  KeystoneOptions,
} from "./keystone-junction-detector.types.ts";

/**
 * Computes canonical positive residue in the modulo ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Properties:
 * - Maps any integer $n \in \mathbb{Z}$ to its unique residue $r \in [0, 21]$ such that:
 *   $$r \equiv n \pmod{22}, \quad 0 \le r < 22$$
 * - Accurately normalizes negative integers via double modulo offset arithmetic:
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$
 * - Space Complexity: $O(1)$
 *
 * @param n - Arbitrary integer value
 * @returns Non-negative residue in range $[0, 21]$
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * safeMod22(23); // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Encapsulates an internal mutable spatial bucket for accumulating intersecting card IDs.
 */
interface CoordinateBucket {
  readonly coordinate: Coordinate;
  readonly cardIds: Set<string>;
}

/**
 * Creates an immutable, deep-frozen clone of a KeystoneJunction record.
 *
 * @param coordinate - 0-indexed Cartesian coordinate [row, col]
 * @param cardIds - Set of unique lemma card IDs passing through this cell
 * @returns Deep-frozen KeystoneJunction record
 */
function createFrozenJunction(
  coordinate: Coordinate,
  cardIds: ReadonlySet<string>
): Readonly<KeystoneJunction> {
  const frozenCoordinate: Coordinate = Object.freeze([
    coordinate[0],
    coordinate[1],
  ] as const);

  const frozenCardIds: readonly string[] = Object.freeze(Array.from(cardIds));

  return Object.freeze({
    coordinate: frozenCoordinate,
    degree: cardIds.size,
    intersectingCardIds: frozenCardIds,
  });
}

/**
 * Detects keystone nodal intersection junctions across surviving lemma cards.
 * Operating at Step 43 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundations:
 * Let $C = \{ c_1, c_2, \dots, c_k \}$ be the collection of active candidate lemma cards,
 * where each card $c_i$ traces a sequence of 0-indexed Cartesian coordinates:
 * $$\text{coords}(c_i) = [ (r_{i, 1}, c_{i, 1}), (r_{i, 2}, c_{i, 2}), \dots ] \subset [0, 3] \times [0, 3]$$
 *
 * The nodal intersection degree $D(r, c)$ at spatial grid cell $(r, c)$ is defined as
 * the number of distinct lemma cards whose path traverses $(r, c)$:
 * $$D(r, c) = |\{ c \in C \mid (r, c) \in \text{coords}(c) \}|$$
 *
 * A grid cell qualifies as a keystone junction hub if and only if its nodal degree
 * meets or exceeds the configured threshold:
 * $$D(r, c) \ge \text{minDegree} \quad (\text{default: } \text{minDegree} = 3)$$
 *
 * Algorithmic Flow:
 * 1. Accumulate: Traverse all cards and coordinates, aggregating unique card IDs into
 *    a spatial coordinate map key `"${row},${col}"`.
 * 2. Filter: Discard cells where degree $D(r, c) < \text{minDegree}$.
 * 3. Sort: Order candidate hubs deterministically:
 *    - Primary order: `degree` descending (highest intersection hubs first).
 *    - Secondary order: `row` ascending.
 *    - Tertiary order: `col` ascending.
 * 4. Freeze: Deep-freeze all output objects, coordinate tuples, and ID collections.
 *
 * Complexity Guarantees:
 * - Time Complexity: $O(\sum |c_i.\text{coordinates}| + U \log U)$ where $U \le 16$ is the
 *   number of unique grid cells visited. In a $4 \times 4$ matrix, $U \le 16$, rendering
 *   sorting effectively $O(1)$ and overall execution strictly linear in the total coordinate count.
 * - Space Complexity: $O(U)$ auxiliary memory bounded by grid capacity ($16$ cells).
 *
 * Invariants:
 * - Deep Immutability: Every returned structure is deep-frozen via `Object.freeze()`.
 * - Idempotent Counting: Duplicate visits of the same coordinate within a single card
 *   are deduplicated via set semantics and do not inflate intersection degree.
 * - Determinism: Identical inputs produce identically sorted arrays across all runs.
 *
 * @param cards - Array of candidate lemma cards to evaluate
 * @param options - Optional configuration options specifying `minDegree` threshold (default: 3)
 * @returns Deeply frozen array of keystone junctions sorted by degree descending
 *
 * @example
 * ```typescript
 * import { detectKeystoneJunctions } from "./keystone-junction-detector.ts";
 *
 * const cards = [
 *   { id: "ray-1", word: "אור", coordinates: [[0, 0], [1, 1], [2, 2]], gematria: 207 },
 *   { id: "ray-2", word: "אש",  coordinates: [[0, 2], [1, 1], [2, 0]], gematria: 301 },
 *   { id: "ray-3", word: "מים", coordinates: [[1, 0], [1, 1], [1, 2]], gematria: 90 },
 * ];
 *
 * const junctions = detectKeystoneJunctions(cards);
 * console.log(junctions.length); // 1
 * console.log(junctions[0]?.coordinate); // [1, 1]
 * console.log(junctions[0]?.degree); // 3
 * ```
 */
export function detectKeystoneJunctions(
  cards: readonly LemmaCard[],
  options?: KeystoneOptions
): readonly KeystoneJunction[] {
  const minDegree = options?.minDegree ?? 3;

  if (cards.length === 0) {
    return Object.freeze([]);
  }

  // Spatial accumulation hash map: key format "${row},${col}"
  const spatialMap = new Map<string, CoordinateBucket>();

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    if (!card) {
      continue;
    }

    const coords = card.coordinates;
    for (let j = 0; j < coords.length; j++) {
      const coord = coords[j];
      if (!coord) {
        continue;
      }

      const row = coord[0];
      const col = coord[1];
      const key = `${row},${col}`;

      let bucket = spatialMap.get(key);
      if (!bucket) {
        bucket = {
          coordinate: [row, col],
          cardIds: new Set<string>(),
        };
        spatialMap.set(key, bucket);
      }

      bucket.cardIds.add(card.id);
    }
  }

  // Filter and collect candidate junctions meeting minimum degree threshold
  const qualifyingJunctions: KeystoneJunction[] = [];

  for (const bucket of spatialMap.values()) {
    if (bucket.cardIds.size >= minDegree) {
      qualifyingJunctions.push(
        createFrozenJunction(bucket.coordinate, bucket.cardIds)
      );
    }
  }

  // Sort deterministically:
  // 1. Primary: Degree descending (largest intersection hubs first)
  // 2. Secondary: Row index ascending
  // 3. Tertiary: Column index ascending
  qualifyingJunctions.sort((a, b) => {
    if (b.degree !== a.degree) {
      return b.degree - a.degree;
    }
    if (a.coordinate[0] !== b.coordinate[0]) {
      return a.coordinate[0] - b.coordinate[0];
    }
    return a.coordinate[1] - b.coordinate[1];
  });

  return Object.freeze(qualifyingJunctions);
}
