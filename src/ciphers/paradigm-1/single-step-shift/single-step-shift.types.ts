import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Result of evaluating a single modular shift permutation over a text or vector.
 * Encapsulates the shift value, shifted text, and shifted vector representations.
 */
export interface ShiftPermutationResult {
  /** Numerical shift applied in modular Ring Z/mZ. */
  readonly shift: number;
  /** Transformed Hebrew text string under the shift. */
  readonly text: string;
  /** Transformed numerical residue vector under the shift. */
  readonly vector: readonly number[];
  /** Alias for shift parameter k for mathematical consistency. */
  readonly k: number;
  /** Alias for text result for fluent inspection. */
  readonly result: string;
}

/**
 * Configuration options for SingleStepShiftCipher initialization.
 */
export interface SingleStepShiftConfig {
  /** Modular shift offset k in Ring Z/mZ. Defaults to 1 (Avgad). */
  readonly shift?: number;
  /** Modulus of the alphabet quotient ring. Defaults to 22. */
  readonly modulus?: number;
  /** Optional custom alphabet character array. */
  readonly alphabet?: readonly string[];
}

/**
 * Functional options parameter for standalone singleStepShift helper.
 */
export interface SingleStepShiftOptions {
  /** Modulus of the alphabet quotient ring. Defaults to 22. */
  readonly modulus?: number;
  /** Optional custom alphabet character array. */
  readonly alphabet?: readonly string[];
}

/**
 * Public domain interface defining the complete contract of SingleStepShiftCipher.
 * Governs monoalphabetic modular shifts, Avgad and Caesar transformations, and exhaustive cracking.
 */
export interface SingleStepShiftCipherInterface {
  /** Modular shift residue k. */
  readonly shift: number;
  /** Ring modulus m (typically 22 for classical Hebrew). */
  readonly modulus: number;
  /** True if shift k ≡ 1 (mod modulus), representing canonical Semitic Avgad. */
  readonly isAvgad: boolean;

  /**
   * Encrypts plaintext string or numerical vector by applying forward modular shift.
   *
   * @param input Plaintext string or numerical residue vector.
   * @returns Ciphertext string.
   */
  encrypt(input: readonly number[] | string): string;

  /**
   * Decrypts ciphertext string or numerical vector by applying inverse modular shift.
   *
   * @param input Ciphertext string or numerical residue vector.
   * @returns Plaintext string.
   */
  decrypt(input: readonly number[] | string): string;

  /**
   * Encrypts numerical residue vector by applying forward modular shift.
   *
   * @param input Numerical residue vector.
   * @returns Encrypted numerical residue vector (deep frozen).
   */
  encryptVector(input: readonly number[]): readonly number[];

  /**
   * Decrypts numerical residue vector by applying inverse modular shift.
   *
   * @param input Numerical residue vector.
   * @returns Decrypted numerical residue vector (deep frozen).
   */
  decryptVector(input: readonly number[]): readonly number[];

  /**
   * Transforms a CipherWord domain entity by applying the cipher's modular shift.
   *
   * @param word Input CipherWord instance.
   * @returns Transformed CipherWord instance.
   */
  transformWord(word: CipherWordInterface): CipherWordInterface;

  /**
   * Generates all exhaustive shift permutations across Ring Z/mZ.
   *
   * @param input Plaintext string or numerical residue vector.
   * @returns Immutable array of permutation results for all residues k in [0, m - 1].
   */
  allPermutations(input: readonly number[] | string): readonly ShiftPermutationResult[];

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "SingleStepShiftCipher(k=1, modulus=22, name='Avgad')".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a JSON-compatible record.
   *
   * @returns Plain object with shift, modulus, name, and isAvgad properties.
   */
  toJSON(): Record<string, unknown>;
}
