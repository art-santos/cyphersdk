/**
 * @file Hebrew Differential Cryptanalysis Types and Contracts
 * @module @geometry/matrix-sdk/ciphers/differential/hebrew-differential-key
 *
 * ## The 50-Step Deciphering Lifecycle: Steps 26–30 (Key Recovery: Differential Cryptanalysis)
 *
 * Provides type schemas, algebraic errors, and result interfaces for differential
 * cryptanalysis over the 22-letter canonical Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * ### Mathematical Differential Foundations:
 * The differential key vector $\mathbf{k}$ between ciphertext vector $\mathbf{w}$ and plaintext crib $\mathbf{p}$
 * is evaluated via:
 * $$\mathbf{k}_i = ((\mathbf{w}_i - \mathbf{p}_i) \pmod m + m) \pmod m$$
 *
 * The first-order discrete derivatives $\Delta_i$ (rotor stepping regularities) are defined by:
 * $$\Delta_i = ((\mathbf{k}_{i+1} - \mathbf{k}_i) \pmod m + m) \pmod m$$
 * for $0 \le i \le L - 2$.
 *
 * Safe Hebrew modulo in Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import { Schema } from "effect";

/**
 * Thrown when comparing vectors of unequal length during differential cryptanalysis.
 * Extends {@link Schema.TaggedError} for algebraic pattern matching via Effect.catchTags.
 *
 * @example
 * ```typescript
 * throw new VectorDimensionMismatchError({
 *   expectedLength: 4,
 *   actualLength: 3,
 *   message: "Vector dimension mismatch: ciphertext length (4) !== plaintext crib length (3)",
 * });
 * ```
 */
export class VectorDimensionMismatchError extends Schema.TaggedError<VectorDimensionMismatchError>()(
  "VectorDimensionMismatchError",
  {
    expectedLength: Schema.Number,
    actualLength: Schema.Number,
    message: Schema.String,
  }
) {}

/**
 * Quantitative results of differential cryptanalysis between ciphertext and plaintext crib vectors.
 *
 * Encapsulates the extracted key vector $\mathbf{k}$, first-order discrete derivatives $\mathbf{\Delta}$,
 * and geometric regularity classifications (constant Caesar shifts vs linear rotor progressions).
 */
export interface DifferentialKeyResult {
  /**
   * Extracted key vector in Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m=22$):
   * $$\mathbf{k}_i = ((\mathbf{w}_i - \mathbf{p}_i) \pmod m + m) \pmod m$$
   * Deeply frozen and immutable array of integer residues.
   */
  readonly keyVector: readonly number[];

  /**
   * Sequence of first-order discrete derivatives in Ring $\mathbb{Z}/m\mathbb{Z}$:
   * $$\Delta_i = ((\mathbf{k}_{i+1} - \mathbf{k}_i) \pmod m + m) \pmod m$$
   * Empty array if vector length $L \le 1$.
   */
  readonly deltaVector: readonly number[];

  /**
   * True if all first-order deltas are identical ($\Delta_0 = \Delta_1 = \dots = \Delta_{L-2}$),
   * indicating mechanical rotor stepping or constant Caesar shift.
   */
  readonly isLinearProgression: boolean;

  /**
   * Stepping increment $\delta \in [0, m-1]$ if key is a linear progression;
   * otherwise undefined. For constant Caesar shifts, $\delta = 0$.
   */
  readonly stepDelta?: number;

  /**
   * True if all key elements are identical ($k_0 = k_1 = \dots = k_{L-1}$),
   * indicating a monoalphabetic Caesar shift.
   */
  readonly isConstant: boolean;

  /**
   * Constant shift value $k_0 \in [0, m-1]$ if {@link isConstant} is true;
   * otherwise undefined.
   */
  readonly constantShift?: number;

  /**
   * Formats a clean, human-readable diagnostic description of the differential analysis.
   *
   * @returns Formatted summary string.
   */
  toString(): string;

  /**
   * Serializes the differential cryptanalysis result into a JSON-safe, deeply frozen object.
   *
   * @returns Plain JSON record snapshot.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Standalone pure function extracting the differential key vector in Ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Computes vector difference $\mathbf{k} = (\mathbf{w} - \mathbf{p}) \pmod m$ and determines
 * whether the implied key follows a constant Caesar shift or mechanical rotor stepping progression.
 *
 * @param ciphertext Ciphertext numerical vector or object containing a `.values` array.
 * @param plaintextCrib Plaintext candidate crib vector or object containing a `.values` array.
 * @param modulus Optional modular ring order (default 22 for Hebrew alphabet space).
 * @returns Quantitative {@link DifferentialKeyResult} containing key vector and regularity flags.
 * @throws {VectorDimensionMismatchError} If ciphertext and crib vectors have unequal lengths.
 */
export type ExtractDifferentialKeyFn = (
  ciphertext: readonly number[] | { readonly values: readonly number[] },
  plaintextCrib: readonly number[] | { readonly values: readonly number[] },
  modulus?: number
) => DifferentialKeyResult;
