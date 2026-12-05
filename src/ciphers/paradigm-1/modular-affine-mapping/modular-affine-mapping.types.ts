import { Schema } from "effect";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Tagged domain error thrown when the affine multiplier `a` is not coprime to the modulus `m`.
 *
 * Mathematical Invariant:
 * An affine transformation `c = (a * w + b) mod m` is bijective and invertible if and only if
 * `gcd(a, m) === 1`. If `gcd(a, m) !== 1`, no modular multiplicative inverse exists in Ring Z/mZ.
 *
 * @example
 * ```typescript
 * throw new NonCoprimeMultiplierError({
 *   message: "Multiplier a=2 is not coprime to modulus 22 (gcd=2 != 1)",
 *   a: 2,
 *   modulus: 22,
 *   gcd: 2,
 * });
 * ```
 */
export class NonCoprimeMultiplierError extends Schema.TaggedError<NonCoprimeMultiplierError>()(
  "NonCoprimeMultiplierError",
  {
    message: Schema.String,
    a: Schema.Number,
    modulus: Schema.Number,
    gcd: Schema.Number,
  }
) {}

/**
 * Representation of an affine cipher key pair `(a, b)` in Ring Z/mZ.
 *
 * - `a`: Multiplicative scaling factor (must be coprime to modulus `m`, i.e., `gcd(a, m) === 1`).
 * - `b`: Additive shift offset (`0 <= b < m`).
 */
export interface AffineKey {
  /**
   * Multiplier coefficient coprime to the modulus m.
   */
  readonly a: number;

  /**
   * Additive shift coefficient.
   */
  readonly b: number;
}

/**
 * Orthographic transformation flags for fine-grained control during affine text encryption/decryption.
 */
export interface AffineTransformOptions {
  /**
   * Whether to format terminal Hebrew consonants into their sofit (final) variants (ך, ם, ן, ף, ץ).
   *
   * @default false
   */
  readonly formatSofit?: boolean;

  /**
   * Whether to strip all whitespace from the string during transformation.
   *
   * @default false
   */
  readonly stripWhitespace?: boolean;
}

/**
 * Configuration options for initializing a ModularAffineCipher instance.
 */
export interface AffineOptions extends AffineTransformOptions {
  /**
   * Order m of the modular quotient ring Z/mZ.
   * Classical Hebrew uses m = 22; standard Latin uses m = 26.
   *
   * @default 22
   */
  readonly modulus?: number;

  /**
   * Custom alphabet character array mapping ring residues 0..m-1.
   * When omitted and modulus is 22, defaults to STANDARD_HEBREW_ALPHABET_22.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Full configuration object for initializing a ModularAffineCipher instance.
 */
export interface AffineConfig extends AffineOptions {
  /**
   * Multiplier coefficient coprime to the modulus m.
   */
  readonly a: number;

  /**
   * Additive shift coefficient.
   */
  readonly b: number;
}

/**
 * Result candidate from exhaustive affine key space exploration.
 * Contains candidate key, decrypted text, and numerical residue vector.
 */
export interface AffineCandidateResult {
  /**
   * Affine key hypothesis (a, b).
   */
  readonly key: AffineKey;

  /**
   * Decrypted text hypothesis.
   */
  readonly text: string;

  /**
   * Decrypted numerical residue vector.
   */
  readonly vector: readonly number[];
}

/**
 * Bézout identity result returned by the Extended Euclidean Algorithm:
 * `a * x + b * y = gcd(a, b)`
 */
export interface ExtendedGCDResult {
  /**
   * Greatest common divisor of a and b.
   */
  readonly gcd: number;

  /**
   * Bézout coefficient x satisfying `a * x + b * y = gcd`.
   */
  readonly x: number;

  /**
   * Bézout coefficient y satisfying `a * x + b * y = gcd`.
   */
  readonly y: number;
}

/**
 * Public domain interface defining the complete functional contract of ModularAffineCipher.
 *
 * In the 50-step deciphering lifecycle (Step 37 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component executes the general Affine cipher:
 *
 * Encryption:
 * $$c_j \equiv (a \cdot w_j + b) \pmod m$$
 *
 * Decryption:
 * $$w_j \equiv a^{-1} \cdot (c_j - b) \pmod m$$
 *
 * where $a^{-1}$ is the modular multiplicative inverse of $a \pmod m$ computed via Extended Euclidean Algorithm.
 */
export interface ModularAffineCipherInterface {
  /**
   * Affine key (a, b).
   */
  readonly key: AffineKey;

  /**
   * Multiplier modular inverse $a^{-1} \pmod m$ satisfying $(a \cdot a^{-1}) \pmod m = 1$.
   */
  readonly aInverse: number;

  /**
   * Modulus m of the alphabet quotient ring Z/mZ.
   */
  readonly modulus: number;

  /**
   * Immutable ordered alphabet table mapping residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * True if the affine key forms an involution ($f(f(x)) \equiv x \pmod m$).
   */
  readonly isInvolution: boolean;

  /**
   * Encrypts plaintext string by applying forward affine transformation.
   *
   * @param input Plaintext string.
   * @param options Optional orthographic flags (formatSofit, stripWhitespace).
   * @returns Ciphertext string.
   */
  encrypt(input: string, options?: AffineTransformOptions): string;

  /**
   * Encrypts numerical residue vector by applying forward affine transformation.
   *
   * @param input Plaintext numerical vector.
   * @returns Transformed numerical ciphertext vector.
   */
  encrypt(input: readonly number[]): readonly number[];

  /**
   * Polymorphic encryption accepting string or numerical vector.
   */
  encrypt(
    input: string | readonly number[],
    options?: AffineTransformOptions
  ): string | readonly number[];

  /**
   * Decrypts ciphertext string by applying inverse affine transformation.
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic flags (formatSofit, stripWhitespace).
   * @returns Plaintext string.
   */
  decrypt(input: string, options?: AffineTransformOptions): string;

  /**
   * Decrypts numerical residue vector by applying inverse affine transformation.
   *
   * @param input Ciphertext numerical vector.
   * @returns Transformed numerical plaintext vector.
   */
  decrypt(input: readonly number[]): readonly number[];

  /**
   * Polymorphic decryption accepting string or numerical vector.
   */
  decrypt(
    input: string | readonly number[],
    options?: AffineTransformOptions
  ): string | readonly number[];

  /**
   * Encrypts numerical residue vector by applying forward affine transformation.
   *
   * @param input Immutable array of numerical residue values.
   * @returns Deeply frozen transformed numerical residue vector.
   */
  encryptVector(input: readonly number[]): readonly number[];

  /**
   * Decrypts numerical residue vector by applying inverse affine transformation.
   *
   * @param input Immutable array of numerical ciphertext residue values.
   * @returns Deeply frozen transformed numerical plaintext vector.
   */
  decryptVector(input: readonly number[]): readonly number[];

  /**
   * Transforms a CipherWord domain entity by applying forward affine transformation to its vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Transformed CipherWord instance.
   */
  transformWord<T extends CipherWordInterface>(word: T): T;

  /**
   * Decrypts a CipherWord domain entity by applying inverse affine transformation to its vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Decrypted CipherWord instance.
   */
  decryptWord<T extends CipherWordInterface>(word: T): T;

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Diagnostic summary string e.g. "ModularAffineCipher(a=3, b=7, aInv=15, modulus=22)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
