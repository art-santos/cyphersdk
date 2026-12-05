/**
 * @file cordovero-temurah-transformers.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/cordovero-temurah-transformers
 * @description
 * Pure functional, deterministic implementation of the Cordovero Temurah Phase-Shift Transformers Quad,
 * operating at Step 38f of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Moses Cordovero (*Pardes Rimonim*, Gate 21) established 22 reciprocal Temurah
 * substitution alphabets that permute consonants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Supported Canonical Transformations:
 * 1. **Albam (אל-בם):**
 *    Bipartite phase shift of $\Delta = 11$ ($180^\circ$ antipodal phase inversion):
 *    $$T_{\text{albam}}(c) = (c + 11) \pmod{22}$$
 *    Reciprocal involution invariant:
 *    $$T(T(c)) = ((c + 11) + 11) \pmod{22} = (c + 22) \pmod{22} \equiv c \pmod{22}$$
 *
 * 2. **Atbash (את-בש):**
 *    Reciprocal affine reflection across the midpoint of the alphabet:
 *    $$T_{\text{atbash}}(c) = (21 - c) \pmod{22}$$
 *    Reciprocal involution invariant:
 *    $$T(T(c)) = 21 - (21 - c) = c$$
 *
 * 3. **Atbah (אט-בח):**
 *    Decimal complement pairs partition:
 *    - Units summing to 10: $(0, 8), (1, 7), (2, 6), (3, 5)$ with fixed point $4$ (ה).
 *    - Tens summing to 100: $(9, 17), (10, 16), (11, 15), (12, 14)$ with fixed point $13$ (נ).
 *    - Hundreds summing to 500: $(18, 21), (19, 20)$.
 *    Reciprocal involution invariant:
 *    $$T(T(c)) \equiv c \quad \forall c \in [0..21]$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N)$ linear time where $N$ is vector or string length.
 * - Space Complexity: $O(N)$ deeply frozen immutable result allocation.
 */

import {
  EntityNotFoundError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import { STANDARD_HEBREW_ALPHABET_22 } from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import type {
  ApplyCordoveroTemurahFn,
  CordoveroTemurahTransformersFn,
  TemurahResult,
  TemurahType,
} from "./cordovero-temurah-transformers.types.ts";

/**
 * Invariant Albam phase-shift displacement in Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Represents a $180^\circ$ antipodal diameter reflection across the 22-letter wheel.
 */
export const ALBAM_SHIFT = 11;

/**
 * Invariant Atbash affine reflection modulus ($N - 1 = 21$).
 * Formula: $T(c) = 21 - c$.
 */
export const ATBASH_MODULUS = 21;

/**
 * Canonical Classical Hebrew Atbah decimal complement permutation table in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Decimal complement structure:
 * - Units (sum 10): (א 1, ט 9), (ב 2, ח 8), (ג 3, ז 7), (ד 4, ו 6)
 * - Units fixed point: ה (5) -> ה (5)
 * - Tens (sum 100): (י 10, צ 90), (כ 20, פ 80), (ל 30, ע 70), (מ 40, ס 60)
 * - Tens fixed point: נ (50) -> נ (50)
 * - Hundreds (sum 500): (ק 100, ת 400), (ר 200, ש 300)
 */
export const CANONICAL_ATBAH_TABLE: readonly number[] = Object.freeze([
  8,  // 0: א -> ט (1 + 9 = 10)
  7,  // 1: ב -> ח (2 + 8 = 10)
  6,  // 2: ג -> ז (3 + 7 = 10)
  5,  // 3: ד -> ו (4 + 6 = 10)
  4,  // 4: ה -> ה (fixed point, 5)
  3,  // 5: ו -> ד (6 + 4 = 10)
  2,  // 6: ז -> ג (7 + 3 = 10)
  1,  // 7: ח -> ב (8 + 2 = 10)
  0,  // 8: ט -> א (9 + 1 = 10)
  17, // 9: י -> צ (10 + 90 = 100)
  16, // 10: כ -> פ (20 + 80 = 100)
  15, // 11: ל -> ע (30 + 70 = 100)
  14, // 12: מ -> ס (40 + 60 = 100)
  13, // 13: נ -> נ (fixed point, 50)
  12, // 14: ס -> מ (60 + 40 = 100)
  11, // 15: ע -> ל (70 + 30 = 100)
  10, // 16: פ -> כ (80 + 20 = 100)
  9,  // 17: צ -> י (90 + 10 = 100)
  21, // 18: ק -> ת (100 + 400 = 500)
  20, // 19: ר -> ש (200 + 300 = 500)
  19, // 20: ש -> ר (300 + 200 = 500)
  18, // 21: ת -> ק (400 + 100 = 500)
]);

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
 * Euclidean non-negative modulo reduction for Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param n Integer value.
 * @returns Non-negative residue strictly in $[0..21]$.
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Transforms a single consonant ordinal in Ring $\mathbb{Z}/22\mathbb{Z}$ under the specified Temurah.
 *
 * @param ordinal Consonant ordinal in $[0..21]$.
 * @param temurah Temurah cipher type.
 * @returns Transformed consonant ordinal in $[0..21]$.
 */
function transformOrdinal(ordinal: number, temurah: TemurahType): number {
  switch (temurah) {
    case "albam":
      return (ordinal + ALBAM_SHIFT) % 22;
    case "atbash":
      return (ATBASH_MODULUS - ordinal + 22) % 22;
    case "atbah": {
      const mapped = CANONICAL_ATBAH_TABLE[ordinal];
      if (mapped === undefined) {
        throw new UnmappedNumberError({
          message: `Ordinal ${ordinal} out of bounds for Atbah permutation table`,
          value: ordinal,
          alphabetName: "Hebrew",
        });
      }
      return mapped;
    }
  }
}

/**
 * Immutable implementation of the TemurahResult interface.
 */
class TemurahResultImpl implements TemurahResult {
  readonly temurah: TemurahType;
  readonly originalVector: readonly number[];
  readonly originalText: string;
  readonly transformedVector: readonly number[];
  readonly transformedText: string;
  readonly text: string;

  constructor(
    temurah: TemurahType,
    originalVector: readonly number[],
    originalText: string,
    transformedVector: readonly number[],
    transformedText: string
  ) {
    this.temurah = temurah;
    this.originalVector = Object.freeze([...originalVector]);
    this.originalText = originalText;
    this.transformedVector = Object.freeze([...transformedVector]);
    this.transformedText = transformedText;
    this.text = transformedText;
    Object.freeze(this);
  }

  toString(): string {
    return `TemurahResult(${this.temurah}: ${this.originalText} -> ${this.transformedText})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      temurah: this.temurah,
      originalVector: [...this.originalVector],
      originalText: this.originalText,
      transformedVector: [...this.transformedVector],
      transformedText: this.transformedText,
      text: this.transformedText,
    };
  }
}

/**
 * Applies a canonical Cordovero Temurah phase-shift transformation (Albam, Atbah, or Atbash)
 * to a consonant ordinal vector or surface Hebrew string.
 *
 * Mathematical Formulations:
 * - **Albam:** $T(c) = (c + 11) \pmod{22}$ ($180^\circ$ phase shift)
 * - **Atbash:** $T(c) = 21 - c$ (mirror reflection)
 * - **Atbah:** Decimal complement pairs summing to 10 (units), 100 (tens), 500 (hundreds)
 *
 * Invariant Reciprocity:
 * All supported Temurah ciphers are strict involutions:
 * $$T(T(v)) \equiv v$$
 *
 * Complexity:
 * - Time Complexity: $O(N)$ linear time in input length.
 * - Space Complexity: $O(N)$ deeply frozen result allocation.
 *
 * @param input Consonant ordinal vector in Ring $\mathbb{Z}/22\mathbb{Z}$ or Hebrew string.
 * @param temurah Temurah cipher type ("albam", "atbah", or "atbash").
 * @returns Deeply frozen TemurahResult.
 * @throws {EntityNotFoundError} If temurah type is not recognized.
 * @throws {UnmappedNumberError} If input contains non-Hebrew characters or non-integer numbers.
 *
 * @example
 * ```typescript
 * import { applyCordoveroTemurah } from "@geometry/matrix-sdk";
 *
 * // 1. Albam 180° phase inversion
 * const albamResult = applyCordoveroTemurah("אלף", "albam");
 * console.log(albamResult.text); // "לאו"
 *
 * // 2. Atbash mirror reflection
 * const atbashResult = applyCordoveroTemurah("אמת", "atbash");
 * console.log(atbashResult.text); // "תיא"
 *
 * // 3. Inspection formatters
 * console.log(albamResult.toString()); // "TemurahResult(albam: אלף -> לאו)"
 * ```
 */
export const applyCordoveroTemurah: ApplyCordoveroTemurahFn = (
  input: readonly number[] | string,
  temurah: TemurahType
): TemurahResult => {
  if (temurah !== "albam" && temurah !== "atbah" && temurah !== "atbash") {
    throw new EntityNotFoundError({
      message: `Invalid Temurah type "${String(temurah)}". Expected "albam", "atbah", or "atbash".`,
      entityType: "TemurahTransformer",
      identifier: String(temurah),
    });
  }

  let originalVector: readonly number[];
  let originalText: string;

  if (typeof input === "string") {
    const parsedVector: number[] = [];
    for (let i = 0; i < input.length; i++) {
      const char = input[i] ?? "";
      const idx = STANDARD_HEBREW_ALPHABET_22.indexOf(char);
      if (idx >= 0) {
        parsedVector.push(idx);
      } else {
        const sofitIdx = SOFIT_TO_BASE_ORDINAL_MAP[char];
        if (sofitIdx !== undefined) {
          parsedVector.push(sofitIdx);
        } else {
          throw new UnmappedNumberError({
            message: `Unmapped character "${char}" not found in Hebrew alphabet`,
            value: -1,
            alphabetName: "Hebrew",
          });
        }
      }
    }
    originalVector = Object.freeze(parsedVector);
    originalText = input;
  } else if (Array.isArray(input)) {
    const parsedVector: number[] = [];
    for (let i = 0; i < input.length; i++) {
      const item = input[i];
      if (
        typeof item !== "number" ||
        !Number.isFinite(item) ||
        !Number.isInteger(item)
      ) {
        throw new UnmappedNumberError({
          message: `Invalid letter ordinal in consonant vector: expected finite integer, received ${item}`,
          value:
            typeof item === "number" && !Number.isNaN(item)
              ? Math.trunc(item)
              : 0,
          alphabetName: "Hebrew",
        });
      }
      parsedVector.push(safeMod22(item));
    }
    originalVector = Object.freeze(parsedVector);
    originalText = originalVector
      .map((c) => STANDARD_HEBREW_ALPHABET_22[c] ?? "")
      .join("");
  } else {
    throw new UnmappedNumberError({
      message: `Invalid input: expected string or number array, received ${typeof input}`,
      value: -1,
      alphabetName: "Hebrew",
    });
  }

  const transformedVector = Object.freeze(
    originalVector.map((c) => transformOrdinal(c, temurah))
  );
  const transformedText = transformedVector
    .map((c) => STANDARD_HEBREW_ALPHABET_22[c] ?? "")
    .join("");

  return new TemurahResultImpl(
    temurah,
    originalVector,
    originalText,
    transformedVector,
    transformedText
  );
};

/**
 * Functional component alias for `applyCordoveroTemurah`.
 */
export const cordoveroTemurahTransformers: CordoveroTemurahTransformersFn =
  applyCordoveroTemurah;
