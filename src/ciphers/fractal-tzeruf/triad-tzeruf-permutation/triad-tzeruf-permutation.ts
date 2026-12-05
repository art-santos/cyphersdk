/**
 * @file triad-tzeruf-permutation.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/triad-tzeruf-permutation
 * @description
 * Pure functional, deterministic implementation of the Triad Tzeruf Permutation Engine Quad,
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

import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import {
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_GEMATRIA_VALUES,
} from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import { uniquePermutations } from "../../../combinatorics/unique-permutations/unique-permutations.ts";
import type {
  PermuteTriadFn,
  PermuteTriadResult,
  TriadPermutationRecord,
  TriadTzerufPermutationFn,
} from "./triad-tzeruf-permutation.types.ts";

/**
 * Coordinate final letter (sofit) consolidation map to base alphabet ordinals.
 */
const SOFIT_TO_BASE_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10, // final Kaf -> Kaf (10)
  "ם": 12, // final Mem -> Mem (12)
  "ן": 13, // final Nun -> Nun (13)
  "ף": 16, // final Pe -> Pe (16)
  "ץ": 17, // final Tsadi -> Tsadi (17)
});

/**
 * Terminal position sofit glyph mapping for classical Hebrew orthography.
 */
const SOFIT_TERMINAL_GLYPHS: Readonly<Record<number, string>> = Object.freeze({
  10: "ך", // final Kaf
  12: "ם", // final Mem
  13: "ן", // final Nun
  16: "ף", // final Pe
  17: "ץ", // final Tsadi
});

/**
 * Euclidean non-negative modulo reduction for Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param n Integer value.
 * @returns Non-negative residue in $[0..21]$.
 */
function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Converts a 3-element coordinate vector in $\mathbb{Z}/22\mathbb{Z}$ to surface Hebrew text,
 * correctly applying terminal sofit forms to the third consonant.
 *
 * @param v 3-element vector tuple.
 * @returns 3-letter Hebrew string.
 */
function vectorToHebrewText(v: readonly [number, number, number]): string {
  const c0 = STANDARD_HEBREW_ALPHABET_22[v[0]] ?? "";
  const c1 = STANDARD_HEBREW_ALPHABET_22[v[1]] ?? "";
  const c2 = SOFIT_TERMINAL_GLYPHS[v[2]] ?? STANDARD_HEBREW_ALPHABET_22[v[2]] ?? "";
  return `${c0}${c1}${c2}`;
}

/**
 * Calculates the invariant Mispar Hechrachi gematria of a 3-element triad vector.
 *
 * @param v 3-element vector tuple.
 * @returns Sum of Mispar Hechrachi values.
 */
function calculateTriadGematria(v: readonly [number, number, number]): number {
  const g0 = STANDARD_GEMATRIA_VALUES[v[0]] ?? 0;
  const g1 = STANDARD_GEMATRIA_VALUES[v[1]] ?? 0;
  const g2 = STANDARD_GEMATRIA_VALUES[v[2]] ?? 0;
  return g0 + g1 + g2;
}

/**
 * Immutable implementation of the PermuteTriadResult interface.
 */
class PermuteTriadResultImpl implements PermuteTriadResult {
  readonly sourceVector: readonly [number, number, number];
  readonly sourceText: string;
  readonly count: number;
  readonly permutations: readonly TriadPermutationRecord[];
  readonly gematria: number;

  constructor(
    sourceVector: readonly [number, number, number],
    sourceText: string,
    permutations: readonly TriadPermutationRecord[],
    gematria: number
  ) {
    this.sourceVector = sourceVector;
    this.sourceText = sourceText;
    this.permutations = permutations;
    this.count = permutations.length;
    this.gematria = gematria;
    Object.freeze(this);
  }

  toString(): string {
    return `PermuteTriadResult(source=${this.sourceText}, unique=${this.count}, gematria=${this.gematria})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      sourceVector: [...this.sourceVector],
      sourceText: this.sourceText,
      count: this.count,
      permutations: this.permutations.map((p) => ({
        vector: [...p.vector],
        text: p.text,
        gematria: p.gematria,
      })),
      gematria: this.gematria,
    };
  }
}

/**
 * Evaluates all unique permutations ($3! = 6$ max) of a 3-letter Hebrew triad
 * with multiset duplicate branch pruning, orthographic normalization, and deep immutability.
 *
 * Mathematical Foundations:
 * When permuting a multiset $S = \{x_1^{k_1}, x_2^{k_2}, \dots, x_m^{k_m}\}$ of length $N = 3$,
 * the total number of unique permutations is:
 *
 * $$P(S) = \frac{3!}{\prod_{i=1}^m k_i!}$$
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Guarantees:
 * Coordinates are normalized to $[0..21]$ via safe Euclidean modulo reduction.
 * All permutations conserve the Mispar Hechrachi gematria sum:
 *
 * $$\sum_{i=0}^2 \text{gematria}(v_{\sigma(i)}) = \sum_{i=0}^2 \text{gematria}(v_i)$$
 *
 * Complexity:
 * - Time: $O(3! \cdot 3) = O(1)$ constant time.
 * - Space: $O(3! \cdot 3) = O(1)$ constant memory allocation.
 *
 * @param triad Triliteral consonant vector in $\mathbb{Z}/22\mathbb{Z}$ or 3-character Hebrew string.
 * @returns Deeply frozen PermuteTriadResult.
 * @throws {VectorDimensionMismatchError} If input length is not exactly 3.
 * @throws {UnmappedNumberError} If input contains invalid non-integer numbers or non-Hebrew characters.
 *
 * @example
 * ```typescript
 * import { permuteTriad } from "@geometry/matrix-sdk";
 *
 * // 1. Permute distinct triad [0, 11, 16] (אלף)
 * const result = permuteTriad("אלף");
 * console.log(result.count); // 6
 * console.log(result.permutations.map((p) => p.text));
 * // ["אלף", "אפל", "לאף", "לפא", "פאל", "פלא"]
 *
 * // 2. Permute multiset triad with repeated letters [12, 9, 12] (מים)
 * const waterResult = permuteTriad("מים");
 * console.log(waterResult.count); // 3 ("מים", "ממי", "ימם")
 *
 * // 3. Inspection formatter
 * console.log(result.toString());
 * // "PermuteTriadResult(source=אלף, unique=6, gematria=111)"
 * ```
 */
export const permuteTriad: PermuteTriadFn = (
  triad: readonly number[] | string
): PermuteTriadResult => {
  let sourceVector: readonly [number, number, number];
  let sourceText: string;

  if (typeof triad === "string") {
    if (triad.length !== 3) {
      throw new VectorDimensionMismatchError({
        message: `Triad string must have length 3, received length ${triad.length} ("${triad}")`,
        expectedLength: 3,
        actualLength: triad.length,
      });
    }

    const vec: [number, number, number] = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const char = triad[i] ?? "";
      const idx = STANDARD_HEBREW_ALPHABET_22.indexOf(char);
      if (idx >= 0) {
        vec[i] = idx;
      } else {
        const sofitIdx = SOFIT_TO_BASE_ORDINAL_MAP[char];
        if (sofitIdx !== undefined) {
          vec[i] = sofitIdx;
        } else {
          throw new UnmappedNumberError({
            message: `Unmapped character "${char}" not found in Hebrew alphabet`,
            value: -1,
            alphabetName: "Hebrew",
          });
        }
      }
    }

    sourceVector = Object.freeze(vec);
    sourceText = triad;
  } else if (Array.isArray(triad)) {
    if (triad.length !== 3) {
      throw new VectorDimensionMismatchError({
        message: `Triad vector must have length 3, received length ${triad.length}`,
        expectedLength: 3,
        actualLength: triad.length,
      });
    }

    const vec: [number, number, number] = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const item = triad[i];
      if (
        typeof item !== "number" ||
        !Number.isFinite(item) ||
        !Number.isInteger(item)
      ) {
        throw new UnmappedNumberError({
          message: `Invalid letter ordinal in triad vector: expected finite integer, received ${item}`,
          value:
            typeof item === "number" && !Number.isNaN(item)
              ? Math.trunc(item)
              : 0,
          alphabetName: "Hebrew",
        });
      }
      vec[i] = safeMod22(item);
    }

    sourceVector = Object.freeze(vec);
    sourceText = vectorToHebrewText(sourceVector);
  } else {
    throw new VectorDimensionMismatchError({
      message: `Invalid triad input: expected string or number array of length 3, received ${typeof triad}`,
      expectedLength: 3,
      actualLength: 0,
    });
  }

  const gematria = calculateTriadGematria(sourceVector);

  // Generate unique permutations via multiset backtracking
  const rawPermutations = uniquePermutations(sourceVector);

  const permutationRecords: TriadPermutationRecord[] = [];
  for (let i = 0; i < rawPermutations.length; i++) {
    const perm = rawPermutations[i];
    if (perm && perm.length === 3) {
      const v0 = perm[0] ?? 0;
      const v1 = perm[1] ?? 0;
      const v2 = perm[2] ?? 0;
      const vectorTuple: readonly [number, number, number] = Object.freeze([
        v0,
        v1,
        v2,
      ]);
      const text = vectorToHebrewText(vectorTuple);
      permutationRecords.push(
        Object.freeze({
          vector: vectorTuple,
          text,
          gematria,
        })
      );
    }
  }

  const frozenPermutations = Object.freeze(permutationRecords);

  return new PermuteTriadResultImpl(
    sourceVector,
    sourceText,
    frozenPermutations,
    gematria
  );
};

/**
 * Functional component alias for `permuteTriad`.
 */
export const triadTzerufPermutation: TriadTzerufPermutationFn = permuteTriad;
