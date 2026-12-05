/**
 * Espionage Composite Master Quad (The VIC Cipher) Implementation.
 *
 * Mathematical Foundations:
 * The VIC cipher combines five distinct cryptographic primitives into an advanced field cipher:
 * 1. Key Derivation from Date, Personal Number, and Agent Phrase:
 *    Generates a deterministic initial 10-digit base vector.
 * 2. Lagged Fibonacci Keystream Generator:
 *    Recurrence: $K_i = (K_{i-1} + K_{i-10}) \pmod{10}$ for $i \ge 10$.
 * 3. Straddling Checkerboard Fractionation:
 *    Converts alphabet scalars into variable-length decimal digits.
 * 4. Non-Carrying Modulo 10 Digit Addition:
 *    $A_i = (D_i + K_i) \pmod{10}$.
 * 5. Double Disrupted Columnar Transposition:
 *    Sequential composition $C = T_2(T_1(\mathbf{A}))$.
 *
 * Ring Arithmetic Invariant:
 * Alphabet symbols are normalized in Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$):
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/espionage-composite-master
 */

import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import {
  PrefixFreeFractionatingCompression,
  type StraddlingCheckerboardDefinition,
} from "../prefix-free-fractionating-compression/index.ts";
import type {
  EspionageCompositeConfig,
  EspionageCompositeMasterInterface,
  EncryptResult,
  DecryptResult,
} from "./espionage-composite-master.types.ts";

/**
 * Type guard validating if an input value is an EspionageCompositeConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to EspionageCompositeConfig.
 */
function isConfigObject(value: unknown): value is EspionageCompositeConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "date" in value &&
    "personalNumber" in value &&
    "phrase" in value &&
    "checkerboard" in value &&
    "transpositionKeys" in value
  );
}

/**
 * Computes stably sorted permutation indices for a columnar transposition key vector.
 *
 * @param key Transposition key vector.
 * @returns Frozen array of column indices sorted by ascending key values.
 */
function computeSortedKeyIndices(key: readonly number[]): readonly number[] {
  const indices = Array.from({ length: key.length }, (_, i) => i);
  indices.sort((a, b) => {
    const valA = key[a]!;
    const valB = key[b]!;
    if (valA !== valB) {
      return valA - valB;
    }
    return a - b;
  });
  return Object.freeze(indices);
}

/**
 * Pure deterministic implementation of Espionage Composite Master Quad (The VIC Cipher).
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic composite encryption and decryption over character vectors while strictly
 * preserving ring invariants in $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @example
 * ```typescript
 * import { EspionageCompositeMaster } from "./espionage-composite-master.ts";
 *
 * const cipher = new EspionageCompositeMaster({
 *   date: 19530913,
 *   personalNumber: 13,
 *   phrase: [1, 13, 20, 12, 11, 4, 14, 9, 0, 21],
 *   checkerboard: {
 *     row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
 *     escapeIndices: [2, 6],
 *     row1: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
 *     row2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
 *   },
 *   transpositionKeys: [[3, 1, 4, 2], [2, 0, 1]],
 * });
 *
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class EspionageCompositeMaster
  implements EspionageCompositeMasterInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: EspionageCompositeConfig;

  /**
   * Resolved agent date scalar.
   */
  readonly date: number;

  /**
   * Resolved agent personal identification number.
   */
  readonly personalNumber: number;

  /**
   * Deeply frozen secret agent phrase vector.
   */
  readonly phrase: readonly number[];

  /**
   * Deeply frozen straddling checkerboard definition.
   */
  readonly checkerboard: StraddlingCheckerboardDefinition;

  /**
   * Deeply frozen pair of transposition key vectors $[T_1, T_2]$.
   */
  readonly transpositionKeys: readonly [readonly number[], readonly number[]];

  /**
   * Resolved modular ring quotient modulus $m$ (default 22).
   */
  readonly modulus: number;

  /**
   * Internal checkerboard fractionating cipher engine.
   */
  private readonly checkerboardCipher: PrefixFreeFractionatingCompression;

  /**
   * Precomputed 10-digit seed vector for the lagged Fibonacci generator.
   */
  private readonly keySeed: readonly number[];

  /**
   * Precomputed sorted column order for transposition key 1.
   */
  private readonly sortedKey1Indices: readonly number[];

  /**
   * Precomputed sorted column order for transposition key 2.
   */
  private readonly sortedKey2Indices: readonly number[];

  /**
   * Instantiates a new EspionageCompositeMaster cipher from a configuration object.
   *
   * @param config Configuration options record.
   */
  constructor(config: EspionageCompositeConfig);

  /**
   * Instantiates a new EspionageCompositeMaster cipher via positional parameters.
   *
   * @param date Agent date scalar.
   * @param personalNumber Agent personal identification number.
   * @param phrase Secret agent phrase numerical vector.
   * @param checkerboard Straddling checkerboard layout definition.
   * @param transpositionKeys Pair of transposition key vectors.
   * @param modulus Optional modular ring order (defaults to 22).
   */
  constructor(
    date: number,
    personalNumber: number,
    phrase: readonly number[],
    checkerboard: StraddlingCheckerboardDefinition,
    transpositionKeys: readonly [readonly number[], readonly number[]],
    modulus?: number
  );

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrDate Configuration record or date scalar.
   * @param maybePersonalNumber Personal number when using positional arguments.
   * @param maybePhrase Phrase vector when using positional arguments.
   * @param maybeCheckerboard Checkerboard definition when using positional arguments.
   * @param maybeTranspositionKeys Transposition keys pair when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {VectorDimensionMismatchError} If phrase or transpositionKeys are invalid or empty.
   * @throws {MatrixDimensionError} If transposition keys are empty or checkerboard is invalid.
   * @throws {InvalidModulusError} If modulus < 2 or non-integer.
   */
  constructor(
    configOrDate: EspionageCompositeConfig | number,
    maybePersonalNumber?: number,
    maybePhrase?: readonly number[],
    maybeCheckerboard?: StraddlingCheckerboardDefinition,
    maybeTranspositionKeys?: readonly [readonly number[], readonly number[]],
    maybeModulus?: number
  ) {
    let rawDate: number;
    let rawPersonalNumber: number;
    let rawPhrase: readonly number[];
    let rawCheckerboard: StraddlingCheckerboardDefinition;
    let rawTranspositionKeys: readonly [readonly number[], readonly number[]];
    let rawModulus: number;

    if (isConfigObject(configOrDate)) {
      rawDate = configOrDate.date;
      rawPersonalNumber = configOrDate.personalNumber;
      rawPhrase = configOrDate.phrase;
      rawCheckerboard = configOrDate.checkerboard;
      rawTranspositionKeys = configOrDate.transpositionKeys;
      rawModulus = configOrDate.modulus ?? 22;
    } else {
      rawDate = configOrDate;
      rawPersonalNumber = maybePersonalNumber!;
      rawPhrase = maybePhrase!;
      rawCheckerboard = maybeCheckerboard!;
      rawTranspositionKeys = maybeTranspositionKeys!;
      rawModulus = maybeModulus ?? 22;
    }

    // Validate modulus
    if (
      typeof rawModulus !== "number" ||
      !Number.isInteger(rawModulus) ||
      rawModulus < 2
    ) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${rawModulus}`,
        modulus: rawModulus,
      });
    }

    // Validate phrase
    if (!rawPhrase || rawPhrase.length === 0) {
      throw new VectorDimensionMismatchError({
        message: "Secret agent phrase vector cannot be empty",
        expectedLength: 1,
        actualLength: rawPhrase ? rawPhrase.length : 0,
      });
    }

    // Validate transpositionKeys
    if (
      !rawTranspositionKeys ||
      rawTranspositionKeys.length !== 2 ||
      !rawTranspositionKeys[0] ||
      !rawTranspositionKeys[1]
    ) {
      throw new VectorDimensionMismatchError({
        message: "Transposition keys must contain exactly two key vectors [T1, T2]",
        expectedLength: 2,
        actualLength: rawTranspositionKeys ? rawTranspositionKeys.length : 0,
      });
    }

    if (
      rawTranspositionKeys[0].length === 0 ||
      rawTranspositionKeys[1].length === 0
    ) {
      throw new MatrixDimensionError({
        message: "Transposition key vectors cannot be empty",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    // Initialize checkerboard cipher (validates checkerboard layout internally)
    this.checkerboardCipher = new PrefixFreeFractionatingCompression({
      board: rawCheckerboard,
      modulus: rawModulus,
    });

    this.date = Math.floor(rawDate);
    this.personalNumber = Math.floor(rawPersonalNumber);
    this.phrase = Object.freeze([...rawPhrase]);
    this.checkerboard = this.checkerboardCipher.board;
    this.transpositionKeys = Object.freeze([
      Object.freeze([...rawTranspositionKeys[0]]),
      Object.freeze([...rawTranspositionKeys[1]]),
    ]);
    this.modulus = rawModulus;

    this.sortedKey1Indices = computeSortedKeyIndices(this.transpositionKeys[0]);
    this.sortedKey2Indices = computeSortedKeyIndices(this.transpositionKeys[1]);
    this.keySeed = EspionageCompositeMaster.deriveKeySeed(
      this.date,
      this.personalNumber,
      this.phrase
    );

    this.config = Object.freeze({
      date: this.date,
      personalNumber: this.personalNumber,
      phrase: this.phrase,
      checkerboard: this.checkerboard,
      transpositionKeys: this.transpositionKeys,
      modulus: this.modulus,
    });
  }

  /**
   * Static factory method for instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh EspionageCompositeMaster instance.
   */
  static create(config: EspionageCompositeConfig): EspionageCompositeMaster;

  /**
   * Static factory method for instantiation via positional parameters.
   *
   * @param date Agent date scalar.
   * @param personalNumber Agent personal identification number.
   * @param phrase Secret agent phrase numerical vector.
   * @param checkerboard Straddling checkerboard layout definition.
   * @param transpositionKeys Pair of transposition key vectors.
   * @param modulus Optional modular ring order (defaults to 22).
   * @returns Fresh EspionageCompositeMaster instance.
   */
  static create(
    date: number,
    personalNumber: number,
    phrase: readonly number[],
    checkerboard: StraddlingCheckerboardDefinition,
    transpositionKeys: readonly [readonly number[], readonly number[]],
    modulus?: number
  ): EspionageCompositeMaster;

  /**
   * Static factory implementation handling both config and positional overloads.
   *
   * @param configOrDate Configuration record or date scalar.
   * @param maybePersonalNumber Personal number when using positional arguments.
   * @param maybePhrase Phrase vector when using positional arguments.
   * @param maybeCheckerboard Checkerboard definition when using positional arguments.
   * @param maybeTranspositionKeys Transposition keys pair when using positional arguments.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @returns Fresh EspionageCompositeMaster instance.
   */
  static create(
    configOrDate: EspionageCompositeConfig | number,
    maybePersonalNumber?: number,
    maybePhrase?: readonly number[],
    maybeCheckerboard?: StraddlingCheckerboardDefinition,
    maybeTranspositionKeys?: readonly [readonly number[], readonly number[]],
    maybeModulus?: number
  ): EspionageCompositeMaster {
    if (isConfigObject(configOrDate)) {
      return new EspionageCompositeMaster(configOrDate);
    }
    return new EspionageCompositeMaster(
      configOrDate,
      maybePersonalNumber!,
      maybePhrase!,
      maybeCheckerboard!,
      maybeTranspositionKeys!,
      maybeModulus
    );
  }

  /**
   * Derives a deterministic 10-digit seed vector from date, personal number, and phrase.
   *
   * Key Derivation Mechanics:
   * 1. Secret phrase is mapped into decimal digits in $[0, 9]$.
   * 2. First 5 digits of date are subtracted from first 5 digits of phrase (mod 10 non-carrying).
   * 3. Agent personal number is subtracted mod 10 from the 5th digit.
   * 4. Chain addition (lagged Fibonacci with lag 5, 4) expands the 5 digits to 10 digits:
   *    $$S_i = (S_{i-5} + S_{i-4}) \pmod{10} \quad \text{for } i \in [5, 9]$$
   *
   * @param date Agent date scalar.
   * @param personalNumber Agent personal identification number.
   * @param phrase Secret agent phrase numerical vector.
   * @returns Deeply frozen 10-digit seed vector.
   */
  static deriveKeySeed(
    date: number,
    personalNumber: number,
    phrase: readonly number[]
  ): readonly number[] {
    const phraseDigits = phrase.map((v) => ((Math.floor(v) % 10) + 10) % 10);
    const dateStr = String(Math.abs(Math.floor(date)));
    const rawDateDigits = dateStr.split("").map(Number);
    const dateDigits = rawDateDigits.length > 0 ? rawDateDigits : [0];

    const d5 = Array.from(
      { length: 5 },
      (_, i) => dateDigits[i % dateDigits.length]!
    );
    const p10 = Array.from(
      { length: 10 },
      (_, i) => phraseDigits[i % phraseDigits.length]!
    );

    const seed: number[] = new Array(10);
    for (let i = 0; i < 5; i++) {
      seed[i] = ((p10[i]! - d5[i]!) % 10 + 10) % 10;
    }

    const pNum = ((Math.floor(personalNumber) % 10) + 10) % 10;
    seed[4] = ((seed[4]! - pNum) % 10 + 10) % 10;

    for (let i = 5; i < 10; i++) {
      seed[i] = (seed[i - 5]! + seed[i - 4]!) % 10;
    }

    return Object.freeze(seed);
  }

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Integer or real value to normalize.
   * @param modulus Modular ring base $m$ (defaults to 22).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  static safeMod(value: number, modulus = 22): number {
    return ((value % modulus) + modulus) % modulus;
  }

  /**
   * Instance method computing positive Euclidean modular residue in configured ring.
   *
   * @param value Value to normalize.
   * @param modulus Optional modulus overriding instance default.
   * @returns Positive residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus = this.modulus): number {
    return EspionageCompositeMaster.safeMod(value, modulus);
  }

  /**
   * Generates a deterministic keystream of specified length using the lagged Fibonacci PRNG.
   *
   * Recurrence:
   * For $i \ge 10$:
   * $$K_i = (K_{i-1} + K_{i-10}) \pmod{10}$$
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is requested length.
   * - Space Complexity: $O(L)$ auxiliary allocation.
   *
   * @param length Desired number of keystream digits ($L \ge 0$).
   * @returns Deeply frozen array of keystream digits in $[0, 9]$.
   */
  generateKeystream(length: number): readonly number[] {
    if (length <= 0) {
      return Object.freeze([]);
    }
    if (length <= 10) {
      return Object.freeze(this.keySeed.slice(0, length));
    }

    const stream: number[] = new Array(length);
    for (let i = 0; i < 10; i++) {
      stream[i] = this.keySeed[i]!;
    }
    for (let i = 10; i < length; i++) {
      stream[i] = (stream[i - 1]! + stream[i - 10]!) % 10;
    }
    return Object.freeze(stream);
  }

  /**
   * Encrypts a plaintext numerical vector into a composite ciphertext digit vector.
   *
   * Mathematical Transformation Formula:
   * $$C = T_2 \circ T_1(\text{Mod10Add}(\text{Checkerboard}(P), \text{LaggedFib}(K)))$$
   *
   * Transformation Steps:
   * 1. Normalize plaintext symbols: $p_i \gets \text{safeMod}(p_i, m)$.
   * 2. Fractionate $P$ into variable-length digits $\mathbf{D}$ via straddling checkerboard.
   * 3. Generate lagged Fibonacci keystream $\mathbf{K}$ of length $|\mathbf{D}|$.
   * 4. Non-carrying mod 10 addition: $A_i = (D_i + K_i) \pmod{10}$.
   * 5. Apply primary columnar transposition $T_1$.
   * 6. Apply secondary columnar transposition $T_2$.
   *
   * Complexity:
   * - Time Complexity: $O(N + W_1 \log W_1 + W_2 \log W_2)$ where $N$ is fractionated digit count.
   * - Space Complexity: $O(N)$ auxiliary allocation for the ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of enciphered digits.
   * @throws {UnmappedNumberError} If any character scalar is unmapped in the checkerboard.
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    // Normalize negative input letters in Z/mZ
    const normalized = plaintext.map((p) => (p < 0 ? this.safeMod(p) : p));

    // Step 1: Fractionation via Straddling Checkerboard
    const digits = this.checkerboardCipher.encrypt(normalized);

    // Step 2: Keystream Generation
    const keystream = this.generateKeystream(digits.length);

    // Step 3: Non-carrying Modulo 10 Addition
    const added: number[] = new Array(digits.length);
    for (let i = 0; i < digits.length; i++) {
      added[i] = (digits[i]! + keystream[i]!) % 10;
    }

    // Step 4: Primary Columnar Transposition T1
    const t1 = this.applyColumnarTransposition(
      added,
      this.sortedKey1Indices,
      this.transpositionKeys[0].length
    );

    // Step 5: Secondary Columnar Transposition T2
    const t2 = this.applyColumnarTransposition(
      t1,
      this.sortedKey2Indices,
      this.transpositionKeys[1].length
    );

    return Object.freeze(t2);
  }

  /**
   * Decrypts a composite ciphertext digit vector back into plaintext character scalars.
   *
   * Inversion Steps:
   * 1. Invert secondary columnar transposition: $V_1 = T_2^{-1}(C)$.
   * 2. Invert primary columnar transposition: $\mathbf{A} = T_1^{-1}(V_1)$.
   * 3. Generate lagged Fibonacci keystream $\mathbf{K}$ of length $|\mathbf{A}|$.
   * 4. Non-carrying mod 10 subtraction: $D_i = ((A_i - K_i) \pmod{10} + 10) \pmod{10}$.
   * 5. Invert straddling checkerboard to recover original plaintext vector $P$.
   *
   * Complexity:
   * - Time Complexity: $O(N + W_1 \log W_1 + W_2 \log W_2)$ where $N = \text{ciphertext.length}$.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of enciphered digits.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext ends with unfulfilled escape digit.
   * @throws {UnmappedNumberError} If any digit cannot be inverted through the checkerboard.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    // Step 1: Invert Secondary Columnar Transposition T2
    const invT2 = this.invertColumnarTransposition(
      ciphertext,
      this.sortedKey2Indices,
      this.transpositionKeys[1].length
    );

    // Step 2: Invert Primary Columnar Transposition T1
    const invT1 = this.invertColumnarTransposition(
      invT2,
      this.sortedKey1Indices,
      this.transpositionKeys[0].length
    );

    // Step 3: Keystream Generation
    const keystream = this.generateKeystream(invT1.length);

    // Step 4: Non-carrying Modulo 10 Subtraction
    const digits: number[] = new Array(invT1.length);
    for (let i = 0; i < invT1.length; i++) {
      digits[i] = ((invT1[i]! - keystream[i]!) % 10 + 10) % 10;
    }

    // Step 5: Invert Straddling Checkerboard
    return this.checkerboardCipher.decrypt(digits);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to encipher.
   * @returns Fresh frozen transformed numerical digit stream.
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Projects a single character scalar to its variable-length digit coordinate sequence.
   *
   * @param char Character scalar to look up in the straddling checkerboard.
   * @returns Frozen array of 1 digit (Row 0) or 2 digits (Row 1 or Row 2).
   */
  projectCharacter(char: number): readonly number[] {
    return this.checkerboardCipher.projectCharacter(
      char < 0 ? this.safeMod(char) : char
    );
  }

  /**
   * Inverts a 1-digit or 2-digit sequence back to its original character scalar.
   *
   * @param digits Coordinate digit sequence of length 1 or 2.
   * @returns Character scalar residing at designated checkerboard position.
   */
  invertDigits(digits: readonly number[]): number {
    return this.checkerboardCipher.invertDigits(digits);
  }

  /**
   * Checks whether a character scalar is mapped in the checkerboard.
   *
   * @param char Character scalar to test.
   * @returns True if character exists in checkerboard, false otherwise.
   */
  hasCharacter(char: number): boolean {
    return this.checkerboardCipher.hasCharacter(
      char < 0 ? this.safeMod(char) : char
    );
  }

  /**
   * Retrieves transposition key at given index ($0$ for $T_1$, $1$ for $T_2$) with negative indexing support.
   *
   * @param index Key index (0 or 1, negative values count backwards).
   * @returns Transposition key array or undefined if index out of bounds.
   */
  at(index: number): readonly number[] | undefined {
    const keys = this.transpositionKeys;
    const resolvedIndex = index < 0 ? keys.length + index : index;
    return keys[resolvedIndex];
  }

  /**
   * Native iterator over transposition keys $[T_1, T_2]$.
   *
   * @returns Iterator yielding transposition key arrays.
   */
  [Symbol.iterator](): Iterator<readonly number[]> {
    return this.transpositionKeys[Symbol.iterator]();
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "EspionageCompositeMaster(date=19530913, personal=13, modulus=22)".
   */
  toString(): string {
    return `EspionageCompositeMaster(date=${this.date}, personal=${this.personalNumber}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing configuration parameters.
   */
  toJSON(): Record<string, unknown> {
    return {
      date: this.date,
      personalNumber: this.personalNumber,
      phrase: [...this.phrase],
      checkerboard: this.checkerboardCipher.toJSON()["board"],
      transpositionKeys: [
        [...this.transpositionKeys[0]],
        [...this.transpositionKeys[1]],
      ],
      modulus: this.modulus,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the cipher configuration.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `EspionageCompositeMaster (VIC Cipher)`,
      `====================================`,
      `Date: ${this.date}`,
      `Personal Number: ${this.personalNumber}`,
      `Modulus: ${this.modulus}`,
      `Seed: [${this.keySeed.join(", ")}]`,
      `Transposition Keys:`,
      `  T1 (width ${this.transpositionKeys[0].length}): [${this.transpositionKeys[0].join(", ")}]`,
      `  T2 (width ${this.transpositionKeys[1].length}): [${this.transpositionKeys[1].join(", ")}]`,
      ``,
      `Straddling Checkerboard:`,
      this.checkerboardCipher.toDebugTable(),
    ];
    return lines.join("\n");
  }

  /**
   * Applies a single keyed columnar transposition to an input numerical stream.
   *
   * @param stream Input digit stream.
   * @param sortedIndices Sorted column indices according to key rank.
   * @param keyWidth Number of columns in the transposition matrix.
   * @returns Transposed numerical digit stream.
   */
  private applyColumnarTransposition(
    stream: readonly number[],
    sortedIndices: readonly number[],
    keyWidth: number
  ): readonly number[] {
    const len = stream.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const fullRows = Math.floor(len / keyWidth);
    const remainder = len % keyWidth;

    const output: number[] = new Array(len);
    let outIdx = 0;

    for (let s = 0; s < keyWidth; s++) {
      const colIdx = sortedIndices[s]!;
      const colLen = fullRows + (colIdx < remainder ? 1 : 0);
      for (let r = 0; r < colLen; r++) {
        output[outIdx++] = stream[r * keyWidth + colIdx]!;
      }
    }

    return Object.freeze(output);
  }

  /**
   * Inverts a single keyed columnar transposition from a ciphertext digit stream.
   *
   * @param cipherStream Enciphered digit stream.
   * @param sortedIndices Sorted column indices according to key rank.
   * @param keyWidth Number of columns in the transposition matrix.
   * @returns Inverted original digit stream.
   */
  private invertColumnarTransposition(
    cipherStream: readonly number[],
    sortedIndices: readonly number[],
    keyWidth: number
  ): readonly number[] {
    const len = cipherStream.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const fullRows = Math.floor(len / keyWidth);
    const remainder = len % keyWidth;

    const grid: (number | undefined)[] = new Array(len);
    let inIdx = 0;

    for (let s = 0; s < keyWidth; s++) {
      const colIdx = sortedIndices[s]!;
      const colLen = fullRows + (colIdx < remainder ? 1 : 0);
      for (let r = 0; r < colLen; r++) {
        grid[r * keyWidth + colIdx] = cipherStream[inIdx++]!;
      }
    }

    const output: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      output[i] = grid[i]!;
    }

    return Object.freeze(output);
  }
}
