/**
 * @file polyalphabetic.service.ts
 * @description Constructive mathematical implementation of Polyalphabetic & Stream Ciphers (Paradigm 4).
 *
 * Implements pure deterministic algorithms:
 * 1. Periodic Key Shift (Vigenère Cipher):
 *    $$c_j \equiv (p_j + k_{j \bmod L}) \pmod m$$
 * 2. Progressive Index Shift (Trithemius Tabula Recta):
 *    $$c_j \equiv (p_j + j + k_0) \pmod m$$
 * 3. Involutory Key Subtraction (Beaufort Cipher):
 *    $$c_j \equiv (k_{j \bmod L} - p_j) \pmod m$$
 * 4. Modular One-Time Pad (Vernam Cipher / OTP):
 *    $$c_j \equiv (p_j + K_j) \pmod m$$
 *
 * Under the Curry-Howard Isomorphism, these functions serve as constructive proofs.
 * Preserves the Euclidean Ring $\mathbb{Z}/m\mathbb{Z}$ invariants.
 */

import { safeModM } from "../../../shared/ring-z22z.ts";
import type {
  InvolutoryKeySubtractionOptions,
  ModularOneTimePadOptions,
  PeriodicKeyShiftOptions,
  PolyalphabeticKey,
  ProgressiveIndexShiftOptions,
} from "./polyalphabetic.models.ts";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet (residues 0..21).
 */
export const HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Normalization table from Hebrew final letters (sofit) to base consonants.
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ",
});

function normalizeChar(char: string): string {
  return SOFIT_TO_BASE_MAP[char] ?? char;
}

function resolveKeyVector(key: PolyalphabeticKey, alphabet: readonly string[]): readonly number[] {
  if (typeof key === "string") {
    const vector: number[] = [];
    for (const rawChar of key) {
      const ch = normalizeChar(rawChar);
      const idx = alphabet.indexOf(ch);
      if (idx !== -1) vector.push(idx);
    }
    if (vector.length === 0) {
      throw new RangeError("Key string must contain at least one valid alphabet character");
    }
    return Object.freeze(vector);
  }
  if (key.length === 0) {
    throw new RangeError("Key vector must contain at least one element");
  }
  return key;
}

/**
 * Internal polymorphic stream transformer applying index-dependent additive shift.
 */
function applyStreamShift(
  input: string | readonly number[],
  modulus: number,
  alphabet: readonly string[],
  getShift: (index: number) => number
): string | readonly number[] {
  if (typeof input === "string") {
    let result = "";
    for (let i = 0; i < input.length; i++) {
      const rawChar = input[i]!;
      const ch = normalizeChar(rawChar);
      const idx = alphabet.indexOf(ch);
      if (idx === -1) {
        result += rawChar;
      } else {
        const enc = safeModM(idx + getShift(i), modulus);
        result += alphabet[enc] ?? rawChar;
      }
    }
    return result;
  }
  return Object.freeze(input.map((val, i) => safeModM(val + getShift(i), modulus)));
}

/**
 * Encrypts input using Periodic Key Shift (Vigenère Cipher):
 * $$c_j \equiv (p_j + k_{j \bmod L}) \pmod m$$
 *
 * @param input Plaintext string or numerical residue vector.
 * @param key Periodic passphrase string or numerical residue array.
 * @param options Optional modulus and custom alphabet.
 * @returns Encrypted string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * periodicKeyShift([2, 4, 6], [1, 2]); // [3, 6, 7]
 * ```
 */
export function periodicKeyShift(
  input: string,
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): string;
export function periodicKeyShift(
  input: readonly number[],
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): readonly number[];
export function periodicKeyShift(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): string | readonly number[];
export function periodicKeyShift(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const keyVec = resolveKeyVector(key, alphabet);
  const keyLen = keyVec.length;
  return applyStreamShift(input, modulus, alphabet, (i) => keyVec[i % keyLen] ?? 0);
}

export const vigenere = periodicKeyShift;

/**
 * Decrypts input encrypted with Periodic Key Shift:
 * $$p_j \equiv (c_j - k_{j \bmod L}) \pmod m$$
 */
export function decryptPeriodicKeyShift(
  input: string,
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): string;
export function decryptPeriodicKeyShift(
  input: readonly number[],
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): readonly number[];
export function decryptPeriodicKeyShift(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): string | readonly number[];
export function decryptPeriodicKeyShift(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: PeriodicKeyShiftOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const keyVec = resolveKeyVector(key, alphabet);
  const keyLen = keyVec.length;
  return applyStreamShift(input, modulus, alphabet, (i) => -(keyVec[i % keyLen] ?? 0));
}

/**
 * Encrypts input using Progressive Index Shift (Trithemius Tabula Recta):
 * $$c_j \equiv (p_j + j + k_0) \pmod m$$
 *
 * @param input Plaintext string or numerical residue vector.
 * @param options Optional modulus, custom alphabet, and initial shift $k_0$.
 * @returns Encrypted string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * progressiveIndexShift([10, 10, 10]); // [10, 11, 12]
 * ```
 */
export function progressiveIndexShift(
  input: string,
  options?: ProgressiveIndexShiftOptions
): string;
export function progressiveIndexShift(
  input: readonly number[],
  options?: ProgressiveIndexShiftOptions
): readonly number[];
export function progressiveIndexShift(
  input: string | readonly number[],
  options?: ProgressiveIndexShiftOptions
): string | readonly number[];
export function progressiveIndexShift(
  input: string | readonly number[],
  options?: ProgressiveIndexShiftOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const k0 = options?.initialShift ?? 0;
  return applyStreamShift(input, modulus, alphabet, (i) => i + k0);
}

export const trithemius = progressiveIndexShift;

/**
 * Decrypts input encrypted with Progressive Index Shift:
 * $$p_j \equiv (c_j - j - k_0) \pmod m$$
 */
export function decryptProgressiveIndexShift(
  input: string,
  options?: ProgressiveIndexShiftOptions
): string;
export function decryptProgressiveIndexShift(
  input: readonly number[],
  options?: ProgressiveIndexShiftOptions
): readonly number[];
export function decryptProgressiveIndexShift(
  input: string | readonly number[],
  options?: ProgressiveIndexShiftOptions
): string | readonly number[];
export function decryptProgressiveIndexShift(
  input: string | readonly number[],
  options?: ProgressiveIndexShiftOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const k0 = options?.initialShift ?? 0;
  return applyStreamShift(input, modulus, alphabet, (i) => -(i + k0));
}

/**
 * Encrypts/Decrypts input using Involutory Key Subtraction (Beaufort Cipher):
 * $$c_j \equiv (k_{j \bmod L} - p_j) \pmod m$$
 * Involution Guarantee: Applying the cipher twice returns the exact plaintext: $f(f(x)) = x$.
 *
 * @param input Plaintext or ciphertext (string or numerical vector).
 * @param key Periodic key passphrase or numerical residue vector.
 * @param options Optional modulus and custom alphabet.
 * @returns Transformed string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * involutoryKeySubtraction([6], [15]); // [9]
 * involutoryKeySubtraction([9], [15]); // [6]
 * ```
 */
export function involutoryKeySubtraction(
  input: string,
  key: PolyalphabeticKey,
  options?: InvolutoryKeySubtractionOptions
): string;
export function involutoryKeySubtraction(
  input: readonly number[],
  key: PolyalphabeticKey,
  options?: InvolutoryKeySubtractionOptions
): readonly number[];
export function involutoryKeySubtraction(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: InvolutoryKeySubtractionOptions
): string | readonly number[];
export function involutoryKeySubtraction(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: InvolutoryKeySubtractionOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const keyVec = resolveKeyVector(key, alphabet);
  const keyLen = keyVec.length;

  if (typeof input === "string") {
    let result = "";
    for (let i = 0; i < input.length; i++) {
      const rawChar = input[i]!;
      const ch = normalizeChar(rawChar);
      const idx = alphabet.indexOf(ch);
      if (idx === -1) {
        result += rawChar;
      } else {
        const k = keyVec[i % keyLen] ?? 0;
        const enc = safeModM(k - idx, modulus);
        result += alphabet[enc] ?? rawChar;
      }
    }
    return result;
  }

  const out = input.map((val, i) => safeModM((keyVec[i % keyLen] ?? 0) - val, modulus));
  return Object.freeze(out);
}

export const beaufort = involutoryKeySubtraction;

/**
 * Encrypts input using Modular One-Time Pad (Vernam / OTP):
 * $$c_j \equiv (p_j + K_j) \pmod m$$
 *
 * @param input Plaintext string or numerical residue vector.
 * @param key One-time pad keystream of equal or greater length.
 * @param options Optional modulus and custom alphabet.
 * @returns Encrypted string or deeply frozen numerical residue vector.
 *
 * @complexity $O(N)$ linear time where $N$ is input length.
 *
 * @example
 * ```typescript
 * modularOneTimePad([4, 9, 15], [18, 13, 7]); // [0, 0, 0]
 * ```
 */
export function modularOneTimePad(
  input: string,
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): string;
export function modularOneTimePad(
  input: readonly number[],
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): readonly number[];
export function modularOneTimePad(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): string | readonly number[];
export function modularOneTimePad(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const keyVec = resolveKeyVector(key, alphabet);

  if (keyVec.length < input.length) {
    throw new RangeError(`One-time pad length (${keyVec.length}) is shorter than input length (${input.length})`);
  }
  return applyStreamShift(input, modulus, alphabet, (i) => keyVec[i] ?? 0);
}

export const vernam = modularOneTimePad;
export const otp = modularOneTimePad;

/**
 * Decrypts input encrypted with Modular One-Time Pad:
 * $$p_j \equiv (c_j - K_j) \pmod m$$
 */
export function decryptModularOneTimePad(
  input: string,
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): string;
export function decryptModularOneTimePad(
  input: readonly number[],
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): readonly number[];
export function decryptModularOneTimePad(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): string | readonly number[];
export function decryptModularOneTimePad(
  input: string | readonly number[],
  key: PolyalphabeticKey,
  options?: ModularOneTimePadOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const keyVec = resolveKeyVector(key, alphabet);

  if (keyVec.length < input.length) {
    throw new RangeError(`One-time pad length (${keyVec.length}) is shorter than input length (${input.length})`);
  }
  return applyStreamShift(input, modulus, alphabet, (i) => -(keyVec[i] ?? 0));
}
