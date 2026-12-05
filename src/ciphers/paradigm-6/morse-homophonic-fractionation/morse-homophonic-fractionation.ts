import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  MorseSymbol,
  MorseHomophonicConfig,
  MorseHomophonicFractionationInterface,
  EncryptResult,
  DecryptResult,
} from "./morse-homophonic-fractionation.types.ts";

/**
 * Standard 22-letter Hebrew alphabet consonant characters ordered 0..21.
 */
const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Canonical 22-letter Hebrew Morse code mapping (index 0..21 -> Morse pattern).
 *
 * Each Hebrew letter maps to its standard Morse transmission code:
 * - א (0):  `.-`
 * - ב (1):  `-...`
 * - ג (2):  `--.`
 * - ד (3):  `-..`
 * - ה (4):  `---`
 * - ו (5):  `.`
 * - ז (6):  `--..`
 * - ח (7):  `....`
 * - ט (8):  `..-`
 * - י (9):  `..`
 * - כ (10): `-.-`
 * - ל (11): `.-..`
 * - מ (12): `--`
 * - נ (13): `-.`
 * - ס (14): `-.-.`
 * - ע (15): `.---`
 * - פ (16): `.--.`
 * - צ (17): `.--`
 * - ק (18): `--.-`
 * - ר (19): `.-.`
 * - ש (20): `...`
 * - ת (21): `-`
 */
const CANONICAL_HEBREW_MORSE_TABLE: readonly (readonly [number, string])[] = Object.freeze([
  [0, ".-"],
  [1, "-..."],
  [2, "--."],
  [3, "-.."],
  [4, "---"],
  [5, "."],
  [6, "--.."],
  [7, "...."],
  [8, "..-"],
  [9, ".."],
  [10, "-.-"],
  [11, ".-.."],
  [12, "--"],
  [13, "-."],
  [14, "-.-."],
  [15, ".---"],
  [16, ".--."],
  [17, ".--"],
  [18, "--.-"],
  [19, ".-."],
  [20, "..."],
  [21, "-"],
]);

/**
 * Extended character-to-Morse mapping supporting Hebrew letters (including sofit forms)
 * and Latin characters for text transformations.
 */
const CHAR_TO_MORSE_MAP: ReadonlyMap<string, string> = new Map([
  // Hebrew characters
  ["א", ".-"],
  ["ב", "-..."],
  ["ג", "--."],
  ["ד", "-.."],
  ["ה", "---"],
  ["ו", "."],
  ["ז", "--.."],
  ["ח", "...."],
  ["ט", "..-"],
  ["י", ".."],
  ["כ", "-.-"],
  ["ך", "-.-"],
  ["ל", ".-.."],
  ["מ", "--"],
  ["ם", "--"],
  ["נ", "-."],
  ["ן", "-."],
  ["ס", "-.-."],
  ["ע", ".---"],
  ["פ", ".--."],
  ["ף", ".--."],
  ["צ", ".--"],
  ["ץ", ".--"],
  ["ק", "--.-"],
  ["ר", ".-."],
  ["ש", "..."],
  ["ת", "-"],
  // Latin characters
  ["A", ".-"],
  ["B", "-..."],
  ["C", "-.-."],
  ["D", "-.."],
  ["E", "."],
  ["F", "..-."],
  ["G", "--."],
  ["H", "...."],
  ["I", ".."],
  ["J", ".---"],
  ["K", "-.-"],
  ["L", ".-.."],
  ["M", "--"],
  ["N", "-."],
  ["O", "---"],
  ["P", ".--."],
  ["Q", "--.-"],
  ["R", ".-."],
  ["S", "..."],
  ["T", "-"],
  ["U", "..-"],
  ["V", "...-"],
  ["W", ".--"],
  ["X", "-..-"],
  ["Y", "-.--"],
  ["Z", "--.."],
]);

/**
 * Inverse mapping from Morse code patterns to Hebrew characters.
 */
const HEBREW_MORSE_TO_CHAR_MAP: ReadonlyMap<string, string> = new Map([
  [".-", "א"],
  ["-...", "ב"],
  ["--.", "ג"],
  ["-..", "ד"],
  ["---", "ה"],
  [".", "ו"],
  ["--..", "ז"],
  ["....", "ח"],
  ["..-", "ט"],
  ["..", "י"],
  ["-.-", "כ"],
  [".-..", "ל"],
  ["--", "מ"],
  ["-.", "נ"],
  ["-.-.", "ס"],
  [".---", "ע"],
  [".--.", "פ"],
  [".--", "צ"],
  ["--.-", "ק"],
  [".-.", "ר"],
  ["...", "ש"],
  ["-", "ת"],
]);

/**
 * Inverse mapping from Morse code patterns to Latin characters.
 */
const LATIN_MORSE_TO_CHAR_MAP: ReadonlyMap<string, string> = new Map([
  [".-", "A"],
  ["-...", "B"],
  ["-.-.", "C"],
  ["-..", "D"],
  [".", "E"],
  ["..-.", "F"],
  ["--.", "G"],
  ["....", "H"],
  ["..", "I"],
  [".---", "J"],
  ["-.-", "K"],
  [".-..", "L"],
  ["--", "M"],
  ["-.", "N"],
  ["---", "O"],
  [".--.", "P"],
  ["--.-", "Q"],
  [".-.", "R"],
  ["...", "S"],
  ["-", "T"],
  ["..-", "U"],
  ["...-", "V"],
  [".--", "W"],
  ["-..-", "X"],
  ["-.--", "Y"],
  ["--..", "Z"],
]);

/**
 * Converts standard Hebrew medial letters to their final sofit forms when occurring at word ends.
 *
 * @param char Hebrew consonant character.
 * @returns Terminal sofit form if applicable, or original character.
 */
function toSofit(char: string): string {
  switch (char) {
    case "כ":
      return "ך";
    case "מ":
      return "ם";
    case "נ":
      return "ן";
    case "פ":
      return "ף";
    case "צ":
      return "ץ";
    default:
      return char;
  }
}

/**
 * Type guard validating if an input value is a MorseHomophonicConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to the MorseHomophonicConfig structural contract.
 */
function isConfigObject(value: unknown): value is MorseHomophonicConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    ("dotDigits" in value || "dashDigits" in value || "sepDigits" in value)
  );
}

/**
 * Pure deterministic implementation of Morse Homophonic Fractionation Quad (Pollux Cipher).
 *
 * Mathematical Principles:
 * The Pollux Cipher maps the three ternary symbols of Morse code—dot ($\cdot$), dash ($-$), and separator ($\times$)—
 * onto a disjoint partition of decimal digits $\mathcal{D} = \{0, 1, \dots, 9\}$.
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean residue reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * Complexity:
 * - Encryption Time: $O(N)$ where $N$ is vector length.
 * - Decryption Time: $O(L)$ where $L$ is ciphertext digit length.
 * - Auxiliary Space: $O(L)$ for allocating deeply frozen output arrays.
 *
 * @example
 * ```typescript
 * import { MorseHomophonicFractionation } from "./morse-homophonic-fractionation.ts";
 *
 * const cipher = new MorseHomophonicFractionation({
 *   dotDigits: [1, 2, 3],
 *   dashDigits: [4, 5, 6],
 *   sepDigits: [7, 8, 9, 0],
 * });
 *
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class MorseHomophonicFractionation
  implements MorseHomophonicFractionationInterface, Iterable<readonly number[]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: MorseHomophonicConfig;

  /**
   * Deeply frozen array of digits assigned to dot ($\cdot$).
   */
  readonly dotDigits: readonly number[];

  /**
   * Deeply frozen array of digits assigned to dash ($-$).
   */
  readonly dashDigits: readonly number[];

  /**
   * Deeply frozen array of digits assigned to separator ($\times$).
   */
  readonly sepDigits: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly modulus: number;

  /**
   * Internal fast reverse lookup index: decimal digit -> Morse symbol.
   */
  private readonly digitToSymbol: ReadonlyMap<number, MorseSymbol>;

  /**
   * Internal lookup mapping index scalar -> Morse string.
   */
  private readonly indexToMorse: ReadonlyMap<number, string>;

  /**
   * Internal lookup mapping Morse string -> index scalar.
   */
  private readonly morseToIndex: ReadonlyMap<string, number>;

  /**
   * Letter separator token (default "x").
   */
  readonly letterSeparator: string;

  /**
   * Word separator token (default "xx").
   */
  readonly wordSeparator: string;

  /**
   * Instantiates a new MorseHomophonicFractionation cipher from an optional configuration object.
   *
   * @param config Optional configuration options record containing dotDigits, dashDigits, sepDigits, modulus.
   */
  constructor(config?: MorseHomophonicConfig);

  /**
   * Instantiates a new MorseHomophonicFractionation cipher directly from positional parameters.
   *
   * @param dotDigits Digits assigned to dot.
   * @param dashDigits Digits assigned to dash.
   * @param sepDigits Digits assigned to separator.
   * @param modulus Optional modular quotient ring order (defaults to 22).
   */
  constructor(
    dotDigits: readonly number[],
    dashDigits: readonly number[],
    sepDigits: readonly number[],
    modulus?: number
  );

  /**
   * Unified constructor implementation supporting configuration records and positional arguments.
   *
   * @param configOrDots Optional config record or dotDigits array.
   * @param dashDigits Optional dashDigits array.
   * @param sepDigits Optional sepDigits array.
   * @param modulus Optional modulus ring base.
   */
  constructor(
    configOrDots?: MorseHomophonicConfig | readonly number[],
    dashDigits?: readonly number[],
    sepDigits?: readonly number[],
    modulus?: number
  ) {
    let resolvedDots: readonly number[];
    let resolvedDashes: readonly number[];
    let resolvedSeps: readonly number[];
    let resolvedModulus = 22;
    let customMorseTable: ReadonlyMap<number, string> | Record<number, string> | undefined;
    let customLetterSep = "x";
    let customWordSep = "xx";

    if (isConfigObject(configOrDots)) {
      resolvedDots = configOrDots.dotDigits;
      resolvedDashes = configOrDots.dashDigits;
      resolvedSeps = configOrDots.sepDigits;
      if (configOrDots.modulus !== undefined) {
        resolvedModulus = configOrDots.modulus;
      }
      customMorseTable = configOrDots.morseTable;
      if (configOrDots.letterSeparator !== undefined) {
        customLetterSep = configOrDots.letterSeparator;
      }
      if (configOrDots.wordSeparator !== undefined) {
        customWordSep = configOrDots.wordSeparator;
      }
    } else if (Array.isArray(configOrDots)) {
      resolvedDots = configOrDots;
      resolvedDashes = dashDigits ?? [];
      resolvedSeps = sepDigits ?? [];
      if (modulus !== undefined) {
        resolvedModulus = modulus;
      }
    } else {
      // Default canonical partition: [1, 2, 3], [4, 5, 6], [7, 8, 9, 0]
      resolvedDots = [1, 2, 3];
      resolvedDashes = [4, 5, 6];
      resolvedSeps = [7, 8, 9, 0];
    }

    // Validate modulus
    if (!Number.isInteger(resolvedModulus) || resolvedModulus < 2) {
      throw new InvalidModulusError({
        message: `Modulus must be >= 2, received ${resolvedModulus}`,
        modulus: resolvedModulus,
      });
    }

    // Validate non-empty digit arrays
    if (resolvedDots.length === 0) {
      throw new VectorDimensionMismatchError({
        message: "dotDigits partition must contain at least one digit",
        expectedLength: 1,
        actualLength: 0,
      });
    }
    if (resolvedDashes.length === 0) {
      throw new VectorDimensionMismatchError({
        message: "dashDigits partition must contain at least one digit",
        expectedLength: 1,
        actualLength: 0,
      });
    }
    if (resolvedSeps.length === 0) {
      throw new VectorDimensionMismatchError({
        message: "sepDigits partition must contain at least one digit",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    // Validate digit bounds [0..9] and integer types
    const validateDigitRange = (digit: number, partitionName: string): void => {
      if (typeof digit !== "number" || !Number.isFinite(digit) || !Number.isInteger(digit)) {
        throw new UnmappedNumberError({
          message: `Non-integer digit ${digit} in ${partitionName}`,
          value: digit,
          alphabetName: "DecimalDigits",
        });
      }
      if (digit < 0 || digit > 9) {
        throw new UnmappedNumberError({
          message: `Digit ${digit} out of bounds for decimal digits (0..9) in ${partitionName}`,
          value: digit,
          alphabetName: "DecimalDigits",
        });
      }
    };

    for (const d of resolvedDots) {
      validateDigitRange(d, "dotDigits");
    }
    for (const d of resolvedDashes) {
      validateDigitRange(d, "dashDigits");
    }
    for (const d of resolvedSeps) {
      validateDigitRange(d, "sepDigits");
    }

    // Validate disjointness and completeness of partition {0..9}
    const dotSet = new Set(resolvedDots);
    const dashSet = new Set(resolvedDashes);
    const sepSet = new Set(resolvedSeps);

    for (const d of resolvedDashes) {
      if (dotSet.has(d)) {
        throw new VectorDimensionMismatchError({
          message: `Overlapping digit ${d} present in both dotDigits and dashDigits`,
          expectedLength: 0,
          actualLength: 1,
        });
      }
    }
    for (const d of resolvedSeps) {
      if (dotSet.has(d) || dashSet.has(d)) {
        throw new VectorDimensionMismatchError({
          message: `Overlapping digit ${d} present in multiple partitions`,
          expectedLength: 0,
          actualLength: 1,
        });
      }
    }

    const totalDigits = resolvedDots.length + resolvedDashes.length + resolvedSeps.length;
    const uniqueDigits = new Set([...resolvedDots, ...resolvedDashes, ...resolvedSeps]);
    if (totalDigits !== 10 || uniqueDigits.size !== 10) {
      throw new VectorDimensionMismatchError({
        message: `Digit sets must partition exactly all 10 decimal digits 0..9, received ${uniqueDigits.size} unique digits (total ${totalDigits})`,
        expectedLength: 10,
        actualLength: uniqueDigits.size,
      });
    }

    this.dotDigits = Object.freeze([...resolvedDots]);
    this.dashDigits = Object.freeze([...resolvedDashes]);
    this.sepDigits = Object.freeze([...resolvedSeps]);
    this.modulus = resolvedModulus;
    this.letterSeparator = customLetterSep;
    this.wordSeparator = customWordSep;

    this.config = Object.freeze({
      dotDigits: this.dotDigits,
      dashDigits: this.dashDigits,
      sepDigits: this.sepDigits,
      modulus: this.modulus,
      morseTable: customMorseTable,
      letterSeparator: this.letterSeparator,
      wordSeparator: this.wordSeparator,
    });

    // Build digitToSymbol lookup
    const digitMap = new Map<number, MorseSymbol>();
    for (const d of this.dotDigits) {
      digitMap.set(d, ".");
    }
    for (const d of this.dashDigits) {
      digitMap.set(d, "-");
    }
    for (const d of this.sepDigits) {
      digitMap.set(d, "x");
    }
    this.digitToSymbol = digitMap;

    // Build indexToMorse and morseToIndex tables
    const iToM = new Map<number, string>();
    const mToI = new Map<string, number>();

    if (customMorseTable instanceof Map) {
      for (const [idx, morse] of customMorseTable.entries()) {
        iToM.set(idx, morse);
        mToI.set(morse, idx);
      }
    } else if (customMorseTable && typeof customMorseTable === "object") {
      for (const [key, morse] of Object.entries(customMorseTable)) {
        const idx = Number(key);
        iToM.set(idx, morse);
        mToI.set(morse, idx);
      }
    } else {
      for (const [idx, morse] of CANONICAL_HEBREW_MORSE_TABLE) {
        iToM.set(idx, morse);
        mToI.set(morse, idx);
      }
    }

    this.indexToMorse = iToM;
    this.morseToIndex = mToI;
  }

  /**
   * Static factory method constructing a new MorseHomophonicFractionation instance.
   *
   * @param config Optional configuration options record.
   * @returns Newly initialized MorseHomophonicFractionation instance.
   */
  static create(config?: MorseHomophonicConfig): MorseHomophonicFractionation;

  /**
   * Static factory method constructing an instance from positional parameters.
   *
   * @param dotDigits Digits assigned to dot.
   * @param dashDigits Digits assigned to dash.
   * @param sepDigits Digits assigned to separator.
   * @param modulus Optional modular quotient ring order.
   * @returns Newly initialized MorseHomophonicFractionation instance.
   */
  static create(
    dotDigits: readonly number[],
    dashDigits: readonly number[],
    sepDigits: readonly number[],
    modulus?: number
  ): MorseHomophonicFractionation;

  /**
   * Static factory implementation.
   */
  static create(
    configOrDots?: MorseHomophonicConfig | readonly number[],
    dashDigits?: readonly number[],
    sepDigits?: readonly number[],
    modulus?: number
  ): MorseHomophonicFractionation {
    if (isConfigObject(configOrDots)) {
      return new MorseHomophonicFractionation(configOrDots);
    }
    if (Array.isArray(configOrDots)) {
      return new MorseHomophonicFractionation(
        configOrDots,
        dashDigits ?? [],
        sepDigits ?? [],
        modulus
      );
    }
    return new MorseHomophonicFractionation();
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
   * Instance method computing the positive Euclidean residue in Ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * @param value Number to normalize.
   * @param modulus Ring base $m$ (defaults to this.modulus).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus = this.modulus): number {
    return MorseHomophonicFractionation.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of decimal digits.
   *
   * Transformation Algorithm:
   * 1. Plaintext scalars $p_i$ are normalized via safeMod: $((p_i \pmod m) + m) \pmod m$.
   * 2. Normalized indices are converted to Morse code patterns.
   * 3. Patterns are joined by letter separator "x".
   * 4. Each Morse symbol ('.', '-', 'x') is projected to a decimal digit from its assigned partition.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext digits.
   * @throws {UnmappedNumberError} If any character scalar is non-integer or unmapped.
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const morse = this.vectorToMorse(plaintext);
    return this.morseToDigits(morse);
  }

  /**
   * Decrypts a ciphertext vector of decimal digits back into plaintext character scalars.
   *
   * Inversion Algorithm:
   * 1. Each digit is inverted to its Morse symbol $d_k \mapsto s_k \in \{\cdot, -, \times\}$.
   * 2. Morse symbols are split into letter tokens by separators 'x'.
   * 3. Each token is inverted to its plaintext scalar $p_i = \mu^{-1}(\mathbf{s}_i)$.
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is ciphertext length.
   * - Space Complexity: $O(N)$ for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext digits.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   * @throws {UnmappedNumberError} If any digit is unmapped or Morse sequence is malformed.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const morse = this.digitsToMorse(ciphertext);
    return this.morseToVector(morse);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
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
   * Encrypts a string text into a ciphertext digit vector.
   *
   * @param text Plaintext text string.
   * @returns Frozen array of ciphertext digits.
   */
  encryptText(text: string): readonly number[] {
    if (text.length === 0) {
      return Object.freeze([]);
    }
    const morse = this.textToMorse(text);
    return this.morseToDigits(morse);
  }

  /**
   * Decrypts a ciphertext digit vector into a plaintext string.
   *
   * @param ciphertext Ciphertext digit vector.
   * @returns Decoded plaintext string.
   */
  decryptText(ciphertext: readonly number[]): string {
    if (ciphertext.length === 0) {
      return "";
    }
    const morse = this.digitsToMorse(ciphertext);
    return this.morseToText(morse);
  }

  /**
   * Converts a text string into a Morse code string representation.
   * Words are separated by word separators ("xx"), and letters by "x".
   *
   * @param text Input string.
   * @returns Formatted Morse code string.
   */
  textToMorse(text: string): string {
    const words = text.split(/\s+/).filter((w) => w.length > 0);
    const morseWords: string[] = [];

    for (const word of words) {
      const morseChars: string[] = [];
      for (const char of word) {
        const upper = char.toUpperCase();
        const code = CHAR_TO_MORSE_MAP.get(upper) ?? CHAR_TO_MORSE_MAP.get(char);
        if (!code) {
          throw new UnmappedNumberError({
            message: `Unmapped character '${char}' for Morse encoding`,
            value: char.charCodeAt(0),
            alphabetName: "MorseText",
          });
        }
        morseChars.push(code);
      }
      morseWords.push(morseChars.join(this.letterSeparator));
    }

    return morseWords.join(this.wordSeparator);
  }

  /**
   * Converts a Morse code string back into text characters.
   *
   * @param morse Formatted Morse string with "x" and "xx" separators.
   * @returns Decoded plaintext string.
   */
  morseToText(morse: string): string {
    if (morse.length === 0) {
      return "";
    }

    const words = morse.split(this.wordSeparator);
    const textWords: string[] = [];

    for (const word of words) {
      if (word.length === 0) {
        continue;
      }
      const letters = word.split(this.letterSeparator);
      const wordChars: string[] = [];
      for (let j = 0; j < letters.length; j++) {
        const letter = letters[j]!;
        if (letter.length === 0) {
          continue;
        }
        let char =
          HEBREW_MORSE_TO_CHAR_MAP.get(letter) ??
          LATIN_MORSE_TO_CHAR_MAP.get(letter);
        if (!char) {
          throw new UnmappedNumberError({
            message: `Malformed Morse pattern '${letter}' during text decoding`,
            value: 0,
            alphabetName: "MorseText",
          });
        }
        if (j === letters.length - 1) {
          char = toSofit(char);
        }
        wordChars.push(char);
      }
      textWords.push(wordChars.join(""));
    }

    return textWords.join(" ");
  }

  /**
   * Converts a numerical plaintext vector into a Morse code string.
   *
   * @param vector Plaintext scalar vector.
   * @returns Formatted Morse string.
   */
  vectorToMorse(vector: readonly number[]): string {
    const len = vector.length;
    if (len === 0) {
      return "";
    }

    const morseTokens: string[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const val = vector[i]!;
      if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
        throw new UnmappedNumberError({
          message: `Plaintext element at index ${i} is non-integer: ${val}`,
          value: typeof val === "number" ? val : 0,
          alphabetName: "Hebrew22",
        });
      }

      const normalized = this.safeMod(val, this.modulus);
      const morseCode = this.indexToMorse.get(normalized);
      if (!morseCode) {
        throw new UnmappedNumberError({
          message: `Index ${normalized} has no corresponding Morse code mapping`,
          value: normalized,
          alphabetName: "Hebrew22",
        });
      }
      morseTokens[i] = morseCode;
    }

    return morseTokens.join(this.letterSeparator);
  }

  /**
   * Inverts a Morse code string back into a numerical plaintext vector.
   *
   * @param morse Formatted Morse string.
   * @returns Recovered numerical vector.
   */
  morseToVector(morse: string): readonly number[] {
    if (morse.length === 0) {
      return Object.freeze([]);
    }

    const tokens = morse.split(this.letterSeparator);
    const recovered: number[] = [];

    for (const token of tokens) {
      if (token.length === 0) {
        continue;
      }
      const idx = this.morseToIndex.get(token);
      if (idx === undefined) {
        throw new UnmappedNumberError({
          message: `Malformed Morse sequence '${token}' cannot be inverted to plaintext scalar`,
          value: 0,
          alphabetName: "Hebrew22",
        });
      }
      recovered.push(idx);
    }

    return Object.freeze(recovered);
  }

  /**
   * Encodes a Morse string directly into homophonic digits.
   *
   * @param morse Morse string containing dots, dashes, and separators.
   * @returns Array of decimal digits.
   */
  morseToDigits(morse: string): readonly number[] {
    const len = morse.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const digits: number[] = new Array(len);
    let dotIdx = 0;
    let dashIdx = 0;
    let sepIdx = 0;

    for (let i = 0; i < len; i++) {
      const char = morse[i]!;
      if (char === ".") {
        digits[i] = this.dotDigits[dotIdx % this.dotDigits.length]!;
        dotIdx++;
      } else if (char === "-") {
        digits[i] = this.dashDigits[dashIdx % this.dashDigits.length]!;
        dashIdx++;
      } else if (char === "x") {
        digits[i] = this.sepDigits[sepIdx % this.sepDigits.length]!;
        sepIdx++;
      } else {
        throw new UnmappedNumberError({
          message: `Unexpected symbol '${char}' in Morse stream`,
          value: char.charCodeAt(0),
          alphabetName: "MorseSymbols",
        });
      }
    }

    return Object.freeze(digits);
  }

  /**
   * Decodes an array of homophonic digits back into a Morse string.
   *
   * @param digits Array of decimal digits.
   * @returns Reconstructed Morse string.
   */
  digitsToMorse(digits: readonly number[]): string {
    const len = digits.length;
    if (len === 0) {
      return "";
    }

    const chars: string[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const d = digits[i]!;
      chars[i] = this.invertDigit(d);
    }

    return chars.join("");
  }

  /**
   * Projects a single Morse symbol (dot, dash, or sep) to a candidate digit.
   *
   * @param symbol Morse symbol ('.', '-', or 'x').
   * @param index Optional sequence index for deterministic round-robin selection.
   * @returns Selected homophonic digit.
   */
  projectSymbol(symbol: MorseSymbol, index = 0): number {
    if (symbol === ".") {
      return this.dotDigits[Math.abs(index) % this.dotDigits.length]!;
    }
    if (symbol === "-") {
      return this.dashDigits[Math.abs(index) % this.dashDigits.length]!;
    }
    if (symbol === "x") {
      return this.sepDigits[Math.abs(index) % this.sepDigits.length]!;
    }
    throw new UnmappedNumberError({
      message: `Invalid Morse symbol '${symbol}'`,
      value: 0,
      alphabetName: "MorseSymbols",
    });
  }

  /**
   * Inverts a decimal digit back to its assigned Morse symbol.
   *
   * @param digit Decimal digit in [0..9].
   * @returns Associated Morse symbol ('.', '-', or 'x').
   */
  invertDigit(digit: number): MorseSymbol {
    if (typeof digit !== "number" || !Number.isFinite(digit) || !Number.isInteger(digit)) {
      throw new UnmappedNumberError({
        message: `Invalid non-integer digit ${digit}`,
        value: typeof digit === "number" ? digit : 0,
        alphabetName: "DecimalDigits",
      });
    }

    const sym = this.digitToSymbol.get(digit);
    if (!sym) {
      throw new UnmappedNumberError({
        message: `Digit ${digit} is not mapped to any Morse symbol in the current partition`,
        value: digit,
        alphabetName: "DecimalDigits",
      });
    }

    return sym;
  }

  /**
   * Retrieves a digit partition array by index with negative indexing support.
   * - Index 0 or -3: dotDigits
   * - Index 1 or -2: dashDigits
   * - Index 2 or -1: sepDigits
   *
   * @param index Partition index.
   * @returns Digit array or undefined if index is out of bounds.
   */
  at(index: number): readonly number[] | undefined {
    const partitions = [this.dotDigits, this.dashDigits, this.sepDigits];
    const resolved = index < 0 ? partitions.length + index : index;
    if (resolved < 0 || resolved >= partitions.length) {
      return undefined;
    }
    return partitions[resolved];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "MorseHomophonicFractionation(dotDigits=[...], ...)".
   */
  toString(): string {
    return `MorseHomophonicFractionation(dotDigits=[${this.dotDigits.join(", ")}], dashDigits=[${this.dashDigits.join(", ")}], sepDigits=[${this.sepDigits.join(", ")}], modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing dotDigits, dashDigits, sepDigits, and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      dotDigits: [...this.dotDigits],
      dashDigits: [...this.dashDigits],
      sepDigits: [...this.sepDigits],
      modulus: this.modulus,
    };
  }

  /**
   * Generates a diagnostic ASCII table of the digit partitions.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `MorseHomophonicFractionation (modulus=${this.modulus})`,
      "Symbol | Digits",
      "-------+-------",
      `.      | ${this.dotDigits.join(", ")}`,
      `-      | ${this.dashDigits.join(", ")}`,
      `x      | ${this.sepDigits.join(", ")}`,
    ];
    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over digit partitions.
   *
   * @returns Iterator yielding each partition array (dotDigits, dashDigits, sepDigits).
   */
  [Symbol.iterator](): Iterator<readonly number[]> {
    const partitions = [this.dotDigits, this.dashDigits, this.sepDigits];
    return partitions[Symbol.iterator]();
  }
}
