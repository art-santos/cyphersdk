import type { CipherWordInterface } from "./cipher-word.types.ts";
import { extractDifferentialKey } from "../../ciphers/differential/hebrew-differential-key/hebrew-differential-key.ts";
import type { DifferentialKeyResult } from "../../ciphers/differential/hebrew-differential-key/hebrew-differential-key.types.ts";

/**
 * Fundamental 1D numerical vector abstraction representing a cipher word.
 * Internal numerical elements are deeply frozen and immutable.
 *
 * Mathematical Properties:
 * - Word Vector: $\mathbf{w} = (w_0, w_1, \dots, w_{k-1}) \in \mathbb{Z}^k$
 * - Modular Shift: $\sigma_d(\mathbf{w})_i = ((w_i + d) \pmod m + m) \pmod m$
 *
 * Complexity:
 * - Time Complexity: $O(k)$ for transformations (shift, reverse, map, slice) where $k$ is word length.
 * - Space Complexity: $O(k)$ to allocate frozen arrays.
 *
 * @example
 * ```typescript
 * import { CipherWord } from "./cipher-word.ts";
 *
 * const word = new CipherWord([1, 13, 20]);
 * const shifted = word.shift(3, 22); // [4, 16, 1]
 * console.log(shifted.toString()); // "CipherWord([4, 16, 1])"
 * ```
 */
export class CipherWord implements CipherWordInterface {
  readonly values: readonly number[];

  constructor(input: readonly number[] = []) {
    const copy = Array.isArray(input) ? input.slice() : [];
    this.values = Object.freeze(copy);
  }

  /**
   * Static factory method to instantiate CipherWord from an array of numbers.
   */
  static from(values: readonly number[]): CipherWord {
    return new CipherWord(values);
  }

  get length(): number {
    return this.values.length;
  }

  get isEmpty(): boolean {
    return this.values.length === 0;
  }

  at(index: number): number | undefined {
    const len = this.values.length;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.values[resolvedIndex];
  }

  shift(delta: number, modulus = 22): CipherWord {
    const safeMod = (n: number, m: number) => ((n % m) + m) % m;
    const shifted = this.values.map(val => safeMod(val + delta, modulus));
    return new CipherWord(shifted);
  }

  reverse(): CipherWord {
    const reversed = this.values.slice().reverse();
    return new CipherWord(reversed);
  }

  slice(start?: number, end?: number): CipherWord {
    const sliced = this.values.slice(start, end);
    return new CipherWord(sliced);
  }

  map(fn: (val: number, index: number) => number): CipherWord {
    const mapped = this.values.map(fn);
    return new CipherWord(mapped);
  }

  equals(other: CipherWordInterface): boolean {
    if (!other || this.length !== other.length) {
      return false;
    }
    const otherValues = other.values;
    for (let i = 0; i < this.length; i++) {
      if (this.values[i] !== otherValues[i]) {
        return false;
      }
    }
    return true;
  }

  toArray(): readonly number[] {
    return this.values.slice();
  }

  diskCypherTo(
    target: CipherWordInterface | readonly number[],
    modulus = 22
  ): DifferentialKeyResult {
    return extractDifferentialKey(this, target, modulus);
  }

  toString(): string {
    return `CipherWord([${this.values.join(", ")}])`;
  }

  toJSON(): readonly number[] {
    return this.values;
  }

  [Symbol.iterator](): Iterator<number> {
    return this.values[Symbol.iterator]();
  }
}
