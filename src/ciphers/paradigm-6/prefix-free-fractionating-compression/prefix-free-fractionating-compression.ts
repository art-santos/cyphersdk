import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  StraddlingCheckerboardDefinition,
  PrefixFreeCompressionConfig,
  PrefixFreeFractionatingCompressionInterface,
  EncryptResult,
  DecryptResult,
} from "./prefix-free-fractionating-compression.types.ts";

/**
 * Type guard validating if an input value conforms to PrefixFreeCompressionConfig.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a valid configuration record.
 */
function isConfigObject(value: unknown): value is PrefixFreeCompressionConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    "board" in value
  );
}

/**
 * Type guard validating if an input value conforms to StraddlingCheckerboardDefinition.
 *
 * @param value Unknown value to inspect.
 * @returns True if value has the structure of a StraddlingCheckerboardDefinition.
 */
function isBoardDefinition(value: unknown): value is StraddlingCheckerboardDefinition {
  return (
    typeof value === "object" &&
    value !== null &&
    "row0" in value &&
    "escapeIndices" in value &&
    "row1" in value &&
    "row2" in value
  );
}

/**
 * Pure deterministic implementation of Prefix Free Fractionating Compression Quad (Straddling Checkerboard).
 *
 * Mathematical Principles:
 * The Straddling Checkerboard is a classic variable-length fractionating cipher component.
 * It maps alphabet scalars into variable-length digit sequences such that frequent characters
 * require 1 digit, while less frequent characters require 2 digits prefixed by designated escape
 * column indices.
 *
 * Forward Transformation (Encryption):
 * 1. Plaintext character scalar $p$ is located within the 3-row checkerboard $\mathcal{B}$:
 *    $$p \mapsto \begin{cases}
 *    [c] & \text{if } p = \text{Row}_0[c], \quad c \ne e_1, e_2 \\
 *    [e_1, c] & \text{if } p = \text{Row}_1[c] \\
 *    [e_2, c] & \text{if } p = \text{Row}_2[c]
 *    \end{cases}$$
 *    where $e_1, e_2$ are the two escape column indices in Row 0.
 * 2. Digits are serialized into a continuous variable-length numerical stream.
 *
 * Inverse Transformation (Decryption):
 * 1. Read digit $d = c_i$:
 *    - If $d \notin \{e_1, e_2\}$, recover $p = \text{Row}_0[d]$ and advance 1 digit.
 *    - If $d = e_1$, consume next digit $c_{i+1}$, recover $p = \text{Row}_1[c_{i+1}]$ and advance 2 digits.
 *    - If $d = e_2$, consume next digit $c_{i+1}$, recover $p = \text{Row}_2[c_{i+1}]$ and advance 2 digits.
 * 2. Because no character occupies Row 0 at positions $e_1$ or $e_2$, this variable-length prefix code
 *    is self-synchronizing and uniquely decodable without delimiters.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption Time: $O(N)$ where $N$ is plaintext vector length, via $O(1)$ hash map lookup.
 * - Decryption Time: $O(N)$ where $N$ is ciphertext digit length.
 * - Auxiliary Space: $O(N)$ for allocating deeply frozen output vectors.
 *
 * @example
 * ```typescript
 * import { PrefixFreeFractionatingCompression } from "./prefix-free-fractionating-compression.ts";
 *
 * const board = {
 *   row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
 *   escapeIndices: [2, 6] as const,
 *   row1: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
 *   row2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
 * };
 *
 * const cipher = new PrefixFreeFractionatingCompression({ board });
 * const ciphertext = cipher.encrypt([0, 8]); // [0, 2, 0]
 * const decrypted = cipher.decrypt(ciphertext); // [0, 8]
 * ```
 */
export class PrefixFreeFractionatingCompression
  implements
    PrefixFreeFractionatingCompressionInterface,
    Iterable<readonly (number | null)[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: PrefixFreeCompressionConfig;

  /**
   * Deeply frozen straddling checkerboard definition.
   */
  readonly board: StraddlingCheckerboardDefinition;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly modulus: number;

  /**
   * Deeply frozen two-element tuple specifying escape prefix column indices $[e_1, e_2]$.
   */
  readonly escapeIndices: readonly [number, number];

  /**
   * Internal fast lookup index: character scalar -> digit sequence [c] or [e, c].
   */
  private readonly charToCode: Map<number, readonly number[]>;

  /**
   * Internal fast reverse lookup index: digit key string -> character scalar.
   */
  private readonly digitToChar: Map<string, number>;

  /**
   * Instantiates a new PrefixFreeFractionatingCompression cipher from a configuration object.
   *
   * @param config Configuration options record containing board and optional modulus.
   */
  constructor(config: PrefixFreeCompressionConfig);

  /**
   * Instantiates a new PrefixFreeFractionatingCompression cipher directly from board and modulus.
   *
   * @param board Straddling checkerboard definition.
   * @param modulus Optional modular quotient ring order (defaults to 22).
   */
  constructor(board: StraddlingCheckerboardDefinition, modulus?: number);

  /**
   * Internal overloaded constructor implementation.
   *
   * @param configOrBoard Configuration record or straddling checkerboard definition.
   * @param maybeModulus Optional modular ring order when using positional arguments.
   * @throws {MatrixDimensionError} If board structure is invalid, ragged, has duplicate symbols, or invalid escapes.
   * @throws {VectorDimensionMismatchError} If escapeIndices is not a 2-element tuple.
   * @throws {InvalidModulusError} If modulus < 2 or non-integer.
   * @throws {UnmappedNumberError} If any board cell contains a non-integer value.
   */
  constructor(
    configOrBoard:
      | PrefixFreeCompressionConfig
      | StraddlingCheckerboardDefinition,
    maybeModulus?: number
  ) {
    let rawBoard: StraddlingCheckerboardDefinition;
    let rawModulus: number;

    if (isConfigObject(configOrBoard)) {
      rawBoard = configOrBoard.board;
      rawModulus = configOrBoard.modulus ?? 22;
    } else if (isBoardDefinition(configOrBoard)) {
      rawBoard = configOrBoard;
      rawModulus = maybeModulus ?? 22;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must contain a valid straddling checkerboard board definition",
      });
    }

    // Validate modulus
    if (
      typeof rawModulus !== "number" ||
      !Number.isFinite(rawModulus) ||
      !Number.isInteger(rawModulus) ||
      rawModulus < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof rawModulus === "number" && Number.isFinite(rawModulus)
            ? rawModulus
            : 0,
        message: `Modulus must be an integer >= 2, received ${String(rawModulus)}`,
      });
    }

    // Validate escapeIndices
    if (
      !Array.isArray(rawBoard.escapeIndices) ||
      rawBoard.escapeIndices.length !== 2
    ) {
      throw new VectorDimensionMismatchError({
        message: "escapeIndices must be a tuple of exactly 2 column indices",
        expectedLength: 2,
        actualLength: Array.isArray(rawBoard.escapeIndices)
          ? rawBoard.escapeIndices.length
          : 0,
      });
    }

    const e1 = rawBoard.escapeIndices[0];
    const e2 = rawBoard.escapeIndices[1];
    if (
      typeof e1 !== "number" ||
      typeof e2 !== "number" ||
      !Number.isFinite(e1) ||
      !Number.isFinite(e2) ||
      !Number.isInteger(e1) ||
      !Number.isInteger(e2) ||
      e1 === e2
    ) {
      throw new MatrixDimensionError({
        message: "escapeIndices must contain two distinct finite integer column indices",
      });
    }

    // Validate row0
    if (!Array.isArray(rawBoard.row0) || rawBoard.row0.length === 0) {
      throw new MatrixDimensionError({
        message: "row0 must be a non-empty array",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const cols = rawBoard.row0.length;
    if (cols < 3) {
      throw new MatrixDimensionError({
        message: `Checkerboard row length must be at least 3, received ${cols}`,
        expectedCols: 3,
        actualCols: cols,
      });
    }

    if (e1 < 0 || e1 >= cols || e2 < 0 || e2 >= cols) {
      throw new MatrixDimensionError({
        message: `Escape indices [${e1}, ${e2}] are out of bounds for row0 length ${cols}`,
        expectedCols: cols,
        actualCols: Math.max(e1, e2) + 1,
      });
    }

    if (rawBoard.row0[e1] !== null || rawBoard.row0[e2] !== null) {
      throw new MatrixDimensionError({
        message: `Row 0 positions at escape indices [${e1}, ${e2}] must be null`,
      });
    }

    // Validate row1 and row2
    if (!Array.isArray(rawBoard.row1) || rawBoard.row1.length !== cols) {
      throw new MatrixDimensionError({
        message: `row1 length (${Array.isArray(rawBoard.row1) ? rawBoard.row1.length : 0}) does not match row0 length (${cols})`,
        expectedCols: cols,
        actualCols: Array.isArray(rawBoard.row1) ? rawBoard.row1.length : 0,
      });
    }

    if (!Array.isArray(rawBoard.row2) || rawBoard.row2.length !== cols) {
      throw new MatrixDimensionError({
        message: `row2 length (${Array.isArray(rawBoard.row2) ? rawBoard.row2.length : 0}) does not match row0 length (${cols})`,
        expectedCols: cols,
        actualCols: Array.isArray(rawBoard.row2) ? rawBoard.row2.length : 0,
      });
    }

    // Build lookup maps and check for uniqueness and valid numbers
    const charToCode = new Map<number, readonly number[]>();
    const digitToChar = new Map<string, number>();

    // Process row0
    for (let c = 0; c < cols; c++) {
      const val = rawBoard.row0[c];
      if (c === e1 || c === e2) {
        if (val !== null) {
          throw new MatrixDimensionError({
            message: `Escape index ${c} in row0 must be null`,
          });
        }
      } else {
        if (val === null) {
          throw new MatrixDimensionError({
            message: `Non-escape position ${c} in row0 cannot be null`,
          });
        }
        if (
          typeof val !== "number" ||
          !Number.isFinite(val) ||
          !Number.isInteger(val)
        ) {
          throw new UnmappedNumberError({
            message: `row0 cell at column ${c} contains invalid non-integer value: ${String(val)}`,
            value: typeof val === "number" ? val : 0,
          });
        }
        if (charToCode.has(val)) {
          throw new MatrixDimensionError({
            message: `Duplicate symbol ${val} in straddling checkerboard`,
          });
        }
        const code = Object.freeze([c]);
        charToCode.set(val, code);
        digitToChar.set(`${c}`, val);
      }
    }

    // Process row1
    for (let c = 0; c < cols; c++) {
      const val = rawBoard.row1[c];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          message: `row1 cell at column ${c} contains invalid non-integer value: ${String(val)}`,
          value: typeof val === "number" ? val : 0,
        });
      }
      if (charToCode.has(val)) {
        throw new MatrixDimensionError({
          message: `Duplicate symbol ${val} in straddling checkerboard`,
        });
      }
      const code = Object.freeze([e1, c]);
      charToCode.set(val, code);
      digitToChar.set(`${e1},${c}`, val);
    }

    // Process row2
    for (let c = 0; c < cols; c++) {
      const val = rawBoard.row2[c];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          message: `row2 cell at column ${c} contains invalid non-integer value: ${String(val)}`,
          value: typeof val === "number" ? val : 0,
        });
      }
      if (charToCode.has(val)) {
        throw new MatrixDimensionError({
          message: `Duplicate symbol ${val} in straddling checkerboard`,
        });
      }
      const code = Object.freeze([e2, c]);
      charToCode.set(val, code);
      digitToChar.set(`${e2},${c}`, val);
    }

    // Defensive cloning and freezing
    const frozenRow0 = Object.freeze([...rawBoard.row0]);
    const frozenRow1 = Object.freeze([...rawBoard.row1]);
    const frozenRow2 = Object.freeze([...rawBoard.row2]);
    const frozenEscapes: readonly [number, number] = Object.freeze([e1, e2] as const);

    this.board = Object.freeze({
      row0: frozenRow0,
      escapeIndices: frozenEscapes,
      row1: frozenRow1,
      row2: frozenRow2,
    });
    this.escapeIndices = frozenEscapes;
    this.modulus = rawModulus;
    this.config = Object.freeze({
      board: this.board,
      modulus: this.modulus,
    });

    this.charToCode = charToCode;
    this.digitToChar = digitToChar;

    Object.freeze(this);
  }

  /**
   * Static factory method creating an instance of PrefixFreeFractionatingCompression.
   *
   * @param config Configuration options record containing board and optional modulus.
   * @returns Configured immutable PrefixFreeFractionatingCompression instance.
   *
   * @example
   * ```typescript
   * const cipher = PrefixFreeFractionatingCompression.create({ board });
   * ```
   */
  static create(
    config: PrefixFreeCompressionConfig
  ): PrefixFreeFractionatingCompression;

  /**
   * Static factory method creating an instance of PrefixFreeFractionatingCompression from positional arguments.
   *
   * @param board Straddling checkerboard definition.
   * @param modulus Optional modular ring order (defaults to 22).
   * @returns Configured immutable PrefixFreeFractionatingCompression instance.
   *
   * @example
   * ```typescript
   * const cipher = PrefixFreeFractionatingCompression.create(board, 22);
   * ```
   */
  static create(
    board: StraddlingCheckerboardDefinition,
    modulus?: number
  ): PrefixFreeFractionatingCompression;

  /**
   * Internal implementation of the static create factory.
   *
   * @param configOrBoard Configuration record or board definition.
   * @param maybeModulus Optional modular ring modulus.
   * @returns New PrefixFreeFractionatingCompression instance.
   */
  static create(
    configOrBoard:
      | PrefixFreeCompressionConfig
      | StraddlingCheckerboardDefinition,
    maybeModulus?: number
  ): PrefixFreeFractionatingCompression {
    if (isConfigObject(configOrBoard)) {
      return new PrefixFreeFractionatingCompression(configOrBoard);
    }
    return new PrefixFreeFractionatingCompression(configOrBoard, maybeModulus);
  }

  /**
   * Computes the positive Euclidean modular residue for any integer in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * Complexity: $O(1)$.
   *
   * @param value Real or integer scalar.
   * @param modulus Modular ring base $m$ (defaults to 22).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * PrefixFreeFractionatingCompression.safeMod(-1, 22); // 21
   * ```
   */
  static safeMod(value: number, modulus = 22): number {
    return ((value % modulus) + modulus) % modulus;
  }

  /**
   * Computes the positive Euclidean modular residue using instance configured modulus.
   *
   * @param value Value to reduce.
   * @param modulus Optional overriding modulus base (defaults to this.modulus).
   * @returns Positive residue in $[0, modulus - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21
   * ```
   */
  safeMod(value: number, modulus = this.modulus): number {
    return PrefixFreeFractionatingCompression.safeMod(value, modulus);
  }

  /**
   * Checks whether a character scalar is mapped in the checkerboard.
   *
   * Complexity: $O(1)$.
   *
   * @param char Character scalar to check.
   * @returns True if character exists in checkerboard (or after safe modulo normalization if negative).
   *
   * @example
   * ```typescript
   * cipher.hasCharacter(8); // true
   * cipher.hasCharacter(999); // false
   * ```
   */
  hasCharacter(char: number): boolean {
    if (this.charToCode.has(char)) {
      return true;
    }
    if (char < 0) {
      return this.charToCode.has(this.safeMod(char));
    }
    return false;
  }

  /**
   * Projects a single character scalar to its variable-length digit coordinate sequence.
   *
   * Mapping:
   * - Row 0 symbol $\to [c]$
   * - Row 1 symbol $\to [e_1, c]$
   * - Row 2 symbol $\to [e_2, c]$
   *
   * Complexity: $O(1)$.
   *
   * @param char Character scalar to encipher.
   * @returns Frozen array of 1 digit (Row 0) or 2 digits (Row 1 or Row 2).
   * @throws {UnmappedNumberError} If character is not present in the checkerboard.
   *
   * @example
   * ```typescript
   * const digits = cipher.projectCharacter(8); // [2, 0]
   * ```
   */
  projectCharacter(char: number): readonly number[] {
    let code = this.charToCode.get(char);
    if (!code && char < 0) {
      code = this.charToCode.get(this.safeMod(char));
    }
    if (!code) {
      throw new UnmappedNumberError({
        message: `Character ${char} is not mapped in straddling checkerboard`,
        value: char,
      });
    }
    return code;
  }

  /**
   * Inverts a 1-digit or 2-digit sequence back to its original character scalar.
   *
   * Complexity: $O(1)$.
   *
   * @param digits Coordinate digit sequence of length 1 or 2.
   * @returns Character scalar residing at the designated checkerboard position.
   * @throws {VectorDimensionMismatchError} If digits length is not 1 or 2.
   * @throws {UnmappedNumberError} If digit coordinates are unmapped or invalid.
   *
   * @example
   * ```typescript
   * const char = cipher.invertDigits([2, 0]); // 8
   * ```
   */
  invertDigits(digits: readonly number[]): number {
    if (digits.length === 1) {
      const c = digits[0];
      if (c === undefined) {
        throw new VectorDimensionMismatchError({
          message: "Empty digit array",
          expectedLength: 1,
          actualLength: 0,
        });
      }
      const char = this.digitToChar.get(`${c}`);
      if (char === undefined) {
        throw new UnmappedNumberError({
          message: `Digit ${c} is unmapped or invalid in straddling checkerboard`,
          value: c,
        });
      }
      return char;
    }

    if (digits.length === 2) {
      const r = digits[0];
      const c = digits[1];
      if (r === undefined || c === undefined) {
        throw new VectorDimensionMismatchError({
          message: "Incomplete digit pair",
          expectedLength: 2,
          actualLength: 1,
        });
      }
      const char = this.digitToChar.get(`${r},${c}`);
      if (char === undefined) {
        throw new UnmappedNumberError({
          message: `Digit sequence [${r}, ${c}] is unmapped or invalid in straddling checkerboard`,
          value: r,
        });
      }
      return char;
    }

    throw new VectorDimensionMismatchError({
      message: `Digit sequence length must be 1 or 2, received ${digits.length}`,
      expectedLength: 2,
      actualLength: digits.length,
    });
  }

  /**
   * Encrypts a plaintext numerical vector into a variable-length fractionated ciphertext digit stream.
   *
   * Transformation Rule:
   * Maps each scalar $p$ to its digit sequence:
   * $$p \mapsto \begin{cases}
   * [c] & \text{if } p = \text{Row}_0[c], \quad c \ne e_1, e_2 \\
   * [e_1, c] & \text{if } p = \text{Row}_1[c] \\
   * [e_2, c] & \text{if } p = \text{Row}_2[c]
   * \end{cases}$$
   *
   * Complexity:
   * - Time: $O(N)$ where $N$ is vector length.
   * - Space: $O(N)$ auxiliary allocation for output.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of serialized ciphertext digits.
   * @throws {UnmappedNumberError} If any character scalar is unmapped.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([0, 8]); // [0, 2, 0]
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const result: number[] = [];
    for (let i = 0; i < plaintext.length; i++) {
      const char = plaintext[i]!;
      const code = this.projectCharacter(char);
      for (let j = 0; j < code.length; j++) {
        result.push(code[j]!);
      }
    }
    return Object.freeze(result);
  }

  /**
   * Decrypts a variable-length ciphertext digit stream back into plaintext character scalars.
   *
   * Inversion Algorithm:
   * Consumes digits sequentially using self-synchronizing prefix detection:
   * - If digit matches escape index $e_1$ or $e_2$, consumes the subsequent column digit and looks up in Row 1 or Row 2.
   * - Otherwise looks up the single digit in Row 0.
   *
   * Complexity:
   * - Time: $O(N)$ where $N = \text{ciphertext.length}$.
   * - Space: $O(N)$ auxiliary allocation.
   *
   * @param ciphertext Immutable numerical array of encoded digits.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {VectorDimensionMismatchError} If ciphertext terminates with an incomplete escape prefix.
   * @throws {UnmappedNumberError} If any digit or column lookup is out of bounds or invalid.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([0, 2, 0]); // [0, 8]
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const result: number[] = [];
    let i = 0;
    const [e1, e2] = this.escapeIndices;

    while (i < ciphertext.length) {
      const digit = ciphertext[i]!;
      if (digit === e1 || digit === e2) {
        if (i + 1 >= ciphertext.length) {
          throw new VectorDimensionMismatchError({
            message: `Incomplete escape sequence at index ${i}: escape prefix ${digit} has no following column index`,
            expectedLength: ciphertext.length + 1,
            actualLength: ciphertext.length,
          });
        }
        const col = ciphertext[i + 1]!;
        const char = this.digitToChar.get(`${digit},${col}`);
        if (char === undefined) {
          throw new UnmappedNumberError({
            message: `Escape sequence [${digit}, ${col}] is unmapped or out of bounds`,
            value: col,
          });
        }
        result.push(char);
        i += 2;
      } else {
        const char = this.digitToChar.get(`${digit}`);
        if (char === undefined) {
          throw new UnmappedNumberError({
            message: `Digit ${digit} at index ${i} is unmapped or invalid`,
            value: digit,
          });
        }
        result.push(char);
        i += 1;
      }
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity: $O(N)$.
   *
   * @param input Plaintext numerical vector.
   * @returns Fresh frozen transformed numerical digit stream.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([0, 8]).map(v => ((v % 22) + 22) % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   *
   * @example
   * ```typescript
   * const res = cipher.encryptDetailed([0, 8]);
   * ```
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
   *
   * @example
   * ```typescript
   * const res = cipher.decryptDetailed([0, 2, 0]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves checkerboard row at given index with negative indexing support.
   *
   * @param index Row index (0 for row0, 1 for row1, 2 for row2, negative values count backwards).
   * @returns Row array or undefined if index is out of bounds.
   */
  at(index: number): readonly (number | null)[] | undefined;

  /**
   * Retrieves checkerboard cell at (row, col) with negative indexing support.
   *
   * @param row Row index (0..2 or negative backwards).
   * @param col Column index (0..C-1 or negative backwards).
   * @returns Cell scalar value, null for escape positions, or undefined if out of bounds.
   */
  at(row: number, col: number): number | null | undefined;

  /**
   * Overloaded row or cell access with negative indexing support.
   *
   * @param row Row index.
   * @param col Optional column index.
   * @returns Row array, cell value, or undefined.
   */
  at(
    row: number,
    col?: number
  ): readonly (number | null)[] | number | null | undefined {
    const rows = [
      this.board.row0,
      this.board.row1,
      this.board.row2,
    ] as const;

    if (col === undefined) {
      const r = row < 0 ? rows.length + row : row;
      return rows[r];
    }

    const r = row < 0 ? rows.length + row : row;
    const targetRow = rows[r];
    if (!targetRow) {
      return undefined;
    }

    const c = col < 0 ? targetRow.length + col : col;
    return targetRow[c];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "PrefixFreeFractionatingCompression(escapes=[2, 6], cols=10, modulus=22)".
   */
  toString(): string {
    return `PrefixFreeFractionatingCompression(escapes=[${this.escapeIndices[0]}, ${this.escapeIndices[1]}], cols=${this.board.row0.length}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing board, escapeIndices, modulus, and cols.
   */
  toJSON(): Record<string, unknown> {
    return {
      board: {
        row0: [...this.board.row0],
        escapeIndices: [...this.board.escapeIndices],
        row1: [...this.board.row1],
        row2: [...this.board.row2],
      },
      escapeIndices: [...this.board.escapeIndices],
      modulus: this.modulus,
      cols: this.board.row0.length,
    };
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the straddling checkerboard with column labels.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const cols = this.board.row0.length;
    const colHeaders = Array.from({ length: cols }, (_, c) =>
      c.toString().padStart(4, " ")
    ).join(" ");
    const separator = "-".repeat(12 + cols * 5);
    const lines: string[] = [
      `PrefixFreeFractionatingCompression (escapes=[${this.escapeIndices[0]}, ${this.escapeIndices[1]}], cols=${cols}, modulus=${this.modulus})`,
      separator,
      `Row \\ Col  ${colHeaders}`,
      separator,
    ];

    // Row 0
    const [e1, e2] = this.escapeIndices;
    const r0Cells = this.board.row0
      .map((val, idx) => {
        if (val === null) {
          return (idx === e1 || idx === e2 ? "[ESC]" : "[---]").padStart(4, " ");
        }
        return val.toString().padStart(4, " ");
      })
      .join(" ");
    lines.push(`Row 0 ( )  ${r0Cells}`);

    // Row 1
    const r1Cells = this.board.row1
      .map((val) => val.toString().padStart(4, " "))
      .join(" ");
    lines.push(`Row 1 (${e1})  ${r1Cells}`);

    // Row 2
    const r2Cells = this.board.row2
      .map((val) => val.toString().padStart(4, " "))
      .join(" ");
    lines.push(`Row 2 (${e2})  ${r2Cells}`);

    lines.push(separator);
    return lines.join("\n");
  }

  /**
   * Enables native `for...of` and spread syntax over the checkerboard's 3 rows.
   *
   * @returns Iterator yielding row0, row1, and row2 sequentially.
   *
   * @example
   * ```typescript
   * for (const row of cipher) {
   *   console.log(row);
   * }
   * const rows = [...cipher];
   * ```
   */
  *[Symbol.iterator](): Iterator<readonly (number | null)[]> {
    yield this.board.row0;
    yield this.board.row1;
    yield this.board.row2;
  }
}
