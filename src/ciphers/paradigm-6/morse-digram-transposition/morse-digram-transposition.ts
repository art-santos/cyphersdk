import {
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  MorseSymbol,
  MorseDigramConfig,
  MorseDigramTranspositionInterface,
  EncryptResult,
  DecryptResult,
} from "./morse-digram-transposition.types.ts";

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
 * The 9 canonical digram pair patterns using `/` as separator.
 */
const CANONICAL_DIGRAMS_SLASH: readonly string[] = Object.freeze([
  "..",
  ".-",
  "./",
  "-.",
  "--",
  "-/",
  "/.",
  "/-",
  "//",
]);

/**
 * The 9 canonical digram pair patterns using `x` as separator.
 */
const CANONICAL_DIGRAMS_X: readonly string[] = Object.freeze([
  "..",
  ".-",
  ".x",
  "-.",
  "--",
  "-x",
  "x.",
  "x-",
  "xx",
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
 * Normalizes a digram string by mapping `/` separator to `x`.
 *
 * @param digram 2-character digram string.
 * @returns Digram with all `/` replaced by `x`.
 */
function normalizeDigramToX(digram: string): string {
  return digram.replace(/\//g, "x");
}

/**
 * Normalizes a digram string by mapping `x` separator to `/`.
 *
 * @param digram 2-character digram string.
 * @returns Digram with all `x` replaced by `/`.
 */
function normalizeDigramToSlash(digram: string): string {
  return digram.replace(/x/g, "/");
}

/**
 * Validates that a digram string is exactly length 2 and contains only valid Morse symbols.
 *
 * @param digram String to validate.
 * @returns True if valid digram.
 */
function isValidDigramString(digram: string): boolean {
  if (digram.length !== 2) {
    return false;
  }
  const validChars = new Set([".", "-", "x", "/"]);
  return validChars.has(digram[0]!) && validChars.has(digram[1]!);
}

/**
 * Type guard validating if an input value is a MorseDigramConfig object.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to the MorseDigramConfig structural contract.
 */
function isConfigObject(value: unknown): value is MorseDigramConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    ("digramMapping" in value ||
      "modulus" in value ||
      "morseTable" in value ||
      "letterSeparator" in value ||
      "wordSeparator" in value ||
      "paddingSymbol" in value ||
      "transpositionKey" in value)
  );
}

/**
 * Pure deterministic implementation of Morse Digram Transposition Quad (Morbit Cipher).
 *
 * Mathematical Foundations:
 * The Morbit Cipher is a classical fractionating substitution cipher based on Morse code.
 * It translates a Morse code transmission stream (dots, dashes, and letter/word separators)
 * into pairwise digrams $(s_{2i}, s_{2i+1}) \in \{\cdot, -, \times\}^2$.
 *
 * Since the ternary Morse alphabet $\mathcal{S} = \{\cdot, -, \times\}$ contains 3 discrete symbols,
 * the cartesian product $\mathcal{S}^2 = \mathcal{S} \times \mathcal{S}$ yields exactly $3^2 = 9$ distinct digram pairs:
 * $$\mathcal{S}^2 = \{(\cdot, \cdot), (\cdot, -), (\cdot, \times), (-, \cdot), (-, -), (-, \times), (\times, \cdot), (\times, -), (\times, \times)\}$$
 *
 * Formal Morbit Mapping:
 * A bijection (key permutation) $\sigma: \mathcal{S}^2 \to \{1, 2, \dots, 9\}$ assigns each of the 9 digram pairs
 * to a distinct decimal digit $d \in \{1, 2, \dots, 9\}$:
 * $$(s_{2i}, s_{2i+1}) \leftrightarrow d \in \{1, 2, \dots, 9\}$$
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
 * import { MorseDigramTransposition } from "./morse-digram-transposition.ts";
 *
 * const cipher = new MorseDigramTransposition();
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class MorseDigramTransposition
  implements MorseDigramTranspositionInterface, Iterable<readonly [string, number]>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: MorseDigramConfig;

  /**
   * Deeply frozen mapping of the 9 Morse digram pairs to digits {1..9}.
   */
  readonly digramMapping: Readonly<Record<string, number>>;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Letter separator token (default "x").
   */
  readonly letterSeparator: string;

  /**
   * Word separator token (default "xx").
   */
  readonly wordSeparator: string;

  /**
   * Symbol used to pad odd-length Morse streams (default "x").
   */
  readonly paddingSymbol: string;

  /**
   * Optional columnar transposition key vector.
   */
  readonly transpositionKey?: readonly number[];

  /**
   * Internal fast lookup mapping: normalized digram string -> digit 1..9.
   */
  private readonly digramToDigitMap: ReadonlyMap<string, number>;

  /**
   * Internal fast reverse lookup mapping: digit 1..9 -> canonical digram string.
   */
  private readonly digitToDigramMap: ReadonlyMap<number, string>;

  /**
   * Internal lookup mapping index scalar -> Morse string.
   */
  private readonly indexToMorse: ReadonlyMap<number, string>;

  /**
   * Internal lookup mapping Morse string -> index scalar.
   */
  private readonly morseToIndex: ReadonlyMap<string, number>;

  /**
   * Ordered 9 canonical [digram, digit] pairs for iteration and index access.
   */
  private readonly canonicalPairs: readonly (readonly [string, number])[];

  /**
   * Instantiates a new MorseDigramTransposition cipher from an optional configuration object.
   *
   * @param config Optional configuration options record containing digramMapping, modulus, etc.
   */
  constructor(config?: MorseDigramConfig);

  /**
   * Instantiates a new MorseDigramTransposition cipher directly from digram mapping record.
   *
   * @param digramMapping Record mapping the 9 digrams to digits 1..9.
   * @param modulus Optional modular quotient ring order (defaults to 22).
   */
  constructor(
    digramMapping: Readonly<Record<string, number>>,
    modulus?: number
  );

  /**
   * Unified constructor implementation supporting configuration records and positional arguments.
   *
   * @param configOrMapping Optional configuration record or digramMapping record.
   * @param positionalModulus Optional modulus when first argument is digramMapping.
   */
  constructor(
    configOrMapping?: MorseDigramConfig | Readonly<Record<string, number>>,
    positionalModulus?: number
  ) {
    let rawMapping: Readonly<Record<string, number>> | undefined;
    let resolvedModulus = 22;
    let customMorseTable: ReadonlyMap<number, string> | Record<number, string> | undefined;
    let customLetterSep: string | undefined;
    let customWordSep: string | undefined;
    let customPaddingSym: string | undefined;
    let customTranspositionKey: readonly number[] | undefined;

    if (isConfigObject(configOrMapping)) {
      rawMapping = configOrMapping.digramMapping;
      if (configOrMapping.modulus !== undefined) {
        resolvedModulus = configOrMapping.modulus;
      }
      customMorseTable = configOrMapping.morseTable;
      customLetterSep = configOrMapping.letterSeparator;
      customWordSep = configOrMapping.wordSeparator;
      customPaddingSym = configOrMapping.paddingSymbol;
      if (configOrMapping.transpositionKey !== undefined) {
        customTranspositionKey = configOrMapping.transpositionKey;
      }
    } else if (configOrMapping && typeof configOrMapping === "object") {
      rawMapping = configOrMapping as Readonly<Record<string, number>>;
      if (positionalModulus !== undefined) {
        resolvedModulus = positionalModulus;
      }
    }

    // Determine preferred separator if not explicitly given
    const preferredSep =
      customLetterSep ??
      (rawMapping && "./" in rawMapping && !(".x" in rawMapping) ? "/" : "x");
    const finalLetterSep = preferredSep;
    const finalWordSep = customWordSep ?? (finalLetterSep === "/" ? "//" : "xx");
    const finalPaddingSym = customPaddingSym ?? finalLetterSep;

    // Validate modulus
    if (!Number.isInteger(resolvedModulus) || resolvedModulus < 2) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${resolvedModulus}`,
        modulus: resolvedModulus,
      });
    }

    // Resolve digram mapping
    const normKeyToDigit = new Map<string, number>();
    const fullMappingRecord: Record<string, number> = {};

    if (rawMapping) {
      const entries = Object.entries(rawMapping);
      if (entries.length === 0) {
        throw new VectorDimensionMismatchError({
          message: "digramMapping must contain exactly 9 digram mappings, received 0",
          expectedLength: 9,
          actualLength: 0,
        });
      }

      for (const [key, val] of entries) {
        if (!isValidDigramString(key)) {
          throw new UnmappedNumberError({
            message: `Invalid digram key '${key}': must be 2 characters from {'.', '-', 'x', '/'}`,
            value: 0,
            alphabetName: "MorseDigrams",
          });
        }

        if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
          throw new UnmappedNumberError({
            message: `Non-integer digit value for digram '${key}': ${val}`,
            value: typeof val === "number" ? val : 0,
            alphabetName: "DecimalDigits",
          });
        }

        if (val < 1 || val > 9) {
          throw new UnmappedNumberError({
            message: `Digit ${val} for digram '${key}' out of bounds for Morbit digits (1..9)`,
            value: val,
            alphabetName: "DecimalDigits",
          });
        }

        const normKey = normalizeDigramToX(key);
        normKeyToDigit.set(normKey, val);
      }

      if (normKeyToDigit.size !== 9) {
        throw new VectorDimensionMismatchError({
          message: `digramMapping must define exactly 9 unique digram pairs, received ${normKeyToDigit.size}`,
          expectedLength: 9,
          actualLength: normKeyToDigit.size,
        });
      }

      const uniqueDigits = new Set(normKeyToDigit.values());
      if (uniqueDigits.size !== 9) {
        throw new VectorDimensionMismatchError({
          message: `digramMapping digits must form a complete permutation of {1..9}, received ${uniqueDigits.size} unique digits`,
          expectedLength: 9,
          actualLength: uniqueDigits.size,
        });
      }
    } else {
      // Default canonical partition: 1..9 for canonical digrams
      for (let i = 0; i < 9; i++) {
        const digramX = CANONICAL_DIGRAMS_X[i]!;
        normKeyToDigit.set(digramX, i + 1);
      }
    }

    // Populate fullMappingRecord with both '/' and 'x' keys for maximum compatibility
    const digitToNormDigram = new Map<number, string>();
    const canonicalPairsList: [string, number][] = [];

    for (let i = 0; i < 9; i++) {
      const digramSlash = CANONICAL_DIGRAMS_SLASH[i]!;
      const digramX = CANONICAL_DIGRAMS_X[i]!;
      const digit = normKeyToDigit.get(digramX)!;

      fullMappingRecord[digramSlash] = digit;
      fullMappingRecord[digramX] = digit;
      const canonicalDigram = finalLetterSep === "/" ? digramSlash : digramX;
      digitToNormDigram.set(digit, canonicalDigram);
      canonicalPairsList.push([canonicalDigram, digit]);
    }

    this.digramMapping = Object.freeze(fullMappingRecord);
    this.modulus = resolvedModulus;
    this.letterSeparator = finalLetterSep;
    this.wordSeparator = finalWordSep;
    this.paddingSymbol = finalPaddingSym;
    this.transpositionKey = customTranspositionKey
      ? Object.freeze([...customTranspositionKey])
      : undefined;

    this.config = Object.freeze({
      digramMapping: this.digramMapping,
      modulus: this.modulus,
      morseTable: customMorseTable,
      letterSeparator: this.letterSeparator,
      wordSeparator: this.wordSeparator,
      paddingSymbol: this.paddingSymbol,
      transpositionKey: this.transpositionKey,
    });

    this.digramToDigitMap = normKeyToDigit;
    this.digitToDigramMap = digitToNormDigram;
    this.canonicalPairs = Object.freeze(canonicalPairsList);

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
   * Static factory method constructing a new MorseDigramTransposition instance.
   *
   * @param config Optional configuration options record.
   * @returns Newly initialized MorseDigramTransposition instance.
   */
  static create(config?: MorseDigramConfig): MorseDigramTransposition;

  /**
   * Static factory method constructing an instance from digram mapping.
   *
   * @param digramMapping Record mapping the 9 digrams to digits 1..9.
   * @param modulus Optional modular quotient ring order.
   * @returns Newly initialized MorseDigramTransposition instance.
   */
  static create(
    digramMapping: Readonly<Record<string, number>>,
    modulus?: number
  ): MorseDigramTransposition;

  /**
   * Static factory implementation.
   */
  static create(
    configOrMapping?: MorseDigramConfig | Readonly<Record<string, number>>,
    modulus?: number
  ): MorseDigramTransposition {
    if (isConfigObject(configOrMapping)) {
      return new MorseDigramTransposition(configOrMapping);
    }
    if (configOrMapping && typeof configOrMapping === "object") {
      return new MorseDigramTransposition(configOrMapping, modulus);
    }
    return new MorseDigramTransposition();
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
    return MorseDigramTransposition.safeMod(value, modulus);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of decimal digits.
   *
   * Transformation Algorithm:
   * 1. Plaintext scalars $p_i$ are normalized via safeMod: $((p_i \pmod m) + m) \pmod m$.
   * 2. Normalized indices are converted to Morse code patterns.
   * 3. Patterns are joined by letter separator "x".
   * 4. Morse string is padded to even length if odd.
   * 5. Non-overlapping symbol pairs are mapped to digits 1..9 via digramMapping.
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
   * 1. Each digit is inverted to its 2-symbol digram $d_i \mapsto (s_{2i}, s_{2i+1})$.
   * 2. Morse symbols are split into letter tokens by separators 'x' or '/'.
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

    const words = morse.split(this.wordSeparator === "xx" ? /xx|\/\// : this.wordSeparator);
    const textWords: string[] = [];

    for (const word of words) {
      if (word.length === 0) {
        continue;
      }
      const letters = word
        .split(this.letterSeparator === "x" ? /[x/]/ : this.letterSeparator)
        .filter((l) => l.length > 0);
      const wordChars: string[] = [];
      for (let j = 0; j < letters.length; j++) {
        const letter = letters[j]!;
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

    // Split by separator ('x' or '/')
    const tokens = morse.split(/[x/]/);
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
   * Encodes a Morse string into Morbit digits by grouping into pairs and substituting.
   *
   * @param morse Morse string containing dots, dashes, and separators.
   * @returns Array of decimal digits $\in \{1..9\}$.
   */
  morseToDigits(morse: string): readonly number[] {
    if (morse.length === 0) {
      return Object.freeze([]);
    }

    // Pad odd-length string with paddingSymbol
    let normalized = morse;
    if (normalized.length % 2 !== 0) {
      normalized += this.paddingSymbol;
    }

    const pairCount = normalized.length / 2;
    const digits: number[] = new Array(pairCount);

    for (let i = 0; i < pairCount; i++) {
      const digram = normalized.substring(i * 2, i * 2 + 2);
      digits[i] = this.digramToDigit(digram);
    }

    return Object.freeze(digits);
  }

  /**
   * Decodes an array of Morbit digits back into a Morse string.
   *
   * @param digits Array of decimal digits $\in \{1..9\}$.
   * @returns Reconstructed Morse string.
   */
  digitsToMorse(digits: readonly number[]): string {
    const len = digits.length;
    if (len === 0) {
      return "";
    }

    const chunks: string[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const d = digits[i]!;
      chunks[i] = this.digitToDigram(d);
    }

    return chunks.join("");
  }

  /**
   * Maps a single 2-symbol digram pair to its assigned digit.
   *
   * @param digram 2-character digram string (e.g. `".."` or `".-"`).
   * @returns Assigned decimal digit $\in \{1..9\}$.
   */
  digramToDigit(digram: string): number {
    if (!isValidDigramString(digram)) {
      throw new UnmappedNumberError({
        message: `Invalid digram '${digram}': must be 2 characters from {'.', '-', 'x', '/'}`,
        value: 0,
        alphabetName: "MorseDigrams",
      });
    }

    const normKey = normalizeDigramToX(digram);
    const digit = this.digramToDigitMap.get(normKey);
    if (digit === undefined) {
      throw new UnmappedNumberError({
        message: `Digram '${digram}' is not mapped in digram mapping`,
        value: 0,
        alphabetName: "MorseDigrams",
      });
    }

    return digit;
  }

  /**
   * Inverts a decimal digit $\in \{1..9\}$ back to its assigned 2-symbol digram.
   *
   * @param digit Decimal digit in $[1..9]$.
   * @returns Associated 2-character digram string.
   */
  digitToDigram(digit: number): string {
    if (typeof digit !== "number" || !Number.isFinite(digit) || !Number.isInteger(digit)) {
      throw new UnmappedNumberError({
        message: `Invalid non-integer digit ${digit}`,
        value: typeof digit === "number" ? digit : 0,
        alphabetName: "DecimalDigits",
      });
    }

    if (digit < 1 || digit > 9) {
      throw new UnmappedNumberError({
        message: `Digit ${digit} out of bounds for Morbit digits (1..9)`,
        value: digit,
        alphabetName: "DecimalDigits",
      });
    }

    const digram = this.digitToDigramMap.get(digit);
    if (!digram) {
      throw new UnmappedNumberError({
        message: `Digit ${digit} is not mapped to any digram in the current permutation`,
        value: digit,
        alphabetName: "DecimalDigits",
      });
    }

    return digram;
  }

  /**
   * Retrieves a digram mapping entry by index with negative indexing support.
   *
   * @param index Entry index in $[0..8]$ or $[-9..-1]$.
   * @returns Tuple [digram, digit] or undefined if index is out of bounds.
   */
  at(index: number): readonly [digram: string, digit: number] | undefined {
    const len = this.canonicalPairs.length;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return this.canonicalPairs[resolved];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "MorseDigramTransposition(modulus=22, ...)".
   */
  toString(): string {
    const pairsStr = this.canonicalPairs.map(([k, v]) => `${k}:${v}`).join(", ");
    return `MorseDigramTransposition(modulus=${this.modulus}, digramMapping={${pairsStr}})`;
  }

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing digramMapping and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      digramMapping: { ...this.digramMapping },
      modulus: this.modulus,
    };
  }

  /**
   * Generates a diagnostic ASCII table of the digram mappings.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `MorseDigramTransposition (modulus=${this.modulus})`,
      "Digram | Digit",
      "-------+------",
    ];
    for (const [digram, digit] of this.canonicalPairs) {
      lines.push(`${digram.padEnd(6)} | ${digit}`);
    }
    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over the 9 [digram, digit] pairs.
   *
   * @returns Iterator yielding each [digram, digit] pair.
   */
  [Symbol.iterator](): Iterator<readonly [string, number]> {
    return this.canonicalPairs[Symbol.iterator]();
  }
}
