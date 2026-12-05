import { InvalidModulusError } from "../../../domain/errors/index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";
import type {
  ShiftPermutationResult,
  SingleStepShiftConfig,
  SingleStepShiftOptions,
  SingleStepShiftCipherInterface,
} from "./single-step-shift.types.ts";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet mapping ring residues 0..21.
 * Order: א (0) to ת (21).
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Mapping table from Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to canonical base letters (כ, מ, נ, פ, צ).
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Safe Hebrew modulo Ring Z/22Z helper.
 * Evaluates `((n % 22) + 22) % 22` to guarantee non-negative residue in [0, 21].
 *
 * Mathematical Properties:
 * - Periodicity: `safeMod22(n + 22) === safeMod22(n)`
 * - Non-negativity: `0 <= safeMod22(n) <= 21`
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer.
 * @returns Non-negative residue in [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * safeMod22(45); // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Pure deterministic implementation of the Single Step Shift cipher (Caesar / Avgad).
 * Operates over modular quotient Ring Z/mZ (default m = 22 for classical Hebrew).
 *
 * Mathematical Foundations:
 * 1. Forward Single Step Shift (Encryption):
 *    For symbol ordinal $w_j \in \mathbb{Z}/m\mathbb{Z}$ and shift $k \in \mathbb{Z}$:
 *    $$c_j \equiv (w_j + k) \pmod m = ((w_j + k) \pmod m + m) \pmod m$$
 *
 * 2. Reverse Single Step Shift (Decryption):
 *    $$w_j \equiv (c_j - k) \pmod m = ((c_j - k) \pmod m + m) \pmod m$$
 *
 * 3. Bijective Invertibility:
 *    $$\text{decrypt}(\text{encrypt}(x)) \equiv x$$
 *
 * Complexity:
 * - Time Complexity: O(N) where N is input length.
 * - Space Complexity: O(N) to allocate frozen results.
 *
 * @example
 * ```typescript
 * import { SingleStepShiftCipher } from "./single-step-shift.ts";
 *
 * const cipher = new SingleStepShiftCipher(1, 22); // Avgad
 * const encrypted = cipher.encrypt("בראשית");       // "גשבתכא"
 * const decrypted = cipher.decrypt(encrypted);      // "בראשית"
 * ```
 */
export class SingleStepShiftCipher implements SingleStepShiftCipherInterface {
  /**
   * Modular shift residue k.
   */
  readonly shift: number;

  /**
   * Modulus of the alphabet quotient ring Z/mZ.
   */
  readonly modulus: number;

  /**
   * Active alphabet table.
   */
  readonly alphabet: readonly string[];

  /**
   * Instantiates a new SingleStepShiftCipher from shift and optional modulus.
   *
   * @param shift Modular shift offset k. Defaults to 1 (Avgad).
   * @param modulus Alphabet modulus m. Defaults to 22.
   */
  constructor(shift?: number, modulus?: number);

  /**
   * Instantiates a new SingleStepShiftCipher from a configuration object.
   *
   * @param config Configuration options.
   */
  constructor(config?: SingleStepShiftConfig);

  /**
   * Internal constructor implementation.
   *
   * @param shiftOrConfig Shift number or configuration object.
   * @param maybeModulus Optional modulus if first parameter is number.
   * @throws {InvalidModulusError} If modulus is less than 2, non-integer, or non-finite.
   * @throws {InvalidModulusError} If shift is non-integer or non-finite.
   */
  constructor(
    shiftOrConfig?: number | SingleStepShiftConfig,
    maybeModulus?: number
  ) {
    let resolvedShift: number;
    let resolvedModulus: number;
    let customAlphabet: readonly string[] | undefined;

    if (typeof shiftOrConfig === "object" && shiftOrConfig !== null) {
      resolvedShift = shiftOrConfig.shift ?? 1;
      resolvedModulus = shiftOrConfig.modulus ?? 22;
      customAlphabet = shiftOrConfig.alphabet;
    } else {
      resolvedShift = shiftOrConfig ?? 1;
      resolvedModulus = maybeModulus ?? 22;
    }

    if (
      typeof resolvedModulus !== "number" ||
      !Number.isFinite(resolvedModulus) ||
      !Number.isInteger(resolvedModulus) ||
      resolvedModulus < 2
    ) {
      throw new InvalidModulusError({
        message: `Alphabet size (modulus) must be an integer >= 2, received ${String(resolvedModulus)}`,
        modulus: typeof resolvedModulus === "number" && Number.isFinite(resolvedModulus) ? resolvedModulus : 0,
      });
    }

    if (
      typeof resolvedShift !== "number" ||
      !Number.isFinite(resolvedShift) ||
      !Number.isInteger(resolvedShift)
    ) {
      throw new InvalidModulusError({
        message: `Shift must be a finite integer, received ${String(resolvedShift)}`,
        modulus: resolvedModulus,
      });
    }

    this.shift = resolvedShift;
    this.modulus = resolvedModulus;
    this.alphabet = customAlphabet ?? (resolvedModulus === 22 ? STANDARD_HEBREW_ALPHABET_22 : STANDARD_HEBREW_ALPHABET_22.slice(0, resolvedModulus));
  }

  /**
   * Static factory method constructing a cipher from a specific shift.
   *
   * @param shift Numerical shift offset.
   * @param modulus Alphabet modulus (defaults to 22).
   * @returns Configured SingleStepShiftCipher instance.
   *
   * @example
   * ```typescript
   * const caesar = SingleStepShiftCipher.fromShift(3);
   * ```
   */
  static fromShift(shift: number, modulus = 22): SingleStepShiftCipher {
    return new SingleStepShiftCipher(shift, modulus);
  }

  /**
   * Static factory method constructing canonical Semitic Avgad cipher (k = 1).
   *
   * @param modulus Alphabet modulus (defaults to 22).
   * @returns Avgad SingleStepShiftCipher instance.
   *
   * @example
   * ```typescript
   * const avgad = SingleStepShiftCipher.avgad();
   * ```
   */
  static avgad(modulus = 22): SingleStepShiftCipher {
    return new SingleStepShiftCipher(1, modulus);
  }

  /**
   * Static factory method constructing classical Roman Caesar cipher (k = 3).
   *
   * @param modulus Alphabet modulus (defaults to 22).
   * @returns Caesar SingleStepShiftCipher instance.
   *
   * @example
   * ```typescript
   * const caesar = SingleStepShiftCipher.caesar();
   * ```
   */
  static caesar(modulus = 22): SingleStepShiftCipher {
    return new SingleStepShiftCipher(3, modulus);
  }

  /**
   * Exhaustively evaluates all potential shifts over Ring Z/mZ to crack an encrypted message.
   *
   * @param input Plaintext or ciphertext string or numerical vector.
   * @param modulus Alphabet modulus (defaults to 22).
   * @returns Array of all permutation candidates.
   *
   * @example
   * ```typescript
   * for (const candidate of SingleStepShiftCipher.exhaustiveCrack("גשבתכא")) {
   *   console.log(candidate.shift, candidate.text);
   * }
   * ```
   */
  static exhaustiveCrack(
    input: string | readonly number[],
    modulus = 22
  ): readonly ShiftPermutationResult[] {
    const cipher = new SingleStepShiftCipher(0, modulus);
    return cipher.allPermutations(input);
  }

  /**
   * Helper computing Euclidean safe modulo over the cipher's modulus.
   *
   * @param n Arbitrary integer.
   * @returns Residue in [0, modulus - 1].
   */
  private safeMod(n: number): number {
    return ((n % this.modulus) + this.modulus) % this.modulus;
  }

  /**
   * True if shift k ≡ 1 (mod modulus), representing canonical Avgad.
   */
  get isAvgad(): boolean {
    return this.safeMod(this.shift) === 1;
  }

  /**
   * Human-readable diagnostic name for the cipher ("Avgad", "Caesar", or "Shift").
   */
  get name(): string {
    const norm = this.safeMod(this.shift);
    if (norm === 1) return "Avgad";
    if (norm === 3) return "Caesar";
    return "Shift";
  }

  /**
   * Encrypts plaintext string or numerical vector by applying forward modular shift.
   *
   * Algorithmic Logic:
   * 1. If input is string, maps each character via SOFIT_TO_BASE_MAP then locates index in alphabet.
   *    If found, shifts index by +k mod m; if not found, preserves character untouched.
   * 2. If input is numerical array, shifts each value by +k mod m and maps to alphabet character.
   *
   * @param input Plaintext string or numerical vector.
   * @returns Ciphertext string.
   */
  encrypt(input: readonly number[] | string): string {
    if (typeof input === "string") {
      let result = "";
      for (let i = 0; i < input.length; i++) {
        const rawChar = input[i];
        if (!rawChar) continue;
        const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
        const idx = this.alphabet.indexOf(baseChar);
        if (idx === -1) {
          result += rawChar;
        } else {
          const shiftedIdx = this.safeMod(idx + this.shift);
          result += this.alphabet[shiftedIdx] ?? rawChar;
        }
      }
      return result;
    }

    let result = "";
    for (let i = 0; i < input.length; i++) {
      const val = input[i] ?? 0;
      const shiftedIdx = this.safeMod(val + this.shift);
      result += this.alphabet[shiftedIdx] ?? String(shiftedIdx);
    }
    return result;
  }

  /**
   * Decrypts ciphertext string or numerical vector by applying inverse modular shift.
   *
   * Algorithmic Logic:
   * 1. If input is string, maps character index in alphabet shifted by -k mod m.
   * 2. If input is numerical array, shifts value by -k mod m and maps to alphabet character.
   *
   * @param input Ciphertext string or numerical vector.
   * @returns Plaintext string.
   */
  decrypt(input: readonly number[] | string): string {
    if (typeof input === "string") {
      let result = "";
      for (let i = 0; i < input.length; i++) {
        const rawChar = input[i];
        if (!rawChar) continue;
        const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
        const idx = this.alphabet.indexOf(baseChar);
        if (idx === -1) {
          result += rawChar;
        } else {
          const shiftedIdx = this.safeMod(idx - this.shift);
          result += this.alphabet[shiftedIdx] ?? rawChar;
        }
      }
      return result;
    }

    let result = "";
    for (let i = 0; i < input.length; i++) {
      const val = input[i] ?? 0;
      const shiftedIdx = this.safeMod(val - this.shift);
      result += this.alphabet[shiftedIdx] ?? String(shiftedIdx);
    }
    return result;
  }

  /**
   * Encrypts numerical residue vector by applying forward modular shift.
   * Formula: c_i = ((w_i + k) mod m + m) mod m.
   *
   * @param input Numerical residue vector.
   * @returns Immutable frozen numerical ciphertext vector.
   */
  encryptVector(input: readonly number[]): readonly number[] {
    const result = new Array<number>(input.length);
    for (let i = 0; i < input.length; i++) {
      result[i] = this.safeMod((input[i] ?? 0) + this.shift);
    }
    return Object.freeze(result);
  }

  /**
   * Decrypts numerical residue vector by applying inverse modular shift.
   * Formula: w_i = ((c_i - k) mod m + m) mod m.
   *
   * @param input Numerical residue vector.
   * @returns Immutable frozen numerical plaintext vector.
   */
  decryptVector(input: readonly number[]): readonly number[] {
    const result = new Array<number>(input.length);
    for (let i = 0; i < input.length; i++) {
      result[i] = this.safeMod((input[i] ?? 0) - this.shift);
    }
    return Object.freeze(result);
  }

  /**
   * Transforms a CipherWord domain entity by applying the cipher's modular shift.
   *
   * @param word Input CipherWord instance.
   * @returns Transformed CipherWord instance.
   */
  transformWord(word: CipherWordInterface): CipherWordInterface {
    const transformed = this.encryptVector(word.values);
    return new CipherWord(transformed);
  }

  /**
   * Generates all exhaustive shift permutations across Ring Z/mZ.
   *
   * @param input Plaintext string or numerical residue vector.
   * @returns Immutable array of permutation results for all residues k in [0, m - 1].
   */
  allPermutations(input: readonly number[] | string): readonly ShiftPermutationResult[] {
    const permutations: ShiftPermutationResult[] = [];

    for (let k = 0; k < this.modulus; k++) {
      let shiftedText = "";
      const shiftedVector: number[] = [];

      if (typeof input === "string") {
        for (let i = 0; i < input.length; i++) {
          const rawChar = input[i];
          if (!rawChar) continue;
          const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
          const idx = this.alphabet.indexOf(baseChar);
          if (idx === -1) {
            shiftedText += rawChar;
          } else {
            const shiftedIdx = this.safeMod(idx + k);
            shiftedText += this.alphabet[shiftedIdx] ?? rawChar;
            shiftedVector.push(shiftedIdx);
          }
        }
      } else {
        for (let i = 0; i < input.length; i++) {
          const val = input[i] ?? 0;
          const shiftedVal = this.safeMod(val + k);
          shiftedVector.push(shiftedVal);
          shiftedText += this.alphabet[shiftedVal] ?? String(shiftedVal);
        }
      }

      const item: ShiftPermutationResult = Object.freeze({
        shift: k,
        k,
        text: shiftedText,
        result: shiftedText,
        vector: Object.freeze(shiftedVector),
      });
      permutations.push(item);
    }

    return Object.freeze(permutations);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Summary string e.g. "SingleStepShiftCipher(k=1, modulus=22, name='Avgad')".
   */
  toString(): string {
    return `SingleStepShiftCipher(k=${this.shift}, modulus=${this.modulus}, name='${this.name}')`;
  }

  /**
   * Serializes cipher configuration and state to a JSON-compatible record.
   *
   * @returns Plain object with shift, modulus, name, and isAvgad properties.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      shift: this.shift,
      modulus: this.modulus,
      name: this.name,
      isAvgad: this.isAvgad,
    });
  }
}

/**
 * Functional helper executing single step modular shift over text or vectors.
 *
 * @param input String or numerical array.
 * @param shift Shift offset (defaults to 1).
 * @param options Optional options specifying modulus and alphabet.
 * @returns Shifted string or vector.
 *
 * @example
 * ```typescript
 * singleStepShift("בראשית", 1); // "גשבתכא"
 * singleStepShift([1, 19, 0, 21], 1); // [2, 20, 1, 0]
 * ```
 */
export function singleStepShift(
  input: string,
  shift?: number,
  options?: SingleStepShiftOptions
): string;
export function singleStepShift(
  input: readonly number[],
  shift?: number,
  options?: SingleStepShiftOptions
): readonly number[];
export function singleStepShift(
  input: string | readonly number[],
  shift?: number,
  options?: SingleStepShiftOptions
): string | readonly number[];
export function singleStepShift(
  input: string | readonly number[],
  shift = 1,
  options?: SingleStepShiftOptions
): string | readonly number[] {
  const cipher = new SingleStepShiftCipher({
    shift,
    modulus: options?.modulus,
    alphabet: options?.alphabet,
  });

  if (typeof input === "string") {
    return cipher.encrypt(input);
  }
  return cipher.encryptVector(input);
}
