import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";
import type {
  InversionMatcherOptions,
  InversionPair,
} from "./circuit-inversion-matcher.types.ts";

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
 * Computes canonical non-negative residue in an arbitrary modulo ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Mathematical Properties:
 * - For modulus $m > 0$ and arbitrary integer $n \in \mathbb{Z}$:
 *   $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 * - When $m \le 0$, arithmetic is undefined in positive rings; returns 0 safely.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$
 * - Space Complexity: $O(1)$
 *
 * @param n - Arbitrary integer value
 * @param m - Positive modulus ($m > 0$)
 * @returns Non-negative residue in range $[0, m - 1]$, or 0 if $m \le 0$
 *
 * @example
 * ```typescript
 * safeMod(-1, 7); // 6
 * safeMod(14, 7); // 0
 * safeMod(5, 0);  // 0
 * ```
 */
export function safeMod(n: number, m: number): number {
  if (m <= 0) {
    return 0;
  }
  return ((n % m) + m) % m;
}

/**
 * Evaluates whether two coordinate sequences form a 180° central rotational inversion pair
 * across a matrix grid of dimensions $R \times C$.
 *
 * Mathematical Foundations:
 * The central point of an $R \times C$ 0-indexed discrete grid is:
 * $$(r_0, c_0) = \left( \frac{R - 1}{2}, \frac{C - 1}{2} \right)$$
 *
 * Any point $(r, c)$ reflected 180° through the central point transforms to:
 * $$r' = 2 r_0 - r = R - 1 - r$$
 * $$c' = 2 c_0 - c = C - 1 - c$$
 *
 * Path Congruence:
 * Two paths $A = [A_0, \dots, A_{k-1}]$ and $B = [B_0, \dots, B_{m-1}]$ match if:
 * 1. $k = m \ge 1$ (identical non-empty length).
 * 2. Either forward orientation holds:
 *    $$\forall i \in [0, k-1]: B_i = (R - 1 - A_{i,0}, C - 1 - A_{i,1})$$
 *    Or reverse orientation holds:
 *    $$\forall i \in [0, k-1]: B_{k - 1 - i} = (R - 1 - A_{i,0}, C - 1 - A_{i,1})$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(k)$ where $k$ is the coordinate length.
 * - Space Complexity: $O(1)$ auxiliary memory.
 *
 * @param coordsA - Ordered coordinate sequence of path A
 * @param coordsB - Ordered coordinate sequence of path B
 * @param rows - Total row count $R > 0$
 * @param cols - Total column count $C > 0$
 * @returns True if path B is the central 180° inversion of path A in forward or reverse direction
 */
function isCentralInversion(
  coordsA: readonly Coordinate[],
  coordsB: readonly Coordinate[],
  rows: number,
  cols: number
): boolean {
  if (coordsA.length === 0 || coordsA.length !== coordsB.length) {
    return false;
  }

  const len = coordsA.length;

  // 1. Test forward orientation: B[i] === reflection(A[i])
  let forwardMatch = true;
  for (let i = 0; i < len; i++) {
    const a = coordsA[i];
    const b = coordsB[i];
    if (!a || !b) {
      forwardMatch = false;
      break;
    }
    const invRow = rows - 1 - a[0];
    const invCol = cols - 1 - a[1];
    if (b[0] !== invRow || b[1] !== invCol) {
      forwardMatch = false;
      break;
    }
  }

  if (forwardMatch) {
    return true;
  }

  // 2. Test reverse orientation: B[len - 1 - i] === reflection(A[i])
  let reverseMatch = true;
  for (let i = 0; i < len; i++) {
    const a = coordsA[i];
    const b = coordsB[len - 1 - i];
    if (!a || !b) {
      reverseMatch = false;
      break;
    }
    const invRow = rows - 1 - a[0];
    const invCol = cols - 1 - a[1];
    if (b[0] !== invRow || b[1] !== invCol) {
      reverseMatch = false;
      break;
    }
  }

  return reverseMatch;
}

/**
 * Creates an immutable, deeply frozen InversionPair record.
 *
 * @param primaryCard - Reference candidate lemma card
 * @param invertedCard - Centrally inverted candidate lemma card
 * @param isExactSumMatch - True if gematria values are equal
 * @param isModuloMatch - True if gematria difference is congruent to 0 mod m
 * @param sumDelta - Absolute difference between gematria values
 * @returns Deeply frozen InversionPair record
 */
function createFrozenPair(
  primaryCard: LemmaCard,
  invertedCard: LemmaCard,
  isExactSumMatch: boolean,
  isModuloMatch: boolean,
  sumDelta: number
): InversionPair {
  return Object.freeze({
    primaryCard: Object.freeze(primaryCard),
    invertedCard: Object.freeze(invertedCard),
    isExactSumMatch,
    isModuloMatch,
    sumDelta,
  });
}

/**
 * Identifies 180° central rotational inversion pairs between geometric lemma paths across a matrix grid.
 * Operating at Step 43 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundations:
 * In a 2D matrix grid of dimensions $R \times C$, the central inversion point is:
 * $$(r_0, c_0) = \left( \frac{R - 1}{2}, \frac{C - 1}{2} \right)$$
 *
 * Under 180° point reflection across $(r_0, c_0)$, any Cartesian coordinate $(r, c)$
 * maps strictly to:
 * $$r' = 2 r_0 - r = R - 1 - r$$
 * $$c' = 2 c_0 - c = C - 1 - c$$
 *
 * Path Symmetry & Orientation:
 * Let path $A = [A_0, A_1, \dots, A_{k-1}]$ and path $B = [B_0, B_1, \dots, B_{m-1}]$
 * be ordered coordinate sequences. Paths $A$ and $B$ constitute an inversion pair if and only if:
 * 1. $k = m$ (equal coordinate length).
 * 2. Either forward orientation holds:
 *    $$\forall i \in [0, k - 1]: B_i = (R - 1 - A_{i,\text{row}}, C - 1 - A_{i,\text{col}})$$
 *    Or reverse orientation holds:
 *    $$\forall i \in [0, k - 1]: B_i = (R - 1 - A_{k - 1 - i,\text{row}}, C - 1 - A_{k - 1 - i,\text{col}})$$
 *
 * Arithmetic Comparison:
 * - Gematria delta: $\text{sumDelta} = |\text{card}_A.\text{gematria} - \text{card}_B.\text{gematria}|$.
 * - Exact sum match: $\text{isExactSumMatch} \iff \text{sumDelta} === 0$.
 * - Modular congruence: $\text{isModuloMatch} \iff \text{sumDelta} \equiv 0 \pmod m$ (where $m$ is configured).
 *
 * Algorithmic Flow:
 * 1. Validate grid dimensions ($R > 0, C > 0$). Return empty array if invalid or fewer than 2 cards.
 * 2. Pairwise iteration over candidate cards: for each $0 \le i < j < N$:
 *    a. Check length equality: $|\text{coords}(c_i)| = |\text{coords}(c_j)| \ge 1$.
 *    b. Test forward and reverse 180° central coordinate reflection via {@link isCentralInversion}.
 *    c. Compute arithmetic metrics (`sumDelta`, `isExactSumMatch`, `isModuloMatch`).
 *    d. Filter by `requireExactGematria` if configured.
 *    e. Deep-freeze valid {@link InversionPair} records via {@link createFrozenPair}.
 * 3. Return deep-frozen array of all qualifying inversion pairs.
 *
 * Complexity Guarantees:
 * - Time Complexity: $O(N^2 \cdot L)$ where $N$ is the number of lemma cards and $L$ is the average coordinate path length.
 * - Space Complexity: $O(K)$ where $K \le \binom{N}{2}$ is the number of detected inversion pairs.
 *
 * Invariants:
 * - Deep Immutability: Every returned pair and the outer collection are deep-frozen via `Object.freeze()`.
 * - Zero Duplication: Each unordered pair $\{c_i, c_j\}$ is evaluated and emitted at most once ($i < j$).
 * - Zero-any Mandate: Strict TypeScript typing throughout.
 *
 * @param cards - Array of candidate lemma cards to inspect
 * @param options - Configuration options specifying grid dimensions and gematria matching criteria
 * @returns Deeply frozen array of valid {@link InversionPair} records
 *
 * @example
 * ```typescript
 * import { findCircuitInversionPairs } from "./circuit-inversion-matcher.ts";
 *
 * const cards = [
 *   { id: "ray-top",    word: "אמת", coordinates: [[0, 0], [0, 1], [0, 2]], gematria: 441 },
 *   { id: "ray-bottom", word: "שקר", coordinates: [[3, 3], [3, 2], [3, 1]], gematria: 600 }
 * ];
 *
 * const pairs = findCircuitInversionPairs(cards, {
 *   gridDimensions: [4, 4],
 *   matchGematriaModulo: 22,
 * });
 * console.log(pairs.length); // 1
 * ```
 */
export function findCircuitInversionPairs(
  cards: readonly LemmaCard[],
  options: InversionMatcherOptions
): readonly InversionPair[] {
  const [rows, cols] = options.gridDimensions;
  if (rows <= 0 || cols <= 0 || cards.length < 2) {
    return Object.freeze([]);
  }

  const modulo = options.matchGematriaModulo;
  const requireExact = options.requireExactGematria ?? false;
  const pairs: InversionPair[] = [];

  for (let i = 0; i < cards.length; i++) {
    const cardA = cards[i];
    if (!cardA) {
      continue;
    }

    for (let j = i + 1; j < cards.length; j++) {
      const cardB = cards[j];
      if (!cardB) {
        continue;
      }

      if (!isCentralInversion(cardA.coordinates, cardB.coordinates, rows, cols)) {
        continue;
      }

      const sumDelta = Math.abs(cardA.gematria - cardB.gematria);
      const isExactSumMatch = sumDelta === 0;

      if (requireExact && !isExactSumMatch) {
        continue;
      }

      const isModuloMatch =
        modulo !== undefined && modulo > 0
          ? safeMod(cardA.gematria - cardB.gematria, modulo) === 0
          : false;

      pairs.push(
        createFrozenPair(
          cardA,
          cardB,
          isExactSumMatch,
          isModuloMatch,
          sumDelta
        )
      );
    }
  }

  return Object.freeze(pairs);
}
