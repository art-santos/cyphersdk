/**
 * @file cordovero-temurah-transformers.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/cordovero-temurah-transformers
 * @description
 * Type contracts and interfaces for the Cordovero Temurah Phase-Shift Transformers Quad,
 * operating at Step 38f of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Moses Cordovero (*Pardes Rimonim*, Gate 21) delineates 22 reciprocal Temurah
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
 * Complexity:
 * - Time Complexity: $O(N)$ linear time in vector or string length $N$.
 * - Space Complexity: $O(N)$ deeply frozen immutable result allocation.
 */

/**
 * Supported reciprocal Kabbalistic Temurah phase-shift substitution types.
 */
export type TemurahType = "albam" | "atbah" | "atbash";

/**
 * Deeply immutable result package representing a Cordovero Temurah phase-shift transformation.
 */
export interface TemurahResult {
  /**
   * The Temurah substitution cipher type employed ("albam", "atbah", or "atbash").
   */
  readonly temurah: TemurahType;

  /**
   * Original consonant ordinal vector normalized to Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$).
   */
  readonly originalVector: readonly number[];

  /**
   * Original surface Hebrew text representation.
   */
  readonly originalText: string;

  /**
   * Transformed consonant ordinal vector in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$).
   */
  readonly transformedVector: readonly number[];

  /**
   * Transformed surface Hebrew text representation.
   */
  readonly transformedText: string;

  /**
   * Convenient alias for transformedText.
   */
  readonly text: string;

  /**
   * Canonical diagnostic string representation.
   *
   * @returns Formatted summary string, e.g. "TemurahResult(albam: אלף -> לאו)".
   */
  toString(): string;

  /**
   * Serializes the result to a plain JSON-compatible record.
   *
   * @returns Plain dictionary record of transformation fields.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Functional interface signature for applying a Cordovero Temurah transformation.
 *
 * @param input Consonant vector in Ring $\mathbb{Z}/22\mathbb{Z}$ or Hebrew string.
 * @param temurah Temurah substitution cipher type ("albam", "atbah", or "atbash").
 * @returns Deeply frozen TemurahResult.
 */
export type ApplyCordoveroTemurahFn = (
  input: readonly number[] | string,
  temurah: TemurahType
) => TemurahResult;

/**
 * Functional component alias signature for applyCordoveroTemurah.
 */
export type CordoveroTemurahTransformersFn = ApplyCordoveroTemurahFn;
