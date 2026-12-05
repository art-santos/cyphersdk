import { Schema } from "effect";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";

/**
 * Thrown when duplicate, self-looping, or overlapping symbols appear across partition pairs
 * while strict disjoint validation is active.
 *
 * @example
 * ```typescript
 * throw new OverlappingPairError({
 *   message: "Symbol 'ב' appears in multiple disjoint pairs",
 *   symbol: "ב",
 * });
 * ```
 */
export class OverlappingPairError extends Schema.TaggedError<OverlappingPairError>()(
  "OverlappingPairError",
  {
    message: Schema.String,
    symbol: Schema.optional(Schema.Union(Schema.String, Schema.Number)),
    firstPair: Schema.optional(Schema.Unknown),
    conflictingPair: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Thrown when an input symbol or numerical residue has no defined reciprocal partition pair
 * and the cipher is configured with `unmappedFallback: 'throw'`.
 *
 * @example
 * ```typescript
 * throw new UnmappedSymbolError({
 *   message: "Symbol 'ג' has no pairwise partition mapping",
 *   symbol: "ג",
 * });
 * ```
 */
export class UnmappedSymbolError extends Schema.TaggedError<UnmappedSymbolError>()(
  "UnmappedSymbolError",
  {
    message: Schema.String,
    symbol: Schema.Union(Schema.String, Schema.Number),
  }
) {}

/**
 * Configuration options for initializing a PairwisePartitionInvolutionCipher instance.
 */
export interface PairwiseOptions {
  /**
   * Whether to strictly assert that all pairs are mutually disjoint 2-cycles with no self-loops.
   * When true (default), any symbol appearing more than once across pairs or paired with itself
   * triggers an OverlappingPairError.
   *
   * @default true
   */
  readonly strictDisjointCheck?: boolean;

  /**
   * Fallback strategy when encountering a symbol or residue that is not explicitly mapped in any pair.
   * - 'identity': preserves the original character or residue unaltered ($f(x) = x$).
   * - 'throw': throws an UnmappedSymbolError when an unmapped symbol is encountered.
   *
   * @default 'identity'
   */
  readonly unmappedFallback?: "identity" | "throw";

  /**
   * Modulus m for numerical residue transformations in Ring Z/mZ.
   *
   * @default 22
   */
  readonly modulus?: number;

  /**
   * Custom alphabet character array mapping ring residues 0..m-1.
   * When omitted and modulus is 22, defaults to the canonical 22-letter Hebrew alphabet.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Transformation options for fine-grained orthographic control during text processing.
 */
export interface PairwiseTransformOptions {
  /**
   * Whether to normalize Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to base letters (כ, מ, נ, פ, צ).
   *
   * @default false
   */
  readonly normalizeSofit?: boolean;

  /**
   * Whether to format terminal Hebrew consonants into their sofit (final) forms (ך, ם, ן, ף, ץ).
   *
   * @default false
   */
  readonly formatSofit?: boolean;

  /**
   * Whether to strip all whitespace characters from the input string prior to transformation.
   *
   * @default false
   */
  readonly stripWhitespace?: boolean;
}

/**
 * Public domain interface defining the complete functional contract of PairwisePartitionInvolutionCipher.
 *
 * In the 50-step deciphering lifecycle (Step 36 of Paradigm 1: Monoalphabetic & Modular Involutions),
 * this component generalizes pairwise reciprocal substitutions (historically originating in the 4th-century
 * Kama Sutra of Vatsyayana). Given an arbitrary disjoint pairing of alphabet characters or ring ordinals,
 * it executes a reciprocal substitution where encryption and decryption are identical involutions ($f(f(x)) = x$).
 */
export interface PairwisePartitionInvolutionCipherInterface<T extends string | number = string | number>
  extends Iterable<readonly [T, T]> {
  /**
   * Immutable array of all disjoint partition pairs.
   */
  readonly pairs: readonly (readonly [T, T])[];

  /**
   * Total number of configured partition pairs.
   */
  readonly pairCount: number;

  /**
   * Invariant mathematical involution guarantee flag. Always true for PairwisePartitionInvolutionCipher.
   */
  readonly isInvolution: boolean;

  /**
   * Modulus m of the residue ring Z/mZ.
   */
  readonly modulus: number;

  /**
   * Active fallback mode for unmapped symbols.
   */
  readonly unmappedFallback: "identity" | "throw";

  /**
   * Immutable ordered alphabet table mapping residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Transforms a text string under the pairwise partition involution.
   *
   * @param input Text string containing graphemes.
   * @param options Optional orthographic transformation flags (sofit formatting, whitespace stripping).
   * @returns Involutively transformed text string.
   */
  transform(input: string, options?: PairwiseTransformOptions): string;

  /**
   * Transforms a numerical residue vector under the pairwise partition involution.
   * Elements are safely reduced into Ring Z/mZ via Euclidean reduction:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param input Immutable array of numerical residue values.
   * @returns Deeply frozen transformed numerical residue vector.
   */
  transformVector(input: readonly number[]): readonly number[];

  /**
   * Transforms a CipherWord domain entity by applying the cipher's involution to its internal vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Transformed CipherWord instance.
   */
  transformWord<W extends CipherWordInterface>(word: W): W;

  /**
   * Encrypts plaintext string or numerical vector. Synonymous with transform due to involution property.
   *
   * @param input Plaintext string.
   * @param options Optional orthographic transformation flags.
   * @returns Transformed ciphertext string.
   */
  encrypt(input: string, options?: PairwiseTransformOptions): string;

  /**
   * Encrypts numerical residue vector. Synonymous with transformVector due to involution property.
   *
   * @param input Numerical residue vector.
   * @returns Encrypted numerical residue vector.
   */
  encrypt(input: readonly number[]): readonly number[];

  /**
   * Decrypts ciphertext string or numerical vector. Synonymous with transform due to involution property.
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic transformation flags.
   * @returns Restored plaintext string.
   */
  decrypt(input: string, options?: PairwiseTransformOptions): string;

  /**
   * Decrypts numerical residue vector. Synonymous with transformVector due to involution property.
   *
   * @param input Numerical residue vector.
   * @returns Decrypted numerical residue vector.
   */
  decrypt(input: readonly number[]): readonly number[];

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Formatted summary string e.g. "PairwisePartitionInvolutionCipher(pairs=4, unmapped='identity')".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown>;
}
