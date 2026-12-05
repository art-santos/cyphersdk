/**
 * @file Type Definitions for Syllabic Cancelling Nomenclator (The Great Cipher of Louis XIV).
 * @module @geometry/matrix-sdk/ciphers/paradigm-2/syllabic-cancelling-nomenclator
 *
 * ## The 50-Step Deciphering Lifecycle: Step 33 (Syllabic Cancelling Nomenclator)
 *
 * Models Antoine and Bonaventure Rossignol's 17th-century Grand Chiffre (The Great Cipher)
 * of King Louis XIV of France. Operates as a pushdown stack automaton evaluating:
 * 1. Syllable pushes: Mapping numerical tokens to multi-letter syllabic plaintexts.
 * 2. Retroactive cancellations: Control tokens executing LIFO pop operations on preceding syllables.
 * 3. Null trap codes: Frequency-flattening chaff tokens discarded during evaluation.
 */

/**
 * Syllabary dictionary configuration for the Great Cipher pushdown automaton.
 *
 * Mathematical Structure:
 * Partitions code token alphabet T into three subsets:
 * 1. Syllables mapping: D_s: T_syllable -> Sigma^+
 * 2. Cancellation tokens: T_cancel subset of T
 * 3. Null trap tokens: T_null subset of T
 *
 * Invariants:
 * - Empty string syllables are disallowed.
 * - Numerical keys represent integer token residues.
 *
 * @example
 * ```typescript
 * const dict: GreatCipherDictionary = {
 *   syllables: {
 *     124: "ברא",
 *     125: "שית",
 *     200: "טעות"
 *   },
 *   cancellationCodes: [333],
 *   nullCodes: [500, 501]
 * };
 * ```
 */
export interface GreatCipherDictionary {
  /**
   * Immutable mapping table from numerical token identifiers to syllabic string fragments.
   */
  readonly syllables: Readonly<Record<number, string>>;

  /**
   * Immutable list of control codes that retroactively delete (pop) the immediately
   * preceding syllable from the active stack.
   */
  readonly cancellationCodes?: readonly number[];

  /**
   * Immutable list of distraction null codes that produce zero plaintext characters
   * and are bypassed without modifying the stack.
   */
  readonly nullCodes?: readonly number[];
}

/**
 * Evaluation options customizing deciphering behaviour and string formatting.
 */
export interface CancellingOptions {
  /**
   * Delimiter string used to join decoded syllables when producing the final plaintext.
   * Defaults to an empty string `""` (direct concatenation).
   */
  readonly separator?: string;
}

/**
 * Elementary transition record yielded at each token evaluation step of the pushdown automaton.
 *
 * Encapsulates the processed input token, the resulting state action, the affected
 * syllable (if pushed or popped), and a snapshot of the stack state post-transition.
 *
 * @example
 * ```typescript
 * const traceEntry: DecipherStepTrace = {
 *   token: 124,
 *   action: 'push',
 *   syllable: 'ברא',
 *   stackState: ['ברא']
 * };
 * ```
 */
export interface DecipherStepTrace {
  /**
   * Numerical token evaluated at this step.
   */
  readonly token: number;

  /**
   * Transition action executed by the pushdown automaton:
   * - `'push'`: Syllable mapped and placed onto the top of the stack.
   * - `'pop'`: Cancellation code encountered; top syllable removed from stack (or safe underflow no-op).
   * - `'null'`: Null trap code encountered; ignored without altering stack.
   * - `'unknown'`: Unmapped token; ignored without altering stack.
   */
  readonly action: "push" | "pop" | "null" | "unknown";

  /**
   * Syllable pushed onto the stack or popped from the stack during this transition,
   * or `undefined` if action was `'null'`, `'unknown'`, or an empty-stack underflow `'pop'`.
   */
  readonly syllable?: string;

  /**
   * Immutable snapshot of the entire syllable stack immediately following this transition.
   */
  readonly stackState: readonly string[];
}

/**
 * Public domain contract for the immutable deciphering result produced by `GreatCipherNomenclator`.
 *
 * Implements native `Iterable<DecipherStepTrace>` for ergonomic `for...of` iteration over transitions.
 */
export interface CancellingNomenclatorResultInterface extends Iterable<DecipherStepTrace> {
  /**
   * Fully reconstructed plaintext string produced by joining surviving stack syllables.
   */
  readonly plaintext: string;

  /**
   * Total number of successful retroactive cancellations executed on non-empty stack.
   */
  readonly cancelledCount: number;

  /**
   * Total number of null trap codes encountered and discarded.
   */
  readonly nullCount: number;

  /**
   * Total number of surviving syllables remaining in the stack that form the plaintext.
   */
  readonly decodedSyllableCount: number;

  /**
   * Immutable sequential audit log recording every transition step of the pushdown automaton.
   */
  readonly trace: readonly DecipherStepTrace[];

  /**
   * Formats the deciphering result into a concise diagnostic summary string.
   *
   * @returns Diagnostic string, e.g. "CancellingNomenclatorResult(text='בראשית', cancelled=1, nulls=1)".
   */
  toString(): string;

  /**
   * Serializes the result fields into a plain JSON-compatible object.
   *
   * @returns Plain dictionary containing plaintext, cancelledCount, nullCount, decodedSyllableCount, and trace.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Public domain interface for the Great Cipher Nomenclator pushdown automaton engine.
 *
 * Implements Step 33 of the 50-step deciphering lifecycle (Paradigm 2: Homophonic Substitution
 * and Syllabic Nomenclators).
 */
export interface GreatCipherNomenclatorInterface {
  /**
   * Immutable syllabary, cancellation, and null dictionary configuration.
   */
  readonly dictionary: GreatCipherDictionary;

  /**
   * Deciphers a sequence of numerical tokens into plaintext via the pushdown stack automaton.
   *
   * Mathematical Model:
   * Let token sequence C = (c_1, c_2, ..., c_M) and syllable stack S = [].
   * For each token c in C:
   * 1. If c in CancellationCodes:
   *    - If |S| > 0: S <- pop(S), cancelledCount <- cancelledCount + 1
   *    - If |S| = 0: no-op (safe underflow guard)
   * 2. Else if c in NullCodes:
   *    - nullCount <- nullCount + 1 (no-op on S)
   * 3. Else if c in Domain(Syllables):
   *    - S <- push(S, Syllables[c])
   * 4. Else:
   *    - no-op (unmapped token)
   * Plaintext = join(S, separator).
   *
   * Complexity:
   * - Time Complexity: O(M) where M is the number of tokens.
   * - Space Complexity: O(M) auxiliary space for trace and output allocation.
   *
   * @param codes Sequence of numerical ciphertext tokens to decipher.
   * @param options Optional evaluation parameters (e.g. custom syllable separator).
   * @returns Immutable, deeply frozen deciphering result record.
   */
  decipher(codes: readonly number[], options?: CancellingOptions): CancellingNomenclatorResultInterface;

  /**
   * Alias for `decipher` providing consistent cryptanalytic SDK decryption naming.
   *
   * @param codes Sequence of numerical ciphertext tokens to decipher.
   * @param options Optional evaluation parameters.
   * @returns Immutable deciphering result record.
   */
  decrypt(codes: readonly number[], options?: CancellingOptions): CancellingNomenclatorResultInterface;

  /**
   * Checks whether a specific token code is registered as a cancellation command.
   *
   * @param code Numerical token identifier to test.
   * @returns `true` if code is in the active cancellation set, else `false`.
   */
  isCancellationCode(code: number): boolean;

  /**
   * Checks whether a specific token code is registered as a null distraction trap.
   *
   * @param code Numerical token identifier to test.
   * @returns `true` if code is in the active null set, else `false`.
   */
  isNullCode(code: number): boolean;

  /**
   * Checks whether a specific token code is registered in the syllabary dictionary.
   *
   * @param code Numerical token identifier to test.
   * @returns `true` if code maps to a syllable string, else `false`.
   */
  hasSyllable(code: number): boolean;

  /**
   * Retrieves the syllable string corresponding to a token code, if present.
   *
   * @param code Numerical token identifier to look up.
   * @returns Syllable string or `undefined` if unmapped.
   */
  getSyllable(code: number): string | undefined;

  /**
   * Formats the cipher instance into a diagnostic summary string.
   *
   * @returns Formatted summary string.
   */
  toString(): string;

  /**
   * Serializes the cipher state and dictionary into a plain JSON-compatible record.
   *
   * @returns Plain dictionary describing cipher configuration.
   */
  toJSON(): Record<string, unknown>;
}
