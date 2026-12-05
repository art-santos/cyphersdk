import type { Effect } from "effect";
import type { InvalidModulusError, UnmappedNumberError } from "../../errors/index.ts";

/**
 * Bidirectional alphabet table specification.
 */
export interface AlphabetTable {
  /** Canonical name of the alphabet (e.g. "Hebrew22", "Greek24"). */
  readonly name: string;
  /** Modulus order m >= 2. */
  readonly modulus: number;
  /** Forward mapping from integer index to character token. */
  readonly numToChar: ReadonlyMap<number, string>;
  /** Reverse mapping from character token to integer index. */
  readonly charToNum: ReadonlyMap<string, number>;
  /** Whether indices are 0-based [0, m-1] or 1-based [1, m]. Default false (1-based). */
  readonly zeroIndexed?: boolean;
}

/**
 * Options configuring alphabet table validation.
 */
export interface AlphabetVerificationOptions {
  /** If true, enforce 0-based indices [0, m-1]; if false, enforce 1-based [1, m]. */
  readonly zeroIndexed?: boolean;
  /** If true, enforce exact bijection (|numToChar| === |charToNum| === modulus). */
  readonly requireBijection?: boolean;
}

/**
 * Pure functional contract for alphabet axiom verification.
 */
export type VerifyAlphabetAxiomFn = (
  table: AlphabetTable,
  options?: AlphabetVerificationOptions
) => Effect.Effect<AlphabetTable, InvalidModulusError | UnmappedNumberError>;
