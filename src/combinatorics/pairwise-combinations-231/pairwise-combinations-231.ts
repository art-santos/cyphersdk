import { MatrixDimensionError } from "../../domain/errors/index.ts";
import type {
  GatePair,
  PairwiseGatesOptions,
} from "./pairwise-combinations-231.types.ts";

/**
 * Canonical 22-letter Hebrew alphabet consonantal order (Aleph to Tav).
 *
 * Ordinal mapping (1-indexed):
 * 1: א, 2: ב, 3: ג, 4: ד, 5: ה, 6: ו, 7: ז, 8: ח, 9: ט, 10: י, 11: כ,
 * 12: ל, 13: מ, 14: נ, 15: ס, 16: ע, 17: פ, 18: צ, 19: ק, 20: ר, 21: ש, 22: ת
 */
const CANONICAL_HEBREW_ALPHABET: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Standard cardinality of the Hebrew consonantal alphabet.
 */
const ALPHABET_SIZE = 22;

/**
 * Safely computes standard mathematical modulo over Ring $\mathbb{Z}/22\mathbb{Z}$:
 *
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @param n - The integer operand.
 * @param m - Modulus base (defaults to 22).
 * @returns Non-negative ring residue in range $[0, m - 1]$.
 */
function safeModRing(n: number, m: number = ALPHABET_SIZE): number {
  return ((n % m) + m) % m;
}

/**
 * Calculates the circular chord distance between two 1-based ordinals over the Ring $\mathbb{Z}/22\mathbb{Z}$:
 *
 * $$d(a, b) = \min(|a - b|, 22 - |a - b|)$$
 *
 * @param a - First 1-based letter ordinal ($1 \dots 22$).
 * @param b - Second 1-based letter ordinal ($1 \dots 22$).
 * @returns Circular chord distance in range $[1 \dots 11]$.
 */
function calculateCircularChordDistance(a: number, b: number): number {
  const linearDiff = Math.abs(a - b);
  return Math.min(linearDiff, ALPHABET_SIZE - linearDiff);
}

/**
 * Generates the complete set of 231 unordered gate pairs (*Rla She'arim* / רל״א שערים)
 * connecting every distinct letter pair across the 22-letter alphabet.
 *
 * Mathematical Foundations:
 * The 231 Gates form the foundational combinatorial pairing system in historical
 * Hebrew cryptanalysis and circular wheel ciphers (*Galgal*). For an alphabet of
 * $N = 22$ distinct letters, the number of unique bidirectional, non-reflexive pairs
 * is governed by the binomial coefficient:
 *
 * $$\binom{22}{2} = \frac{22 \times 21}{2} = 231$$
 *
 * Geometry over the Circle $\mathbb{Z}/22\mathbb{Z}$:
 * When letters are arranged equidistant along a circular perimeter:
 * - Each letter connects to exactly $22 - 1 = 21$ other letters.
 * - The circular chord distance between ordinals $a, b \in [1 \dots 22]$ is:
 *   $$d(a, b) = \min(|a - b|, 22 - |a - b|)$$
 * - Chords of distance $1 \dots 10$ occur with multiplicity 22.
 * - Chords of maximal antipodal diameter $d = 11$ occur with multiplicity 11.
 * - Total pairs: $10 \times 22 + 11 = 231$.
 *
 * Mathematical Invariants:
 * 1. Exact 231 Cardinality:
 *    Always produces strictly 231 unique unordered pairs.
 * 2. Non-Reflexivity:
 *    No self-pairs exist ($a \ne b$, `first !== second`).
 * 3. Bidirectional Uniqueness:
 *    If pair $\{a, b\}$ exists, $\{b, a\}$ is omitted.
 * 4. Deep Immutability:
 *    Both the outer pairs array and every constituent {@link GatePair} record are
 *    deeply frozen using `Object.freeze()`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time evaluation ($231$ iterations).
 * - Space Complexity: $O(1)$ constant memory allocation for $231$ frozen pair objects.
 *
 * @param options - Configuration options specifying formatting or custom alphabet.
 * @returns Deeply frozen array of 231 deeply frozen {@link GatePair} objects.
 * @throws {MatrixDimensionError} If a custom alphabet is provided whose length is not exactly 22.
 *
 * @example
 * ```typescript
 * import { pairwiseCombinations231 } from "./pairwise-combinations-231.ts";
 *
 * // 1. Standard Hebrew letter glyph pairs:
 * const gates = pairwiseCombinations231();
 * console.log(gates.length); // 231
 * console.log(gates[0]);
 * // {
 * //   first: "א",
 * //   second: "ב",
 * //   firstOrdinal: 1,
 * //   secondOrdinal: 2,
 * //   sum: 3,
 * //   distance: 1
 * // }
 *
 * // 2. Numeric ordinal pairs:
 * const numericGates = pairwiseCombinations231({ format: "numeric" });
 * console.log(numericGates[0]);
 * // {
 * //   first: 1,
 * //   second: 2,
 * //   firstOrdinal: 1,
 * //   secondOrdinal: 2,
 * //   sum: 3,
 * //   distance: 1
 * // }
 * ```
 */
export function pairwiseCombinations231(
  options: PairwiseGatesOptions & { readonly format: "numeric" }
): readonly GatePair<number>[];
export function pairwiseCombinations231(
  options?: PairwiseGatesOptions & { readonly format?: "glyphs" }
): readonly GatePair<string>[];
export function pairwiseCombinations231(
  options?: PairwiseGatesOptions
): readonly GatePair<string | number>[];
export function pairwiseCombinations231(
  options?: PairwiseGatesOptions
): readonly GatePair<string | number>[] {
  const alphabet = options?.alphabet ?? CANONICAL_HEBREW_ALPHABET;

  // Validate custom alphabet length invariant: length must equal 22
  if (alphabet.length !== ALPHABET_SIZE) {
    throw new MatrixDimensionError({
      message: `Custom alphabet must contain exactly 22 elements, received ${alphabet.length}`,
      expectedCols: ALPHABET_SIZE,
      actualCols: alphabet.length,
    });
  }

  const isNumeric = options?.format === "numeric";
  const pairs: GatePair<string | number>[] = [];

  // Generate strictly upper-triangular unordered letter pairs: 0 <= i < j < 22
  for (let i = 0; i < ALPHABET_SIZE; i++) {
    const firstOrdinal = i + 1;
    const firstGlyph = alphabet[i]!;

    for (let j = i + 1; j < ALPHABET_SIZE; j++) {
      const secondOrdinal = j + 1;
      const secondGlyph = alphabet[j]!;

      const sum = firstOrdinal + secondOrdinal;
      const distance = calculateCircularChordDistance(firstOrdinal, secondOrdinal);

      const firstValue: string | number = isNumeric ? firstOrdinal : firstGlyph;
      const secondValue: string | number = isNumeric ? secondOrdinal : secondGlyph;

      const pair: GatePair<string | number> = Object.freeze({
        first: firstValue,
        second: secondValue,
        firstOrdinal,
        secondOrdinal,
        sum,
        distance,
      });

      pairs.push(pair);
    }
  }

  return Object.freeze(pairs);
}
