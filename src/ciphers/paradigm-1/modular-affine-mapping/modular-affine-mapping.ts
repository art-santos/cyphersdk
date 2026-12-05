import { InvalidModulusError } from "../../../domain/errors/index.ts";
import { CipherWord } from "../../../core/cipher-word/index.ts";
import type { CipherWordInterface } from "../../../core/cipher-word/index.ts";
import {
  NonCoprimeMultiplierError,
  type AffineKey,
  type AffineOptions,
  type AffineConfig,
  type AffineCandidateResult,
  type AffineTransformOptions,
  type ExtendedGCDResult,
  type ModularAffineCipherInterface,
} from "./modular-affine-mapping.types.ts";

export { NonCoprimeMultiplierError };

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet mapping ring residues 0..21.
 * Canonical Semitic order: א (0) through ת (21).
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
 * Mapping table from Hebrew canonical base letters (כ, מ, נ, פ, צ) to final forms (ך, ם, ן, ף, ץ).
 */
export const BASE_TO_SOFIT_MAP: Readonly<Record<string, string>> = Object.freeze({
  "כ": "ך",
  "מ": "ם",
  "נ": "ן",
  "פ": "ף",
  "צ": "ץ",
});

/**
 * Safe Euclidean modulo operation over arbitrary modular ring Z/mZ.
 * Evaluates `((n % m) + m) % m` to guarantee a non-negative residue in [0, m - 1].
 *
 * Mathematical Properties:
 * - Periodicity: `safeMod(n + m, m) === safeMod(n, m)`
 * - Non-negativity: `0 <= safeMod(n, m) < m`
 *
 * Complexity:
 * - Time Complexity: O(1)
 * - Space Complexity: O(1)
 *
 * @param n Arbitrary integer.
 * @param m Positive integer modulus ring order.
 * @returns Canonical non-negative residue in [0, m - 1].
 *
 * @example
 * ```typescript
 * safeMod(-1, 22); // 21
 * safeMod(22, 22); // 0
 * safeMod(45, 22); // 1
 * ```
 */
export function safeMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Safe Classical Hebrew modulo Ring Z/22Z helper.
 * Evaluates `((n % 22) + 22) % 22` to guarantee a non-negative residue in [0, 21].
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
 * Extended Euclidean Algorithm computing greatest common divisor and Bézout coefficients.
 * Solves:
 * $$a \cdot x + b \cdot y = \gcd(a, b)$$
 *
 * Guaranteed Postconditions:
 * - `gcd >= 0`
 * - `a * x + b * y === gcd`
 * - If `gcd === 1`, then `x mod b` is the modular multiplicative inverse of `a` modulo `b`.
 *
 * Complexity:
 * - Time Complexity: O(log(min(|a|, |b|)))
 * - Space Complexity: O(1)
 *
 * @param a Multiplier integer.
 * @param b Modulus or second integer.
 * @returns Deeply frozen ExtendedGCDResult containing gcd, x, and y.
 *
 * @example
 * ```typescript
 * const result = extendedGCD(3, 22);
 * // result.gcd === 1
 * // result.x === -7 (or 15 mod 22)
 * // 3 * (-7) + 22 * 1 === 1
 * ```
 */
export function extendedGCD(a: number, b: number): ExtendedGCDResult {
  let oldR = a;
  let r = b;
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;

  while (r !== 0) {
    const quotient = Math.trunc(oldR / r);

    const tempR = oldR - quotient * r;
    oldR = r;
    r = tempR;

    const tempS = oldS - quotient * s;
    oldS = s;
    s = tempS;

    const tempT = oldT - quotient * t;
    oldT = t;
    t = tempT;
  }

  if (oldR < 0) {
    return Object.freeze({
      gcd: -oldR,
      x: -oldS,
      y: -oldT,
    });
  }

  return Object.freeze({
    gcd: oldR,
    x: oldS,
    y: oldT,
  });
}

/**
 * Pure deterministic implementation of the Modular Affine Cipher (General Affine Cipher).
 * Operates over modular quotient Ring Z/mZ (default m = 22 for classical Hebrew).
 *
 * Mathematical Foundations:
 * 1. General Affine Substitution (Encryption):
 *    For symbol ordinal $w_j \in \mathbb{Z}/m\mathbb{Z}$ ($0 \dots m - 1$):
 *    $$c_j \equiv (a \cdot w_j + b) \pmod m = ((a \cdot w_j + b) \pmod m + m) \pmod m$$
 *
 * 2. Modular Multiplicative Inverse (Decryption):
 *    An affine cipher is invertible (bijective) if and only if $\gcd(a, m) = 1$.
 *    The modular inverse $a^{-1} \pmod m$ satisfies:
 *    $$(a \cdot a^{-1}) \equiv 1 \pmod m$$
 *    Decryption recovers the plaintext symbol ordinal:
 *    $$w_j \equiv a^{-1} \cdot (c_j - b) \pmod m = ((a^{-1} \cdot (c_j - b)) \pmod m + m) \pmod m$$
 *
 * 3. Classical Hebrew Key Space ($m = 22$):
 *    Euler's totient $\phi(22) = 10$. Exactly 10 multipliers are coprime to 22:
 *    $\{1, 3, 5, 7, 9, 13, 15, 17, 19, 21\}$.
 *    With 22 additive shifts $b \in [0, 21]$, the complete affine key space is:
 *    $$|\mathcal{K}| = 10 \times 22 = 220 \text{ keys}$$
 *
 * Complexity:
 * - Construction: O(log m) for Extended Euclidean inverse calculation.
 * - Encryption / Decryption: O(N) where N is the length of the string or vector.
 * - Exhaustive Cracking: O(|K| * N) = O(220 * N).
 *
 * @example
 * ```typescript
 * import { ModularAffineCipher } from "./modular-affine-mapping.ts";
 *
 * const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);
 * const encrypted = cipher.encrypt("בראשית"); // "כשחבמה"
 * const decrypted = cipher.decrypt(encrypted); // "בראשית"
 * ```
 */
export class ModularAffineCipher implements ModularAffineCipherInterface {
  /**
   * Affine key pair (a, b) normalized into Ring Z/mZ.
   */
  readonly key: AffineKey;

  /**
   * Modular multiplicative inverse $a^{-1} \pmod m$.
   */
  readonly aInverse: number;

  /**
   * Quotient ring order m (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Active alphabet table mapping ring residues 0..m-1.
   */
  readonly alphabet: readonly string[];

  /**
   * Instantiates a new ModularAffineCipher from key object and optional modulus.
   *
   * @param key Affine key pair { a, b }.
   * @param modulus Alphabet quotient ring order (defaults to 22).
   */
  constructor(key?: AffineKey, modulus?: number);

  /**
   * Instantiates a new ModularAffineCipher from key object and options.
   *
   * @param key Affine key pair { a, b }.
   * @param options Affine cipher options (modulus, alphabet).
   */
  constructor(key: AffineKey, options?: AffineOptions);

  /**
   * Instantiates a new ModularAffineCipher from key object, modulus, and options.
   *
   * @param key Affine key pair { a, b }.
   * @param modulus Alphabet quotient ring order.
   * @param options Affine cipher options (alphabet, etc.).
   */
  constructor(key: AffineKey, modulus: number, options?: AffineOptions);

  /**
   * Instantiates a new ModularAffineCipher from scalar multiplier, shift, and modulus.
   *
   * @param a Multiplier coefficient coprime to modulus.
   * @param b Additive shift offset.
   * @param modulus Alphabet quotient ring order (defaults to 22).
   */
  constructor(a: number, b: number, modulus?: number);

  /**
   * Instantiates a new ModularAffineCipher from scalar multiplier, shift, and options.
   *
   * @param a Multiplier coefficient coprime to modulus.
   * @param b Additive shift offset.
   * @param options Affine cipher options (modulus, alphabet).
   */
  constructor(a: number, b: number, options?: AffineOptions);

  /**
   * Instantiates a new ModularAffineCipher from a full configuration object.
   *
   * @param config Full configuration object { a, b, modulus?, alphabet? }.
   */
  constructor(config: AffineConfig);

  /**
   * Internal constructor implementation handling all overloads with strict validation.
   *
   * @param keyOrAOrConfig Key object, multiplier number, or full configuration object.
   * @param bOrModulusOrOptions Shift number, modulus number, or configuration options.
   * @param maybeModulusOrOptions Modulus number or configuration options.
   * @throws {InvalidModulusError} If modulus is not an integer >= 2, or if a/b are non-integers.
   * @throws {NonCoprimeMultiplierError} If gcd(a, modulus) !== 1.
   */
  constructor(
    keyOrAOrConfig?: AffineKey | number | AffineConfig,
    bOrModulusOrOptions?: number | AffineOptions,
    maybeModulusOrOptions?: number | AffineOptions
  ) {
    let rawA = 1;
    let rawB = 0;
    let resolvedModulus = 22;
    let customAlphabet: readonly string[] | undefined;

    if (typeof keyOrAOrConfig === "number") {
      rawA = keyOrAOrConfig;
      rawB = typeof bOrModulusOrOptions === "number" ? bOrModulusOrOptions : 0;
      if (typeof maybeModulusOrOptions === "number") {
        resolvedModulus = maybeModulusOrOptions;
      } else if (typeof maybeModulusOrOptions === "object" && maybeModulusOrOptions !== null) {
        resolvedModulus = maybeModulusOrOptions.modulus ?? 22;
        customAlphabet = maybeModulusOrOptions.alphabet;
      }
    } else if (typeof keyOrAOrConfig === "object" && keyOrAOrConfig !== null) {
      rawA = keyOrAOrConfig.a ?? 1;
      rawB = keyOrAOrConfig.b ?? 0;
      if ("modulus" in keyOrAOrConfig && keyOrAOrConfig.modulus !== undefined) {
        resolvedModulus = keyOrAOrConfig.modulus;
      } else if (typeof bOrModulusOrOptions === "number") {
        resolvedModulus = bOrModulusOrOptions;
      } else if (typeof bOrModulusOrOptions === "object" && bOrModulusOrOptions !== null) {
        resolvedModulus = bOrModulusOrOptions.modulus ?? 22;
        customAlphabet = bOrModulusOrOptions.alphabet;
      }
      if ("alphabet" in keyOrAOrConfig && keyOrAOrConfig.alphabet !== undefined) {
        customAlphabet = keyOrAOrConfig.alphabet;
      }
    }

    if (
      typeof resolvedModulus !== "number" ||
      !Number.isFinite(resolvedModulus) ||
      !Number.isInteger(resolvedModulus) ||
      resolvedModulus < 2
    ) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${String(resolvedModulus)}`,
        modulus:
          typeof resolvedModulus === "number" && Number.isFinite(resolvedModulus)
            ? resolvedModulus
            : 0,
      });
    }

    if (typeof rawA !== "number" || !Number.isFinite(rawA) || !Number.isInteger(rawA)) {
      throw new InvalidModulusError({
        message: `Multiplier 'a' must be a finite integer, received ${String(rawA)}`,
        modulus: resolvedModulus,
      });
    }

    if (typeof rawB !== "number" || !Number.isFinite(rawB) || !Number.isInteger(rawB)) {
      throw new InvalidModulusError({
        message: `Shift 'b' must be a finite integer, received ${String(rawB)}`,
        modulus: resolvedModulus,
      });
    }

    const normalizedA = safeMod(rawA, resolvedModulus);
    const normalizedB = safeMod(rawB, resolvedModulus);

    const egcd = extendedGCD(normalizedA, resolvedModulus);
    if (egcd.gcd !== 1) {
      throw new NonCoprimeMultiplierError({
        message: `Multiplier a=${rawA} is not coprime to modulus ${resolvedModulus} (gcd=${egcd.gcd} != 1)`,
        a: rawA,
        modulus: resolvedModulus,
        gcd: egcd.gcd,
      });
    }

    const resolvedAInverse = safeMod(egcd.x, resolvedModulus);

    this.key = Object.freeze({ a: normalizedA, b: normalizedB });
    this.aInverse = resolvedAInverse;
    this.modulus = resolvedModulus;
    this.alphabet =
      customAlphabet ??
      (resolvedModulus === 22
        ? STANDARD_HEBREW_ALPHABET_22
        : STANDARD_HEBREW_ALPHABET_22.slice(0, resolvedModulus));
  }

  /**
   * True if the affine key forms an algebraic involution: $f(f(x)) \equiv x \pmod m$.
   *
   * Mathematical Proof:
   * $$f(f(x)) \equiv a(ax + b) + b \equiv a^2 x + (a + 1)b \pmod m$$
   * For this to equal $x$ for all residues $x \in \mathbb{Z}/m\mathbb{Z}$, we require:
   * 1. $a^2 \equiv 1 \pmod m$
   * 2. $(a + 1)b \equiv 0 \pmod m$
   */
  get isInvolution(): boolean {
    const aSq = safeMod(this.key.a * this.key.a, this.modulus);
    const bCheck = safeMod((this.key.a + 1) * this.key.b, this.modulus);
    return aSq === 1 && bCheck === 0;
  }

  /**
   * Encrypts plaintext string by applying forward affine transformation.
   *
   * Algorithmic Logic:
   * 1. If `stripWhitespace` is active, removes all whitespace characters.
   * 2. For each character, maps sofit letters to base consonants, finds ordinal in alphabet.
   * 3. Transforms ordinal: `c = (a * w + b) mod m`.
   * 4. If `formatSofit` is active, converts terminal consonants to final forms.
   *
   * @param input Plaintext string.
   * @param options Optional orthographic flags (formatSofit, stripWhitespace).
   * @returns Ciphertext string.
   */
  encrypt(input: string, options?: AffineTransformOptions): string;

  /**
   * Encrypts numerical residue vector by applying forward affine transformation.
   * Formula: `c_i = (a * w_i + b) mod m`.
   *
   * @param input Plaintext numerical residue vector.
   * @returns Transformed numerical ciphertext vector.
   */
  encrypt(input: readonly number[]): readonly number[];

  /**
   * Polymorphic encryption implementation.
   *
   * @param input Plaintext string or numerical vector.
   * @param options Optional orthographic flags.
   * @returns Transformed ciphertext string or numerical vector.
   */
  encrypt(
    input: string | readonly number[],
    options?: AffineTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.encryptString(input, options);
    }
    return this.encryptVector(input);
  }

  /**
   * Decrypts ciphertext string by applying inverse affine transformation.
   *
   * Algorithmic Logic:
   * 1. If `stripWhitespace` is active, removes all whitespace characters.
   * 2. For each character, maps sofit letters to base consonants, finds ordinal in alphabet.
   * 3. Transforms ordinal: `w = a^-1 * (c - b) mod m`.
   * 4. If `formatSofit` is active, converts terminal consonants to final forms.
   *
   * @param input Ciphertext string.
   * @param options Optional orthographic flags (formatSofit, stripWhitespace).
   * @returns Plaintext string.
   */
  decrypt(input: string, options?: AffineTransformOptions): string;

  /**
   * Decrypts numerical residue vector by applying inverse affine transformation.
   * Formula: `w_i = a^-1 * (c_i - b) mod m`.
   *
   * @param input Ciphertext numerical residue vector.
   * @returns Transformed numerical plaintext vector.
   */
  decrypt(input: readonly number[]): readonly number[];

  /**
   * Polymorphic decryption implementation.
   *
   * @param input Ciphertext string or numerical vector.
   * @param options Optional orthographic flags.
   * @returns Transformed plaintext string or numerical vector.
   */
  decrypt(
    input: string | readonly number[],
    options?: AffineTransformOptions
  ): string | readonly number[] {
    if (typeof input === "string") {
      return this.decryptString(input, options);
    }
    return this.decryptVector(input);
  }

  /**
   * Internal string encryption helper.
   *
   * @param input Text string.
   * @param options Orthographic options.
   * @returns Encrypted string.
   */
  private encryptString(input: string, options?: AffineTransformOptions): string {
    let source = input;
    if (options?.stripWhitespace) {
      source = source.replace(/\s+/g, "");
    }

    let transformed = "";
    for (let i = 0; i < source.length; i++) {
      const rawChar = source[i];
      if (!rawChar) continue;
      const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
      const idx = this.alphabet.indexOf(baseChar);
      if (idx === -1) {
        transformed += rawChar;
      } else {
        const encIdx = safeMod(this.key.a * idx + this.key.b, this.modulus);
        transformed += this.alphabet[encIdx] ?? rawChar;
      }
    }

    if (options?.formatSofit) {
      return this.applySofitFormatting(transformed);
    }
    return transformed;
  }

  /**
   * Internal string decryption helper.
   *
   * @param input Ciphertext string.
   * @param options Orthographic options.
   * @returns Decrypted plaintext string.
   */
  private decryptString(input: string, options?: AffineTransformOptions): string {
    let source = input;
    if (options?.stripWhitespace) {
      source = source.replace(/\s+/g, "");
    }

    let transformed = "";
    for (let i = 0; i < source.length; i++) {
      const rawChar = source[i];
      if (!rawChar) continue;
      const baseChar = SOFIT_TO_BASE_MAP[rawChar] ?? rawChar;
      const idx = this.alphabet.indexOf(baseChar);
      if (idx === -1) {
        transformed += rawChar;
      } else {
        const decIdx = safeMod(this.aInverse * (idx - this.key.b), this.modulus);
        transformed += this.alphabet[decIdx] ?? rawChar;
      }
    }

    if (options?.formatSofit) {
      return this.applySofitFormatting(transformed);
    }
    return transformed;
  }

  /**
   * Orthographic helper formatting terminal consonants to sofiot (final letters).
   *
   * @param text Input text.
   * @returns Orthographically normalized text with terminal consonants converted.
   */
  private applySofitFormatting(text: string): string {
    const chars = text.split("");
    for (let i = 0; i < chars.length; i++) {
      const currentChar = chars[i];
      if (!currentChar) continue;

      const nextChar = chars[i + 1];
      const isWordEnd =
        i === chars.length - 1 ||
        nextChar === undefined ||
        /\s|[^\u0590-\u05FF]/.test(nextChar);

      if (isWordEnd && currentChar in BASE_TO_SOFIT_MAP) {
        chars[i] = BASE_TO_SOFIT_MAP[currentChar] ?? currentChar;
      }
    }
    return chars.join("");
  }

  /**
   * Encrypts numerical residue vector by applying forward affine transformation.
   * Formula: `c_i = (a * w_i + b) mod m`.
   *
   * @param input Immutable array of numerical residue values.
   * @returns Deeply frozen transformed numerical ciphertext vector.
   */
  encryptVector(input: readonly number[]): readonly number[] {
    const result = new Array<number>(input.length);
    for (let i = 0; i < input.length; i++) {
      const val = input[i] ?? 0;
      result[i] = safeMod(this.key.a * val + this.key.b, this.modulus);
    }
    return Object.freeze(result);
  }

  /**
   * Decrypts numerical residue vector by applying inverse affine transformation.
   * Formula: `w_i = a^-1 * (c_i - b) mod m`.
   *
   * @param input Immutable array of numerical ciphertext residue values.
   * @returns Deeply frozen transformed numerical plaintext vector.
   */
  decryptVector(input: readonly number[]): readonly number[] {
    const result = new Array<number>(input.length);
    for (let i = 0; i < input.length; i++) {
      const val = input[i] ?? 0;
      result[i] = safeMod(this.aInverse * (val - this.key.b), this.modulus);
    }
    return Object.freeze(result);
  }

  /**
   * Transforms a CipherWord domain entity by applying forward affine transformation to its vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Transformed CipherWord instance.
   *
   * @example
   * ```typescript
   * const word = new CipherWord([1, 19, 0, 21]);
   * const encWord = cipher.transformWord(word);
   * ```
   */
  transformWord<T extends CipherWordInterface>(word: T): T {
    const transformed = this.encryptVector(word.values);
    return new CipherWord(transformed) as unknown as T;
  }

  /**
   * Decrypts a CipherWord domain entity by applying inverse affine transformation to its vector.
   *
   * @param word Input CipherWord domain entity.
   * @returns Decrypted CipherWord instance.
   *
   * @example
   * ```typescript
   * const decWord = cipher.decryptWord(encWord);
   * ```
   */
  decryptWord<T extends CipherWordInterface>(word: T): T {
    const decrypted = this.decryptVector(word.values);
    return new CipherWord(decrypted) as unknown as T;
  }

  /**
   * Exhaustively evaluates all potential affine keys (coprime multipliers * shifts) to crack ciphertext.
   * For modulus 22, evaluates all 10 coprimes * 22 shifts = 220 candidate keys.
   *
   * Complexity:
   * - Time Complexity: O(phi(m) * m * N)
   * - Space Complexity: O(phi(m) * m * N)
   *
   * @param input Plaintext or ciphertext string or numerical residue vector.
   * @param modulus Alphabet modulus (defaults to 22).
   * @param options Optional affine options (modulus, alphabet).
   * @returns Deeply frozen array of all candidate decipherment results.
   *
   * @example
   * ```typescript
   * for (const candidate of ModularAffineCipher.exhaustiveCrack("כשחבמה")) {
   *   console.log(`Key (${candidate.key.a}, ${candidate.key.b}): ${candidate.text}`);
   * }
   * ```
   */
  static exhaustiveCrack(
    input: string | readonly number[],
    modulus = 22,
    options?: AffineOptions
  ): readonly AffineCandidateResult[] {
    const candidates: AffineCandidateResult[] = [];
    const coprimes: number[] = [];

    for (let a = 1; a < modulus; a++) {
      if (extendedGCD(a, modulus).gcd === 1) {
        coprimes.push(a);
      }
    }

    for (const a of coprimes) {
      for (let b = 0; b < modulus; b++) {
        const cipher = new ModularAffineCipher({ a, b }, modulus, options);
        let decText: string;
        let decVector: readonly number[];

        if (typeof input === "string") {
          decText = cipher.decrypt(input);
          const vectorArr: number[] = [];
          for (let i = 0; i < decText.length; i++) {
            const char = decText[i];
            if (!char) continue;
            const base = SOFIT_TO_BASE_MAP[char] ?? char;
            const idx = cipher.alphabet.indexOf(base);
            if (idx !== -1) {
              vectorArr.push(idx);
            }
          }
          decVector = Object.freeze(vectorArr);
        } else {
          decVector = cipher.decryptVector(input);
          let textStr = "";
          for (let i = 0; i < decVector.length; i++) {
            const val = decVector[i] ?? 0;
            textStr += cipher.alphabet[val] ?? String(val);
          }
          decText = textStr;
        }

        const candidate: AffineCandidateResult = Object.freeze({
          key: Object.freeze({ a, b }),
          text: decText,
          vector: decVector,
        });
        candidates.push(candidate);
      }
    }

    return Object.freeze(candidates);
  }

  /**
   * Formats a clean diagnostic summary string.
   *
   * @returns Summary string e.g. "ModularAffineCipher(a=3, b=7, aInv=15, modulus=22)".
   */
  toString(): string {
    return `ModularAffineCipher(a=${this.key.a}, b=${this.key.b}, aInv=${this.aInverse}, modulus=${this.modulus})`;
  }

  /**
   * Serializes cipher configuration and state to a plain JSON-compatible record.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      a: this.key.a,
      b: this.key.b,
      aInverse: this.aInverse,
      modulus: this.modulus,
    });
  }
}

/**
 * Functional helper encrypting string or numerical vector under an affine cipher key.
 *
 * @param input Plaintext string or numerical residue vector.
 * @param keyOrA Affine key object { a, b } or scalar multiplier integer a.
 * @param bOrOptions Scalar shift integer b or configuration options.
 * @param maybeOptions Configuration options when a and b are passed as scalars.
 * @returns Encrypted string or numerical vector.
 *
 * @example
 * ```typescript
 * modularAffineMapping("בראשית", { a: 3, b: 7 }); // "כשחבמה"
 * modularAffineMapping([1, 19, 0, 21], 3, 7); // [10, 20, 7, 4]
 * ```
 */
export function modularAffineMapping(
  input: string,
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): string;
export function modularAffineMapping(
  input: readonly number[],
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): readonly number[];
export function modularAffineMapping(
  input: string | readonly number[],
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): string | readonly number[];
export function modularAffineMapping(
  input: string | readonly number[],
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): string | readonly number[] {
  let a: number;
  let b: number;
  let modulus = 22;
  let options: AffineOptions | undefined;

  if (typeof keyOrA === "object" && keyOrA !== null) {
    a = keyOrA.a;
    b = keyOrA.b;
    if (typeof bOrOptions === "object" && bOrOptions !== null) {
      options = bOrOptions;
      modulus = bOrOptions.modulus ?? 22;
    } else if (typeof bOrOptions === "number") {
      modulus = bOrOptions;
    }
  } else {
    a = keyOrA;
    b = typeof bOrOptions === "number" ? bOrOptions : 0;
    if (typeof maybeOptions === "object" && maybeOptions !== null) {
      options = maybeOptions;
      modulus = maybeOptions.modulus ?? 22;
    } else if (typeof maybeOptions === "number") {
      modulus = maybeOptions;
    }
  }

  const cipher = new ModularAffineCipher({ a, b }, modulus, options);

  if (typeof input === "string") {
    return cipher.encrypt(input, options);
  }
  return cipher.encryptVector(input);
}

/**
 * Functional helper decrypting string or numerical vector under an affine cipher key.
 *
 * @param input Ciphertext string or numerical residue vector.
 * @param keyOrA Affine key object { a, b } or scalar multiplier integer a.
 * @param bOrOptions Scalar shift integer b or configuration options.
 * @param maybeOptions Configuration options when a and b are passed as scalars.
 * @returns Decrypted plaintext string or numerical vector.
 *
 * @example
 * ```typescript
 * decryptModularAffineMapping("כשחבמה", { a: 3, b: 7 }); // "בראשית"
 * decryptModularAffineMapping([10, 20, 7, 4], 3, 7); // [1, 19, 0, 21]
 * ```
 */
export function decryptModularAffineMapping(
  input: string,
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): string;
export function decryptModularAffineMapping(
  input: readonly number[],
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): readonly number[];
export function decryptModularAffineMapping(
  input: string | readonly number[],
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): string | readonly number[];
export function decryptModularAffineMapping(
  input: string | readonly number[],
  keyOrA: AffineKey | number,
  bOrOptions?: number | AffineOptions,
  maybeOptions?: AffineOptions
): string | readonly number[] {
  let a: number;
  let b: number;
  let modulus = 22;
  let options: AffineOptions | undefined;

  if (typeof keyOrA === "object" && keyOrA !== null) {
    a = keyOrA.a;
    b = keyOrA.b;
    if (typeof bOrOptions === "object" && bOrOptions !== null) {
      options = bOrOptions;
      modulus = bOrOptions.modulus ?? 22;
    } else if (typeof bOrOptions === "number") {
      modulus = bOrOptions;
    }
  } else {
    a = keyOrA;
    b = typeof bOrOptions === "number" ? bOrOptions : 0;
    if (typeof maybeOptions === "object" && maybeOptions !== null) {
      options = maybeOptions;
      modulus = maybeOptions.modulus ?? 22;
    } else if (typeof maybeOptions === "number") {
      modulus = maybeOptions;
    }
  }

  const cipher = new ModularAffineCipher({ a, b }, modulus, options);

  if (typeof input === "string") {
    return cipher.decrypt(input, options);
  }
  return cipher.decryptVector(input);
}

/**
 * Functional helper executing exhaustive 220-key brute-force crack on ciphertext.
 *
 * @param input Ciphertext string or numerical residue vector.
 * @param modulus Alphabet quotient ring order (defaults to 22).
 * @param options Affine configuration options.
 * @returns Deeply frozen array of all 220 decipherment candidates.
 *
 * @example
 * ```typescript
 * const candidates = crackAffine("כשחבמה", 22);
 * const match = candidates.find(c => c.key.a === 3 && c.key.b === 7);
 * console.log(match?.text); // "בראשית"
 * ```
 */
export function crackAffine(
  input: string | readonly number[],
  modulus = 22,
  options?: AffineOptions
): readonly AffineCandidateResult[] {
  return ModularAffineCipher.exhaustiveCrack(input, modulus, options);
}
