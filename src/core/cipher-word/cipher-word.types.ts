import type { DifferentialKeyResult } from "../../ciphers/differential/hebrew-differential-key/hebrew-differential-key.types.ts";

/**
 * Safe Hebrew modulo Ring Z/22Z helper.
 * Computes ((n % 22) + 22) % 22.
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Public interface defining the complete contract of the CipherWord domain entity.
 */
export interface CipherWordInterface extends Iterable<number> {
  /** Internal raw numerical values (deep frozen). */
  readonly values: readonly number[];
  /** Number of characters/elements in the word vector. */
  readonly length: number;
  /** True if the word contains zero elements. */
  readonly isEmpty: boolean;

  /**
   * Retrieves the numerical value at the specified index.
   * Supports negative indices (e.g. -1 for the terminal character).
   */
  at(index: number): number | undefined;

  /**
   * Shifts all elements by delta in modular Ring Z/mZ (default m=22).
   * Adheres strictly to safe modulo: ((val + delta) % modulus + modulus) % modulus.
   */
  shift(delta: number, modulus?: number): CipherWordInterface;

  /**
   * Reverses the order of the numerical elements.
   */
  reverse(): CipherWordInterface;

  /**
   * Slices a sub-vector, returning a new CipherWord.
   */
  slice(start?: number, end?: number): CipherWordInterface;

  /**
   * Pure map transformation over elements, returning a new CipherWord.
   */
  map(fn: (val: number, index: number) => number): CipherWordInterface;

  /**
   * Compares equality with another CipherWord instance.
   */
  equals(other: CipherWordInterface): boolean;

  /**
   * Returns a copy of the numerical values as a standard JavaScript array.
   */
  toArray(): readonly number[];

  /**
   * Evaluates the differential key vector from this word to a candidate crib word in Ring Z/mZ.
   *
   * Formula:
   * $$k_i = ((w_i - p_i) \pmod m + m) \pmod m$$
   *
   * @param target Plaintext candidate crib word or raw numerical array.
   * @param modulus Optional modular ring order (default 22).
   * @returns Quantitative {@link DifferentialKeyResult}.
   */
  diskCypherTo(
    target: CipherWordInterface | readonly number[],
    modulus?: number
  ): DifferentialKeyResult;

  /**
   * Formats as a clean diagnostic string (e.g. "CipherWord([1, 13, 20])").
   */
  toString(): string;

  /**
   * JSON serialization format.
   */
  toJSON(): readonly number[];
}
