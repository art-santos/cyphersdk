/**
 * @file triad-tzeruf-permutation.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/triad-tzeruf-permutation
 * @description
 * Strict TypeScript type definitions and contracts for the Triad Tzeruf Permutation Engine Quad,
 * operating at Step 38e of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Given a 3-element multiset $S = \{x_1^{k_1}, x_2^{k_2}, \dots, x_m^{k_m}\}$ where $\sum k_i = 3$,
 * the total number of distinct unique permutations is governed by the multinomial coefficient:
 *
 * $$P(S) = \frac{N!}{\prod_{i=1}^m k_i!} = \frac{3!}{\prod_{i=1}^m k_i!}$$
 *
 * Branch Multiplicities:
 * - Distinct Consonants ($k_1 = k_2 = k_3 = 1$): $3! / (1! \cdot 1! \cdot 1!) = 6$ permutations.
 * - Paired Consonants ($k_1 = 2, k_2 = 1$): $3! / (2! \cdot 1!) = 3$ permutations.
 * - Identical Consonants ($k_1 = 3$): $3! / 3! = 1$ permutation.
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Preserving Mappings:
 * Letter indices are strictly preserved within the finite ring $\mathbb{Z}/22\mathbb{Z}$.
 * Permutations rearrange positions without altering the multiset content or total gematria.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(3! \cdot 3) = O(1)$ constant-bounded time.
 * - Space Complexity: $O(3! \cdot 3) = O(1)$ constant-bounded memory.
 */

/**
 * Deeply immutable record representing a single permutation branch of a 3-letter triad.
 *
 * @example
 * ```typescript
 * const record: TriadPermutationRecord = {
 *   vector: [0, 11, 16],
 *   text: "אלף",
 *   gematria: 111,
 * };
 * ```
 */
export interface TriadPermutationRecord {
  /**
   * 3-element coordinate vector in Modulo Ring $\mathbb{Z}/22\mathbb{Z}$.
   */
  readonly vector: readonly [number, number, number];

  /**
   * Hebrew surface text for this permutation, orthographically normalized with terminal sofit glyphs.
   */
  readonly text: string;

  /**
   * Standard Mispar Hechrachi gematria sum of the triad.
   */
  readonly gematria: number;
}

/**
 * Deeply immutable result container returned by the Triad Tzeruf Permutation Engine.
 *
 * @example
 * ```typescript
 * import { permuteTriad, type PermuteTriadResult } from "@geometry/matrix-sdk";
 *
 * const result: PermuteTriadResult = permuteTriad("אלף");
 * console.log(result.count); // 6
 * console.log(result.permutations.map((p) => p.text));
 * // ["אלף", "אפל", "לאף", "לפא", "פאל", "פלא"]
 * console.log(result.toString());
 * // "PermuteTriadResult(source=אלף, unique=6, gematria=111)"
 * ```
 */
export interface PermuteTriadResult {
  /**
   * Canonical source triad vector $[t_0, t_1, t_2] \in (\mathbb{Z}/22\mathbb{Z})^3$.
   */
  readonly sourceVector: readonly [number, number, number];

  /**
   * Surface Hebrew text representation of the source triad.
   */
  readonly sourceText: string;

  /**
   * Count of unique permutations generated after multiset branch pruning.
   */
  readonly count: number;

  /**
   * Immutable sequence of unique permutation records.
   */
  readonly permutations: readonly TriadPermutationRecord[];

  /**
   * Mispar Hechrachi gematria value, invariant across all permutations.
   */
  readonly gematria: number;

  /**
   * Formats the result into a human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * result.toString(); // "PermuteTriadResult(source=אלף, unique=6, gematria=111)"
   * ```
   */
  toString(): string;

  /**
   * Serializes the result into a plain JSON-compatible object.
   *
   * @example
   * ```typescript
   * const json = result.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure function signature for evaluating unique multiset permutations of a Hebrew triad.
 *
 * @param triad Triliteral consonant vector in $\mathbb{Z}/22\mathbb{Z}$ or 3-character Hebrew string.
 * @returns Deeply frozen PermuteTriadResult.
 */
export type PermuteTriadFn = (
  triad: readonly number[] | string
) => PermuteTriadResult;

/**
 * Functional component alias signature for `permuteTriad`.
 */
export type TriadTzerufPermutationFn = PermuteTriadFn;
