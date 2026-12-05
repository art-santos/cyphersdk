import { VectorDimensionMismatchError } from "../../domain/errors/index.ts";
import type { VowelInterleavingInput } from "./vowel-interleaving.types.ts";

/**
 * Interleaves a sequence of consonants with vowel candidate sets via Cartesian product expansion.
 *
 * Mathematical Foundations:
 * In Hebrew cryptanalysis and paleographic reconstruction, unpointed consonantal skeletons
 * $C = (c_0, c_1, \dots, c_{N-1})$ require systematic vocalization across candidate Niqqud sets
 * $V = (V_0, V_1, \dots, V_{k-1})$ to discover lexical lemma matches in the deciphering pipeline.
 *
 * Given $k$ vowel slots with candidate sets $V_0, V_1, \dots, V_{k-1}$, the total combinatorial
 * space of vocalized candidate words is given by the Cartesian product cardinality:
 *
 * $$|\text{Candidates}| = \prod_{i=0}^{k-1} |V_i|$$
 *
 * Each generated candidate is formed by interleaving consonantal tokens with chosen vowel tokens
 * across the interstice positions:
 *
 * $$(c_0, v_0, c_1, v_1, \dots, c_{k-1}, v_{k-1}, \dots, c_{N-1})$$
 *
 * Mathematical Invariants:
 * 1. Exact Cartesian Cardinality:
 *    If $k = 0$, $|\text{Candidates}| = 1$ (the consonantal sequence itself is returned).
 *    If any $|V_i| = 0$, $|\text{Candidates}| = 0$ (an empty array is returned).
 * 2. Slot Matching Invariant:
 *    The number of vowel slots $k$ must be strictly less than or equal to $N + 1$ (consonant interstices).
 *    If $k > N + 1$, a {@link VectorDimensionMismatchError} is thrown.
 * 3. Deep Immutability:
 *    Both the outer candidates array and each inner vocalized sequence are recursively frozen
 *    via `Object.freeze()`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O\left((N + k) \cdot \prod_{i=0}^{k-1} |V_i|\right)$ where $N = |C|$.
 * - Space Complexity: $O\left((N + k) \cdot \prod_{i=0}^{k-1} |V_i|\right)$ to store the result,
 *   with $O(k)$ auxiliary recursion stack space during depth-first expansion.
 *
 * @typeParam T - The token type (e.g. string graphemes, unicode points, or numeric alphabet ordinals).
 * @param input - The configuration object specifying consonants and vowel slot sets.
 * @returns A deeply frozen array of deeply frozen interleaved token sequences.
 * @throws {VectorDimensionMismatchError} If the number of vowel slots exceeds available consonant interstices.
 *
 * @example
 * ```typescript
 * import { vowelInterleaving } from "./vowel-interleaving.ts";
 *
 * // 1. Expand Hebrew consonants with Niqqud vowel points:
 * const candidates = vowelInterleaving({
 *   consonants: ["ב", "ר", "א"],
 *   vowelSlots: [
 *     ["ַ", "ָ"], // Patach, Kamatz
 *     ["ֵ", "ְ"]  // Tsere, Sheva
 *   ]
 * });
 * // Output: 4 candidate arrays:
 * // [
 * //   ["ב", "ַ", "ר", "ֵ", "א"],
 * //   ["ב", "ַ", "ר", "ְ", "א"],
 * //   ["ב", "ָ", "ר", "ֵ", "א"],
 * //   ["ב", "ָ", "ר", "ְ", "א"]
 * // ]
 *
 * // 2. Numeric ordinal representation:
 * const numericCandidates = vowelInterleaving({
 *   consonants: [2, 20, 1],
 *   vowelSlots: [[100, 101], [102, 103]]
 * });
 * // Output: 4 numeric arrays
 * ```
 */
export function vowelInterleaving<T = string>(
  input: VowelInterleavingInput<T>
): readonly (readonly T[])[] {
  const consonants = input.consonants;
  const vowelSlots = input.vowelSlots;
  const cLen = consonants.length;
  const numSlots = vowelSlots.length;

  // Slot matching invariant: k <= consonants.length + 1
  const maxAllowableSlots = cLen + 1;
  if (numSlots > maxAllowableSlots) {
    throw new VectorDimensionMismatchError({
      message: `Vowel slots count (${numSlots}) exceeds maximum allowable consonant interstices (${maxAllowableSlots})`,
      expectedLength: maxAllowableSlots,
      actualLength: numSlots,
    });
  }

  // Base case: zero vowel slots
  if (numSlots === 0) {
    return Object.freeze([Object.freeze([...consonants])]);
  }

  // If any vowel slot contains 0 alternatives, Cartesian product cardinality is 0
  for (let s = 0; s < numSlots; s++) {
    if (vowelSlots[s]!.length === 0) {
      return Object.freeze([]);
    }
  }

  const results: (readonly T[])[] = [];
  const chosenVowels: T[] = new Array<T>(numSlots);
  const maxInterleaveLen = Math.max(cLen, numSlots);

  function backtrack(slotIndex: number): void {
    if (slotIndex === numSlots) {
      // Construct interleaved token sequence
      const candidate: T[] = [];
      for (let i = 0; i < maxInterleaveLen; i++) {
        if (i < cLen) {
          candidate.push(consonants[i]!);
        }
        if (i < numSlots) {
          candidate.push(chosenVowels[i]!);
        }
      }
      results.push(Object.freeze(candidate));
      return;
    }

    const currentSlot = vowelSlots[slotIndex]!;
    const slotChoices = currentSlot.length;
    for (let i = 0; i < slotChoices; i++) {
      chosenVowels[slotIndex] = currentSlot[i]!;
      backtrack(slotIndex + 1);
    }
  }

  backtrack(0);

  return Object.freeze(results);
}
