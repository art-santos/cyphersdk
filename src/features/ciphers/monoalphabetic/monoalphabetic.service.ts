/**
 * @file monoalphabetic.service.ts
 * @description Constructive mathematical implementation of Monoalphabetic Substitution Ciphers (Paradigm 1).
 *
 * Implements pure deterministic algorithms:
 * 1. Single Step Shift (Caesar / Avgad): $c_j \equiv (p_j + k) \pmod m$
 * 2. Reciprocal Affine Reflection (Atbash): $c_j \equiv (m - 1 - p_j) \pmod m$
 * 3. Bipartite Block Shift (Albam): $c_j \equiv (p_j + m/2) \pmod m$
 * 4. Complementary Tens Equivalence (Atbah): Permutation involution matching units $\Sigma = 10$, tens $\Sigma = 100$, hundreds $\Sigma = 500$
 * 5. General Modular Affine Mapping: $c_j \equiv (a \cdot p_j + b) \pmod m, \quad \gcd(a, m) = 1$
 *
 * Under the Curry-Howard Isomorphism, these functions serve as constructive proofs.
 * Preserves the Euclidean Ring $\mathbb{Z}/22\mathbb{Z}$ invariant:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 */

import { safeModM } from "../../../shared/ring-z22z.ts";
import type {
  AffineKey,
  AlbamOptions,
  AtbahOptions,
  AtbashOptions,
  ModularAffineOptions,
  SingleStepShiftOptions,
} from "./monoalphabetic.models.ts";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet (residues 0..21).
 */
export const HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Normalization table from Hebrew final letters (sofit) to canonical base letters.
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ",
});

/**
 * Mapping table from Hebrew canonical base letters to final variants (sofiot).
 */
export const BASE_TO_SOFIT_MAP: Readonly<Record<string, string>> = Object.freeze({
  "כ": "ך", "מ": "ם", "נ": "ן", "פ": "ף", "צ": "ץ",
});

/**
 * Canonical Classical Hebrew Atbah permutation table across residues 0..21.
 * Pairs: א(0)<->ט(8), ב(1)<->ח(7), ג(2)<->ז(6), ד(3)<->ו(5), ה(4) fixed;
 * י(9)<->צ(17), כ(10)<->פ(16), ל(11)<->ע(15), מ(12)<->ס(14), נ(13) fixed;
 * ק(18)<->ת(21), ר(19)<->ש(20).
 */
export const CANONICAL_ATBAH_TABLE: readonly number[] = Object.freeze([
  8, 7, 6, 5, 4, 3, 2, 1, 0, 17, 16, 15, 14, 13, 12, 11, 10, 9, 21, 20, 19, 18,
]);

/**
 * Computes greatest common divisor via Euclidean algorithm.
 */
function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Computes the modular multiplicative inverse $a^{-1} \pmod m$.
 * @throws {RangeError} If $\gcd(a, m) \ne 1$.
 */
function modInverse(a: number, m: number): number {
  const canonicalA = safeModM(a, m);
  if (gcd(canonicalA, m) !== 1) {
    throw new RangeError(`Modular inverse does not exist: gcd(${a}, ${m}) !== 1`);
  }
  for (let x = 1; x < m; x++) {
    if ((canonicalA * x) % m === 1) return x;
  }
  throw new RangeError(`Failed to compute modular inverse for ${a} mod ${m}`);
}

function normalizeChar(char: string): string {
  return SOFIT_TO_BASE_MAP[char] ?? char;
}

function applySofitFormatting(text: string): string {
  return text.replace(/[כמנפצ](?=$|\s)/g, (match) => BASE_TO_SOFIT_MAP[match] ?? match);
}

/**
 * Internal polymorphic runner applying a residue mapping function over text or residue vectors.
 */
function applyTransform(
  input: string | readonly number[],
  modulus: number,
  alphabet: readonly string[],
  mapResidue: (residue: number) => number,
  formatSofit?: boolean
): string | readonly number[] {
  if (typeof input === "string") {
    let result = "";
    for (const rawChar of input) {
      const char = normalizeChar(rawChar);
      const idx = alphabet.indexOf(char);
      if (idx === -1) {
        result += rawChar;
      } else {
        const transformed = safeModM(mapResidue(idx), modulus);
        result += alphabet[transformed] ?? rawChar;
      }
    }
    return formatSofit ? applySofitFormatting(result) : result;
  }
  return Object.freeze(input.map((val) => safeModM(mapResidue(val), modulus)));
}

/**
 * Executes Single Step Shift (Caesar / Avgad) encryption.
 *
 * Mathematical Transformation:
 * $$c_j \equiv ((p_j + k) \pmod m + m) \pmod m$$
 *
 * @param input Plaintext string or numerical residue vector.
 * @param shift Additive integer shift $k$ (defaults to 1).
 * @param options Optional modulus and custom alphabet.
 * @returns Encrypted string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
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
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  return applyTransform(input, modulus, alphabet, (r) => r + shift, options?.formatSofit);
}

/**
 * Executes Reciprocal Affine Reflection (Atbash / אתב״ש).
 *
 * Mathematical Transformation:
 * $$c_j \equiv (m - 1 - p_j) \pmod m$$
 * Involution Guarantee: $f(f(x)) = x$.
 *
 * @param input Plaintext string or numerical residue vector.
 * @param options Optional modulus and custom alphabet.
 * @returns Reflected string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * reciprocalAffineReflection("ששך"); // "בבל"
 * reciprocalAffineReflection([20, 20, 10]); // [1, 1, 11]
 * ```
 */
export function reciprocalAffineReflection(
  input: string,
  options?: AtbashOptions
): string;
export function reciprocalAffineReflection(
  input: readonly number[],
  options?: AtbashOptions
): readonly number[];
export function reciprocalAffineReflection(
  input: string | readonly number[],
  options?: AtbashOptions
): string | readonly number[];
export function reciprocalAffineReflection(
  input: string | readonly number[],
  options?: AtbashOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  return applyTransform(input, modulus, alphabet, (r) => modulus - 1 - r, options?.formatSofit);
}

/**
 * Historical shorthand alias for `reciprocalAffineReflection`.
 */
export const atbash = reciprocalAffineReflection;

/**
 * Executes Bipartite Block Shift (Albam / אלב״ם / ROT11).
 *
 * Mathematical Transformation:
 * $$c_j \equiv (p_j + m/2) \pmod m$$
 * Involution Guarantee: $f(f(x)) = x$ when $m$ is even.
 *
 * @param input Plaintext string or numerical residue vector.
 * @param options Optional modulus and custom alphabet. Modulus must be even.
 * @returns Transformed string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * albam("אל"); // "לא"
 * albam([0, 11]); // [11, 0]
 * ```
 */
export function albam(
  input: string,
  options?: AlbamOptions
): string;
export function albam(
  input: readonly number[],
  options?: AlbamOptions
): readonly number[];
export function albam(
  input: string | readonly number[],
  options?: AlbamOptions
): string | readonly number[];
export function albam(
  input: string | readonly number[],
  options?: AlbamOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  if (modulus % 2 !== 0) {
    throw new RangeError(`Albam modulus must be even, received ${modulus}`);
  }
  const half = modulus / 2;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  return applyTransform(input, modulus, alphabet, (r) => r + half, options?.formatSofit);
}

/**
 * Executes Complementary Tens Equivalence (Atbah / אטב״ח).
 *
 * Mathematical Transformation:
 * Involution pairing units to 10 ($x + y = 10$), tens to 100 ($x + y = 100$),
 * and hundreds to 500 ($x + y = 500$), with fixed points ה (4) and נ (13).
 * Involution Guarantee: $f(f(x)) = x$.
 *
 * @param input Plaintext string or numerical residue vector.
 * @param options Optional configuration parameters.
 * @returns Transformed string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * atbah("אטבח"); // "טאחב"
 * atbah([0, 8]); // [8, 0]
 * ```
 */
export function atbah(
  input: string,
  options?: AtbahOptions
): string;
export function atbah(
  input: readonly number[],
  options?: AtbahOptions
): readonly number[];
export function atbah(
  input: string | readonly number[],
  options?: AtbahOptions
): string | readonly number[];
export function atbah(
  input: string | readonly number[],
  options?: AtbahOptions
): string | readonly number[] {
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const table = CANONICAL_ATBAH_TABLE;
  return applyTransform(input, 22, alphabet, (r) => table[r] ?? r, options?.formatSofit);
}

/**
 * Encrypts input using General Modular Affine Mapping:
 * $$c_j \equiv (a \cdot p_j + b) \pmod m, \quad \gcd(a, m) = 1$$
 *
 * @param input Plaintext string or numerical residue vector.
 * @param key Affine key pair $(a, b)$.
 * @param options Optional modulus and custom alphabet.
 * @returns Encrypted string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * modularAffineMapping("בראשית", { a: 3, b: 7 }); // "כשחבמה"
 * modularAffineMapping([1, 19, 0, 21], { a: 3, b: 7 }); // [10, 20, 7, 4]
 * ```
 */
export function modularAffineMapping(
  input: string,
  key: AffineKey,
  options?: ModularAffineOptions
): string;
export function modularAffineMapping(
  input: readonly number[],
  key: AffineKey,
  options?: ModularAffineOptions
): readonly number[];
export function modularAffineMapping(
  input: string | readonly number[],
  key: AffineKey,
  options?: ModularAffineOptions
): string | readonly number[];
export function modularAffineMapping(
  input: string | readonly number[],
  key: AffineKey,
  options?: ModularAffineOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  if (gcd(key.a, modulus) !== 1) {
    throw new RangeError(`Multiplier 'a' (${key.a}) must be coprime with modulus (${modulus})`);
  }
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  return applyTransform(input, modulus, alphabet, (r) => key.a * r + key.b, options?.formatSofit);
}

/**
 * Decrypts input encrypted under General Modular Affine Mapping:
 * $$p_j \equiv (a^{-1} \cdot (c_j - b)) \pmod m$$
 *
 * @param input Ciphertext string or numerical residue vector.
 * @param key Affine key pair $(a, b)$ used during encryption.
 * @param options Optional modulus and custom alphabet.
 * @returns Decrypted plaintext string or numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * decryptModularAffineMapping("כשחבמה", { a: 3, b: 7 }); // "בראשית"
 * ```
 */
export function decryptModularAffineMapping(
  input: string,
  key: AffineKey,
  options?: ModularAffineOptions
): string;
export function decryptModularAffineMapping(
  input: readonly number[],
  key: AffineKey,
  options?: ModularAffineOptions
): readonly number[];
export function decryptModularAffineMapping(
  input: string | readonly number[],
  key: AffineKey,
  options?: ModularAffineOptions
): string | readonly number[];
export function decryptModularAffineMapping(
  input: string | readonly number[],
  key: AffineKey,
  options?: ModularAffineOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const aInv = modInverse(key.a, modulus);
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  return applyTransform(input, modulus, alphabet, (r) => aInv * (r - key.b), options?.formatSofit);
}
