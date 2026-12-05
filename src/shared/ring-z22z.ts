/**
 * @file ring-z22z.ts
 * @description Safe Euclidean modular arithmetic primitives over Ring $\mathbb{Z}/22\mathbb{Z}$
 * and generalized modular rings $\mathbb{Z}/M\mathbb{Z}$.
 *
 * All operations guarantee non-negative residue classes strictly bounded by the modulus:
 * $$\text{mod}_{M}(n) = ((n \pmod{M}) + M) \pmod{M} \in [0, M - 1]$$
 */

/**
 * The order of the primary Hebrew alphabet quotient ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export const RING_ORDER_Z22 = 22 as const;

/**
 * Standard size of the 22-letter Hebrew alphabet consonant set.
 */
export const ALPHABET_SIZE_HEBREW = 22 as const;

/**
 * Type alias for an element residue in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export type RingZ22Element = number;

/**
 * Computes the canonical Euclidean modulo residue in $\mathbb{Z}/22\mathbb{Z}$.
 *
 * In standard JavaScript, the `%` operator calculates the remainder rather than the
 * Euclidean modulo, yielding negative results for negative dividends:
 * `-1 % 22 === -1`.
 * This function enforces Euclidean reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Arbitrary integer value (positive, negative, or zero).
 * @returns Canonical positive residue in range $[0, 21]$.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { safeMod22 } from "./ring-z22z.ts";
 *
 * safeMod22(23); // 1
 * safeMod22(-1); // 21
 * safeMod22(-22); // 0
 * safeMod22(44); // 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Computes the canonical Euclidean modulo residue in Ring $\mathbb{Z}/M\mathbb{Z}$.
 *
 * Enforces the Euclidean invariant:
 * $$\text{mod}_{M}(n) = ((n \pmod{M}) + M) \pmod{M} \in [0, M - 1]$$
 *
 * @param n Arbitrary integer value.
 * @param m Positive non-zero integer modulus.
 * @returns Canonical positive residue in range $[0, m - 1]$.
 * @throws {TypeError} If $m$ is not a valid finite integer.
 * @throws {RangeError} If $m \le 0$.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { safeModM } from "./ring-z22z.ts";
 *
 * safeModM(15, 10); // 5
 * safeModM(-3, 10); // 7
 * safeModM(-1, 7);  // 6
 * ```
 */
export function safeModM(n: number, m: number): number {
  if (!Number.isFinite(m) || !Number.isInteger(m)) {
    throw new TypeError(`Modulus m must be a finite integer, received: ${m}`);
  }
  if (m <= 0) {
    throw new RangeError(`Modulus m must be strictly positive, received: ${m}`);
  }
  return ((n % m) + m) % m;
}
