/**
 * @file polygraphic.service.ts
 * @description Constructive mathematical implementation of Polygraphic Substitution Ciphers (Paradigm 3).
 *
 * Implements pure deterministic algorithms:
 * 1. Digram Rectangle Substitution (Playfair 5x5 / Grid)
 * 2. Dual Grid Digram Substitution (Two-Square Cipher)
 * 3. Modular Matrix Multiplication Block Cipher (Hill Cipher):
 *    $$\mathbf{c} \equiv (\mathbf{p} \cdot K) \pmod m$$
 *
 * Under the Curry-Howard Isomorphism, these functions serve as constructive proofs.
 * Preserves the Euclidean Ring $\mathbb{Z}/m\mathbb{Z}$ invariants.
 */

import { safeModM } from "../../../shared/ring-z22z.ts";
import type {
  HillCipherOptions,
  Matrix2D,
  PlayfairGrid,
  PlayfairOptions,
  TwoSquareOptions,
} from "./polygraphic.models.ts";

const LATIN_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet (residues 0..21).
 */
export const HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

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

function buildGridFromKeyword(
  keyword: string,
  omitted: string,
  replacement: string,
  rows = 5,
  cols = 5
): PlayfairGrid {
  const seen = new Set<string>();
  const letters: string[] = [];
  const normalizedKey = keyword.toUpperCase().replaceAll(omitted, replacement);

  for (const ch of normalizedKey) {
    if (ch >= "A" && ch <= "Z" && ch !== omitted && !seen.has(ch)) {
      seen.add(ch);
      letters.push(ch);
    }
  }
  for (const ch of LATIN_ALPHABET) {
    if (ch !== omitted && !seen.has(ch)) {
      seen.add(ch);
      letters.push(ch);
    }
  }

  const grid: (readonly string[])[] = [];
  for (let r = 0; r < rows; r++) {
    grid.push(Object.freeze(letters.slice(r * cols, (r + 1) * cols)));
  }
  return Object.freeze(grid);
}

function findCoordinates(grid: PlayfairGrid, char: string): [number, number] {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    if (!row) continue;
    const c = row.indexOf(char);
    if (c !== -1) return [r, c];
  }
  throw new RangeError(`Character '${char}' not found in grid`);
}

/**
 * Encrypts plaintext using Digram Rectangle Substitution (Playfair 5x5).
 *
 * @param plaintext Plaintext input string.
 * @param keywordOrGrid Passphrase keyword or 2D PlayfairGrid array.
 * @param options Optional Playfair options.
 * @returns Encrypted ciphertext string.
 *
 * @complexity $O(N)$ linear time where $N$ is text length.
 *
 * @example
 * ```typescript
 * digramRectangleSubstitution("INSTRUMENT", "MONARCHY"); // "GATLMZCLRQ"
 * ```
 */
export function digramRectangleSubstitution(
  plaintext: string,
  keywordOrGrid: string | PlayfairGrid,
  options?: PlayfairOptions
): string {
  const omitted = (options?.omittedChar ?? "J").toUpperCase();
  const replacement = (options?.replacementChar ?? "I").toUpperCase();
  const padChar = (options?.padChar ?? "X").toUpperCase();
  const rows = options?.rows ?? 5;
  const cols = options?.cols ?? 5;

  const grid = typeof keywordOrGrid === "string"
    ? buildGridFromKeyword(keywordOrGrid, omitted, replacement, rows, cols)
    : keywordOrGrid;

  const sanitized = plaintext.toUpperCase().replaceAll(omitted, replacement).replace(/[^A-Z]/g, "");
  const chars: string[] = [];
  let i = 0;
  while (i < sanitized.length) {
    const c1 = sanitized[i]!;
    const c2 = sanitized[i + 1];
    if (c2 === undefined) {
      chars.push(c1, padChar);
      i += 1;
    } else if (c1 === c2) {
      chars.push(c1, padChar);
      i += 1;
    } else {
      chars.push(c1, c2);
      i += 2;
    }
  }

  let result = "";
  for (let j = 0; j < chars.length; j += 2) {
    const p1 = chars[j]!;
    const p2 = chars[j + 1]!;
    const [r1, c1] = findCoordinates(grid, p1);
    const [r2, c2] = findCoordinates(grid, p2);

    if (r1 === r2) {
      result += (grid[r1]?.[(c1 + 1) % cols] ?? "") + (grid[r2]?.[(c2 + 1) % cols] ?? "");
    } else if (c1 === c2) {
      result += (grid[(r1 + 1) % rows]?.[c1] ?? "") + (grid[(r2 + 1) % rows]?.[c2] ?? "");
    } else {
      result += (grid[r1]?.[c2] ?? "") + (grid[r2]?.[c1] ?? "");
    }
  }
  return result;
}

/**
 * Decrypts Playfair ciphertext back to plaintext.
 *
 * @param ciphertext Ciphertext string.
 * @param keywordOrGrid Passphrase keyword or 2D PlayfairGrid array.
 * @param options Optional Playfair options.
 * @returns Decrypted plaintext string.
 */
export function decryptDigramRectangleSubstitution(
  ciphertext: string,
  keywordOrGrid: string | PlayfairGrid,
  options?: PlayfairOptions
): string {
  const omitted = (options?.omittedChar ?? "J").toUpperCase();
  const replacement = (options?.replacementChar ?? "I").toUpperCase();
  const rows = options?.rows ?? 5;
  const cols = options?.cols ?? 5;

  const grid = typeof keywordOrGrid === "string"
    ? buildGridFromKeyword(keywordOrGrid, omitted, replacement, rows, cols)
    : keywordOrGrid;

  const sanitized = ciphertext.toUpperCase().replace(/[^A-Z]/g, "");
  let result = "";
  for (let j = 0; j < sanitized.length; j += 2) {
    const c1 = sanitized[j]!;
    const c2 = sanitized[j + 1]!;
    const [r1, col1] = findCoordinates(grid, c1);
    const [r2, col2] = findCoordinates(grid, c2);

    if (r1 === r2) {
      result += (grid[r1]?.[(col1 - 1 + cols) % cols] ?? "") + (grid[r2]?.[(col2 - 1 + cols) % cols] ?? "");
    } else if (col1 === col2) {
      result += (grid[(r1 - 1 + rows) % rows]?.[col1] ?? "") + (grid[(r2 - 1 + rows) % rows]?.[col2] ?? "");
    } else {
      result += (grid[r1]?.[col2] ?? "") + (grid[r2]?.[col1] ?? "");
    }
  }
  return result;
}

/**
 * Encrypts plaintext using Dual Grid Digram Substitution (Two-Square Cipher).
 *
 * @param plaintext Plaintext input string.
 * @param grid1OrKeyword1 Passphrase or PlayfairGrid for Grid 1.
 * @param grid2OrKeyword2 Passphrase or PlayfairGrid for Grid 2.
 * @param options Optional TwoSquare options.
 * @returns Encrypted ciphertext string.
 */
export function dualGridDigramSubstitution(
  plaintext: string,
  grid1OrKeyword1: string | PlayfairGrid,
  grid2OrKeyword2: string | PlayfairGrid,
  options?: TwoSquareOptions
): string {
  const omitted = (options?.omittedChar ?? "J").toUpperCase();
  const replacement = (options?.replacementChar ?? "I").toUpperCase();
  const padChar = (options?.padChar ?? "X").toUpperCase();

  const g1 = typeof grid1OrKeyword1 === "string"
    ? buildGridFromKeyword(grid1OrKeyword1, omitted, replacement)
    : grid1OrKeyword1;
  const g2 = typeof grid2OrKeyword2 === "string"
    ? buildGridFromKeyword(grid2OrKeyword2, omitted, replacement)
    : grid2OrKeyword2;

  const sanitized = plaintext.toUpperCase().replaceAll(omitted, replacement).replace(/[^A-Z]/g, "");
  const chars = sanitized.split("");
  if (chars.length % 2 !== 0) chars.push(padChar);

  let result = "";
  for (let i = 0; i < chars.length; i += 2) {
    const p1 = chars[i]!;
    const p2 = chars[i + 1]!;
    const [r1, c1] = findCoordinates(g1, p1);
    const [r2, c2] = findCoordinates(g2, p2);

    if (r1 !== r2) {
      result += (g1[r1]?.[c2] ?? "") + (g2[r2]?.[c1] ?? "");
    } else {
      result += (g1[r1]?.[c1] ?? "") + (g2[r2]?.[c2] ?? "");
    }
  }
  return result;
}

/**
 * Decrypts Two-Square ciphertext back to plaintext.
 */
export function decryptDualGridDigramSubstitution(
  ciphertext: string,
  grid1OrKeyword1: string | PlayfairGrid,
  grid2OrKeyword2: string | PlayfairGrid,
  options?: TwoSquareOptions
): string {
  return dualGridDigramSubstitution(ciphertext, grid1OrKeyword1, grid2OrKeyword2, options);
}

function determinant2x2(matrix: Matrix2D): number {
  const row0 = matrix[0];
  const row1 = matrix[1];
  if (!row0 || !row1 || row0.length < 2 || row1.length < 2) {
    throw new RangeError("Matrix must be at least 2x2");
  }
  const a = row0[0]!;
  const b = row0[1]!;
  const c = row1[0]!;
  const d = row1[1]!;
  return a * d - b * c;
}

function invertMatrix2x2(matrix: Matrix2D, modulus: number): Matrix2D {
  const det = determinant2x2(matrix);
  const detInv = modInverse(det, modulus);
  const row0 = matrix[0]!;
  const row1 = matrix[1]!;
  const a = row0[0]!;
  const b = row0[1]!;
  const c = row1[0]!;
  const d = row1[1]!;

  return Object.freeze([
    Object.freeze([safeModM(d * detInv, modulus), safeModM(-b * detInv, modulus)]),
    Object.freeze([safeModM(-c * detInv, modulus), safeModM(a * detInv, modulus)]),
  ]);
}

/**
 * Encrypts input using Modular Matrix Multiplication Block Cipher (Hill Cipher):
 * $$\mathbf{c} \equiv (\mathbf{p} \cdot K) \pmod m$$
 *
 * @param input Text string or numerical residue vector.
 * @param keyMatrix 2D invertible square matrix.
 * @param options Optional modulus, alphabet, and padding options.
 * @returns Encrypted string or deeply frozen numerical residue vector.
 */
export function modularMatrixMultiplicationBlockCipher(
  input: string,
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string;
export function modularMatrixMultiplicationBlockCipher(
  input: readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): readonly number[];
export function modularMatrixMultiplicationBlockCipher(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[];
export function modularMatrixMultiplicationBlockCipher(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
  const blockSize = keyMatrix.length;
  if (blockSize === 0) throw new RangeError("Key matrix must not be empty");

  const vector = typeof input === "string"
    ? input.split("").map((ch) => {
        const idx = alphabet.indexOf(ch);
        return idx !== -1 ? idx : 0;
      })
    : [...input];

  const padVal = options?.padVal ?? 0;
  while (vector.length % blockSize !== 0) {
    vector.push(padVal);
  }

  const outputVector: number[] = [];
  for (let b = 0; b < vector.length; b += blockSize) {
    for (let col = 0; col < blockSize; col++) {
      let sum = 0;
      for (let row = 0; row < blockSize; row++) {
        sum += (vector[b + row] ?? 0) * (keyMatrix[row]?.[col] ?? 0);
      }
      outputVector.push(safeModM(sum, modulus));
    }
  }

  if (typeof input === "string") {
    return outputVector.map((idx) => alphabet[idx] ?? "").join("");
  }
  return Object.freeze(outputVector);
}

export const modularMatrixMultiplication = modularMatrixMultiplicationBlockCipher;

/**
 * Decrypts input encrypted with Modular Matrix Multiplication Block Cipher.
 *
 * @param input Ciphertext string or numerical residue vector.
 * @param keyMatrix Original 2D key matrix $K$.
 * @param options Optional modulus and alphabet configuration.
 * @returns Decrypted plaintext string or numerical residue vector.
 */
export function decryptModularMatrixMultiplicationBlockCipher(
  input: string,
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string;
export function decryptModularMatrixMultiplicationBlockCipher(
  input: readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): readonly number[];
export function decryptModularMatrixMultiplicationBlockCipher(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[];
export function decryptModularMatrixMultiplicationBlockCipher(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[] {
  const modulus = options?.modulus ?? 22;
  if (keyMatrix.length !== 2) {
    throw new RangeError("Automatic inversion currently supports 2x2 matrices");
  }
  const invMatrix = invertMatrix2x2(keyMatrix, modulus);
  return modularMatrixMultiplicationBlockCipher(input, invMatrix, options);
}

export const decryptModularMatrixMultiplication = decryptModularMatrixMultiplicationBlockCipher;
