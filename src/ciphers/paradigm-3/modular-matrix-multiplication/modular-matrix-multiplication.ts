import {
  MatrixDimensionError,
  SingularMatrixError,
} from "./modular-matrix-multiplication.types.ts";
import type {
  Matrix2D,
  HillCipherOptions,
  HillCipherInterface,
} from "./modular-matrix-multiplication.types.ts";

/**
 * Standard 22-letter Hebrew alphabet mapping ring residues $0 \dots 21$.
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
 * Safe Euclidean modulo operation over arbitrary modular ring $\mathbb{Z}/m\mathbb{Z}$.
 * Evaluates `((n % m) + m) % m` to guarantee a non-negative residue in $[0, m - 1]$.
 *
 * @param n Integer dividend.
 * @param m Positive integer modulus (order of the ring).
 * @returns Non-negative canonical residue in $[0, m - 1]$.
 *
 * @example
 * ```typescript
 * safeMod(-1, 22); // 21
 * safeMod(23, 22); // 1
 * ```
 */
export function safeMod(n: number, m: number): number {
  const res = ((n % m) + m) % m;
  return res === 0 ? 0 : res;
}

/**
 * Extended Euclidean Algorithm computing greatest common divisor and Bézout coefficients.
 * Solves $a \cdot x + b \cdot y = \gcd(a, b)$.
 *
 * Mathematical Properties:
 * - Time Complexity: $O(\log(\min(|a|, |b|)))$
 * - Space Complexity: $O(1)$
 *
 * @param a First integer.
 * @param b Second integer.
 * @returns Object containing greatest common divisor `gcd` and Bézout coefficients `x` and `y`.
 *
 * @example
 * ```typescript
 * const { gcd, x } = extendedGCD(1, 22);
 * // gcd: 1, x: 1
 * ```
 */
export function extendedGCD(
  a: number,
  b: number
): { readonly gcd: number; readonly x: number; readonly y: number } {
  let oldR = Math.round(a);
  let r = Math.round(b);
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
    return {
      gcd: -oldR,
      x: -oldS,
      y: -oldT,
    };
  }

  return {
    gcd: oldR,
    x: oldS,
    y: oldT,
  };
}

/**
 * Computes the exact integer determinant of an $N \times N$ square matrix using BigInt arithmetic
 * to eliminate all floating-point rounding errors.
 *
 * Algorithmic Method:
 * Uses Laplace cofactor expansion along the first row.
 * - Time Complexity: $O(N!)$ for small matrices ($N \le 4$), suitable for block cipher dimensions.
 * - Space Complexity: $O(N^2)$ recursion stack depth.
 *
 * @param matrix Square $N \times N$ matrix.
 * @returns Exact integer determinant as BigInt.
 */
function computeIntegerDeterminant(matrix: readonly (readonly number[])[]): bigint {
  const n = matrix.length;
  if (n === 0) return 0n;
  if (n === 1) {
    const val = matrix[0]?.[0] ?? 0;
    return BigInt(Math.round(val));
  }
  if (n === 2) {
    const a = BigInt(Math.round(matrix[0]?.[0] ?? 0));
    const b = BigInt(Math.round(matrix[0]?.[1] ?? 0));
    const c = BigInt(Math.round(matrix[1]?.[0] ?? 0));
    const d = BigInt(Math.round(matrix[1]?.[1] ?? 0));
    return a * d - b * c;
  }

  let det = 0n;
  for (let c = 0; c < n; c++) {
    const elem = BigInt(Math.round(matrix[0]?.[c] ?? 0));
    if (elem === 0n) continue;

    const subMatrix: number[][] = [];
    for (let r = 1; r < n; r++) {
      const row: number[] = [];
      const parentRow = matrix[r]!;
      for (let sc = 0; sc < n; sc++) {
        if (sc !== c) {
          row.push(parentRow[sc]!);
        }
      }
      subMatrix.push(row);
    }

    const sign = c % 2 === 0 ? 1n : -1n;
    det += sign * elem * computeIntegerDeterminant(subMatrix);
  }

  return det;
}

/**
 * Lester S. Hill's Linear Matrix Multiplication Block Cipher Quad (Hill Cipher).
 *
 * In the 50-step deciphering lifecycle (Step 34 of Paradigm 3: Polygraphic & Linear Matrix Block Ciphers),
 * this component implements linear polygraphic diffusion over modular rings $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Mathematical Foundations:
 * 1. Linear Block Transformation:
 *    For block vector $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^n$, key matrix $K \in \mathcal{M}_{n \times n}(\mathbb{Z}/m\mathbb{Z})$,
 *    and optional bias vector $\mathbf{b} \in (\mathbb{Z}/m\mathbb{Z})^n$:
 *    - Encryption: $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$
 *    - Decryption: $\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$
 *
 * 2. Modular Matrix Inversion & Coprimality:
 *    $K$ is invertible if and only if $\gcd(\det(K), m) = 1$.
 *    The modular inverse is derived via the adjugate matrix:
 *    $K^{-1} \equiv (\det(K))^{-1} \cdot \text{adj}(K) \pmod m$
 *
 * Algorithmic Complexity:
 * - Matrix Inversion: $O(n^3)$ space and time during initialization.
 * - Block Encryption / Decryption: $O(n^2)$ per $n$-letter block, or $O(n^2 \cdot \frac{N}{n}) = O(n \cdot N)$ for text length $N$.
 *
 * @example
 * ```typescript
 * const keyMatrix = [
 *   [3, 2],
 *   [7, 5]
 * ];
 * const cipher = new HillCipher(keyMatrix, { modulus: 22 });
 * const ciphertext = cipher.encrypt("בראשית");
 * const decrypted = cipher.decrypt(ciphertext); // "בראשית"
 * ```
 */
export class HillCipher implements HillCipherInterface {
  /** The deeply frozen immutable square $n \times n$ key matrix $K$. */
  readonly keyMatrix: Matrix2D;

  /** Dimension $n$ of the square key matrix ($n \times n$). */
  readonly dimension: number;

  /** Modulus $m$ of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$. */
  readonly modulus: number;

  /**
   * Exact scalar determinant $\det(K) \pmod m$ reduced to the canonical residue class $[0 \dots m-1]$.
   */
  readonly determinant: number;

  /**
   * Deeply frozen modular multiplicative inverse matrix $K^{-1} \pmod m$ satisfying
   * $(K \cdot K^{-1}) \equiv I_n \pmod m$.
   */
  readonly inverseMatrix: Matrix2D;

  /**
   * Optional affine displacement bias vector $\mathbf{b} \in (\mathbb{Z}/m\mathbb{Z})^n$.
   */
  readonly bias?: readonly number[];

  /**
   * Padding residue scalar used when input length is not an exact multiple of dimension $n$.
   */
  readonly padValue: number;

  /**
   * Ordered alphabet character table mapping residues $0 \dots m-1$.
   */
  readonly alphabet: readonly string[];

  /**
   * Constructs an instance of the HillCipher block cipher.
   * Validates squareness, calculates determinant, verifies coprimality, and derives modular inverse.
   *
   * @param keyMatrix 2D numerical array representing the $n \times n$ key matrix.
   * @param options Optional configuration parameters (modulus, bias vector, padValue, custom alphabet).
   * @throws {@link MatrixDimensionError} if the matrix is empty, ragged, or non-square.
   * @throws {@link SingularMatrixError} if $\gcd(\det(K), m) \ne 1$.
   *
   * @example
   * ```typescript
   * const cipher = new HillCipher([[3, 2], [7, 5]], { modulus: 22 });
   * ```
   */
  constructor(keyMatrix: Matrix2D, options?: HillCipherOptions) {
    if (!keyMatrix || keyMatrix.length === 0) {
      throw new MatrixDimensionError({
        message: "Key matrix must not be empty.",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const n = keyMatrix.length;
    for (let r = 0; r < n; r++) {
      const row = keyMatrix[r];
      if (!row || row.length !== n) {
        throw new MatrixDimensionError({
          message: `Key matrix must be square: row ${r} has length ${row ? row.length : 0}, expected ${n}.`,
          expectedCols: n,
          actualCols: row ? row.length : 0,
        });
      }
    }

    this.dimension = n;
    const resolvedModulus = options?.modulus ?? 22;
    this.modulus = resolvedModulus;
    this.padValue = options?.padValue ?? 0;

    this.alphabet = options?.alphabet ?? (
      resolvedModulus === 22
        ? STANDARD_HEBREW_ALPHABET_22
        : Object.freeze(
            Array.from({ length: resolvedModulus }, (_, i) =>
              i < STANDARD_HEBREW_ALPHABET_22.length
                ? (STANDARD_HEBREW_ALPHABET_22[i] ?? String.fromCharCode(65 + (i % 26)))
                : String.fromCharCode(65 + (i % 26))
            )
          )
    );

    // Deep freeze and copy keyMatrix reduced modulo m
    this.keyMatrix = Object.freeze(
      keyMatrix.map(row =>
        Object.freeze(row.map(val => safeMod(Math.round(val), resolvedModulus)))
      )
    );

    // Handle optional bias vector
    if (options?.bias !== undefined) {
      if (options.bias.length !== n) {
        throw new MatrixDimensionError({
          message: `Affine bias vector length ${options.bias.length} does not match key matrix dimension ${n}.`,
          expectedCols: n,
          actualCols: options.bias.length,
        });
      }
      this.bias = Object.freeze(
        options.bias.map(val => safeMod(Math.round(val), resolvedModulus))
      );
    }

    // Compute determinant over BigInt
    const rawDetBig = computeIntegerDeterminant(keyMatrix);
    const detMod = safeMod(
      Number(rawDetBig % BigInt(resolvedModulus)),
      resolvedModulus
    );
    this.determinant = detMod;

    // Check coprimality gcd(det, modulus) === 1
    const { gcd, x } = extendedGCD(detMod, resolvedModulus);
    if (gcd !== 1) {
      throw new SingularMatrixError({
        message: `Key matrix is singular or non-invertible modulo ${resolvedModulus}: det=${detMod}, gcd(${detMod}, ${resolvedModulus})=${gcd} !== 1`,
        determinant: detMod,
        modulus: resolvedModulus,
      });
    }

    // Modular multiplicative inverse of determinant
    const detInverse = safeMod(x, resolvedModulus);

    // Compute adjugate matrix and modular inverse
    this.inverseMatrix = this.computeModularInverse(
      this.keyMatrix,
      n,
      resolvedModulus,
      detInverse
    );
  }

  /**
   * Internal pure helper computing the adjugate matrix and multiplying by the modular determinant inverse.
   *
   * Formula:
   * $K^{-1}_{r, c} \equiv (\det(K)^{-1} \cdot \text{adj}(K)_{r, c}) \pmod m$
   * where $\text{adj}(K)_{r, c} = C_{c, r} = (-1)^{c + r} \det(M_{c, r})$.
   *
   * @param key Square $n \times n$ key matrix.
   * @param n Matrix dimension.
   * @param m Ring modulus.
   * @param detInv Multiplicative modular inverse of determinant.
   * @returns Deeply frozen modular inverse matrix.
   */
  private computeModularInverse(
    key: Matrix2D,
    n: number,
    m: number,
    detInv: number
  ): Matrix2D {
    if (n === 1) {
      const invVal = safeMod(detInv, m);
      return Object.freeze([Object.freeze([invVal])]);
    }

    if (n === 2) {
      // 2x2 Adjugate matrix:
      // K = [[a, b], [c, d]]
      // adj(K) = [[d, -b], [-c, a]]
      const a = key[0]![0]!;
      const b = key[0]![1]!;
      const c = key[1]![0]!;
      const d = key[1]![1]!;

      const invRow0 = Object.freeze([
        safeMod(d * detInv, m),
        safeMod(-b * detInv, m),
      ]);
      const invRow1 = Object.freeze([
        safeMod(-c * detInv, m),
        safeMod(a * detInv, m),
      ]);

      return Object.freeze([invRow0, invRow1]);
    }

    // General n x n Adjugate Matrix
    const inverseRows: (readonly number[])[] = [];

    for (let r = 0; r < n; r++) {
      const row: number[] = [];
      for (let c = 0; c < n; c++) {
        // Minor M_{c, r} corresponds to adj(K)_{r, c} = C_{c, r}
        const subMatrix: number[][] = [];
        for (let mr = 0; mr < n; mr++) {
          if (mr === c) continue;
          const subRow: number[] = [];
          const origRow = key[mr]!;
          for (let mc = 0; mc < n; mc++) {
            if (mc === r) continue;
            subRow.push(origRow[mc]!);
          }
          subMatrix.push(subRow);
        }

        const minorDetBig = computeIntegerDeterminant(subMatrix);
        const minorDetMod = safeMod(
          Number(minorDetBig % BigInt(m)),
          m
        );
        const sign = (c + r) % 2 === 0 ? 1 : -1;
        const cofactor = safeMod(sign * minorDetMod, m);
        const entry = safeMod(cofactor * detInv, m);
        row.push(entry);
      }
      inverseRows.push(Object.freeze(row));
    }

    return Object.freeze(inverseRows);
  }

  /**
   * Factory method constructing an Affine Hill Cipher instance with a displacement bias vector.
   *
   * Mathematical Transformation:
   * $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$
   *
   * @param keyMatrix 2D numerical array representing the $n \times n$ key matrix.
   * @param bias Affine displacement bias vector $\mathbf{b} \in (\mathbb{Z}/m\mathbb{Z})^n$.
   * @param modulusOrOptions Modulus integer or partial configuration options.
   * @returns Configured HillCipher instance.
   *
   * @example
   * ```typescript
   * const cipher = HillCipher.fromAffine([[3, 2], [7, 5]], [1, 2], 22);
   * ```
   */
  static fromAffine(
    keyMatrix: Matrix2D,
    bias: readonly number[],
    modulusOrOptions?: number | Omit<HillCipherOptions, "bias">
  ): HillCipher {
    let options: HillCipherOptions;
    if (typeof modulusOrOptions === "number") {
      options = { modulus: modulusOrOptions, bias };
    } else if (typeof modulusOrOptions === "object" && modulusOrOptions !== null) {
      options = { ...modulusOrOptions, bias };
    } else {
      options = { bias };
    }
    return new HillCipher(keyMatrix, options);
  }

  /**
   * Native iterable ergonomics: iterating over the cipher instance yields rows of the key matrix.
   *
   * @example
   * ```typescript
   * for (const row of cipher) {
   *   console.log(row);
   * }
   * const unpacked = [...cipher];
   * ```
   */
  *[Symbol.iterator](): Iterator<readonly number[]> {
    for (const row of this.keyMatrix) {
      yield row;
    }
  }

  /**
   * Encrypts a single $n$-element numerical vector block $\mathbf{p}$ via:
   * $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$
   *
   * If the input vector has fewer than $n$ elements, it is padded with `this.padValue`.
   *
   * @param vector Numerical vector block of length $n$.
   * @returns Deeply frozen transformed ciphertext block of length $n$.
   *
   * @example
   * ```typescript
   * const enc = cipher.encryptBlock([1, 19]);
   * ```
   */
  encryptBlock(vector: readonly number[]): readonly number[] {
    const n = this.dimension;
    const m = this.modulus;
    const p: number[] = [];

    for (let i = 0; i < n; i++) {
      const val = i < vector.length ? (vector[i] ?? this.padValue) : this.padValue;
      p.push(safeMod(Math.round(val), m));
    }

    const c: number[] = [];
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += p[i]! * this.keyMatrix[i]![j]!;
      }
      if (this.bias !== undefined) {
        sum += this.bias[j] ?? 0;
      }
      c.push(safeMod(sum, m));
    }

    return Object.freeze(c);
  }

  /**
   * Decrypts a single $n$-element numerical ciphertext vector block $\mathbf{c}$ via:
   * $\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$
   *
   * @param vector Numerical ciphertext block of length $n$.
   * @returns Deeply frozen transformed plaintext block of length $n$.
   *
   * @example
   * ```typescript
   * const dec = cipher.decryptBlock([4, 9]);
   * ```
   */
  decryptBlock(vector: readonly number[]): readonly number[] {
    const n = this.dimension;
    const m = this.modulus;
    const diff: number[] = [];

    for (let i = 0; i < n; i++) {
      const val = i < vector.length ? (vector[i] ?? this.padValue) : this.padValue;
      const cVal = safeMod(Math.round(val), m);
      const bVal = this.bias !== undefined ? (this.bias[i] ?? 0) : 0;
      diff.push(safeMod(cVal - bVal, m));
    }

    const p: number[] = [];
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += diff[i]! * this.inverseMatrix[i]![j]!;
      }
      p.push(safeMod(sum, m));
    }

    return Object.freeze(p);
  }

  /**
   * Encrypts an arbitrary-length numerical vector by partitioning into $n$-element blocks,
   * padding trailing elements with `this.padValue` if necessary, and encrypting each block.
   *
   * @param input Arbitrary-length array of numerical residues.
   * @returns Deeply frozen array of encrypted residues.
   *
   * @example
   * ```typescript
   * const encVec = cipher.encryptVector([1, 19, 0, 20]);
   * ```
   */
  encryptVector(input: readonly number[]): readonly number[] {
    if (input.length === 0) {
      return Object.freeze([]);
    }

    const n = this.dimension;
    const remainder = input.length % n;
    const padded = remainder === 0
      ? [...input]
      : [...input, ...Array.from({ length: n - remainder }, () => this.padValue)];

    const result: number[] = [];
    for (let i = 0; i < padded.length; i += n) {
      const block = padded.slice(i, i + n);
      const encBlock = this.encryptBlock(block);
      for (const val of encBlock) {
        result.push(val);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts an arbitrary-length numerical ciphertext vector by partitioning into $n$-element blocks
   * and decrypting each block via inverse key matrix $K^{-1} \pmod m$.
   *
   * @param input Array of ciphertext residues.
   * @returns Deeply frozen array of decrypted residues.
   *
   * @example
   * ```typescript
   * const decVec = cipher.decryptVector(encVec);
   * ```
   */
  decryptVector(input: readonly number[]): readonly number[] {
    if (input.length === 0) {
      return Object.freeze([]);
    }

    const n = this.dimension;
    const remainder = input.length % n;
    const padded = remainder === 0
      ? [...input]
      : [...input, ...Array.from({ length: n - remainder }, () => this.padValue)];

    const result: number[] = [];
    for (let i = 0; i < padded.length; i += n) {
      const block = padded.slice(i, i + n);
      const decBlock = this.decryptBlock(block);
      for (const val of decBlock) {
        result.push(val);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Polymorphic encryption method. Encrypts plaintext string into Hill ciphertext.
   *
   * @param input Plaintext string to encipher.
   * @returns Ciphertext string.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt("בראשית");
   * ```
   */
  encrypt(input: string): string;
  /**
   * Polymorphic encryption method. Encrypts numerical residue vector into Hill ciphertext vector.
   *
   * @param input Numerical vector to encipher.
   * @returns Deeply frozen encrypted numerical vector.
   */
  encrypt(input: readonly number[]): readonly number[];
  /**
   * Unified implementation handling string or numerical vector encryption.
   */
  encrypt(input: string | readonly number[]): string | readonly number[] {
    if (typeof input !== "string") {
      return this.encryptVector(input);
    }

    if (input.length === 0) {
      return "";
    }

    const residues: number[] = [];
    for (const char of input) {
      const baseChar = SOFIT_TO_BASE_MAP[char] ?? char;
      const idx = this.alphabet.indexOf(baseChar);
      if (idx === -1) {
        throw new Error(
          `Character "${char}" not found in alphabet for modulus ${this.modulus}.`
        );
      }
      residues.push(idx);
    }

    const encResidues = this.encryptVector(residues);
    let output = "";
    for (const res of encResidues) {
      output += this.alphabet[res] ?? "";
    }
    return output;
  }

  /**
   * Polymorphic decryption method. Decrypts Hill ciphertext string back into plaintext.
   *
   * @param input Ciphertext string to decipher.
   * @returns Decrypted plaintext string.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(input: string): string;
  /**
   * Polymorphic decryption method. Decrypts numerical ciphertext vector into plaintext vector.
   *
   * @param input Numerical ciphertext vector to decipher.
   * @returns Deeply frozen decrypted numerical vector.
   */
  decrypt(input: readonly number[]): readonly number[];
  /**
   * Unified implementation handling string or numerical vector decryption.
   */
  decrypt(input: string | readonly number[]): string | readonly number[] {
    if (typeof input !== "string") {
      return this.decryptVector(input);
    }

    if (input.length === 0) {
      return "";
    }

    const residues: number[] = [];
    for (const char of input) {
      const baseChar = SOFIT_TO_BASE_MAP[char] ?? char;
      const idx = this.alphabet.indexOf(baseChar);
      if (idx === -1) {
        throw new Error(
          `Character "${char}" not found in alphabet for modulus ${this.modulus}.`
        );
      }
      residues.push(idx);
    }

    const decResidues = this.decryptVector(residues);
    let output = "";
    for (const res of decResidues) {
      output += this.alphabet[res] ?? "";
    }
    return output;
  }

  /**
   * Renders the key matrix as an aligned multiline ASCII representation.
   *
   * @returns Formatted ASCII matrix string.
   *
   * @example
   * ```typescript
   * console.log(cipher.renderMatrix());
   * ```
   */
  renderMatrix(): string {
    const maxLen = Math.max(
      ...this.keyMatrix.flatMap(row => row.map(v => String(v).length))
    );
    return this.keyMatrix
      .map(
        row => `[ ${row.map(v => String(v).padStart(maxLen, " ")).join(", ")} ]`
      )
      .join("\n");
  }

  /**
   * Formats a concise diagnostic summary of the cipher configuration.
   *
   * @returns Diagnostic summary string e.g. "HillCipher(dim=2x2, det=1, modulus=22, invertible=true)".
   */
  toString(): string {
    return `HillCipher(dim=${this.dimension}x${this.dimension}, det=${this.determinant}, modulus=${this.modulus}, invertible=true)`;
  }

  /**
   * Serializes cipher state and matrices to a plain JSON-compatible object.
   *
   * @returns Deeply frozen plain object representation.
   */
  toJSON(): Record<string, unknown> {
    const record: Record<string, unknown> = {
      dimension: this.dimension,
      modulus: this.modulus,
      determinant: this.determinant,
      keyMatrix: this.keyMatrix,
      inverseMatrix: this.inverseMatrix,
    };
    if (this.bias !== undefined) {
      record.bias = this.bias;
    }
    return Object.freeze(record);
  }
}

/**
 * Functional convenience helper for encrypting plaintext string or numerical vector
 * using a modular matrix multiplication block cipher (Hill Cipher).
 *
 * Mathematical Transformation:
 * $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$
 *
 * @param input Plaintext string to encipher.
 * @param keyMatrix 2D numerical key matrix.
 * @param options Optional configuration parameters.
 * @returns Encrypted ciphertext string.
 *
 * @example
 * ```typescript
 * const enc = modularMatrixMultiplication("בראשית", [[3, 2], [7, 5]], { modulus: 22 });
 * ```
 */
export function modularMatrixMultiplication(
  input: string,
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string;
/**
 * Functional convenience helper for encrypting numerical vector using modular matrix multiplication.
 *
 * @param input Numerical residue vector.
 * @param keyMatrix 2D numerical key matrix.
 * @param options Optional configuration parameters.
 * @returns Deeply frozen encrypted numerical vector.
 */
export function modularMatrixMultiplication(
  input: readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): readonly number[];
/**
 * Polymorphic overload for string or numerical vector.
 */
export function modularMatrixMultiplication(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[];
export function modularMatrixMultiplication(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[] {
  const cipher = new HillCipher(keyMatrix, options);
  if (typeof input === "string") {
    return cipher.encrypt(input);
  }
  return cipher.encryptVector(input);
}

/**
 * Functional convenience helper for decrypting ciphertext string or numerical vector
 * using an inverse modular matrix multiplication block cipher.
 *
 * Mathematical Transformation:
 * $\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$
 *
 * @param input Ciphertext string to decipher.
 * @param keyMatrix 2D numerical key matrix.
 * @param options Optional configuration parameters.
 * @returns Decrypted plaintext string.
 *
 * @example
 * ```typescript
 * const dec = decryptModularMatrixMultiplication(ciphertext, [[3, 2], [7, 5]], { modulus: 22 });
 * ```
 */
export function decryptModularMatrixMultiplication(
  input: string,
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string;
/**
 * Functional convenience helper for decrypting numerical ciphertext vector.
 *
 * @param input Numerical ciphertext residue vector.
 * @param keyMatrix 2D numerical key matrix.
 * @param options Optional configuration parameters.
 * @returns Deeply frozen decrypted numerical vector.
 */
export function decryptModularMatrixMultiplication(
  input: readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): readonly number[];
/**
 * Polymorphic overload for string or numerical vector.
 */
export function decryptModularMatrixMultiplication(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[];
export function decryptModularMatrixMultiplication(
  input: string | readonly number[],
  keyMatrix: Matrix2D,
  options?: HillCipherOptions
): string | readonly number[] {
  const cipher = new HillCipher(keyMatrix, options);
  if (typeof input === "string") {
    return cipher.decrypt(input);
  }
  return cipher.decryptVector(input);
}
