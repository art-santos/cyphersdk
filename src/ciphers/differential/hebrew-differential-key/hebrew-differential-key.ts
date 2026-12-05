/**
 * @file Strict Hebrew Differential Cryptanalysis Quad Implementation
 * @module @geometry/matrix-sdk/ciphers/differential/hebrew-differential-key
 *
 * ## The 50-Step Deciphering Lifecycle: Steps 26–30 (Key Recovery & Implied Regularity)
 *
 * Implements pure functional differential key extraction $\mathbf{k} = (\mathbf{w} - \mathbf{p}) \pmod{22}$
 * between ciphertext and plaintext candidate crib vectors in the quotient ring $\mathbb{Z}/22\mathbb{Z}$.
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
 * Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * ### Algorithmic Complexity:
 * - Time Complexity: $O(L)$ where $L$ is the vector length.
 * - Space Complexity: $O(L)$ auxiliary memory for frozen result vectors.
 *
 * @example
 * ```typescript
 * import { extractDifferentialKey } from "./hebrew-differential-key.ts";
 *
 * const ciphertext = [4, 5, 6, 7];
 * const plaintext = [1, 2, 3, 4];
 * const result = extractDifferentialKey(ciphertext, plaintext);
 *
 * console.log(result.keyVector); // [3, 3, 3, 3]
 * console.log(result.isConstant); // true
 * console.log(result.constantShift); // 3
 * console.log(result.isLinearProgression); // true
 * console.log(result.stepDelta); // 0
 * ```
 */

// IMPLEMENTER INSTRUCTIONS:
// 1. Maintain complete offline purity: 100% deterministic, side-effect free.
// 2. Safe modular arithmetic: always calculate ((n % m) + m) % m to prevent negative residues.
// 3. Adhere to Zero-Any Governance: zero instances of untyped references.
// 4. Adhere to Zero Suppression: zero type-checking suppression directives.
// 5. Deep freezing: ensure all returned key vectors and instances are immutable via Object.freeze.

import {
  VectorDimensionMismatchError,
  type DifferentialKeyResult,
  type ExtractDifferentialKeyFn,
} from "./hebrew-differential-key.types.ts";

/**
 * Normalizes input vector representations into a standard immutable numerical array.
 * Supports raw number arrays and domain entities carrying a `.values` array.
 *
 * Algorithmic Complexity:
 * - Time: $O(1)$ shallow reference extract.
 * - Space: $O(1)$.
 *
 * @param input Raw array of numbers or object containing a `.values` array.
 * @returns Readonly number array.
 */
function extractVectorValues(
  input: readonly number[] | { readonly values: readonly number[] }
): readonly number[] {
  if (Array.isArray(input)) {
    return input;
  }
  if (
    typeof input === "object" &&
    input !== null &&
    "values" in input &&
    Array.isArray((input as { readonly values: unknown }).values)
  ) {
    return (input as { readonly values: readonly number[] }).values;
  }
  return [];
}

/**
 * Computes safe ring modulo in $\mathbb{Z}/m\mathbb{Z}$.
 * Always yields a non-negative residue in $[0, m - 1]$.
 *
 * Formula:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 *
 * @param n Integer value to reduce.
 * @param m Modulus base (order of the quotient ring).
 * @returns Strictly non-negative integer residue in $[0, m - 1]$.
 */
function safeMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Concrete immutable implementation of the {@link DifferentialKeyResult} contract.
 */
class DifferentialKeyResultImpl implements DifferentialKeyResult {
  readonly keyVector: readonly number[];
  readonly deltaVector: readonly number[];
  readonly isLinearProgression: boolean;
  readonly stepDelta?: number;
  readonly isConstant: boolean;
  readonly constantShift?: number;

  constructor(
    keyVector: readonly number[],
    deltaVector: readonly number[],
    isLinearProgression: boolean,
    stepDelta: number | undefined,
    isConstant: boolean,
    constantShift: number | undefined
  ) {
    this.keyVector = Object.freeze([...keyVector]);
    this.deltaVector = Object.freeze([...deltaVector]);
    this.isLinearProgression = isLinearProgression;
    this.stepDelta = stepDelta;
    this.isConstant = isConstant;
    this.constantShift = constantShift;
    Object.freeze(this);
  }

  /**
   * Diagnostic string representation for terminal logs and debugging.
   *
   * @returns Formatted summary string.
   */
  toString(): string {
    const keyStr = `[${this.keyVector.join(", ")}]`;
    if (this.isConstant) {
      return `DifferentialKeyResult(key: ${keyStr}, constant: ${this.constantShift})`;
    }
    if (this.isLinearProgression) {
      return `DifferentialKeyResult(key: ${keyStr}, stepDelta: ${this.stepDelta})`;
    }
    return `DifferentialKeyResult(key: ${keyStr}, irregular)`;
  }

  /**
   * Exports a deeply frozen, plain JSON-serializable snapshot of the analysis.
   *
   * @returns JSON-compatible record.
   */
  toJSON(): Record<string, unknown> {
    const record: Record<string, unknown> = {
      keyVector: [...this.keyVector],
      deltaVector: [...this.deltaVector],
      isLinearProgression: this.isLinearProgression,
      isConstant: this.isConstant,
    };
    if (this.stepDelta !== undefined) {
      record.stepDelta = this.stepDelta;
    }
    if (this.constantShift !== undefined) {
      record.constantShift = this.constantShift;
    }
    return Object.freeze(record);
  }
}

/**
 * Pure cryptographic function extracting differential key vector $\mathbf{k}$ in Ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Mathematical Algorithm:
 * 1. Resolves input numerical arrays $\mathbf{w}$ (ciphertext) and $\mathbf{p}$ (crib).
 * 2. Asserts dimension equality $|\mathbf{w}| = |\mathbf{p}|$. Throws {@link VectorDimensionMismatchError} on inequality.
 * 3. Evaluates modular difference in Ring $\mathbb{Z}/m\mathbb{Z}$:
 *    $$\mathbf{k}_i = ((\mathbf{w}_i - \mathbf{p}_i) \pmod m + m) \pmod m$$
 * 4. Evaluates first-order discrete derivatives:
 *    $$\Delta_i = ((\mathbf{k}_{i+1} - \mathbf{k}_i) \pmod m + m) \pmod m$$
 * 5. Classifies key regularity:
 *    - Constant Caesar shift: $k_0 = k_1 = \dots = k_{L-1}$
 *    - Linear progression: $\Delta_0 = \Delta_1 = \dots = \Delta_{L-2}$
 * 6. Returns deeply frozen {@link DifferentialKeyResult}.
 *
 * Complexity:
 * - Time Complexity: $O(L)$ where $L$ is vector length.
 * - Space Complexity: $O(L)$ for result vectors.
 *
 * @param ciphertext Ciphertext numerical vector or object containing a `.values` array.
 * @param plaintextCrib Plaintext candidate crib vector or object containing a `.values` array.
 * @param modulus Optional modular ring order (default 22 for Hebrew alphabet space).
 * @returns Quantitative {@link DifferentialKeyResult} containing key vector and regularity flags.
 * @throws {VectorDimensionMismatchError} If ciphertext and crib vectors have unequal lengths.
 *
 * @example
 * ```typescript
 * import { extractDifferentialKey } from "./hebrew-differential-key.ts";
 *
 * const result = extractDifferentialKey([5, 6, 7, 8], [2, 3, 4, 5]);
 * console.log(result.keyVector); // [3, 3, 3, 3]
 * console.log(result.isConstant); // true
 * console.log(result.constantShift); // 3
 * ```
 */
export const extractDifferentialKey: ExtractDifferentialKeyFn = (
  ciphertext: readonly number[] | { readonly values: readonly number[] },
  plaintextCrib: readonly number[] | { readonly values: readonly number[] },
  modulus: number = 22
): DifferentialKeyResult => {
  const cVals = extractVectorValues(ciphertext);
  const pVals = extractVectorValues(plaintextCrib);

  if (cVals.length !== pVals.length) {
    throw new VectorDimensionMismatchError({
      expectedLength: cVals.length,
      actualLength: pVals.length,
      message: `Vector dimension mismatch: ciphertext length (${cVals.length}) !== plaintext crib length (${pVals.length})`,
    });
  }

  const length = cVals.length;
  const keyVector: number[] = [];

  for (let i = 0; i < length; i++) {
    const c = cVals[i]!;
    const p = pVals[i]!;
    keyVector.push(safeMod(c - p, modulus));
  }

  const deltaVector: number[] = [];
  for (let i = 0; i < length - 1; i++) {
    const kCurrent = keyVector[i]!;
    const kNext = keyVector[i + 1]!;
    deltaVector.push(safeMod(kNext - kCurrent, modulus));
  }

  const isConstant =
    keyVector.length > 0 && keyVector.every((val) => val === keyVector[0]);
  const constantShift = isConstant ? keyVector[0] : undefined;

  let isLinearProgression: boolean;
  let stepDelta: number | undefined;

  if (keyVector.length === 0) {
    isLinearProgression = false;
    stepDelta = undefined;
  } else if (keyVector.length === 1) {
    isLinearProgression = true;
    stepDelta = 0;
  } else {
    isLinearProgression = deltaVector.every((d) => d === deltaVector[0]);
    stepDelta = isLinearProgression ? deltaVector[0] : undefined;
  }

  return new DifferentialKeyResultImpl(
    keyVector,
    deltaVector,
    isLinearProgression,
    stepDelta,
    isConstant,
    constantShift
  );
};
