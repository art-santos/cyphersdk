/**
 * @file Implementation of the Syllabic Cancelling Nomenclator (The Great Cipher of Louis XIV).
 * @module @geometry/matrix-sdk/ciphers/paradigm-2/syllabic-cancelling-nomenclator
 *
 * ## The 50-Step Deciphering Lifecycle: Step 33 (Syllabic Cancelling Nomenclator)
 *
 * Implements Antoine and Bonaventure Rossignol's 17th-century Grand Chiffre (The Great Cipher)
 * of Louis XIV as a deterministic pushdown stack automaton. Beyond standard syllabic homophones,
 * it dynamically interprets control tokens (retroactive syllable deletion) and null trap tokens.
 */

import type {
  CancellingNomenclatorResultInterface,
  CancellingOptions,
  DecipherStepTrace,
  GreatCipherDictionary,
  GreatCipherNomenclatorInterface,
} from "./syllabic-cancelling-nomenclator.types.ts";

/**
 * Normalizes an arbitrary integer residue into the canonical modular quotient ring Z/mZ.
 *
 * Mathematical Formula:
 * ((n % m) + m) % m
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer residue (positive, zero, or negative).
 * @param m Positive non-zero modulus order of the quotient ring.
 * @returns Non-negative canonical residue in the interval [0, m - 1].
 *
 * @example
 * ```typescript
 * safeMod(-3, 22); // 19
 * safeMod(25, 22); // 3
 * ```
 */
export function safeMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Normalizes an arbitrary integer residue into the classical Hebrew quotient ring Z/22Z.
 *
 * Mathematical Invariant:
 * The 22 letters of the Semitic consonantal alphabet correspond to ring residues 0..21:
 * ((n % 22) + 22) % 22.
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer residue.
 * @returns Canonical residue in the interval [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Immutable deciphering result produced by `GreatCipherNomenclator`.
 *
 * Encapsulates the reconstructed plaintext, the frequency of cancellations and null traps,
 * the count of surviving syllables, and the full step-by-step transition trace.
 *
 * Implements native `Iterable<DecipherStepTrace>` for direct `for...of` iteration and spread unpacking.
 */
export class CancellingNomenclatorResult implements CancellingNomenclatorResultInterface {
  /**
   * Reconstructed plaintext string obtained by joining surviving stack syllables.
   */
  readonly plaintext: string;

  /**
   * Total number of successful retroactive pop operations executed.
   */
  readonly cancelledCount: number;

  /**
   * Total number of null distraction codes encountered and discarded.
   */
  readonly nullCount: number;

  /**
   * Total count of surviving syllables forming the reconstructed plaintext.
   */
  readonly decodedSyllableCount: number;

  /**
   * Immutable sequential transition trace for every token in the ciphertext stream.
   */
  readonly trace: readonly DecipherStepTrace[];

  /**
   * Creates an immutable CancellingNomenclatorResult instance.
   *
   * @param plaintext Reconstructed plaintext.
   * @param cancelledCount Total successful cancellations.
   * @param nullCount Total null codes skipped.
   * @param decodedSyllableCount Count of syllables remaining in stack.
   * @param trace Array of transition steps.
   */
  constructor(
    plaintext: string,
    cancelledCount: number,
    nullCount: number,
    decodedSyllableCount: number,
    trace: readonly DecipherStepTrace[]
  ) {
    this.plaintext = plaintext;
    this.cancelledCount = cancelledCount;
    this.nullCount = nullCount;
    this.decodedSyllableCount = decodedSyllableCount;
    this.trace = Object.freeze([...trace]);
    Object.freeze(this);
  }

  /**
   * Native iterator yielding each transition step in sequential order.
   *
   * @returns Iterator over `DecipherStepTrace`.
   */
  [Symbol.iterator](): Iterator<DecipherStepTrace> {
    return this.trace[Symbol.iterator]();
  }

  /**
   * Formats the result into a concise diagnostic summary string.
   *
   * @returns Diagnostic string formatted as `CancellingNomenclatorResult(text='...', cancelled=N, nulls=M)`.
   */
  toString(): string {
    return `CancellingNomenclatorResult(text='${this.plaintext}', cancelled=${this.cancelledCount}, nulls=${this.nullCount})`;
  }

  /**
   * Serializes the result fields into a plain JSON-compatible object.
   *
   * @returns Plain dictionary record of the result.
   */
  toJSON(): Record<string, unknown> {
    return {
      plaintext: this.plaintext,
      cancelledCount: this.cancelledCount,
      nullCount: this.nullCount,
      decodedSyllableCount: this.decodedSyllableCount,
      trace: this.trace,
    };
  }
}

/**
 * Type guard verifying if an argument is a `GreatCipherDictionary` object.
 *
 * @param value Candidate object to inspect.
 * @returns `true` if value contains a `syllables` property.
 */
function isGreatCipherDictionary(value: unknown): value is GreatCipherDictionary {
  return typeof value === "object" && value !== null && "syllables" in value;
}

/**
 * Great Cipher Nomenclator Pushdown Stack Automaton.
 *
 * Mathematical Foundations:
 * Let ciphertext stream $C = (c_1, c_2, \dots, c_M)$, syllabary map $D_s: \mathbb{N} \to \Sigma^+$,
 * cancellation code set $T_{\text{cancel}} \subset \mathbb{N}$, and null code set $T_{\text{null}} \subset \mathbb{N}$.
 * The automaton maintains an active syllable stack $S \in (\Sigma^+)^*$.
 *
 * Transitions:
 * For each token $c \in C$:
 * 1. Cancellation: If $c \in T_{\text{cancel}}$:
 *    - If $|S| > 0$, $S \leftarrow \operatorname{pop}(S)$, $\text{cancelledCount} \leftarrow \text{cancelledCount} + 1$.
 *    - If $|S| = 0$, no-op (safe underflow guard).
 * 2. Null: If $c \in T_{\text{null}}$:
 *    - $\text{nullCount} \leftarrow \text{nullCount} + 1$, stack $S$ remains unchanged.
 * 3. Syllable Push: If $c \in \operatorname{Domain}(D_s)$:
 *    - $S \leftarrow \operatorname{push}(S, D_s(c))$.
 * 4. Unknown: Otherwise, stack $S$ remains unchanged.
 *
 * Plaintext Output:
 * $\operatorname{join}(S, \text{separator})$.
 *
 * Complexity:
 * - Time Complexity: $O(M)$ where $M$ is the number of tokens processed.
 * - Space Complexity: $O(M)$ auxiliary allocation for trace and output string.
 *
 * @example
 * ```typescript
 * const cipher = new GreatCipherNomenclator({
 *   syllables: { 124: "ברא", 125: "שית", 200: "טעות" },
 *   cancellationCodes: [333],
 *   nullCodes: [500]
 * });
 * const result = cipher.decipher([124, 200, 333, 125]);
 * console.log(result.plaintext); // "בראשית"
 * ```
 */
export class GreatCipherNomenclator implements GreatCipherNomenclatorInterface {
  /**
   * Immutable syllabary, cancellation, and null code configuration.
   */
  readonly dictionary: GreatCipherDictionary;

  /**
   * Internal hash set of cancellation code tokens for O(1) lookup.
   */
  private readonly _cancellationSet: ReadonlySet<number>;

  /**
   * Internal hash set of null distraction code tokens for O(1) lookup.
   */
  private readonly _nullSet: ReadonlySet<number>;

  /**
   * Internal hash map of syllable token numbers to plaintext strings for O(1) lookup.
   */
  private readonly _syllableMap: ReadonlyMap<number, string>;

  /**
   * Constructs a GreatCipherNomenclator using a unified configuration object.
   *
   * @param dictionary Dictionary configuration holding syllables, cancellation codes, and null codes.
   */
  constructor(dictionary: GreatCipherDictionary);

  /**
   * Constructs a GreatCipherNomenclator using individual syllabary, cancellation, and null parameters.
   *
   * @param syllables Mapping from numerical token to syllable string.
   * @param cancellationCodes Optional array of cancellation codes.
   * @param nullCodes Optional array of null trap codes.
   */
  constructor(
    syllables: Readonly<Record<number, string>>,
    cancellationCodes?: readonly number[],
    nullCodes?: readonly number[]
  );

  /**
   * Unified constructor implementation supporting flexible overloads.
   *
   * @param dictOrSyllables Configuration dictionary or syllables record.
   * @param cancellationCodes Optional array of cancellation codes (when first arg is syllables record).
   * @param nullCodes Optional array of null codes (when first arg is syllables record).
   */
  constructor(
    dictOrSyllables: GreatCipherDictionary | Readonly<Record<number, string>>,
    cancellationCodes?: readonly number[],
    nullCodes?: readonly number[]
  ) {
    if (isGreatCipherDictionary(dictOrSyllables)) {
      this.dictionary = Object.freeze({
        syllables: Object.freeze({ ...dictOrSyllables.syllables }),
        cancellationCodes: dictOrSyllables.cancellationCodes
          ? Object.freeze([...dictOrSyllables.cancellationCodes])
          : undefined,
        nullCodes: dictOrSyllables.nullCodes
          ? Object.freeze([...dictOrSyllables.nullCodes])
          : undefined,
      });
    } else {
      this.dictionary = Object.freeze({
        syllables: Object.freeze({ ...dictOrSyllables }),
        cancellationCodes: cancellationCodes ? Object.freeze([...cancellationCodes]) : undefined,
        nullCodes: nullCodes ? Object.freeze([...nullCodes]) : undefined,
      });
    }

    this._cancellationSet = new Set(this.dictionary.cancellationCodes ?? []);
    this._nullSet = new Set(this.dictionary.nullCodes ?? []);

    const entries: [number, string][] = Object.entries(this.dictionary.syllables).map(
      ([key, val]) => [Number(key), val]
    );
    this._syllableMap = new Map(entries);

    Object.freeze(this);
  }

  /**
   * Checks whether a code token is a designated retroactive cancellation command.
   *
   * Complexity: O(1) via Set lookup.
   *
   * @param code Numerical token identifier.
   * @returns `true` if code is in cancellationCodes, else `false`.
   */
  isCancellationCode(code: number): boolean {
    return this._cancellationSet.has(code);
  }

  /**
   * Checks whether a code token is a designated null distraction trap.
   *
   * Complexity: O(1) via Set lookup.
   *
   * @param code Numerical token identifier.
   * @returns `true` if code is in nullCodes, else `false`.
   */
  isNullCode(code: number): boolean {
    return this._nullSet.has(code);
  }

  /**
   * Checks whether a code token is mapped to a valid syllable in the active dictionary.
   *
   * Complexity: O(1) via Map lookup.
   *
   * @param code Numerical token identifier.
   * @returns `true` if syllable exists for code, else `false`.
   */
  hasSyllable(code: number): boolean {
    return this._syllableMap.has(code);
  }

  /**
   * Retrieves the syllable string corresponding to a token code.
   *
   * Complexity: O(1) via Map lookup.
   *
   * @param code Numerical token identifier.
   * @returns Syllable string, or `undefined` if unmapped.
   */
  getSyllable(code: number): string | undefined {
    return this._syllableMap.get(code);
  }

  /**
   * Deciphers a sequence of numerical tokens into plaintext via the pushdown stack automaton.
   *
   * Mathematical Model:
   * 1. Initialize stack $S \leftarrow []$, trace log $T \leftarrow []$, counters to 0.
   * 2. For each token $c \in \text{codes}$:
   *    - Cancellation: if $c \in T_{\text{cancel}}$:
   *      - $|S| > 0 \implies \operatorname{pop}(S)$, increment cancelledCount, record pop step.
   *      - $|S| = 0 \implies$ safe underflow no-op, record pop step with undefined syllable.
   *    - Null: if $c \in T_{\text{null}}$:
   *      - increment nullCount, record null step with stack unchanged.
   *    - Syllable: if $c \in \operatorname{Domain}(D_s)$:
   *      - $\operatorname{push}(S, D_s(c))$, record push step.
   *    - Unknown: otherwise:
   *      - record unknown step with stack unchanged.
   * 3. Join stack elements using optional separator delimiter (default `""`).
   *
   * Complexity:
   * - Time Complexity: O(M) where M = codes.length.
   * - Space Complexity: O(M) for frozen trace and output string allocations.
   *
   * @param codes Sequence of numerical ciphertext tokens.
   * @param options Optional evaluation parameters (e.g. custom syllable separator).
   * @returns Immutable, deeply frozen `CancellingNomenclatorResult` instance.
   *
   * @example
   * ```typescript
   * const result = cipher.decipher([124, 200, 333, 125]);
   * expect(result.plaintext).toBe("בראשית");
   * ```
   */
  decipher(
    codes: readonly number[],
    options?: CancellingOptions
  ): CancellingNomenclatorResultInterface {
    const stack: string[] = [];
    const trace: DecipherStepTrace[] = [];
    let cancelledCount = 0;
    let nullCount = 0;

    for (const token of codes) {
      if (this._cancellationSet.has(token)) {
        if (stack.length > 0) {
          const popped = stack.pop();
          cancelledCount++;
          const snapshot: readonly string[] = Object.freeze([...stack]);
          trace.push(
            Object.freeze({
              token,
              action: "pop",
              syllable: popped,
              stackState: snapshot,
            })
          );
        } else {
          // Safe underflow guard: cancellation on empty stack is a harmless no-op
          const snapshot: readonly string[] = Object.freeze([]);
          trace.push(
            Object.freeze({
              token,
              action: "pop",
              syllable: undefined,
              stackState: snapshot,
            })
          );
        }
      } else if (this._nullSet.has(token)) {
        nullCount++;
        const snapshot: readonly string[] = Object.freeze([...stack]);
        trace.push(
          Object.freeze({
            token,
            action: "null",
            syllable: undefined,
            stackState: snapshot,
          })
        );
      } else if (this._syllableMap.has(token)) {
        const syllable = this._syllableMap.get(token)!;
        stack.push(syllable);
        const snapshot: readonly string[] = Object.freeze([...stack]);
        trace.push(
          Object.freeze({
            token,
            action: "push",
            syllable,
            stackState: snapshot,
          })
        );
      } else {
        const snapshot: readonly string[] = Object.freeze([...stack]);
        trace.push(
          Object.freeze({
            token,
            action: "unknown",
            syllable: undefined,
            stackState: snapshot,
          })
        );
      }
    }

    const separator = options?.separator ?? "";
    const plaintext = stack.join(separator);
    const decodedSyllableCount = stack.length;

    return new CancellingNomenclatorResult(
      plaintext,
      cancelledCount,
      nullCount,
      decodedSyllableCount,
      trace
    );
  }

  /**
   * Alias for `decipher` providing cryptanalytic decryption method naming consistency.
   *
   * @param codes Sequence of numerical ciphertext tokens.
   * @param options Optional evaluation parameters.
   * @returns Immutable deciphering result.
   */
  decrypt(
    codes: readonly number[],
    options?: CancellingOptions
  ): CancellingNomenclatorResultInterface {
    return this.decipher(codes, options);
  }

  /**
   * Formats the cipher instance into a diagnostic summary string.
   *
   * @returns Formatted summary string.
   */
  toString(): string {
    return `GreatCipherNomenclator(syllables=${this._syllableMap.size}, cancellations=${this._cancellationSet.size}, nulls=${this._nullSet.size})`;
  }

  /**
   * Serializes the cipher state and dictionary into a plain JSON-compatible record.
   *
   * @returns Plain dictionary describing cipher configuration.
   */
  toJSON(): Record<string, unknown> {
    return {
      dictionary: this.dictionary,
      syllableCount: this._syllableMap.size,
      cancellationCodes: Array.from(this._cancellationSet),
      nullCodes: Array.from(this._nullSet),
    };
  }
}

/**
 * Functional convenience helper for deciphering or constructing a GreatCipherNomenclator.
 *
 * Overload 1: Directly deciphers an array of tokens given a dictionary and optional options.
 * Overload 2: Constructs a `GreatCipherNomenclator` instance given a dictionary.
 *
 * Complexity:
 * - Time Complexity: O(M) where M is token array length.
 * - Space Complexity: O(M) auxiliary space for result.
 *
 * @param codesOrDict Token array to decipher, or dictionary to construct cipher.
 * @param dict Optional dictionary when first parameter is a token array.
 * @param options Optional evaluation options when first parameter is a token array.
 * @returns Deciphering result if tokens were provided, or new cipher instance if only dictionary was provided.
 *
 * @example
 * ```typescript
 * // Decipher directly:
 * const result = syllabicCancellingNomenclator([124, 125], dict);
 *
 * // Create cipher instance:
 * const cipher = syllabicCancellingNomenclator(dict);
 * ```
 */
export function syllabicCancellingNomenclator(
  codes: readonly number[],
  dictionary: GreatCipherDictionary,
  options?: CancellingOptions
): CancellingNomenclatorResultInterface;
export function syllabicCancellingNomenclator(
  dictionary: GreatCipherDictionary
): GreatCipherNomenclator;
export function syllabicCancellingNomenclator(
  arg1: readonly number[] | GreatCipherDictionary,
  arg2?: GreatCipherDictionary,
  arg3?: CancellingOptions
): CancellingNomenclatorResultInterface | GreatCipherNomenclator {
  if (Array.isArray(arg1)) {
    const cipher = new GreatCipherNomenclator(arg2!);
    return cipher.decipher(arg1, arg3);
  }
  if (isGreatCipherDictionary(arg1)) {
    return new GreatCipherNomenclator(arg1);
  }
  throw new Error("Invalid arguments to syllabicCancellingNomenclator");
}
