/**
 * @file cylinder-helical-transposition.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/cylinder-helical-transposition
 * @description
 * Pure functional, deterministic implementation of the Cylinder Helical Transposition Quad
 * (Spartan Scytale), operating at Step 37 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundation:
 * - Scytale Transposition: Wraps character ribbon helically around a cylinder of diameter / circumference $d$.
 * - Longitudinal Writing: Message $P$ of length $N$ is placed row-by-row into an $R \times d$ grid ($R = \lceil N / d \rceil$).
 * - Helical Unwrapping: Transposed ciphertext is read column-by-column across the cylinder.
 * - Closed-Form Formula: When $N$ is a multiple of $d$, the $k$-th ciphertext character satisfies:
 *   $$c_k = p_{(k \cdot d) \pmod N + \lfloor (k \cdot d) / N \rfloor}$$
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: Arithmetic operations strictly apply safe modulo normalization:
 *   $$\text{safeMod}(n, 22) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";
import type {
  CylinderHelicalConfig,
  EncryptResult,
  DecryptResult,
  CylinderHelicalTranspositionInterface,
} from "./cylinder-helical-transposition.types.ts";

/**
 * Type guard validating if an unknown input matches the CylinderHelicalConfig record.
 *
 * @param value Candidate value to inspect.
 * @returns True if value conforms to CylinderHelicalConfig.
 */
function isConfigObject(value: unknown): value is CylinderHelicalConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "diameter" in value
  );
}

/**
 * Validates and extracts the cylinder diameter dimension parameter.
 *
 * Mathematical Invariants:
 * - Diameter $d$ must be a strictly positive integer ($d \in \mathbb{N}_{\ge 1}$).
 * - Non-integer or non-positive values violate cylinder geometry.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param diameter Candidate diameter parameter.
 * @returns Validated positive integer diameter.
 * @throws {MatrixDimensionError} If diameter is not an integer >= 1.
 */
function validateDiameter(diameter: unknown): number {
  if (
    typeof diameter !== "number" ||
    !Number.isFinite(diameter) ||
    !Number.isInteger(diameter) ||
    diameter < 1
  ) {
    throw new MatrixDimensionError({
      message: `Diameter must be an integer >= 1, received ${String(diameter)}`,
      expectedCols: 1,
      actualCols:
        typeof diameter === "number" && Number.isFinite(diameter)
          ? diameter
          : 0,
    });
  }
  return diameter;
}

/**
 * Validates and extracts the quotient ring modulus parameter.
 *
 * Mathematical Invariants:
 * - Modulus $m$ must be an integer $\ge 2$.
 * - Defaults to 22 (classical Hebrew alphabet cardinality).
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param modulus Candidate modulus parameter.
 * @returns Validated modulus integer >= 2.
 * @throws {InvalidModulusError} If modulus is not an integer >= 2.
 */
function validateModulus(modulus: unknown): number {
  if (modulus === undefined) {
    return 22;
  }
  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus < 2
  ) {
    throw new InvalidModulusError({
      message: `Modulus must be an integer >= 2, received ${String(modulus)}`,
      modulus:
        typeof modulus === "number" && Number.isFinite(modulus)
          ? modulus
          : 0,
    });
  }
  return modulus;
}

/**
 * Validates that an input numerical vector consists of valid finite integers.
 *
 * Mathematical Invariants:
 * - Input must be a valid array.
 * - Every element must be a finite integer.
 *
 * @param vector Candidate numerical array.
 * @param vectorName Descriptive name for error messages.
 * @throws {MatrixDimensionError} If input is not an array.
 * @throws {UnmappedNumberError} If any element is non-finite or non-integer.
 */
function validateVector(vector: unknown, vectorName: string): readonly number[] {
  if (!Array.isArray(vector)) {
    throw new MatrixDimensionError({
      message: `${vectorName} must be an array, received ${String(vector)}`,
      expectedRows: 1,
      actualRows: 0,
    });
  }
  for (let i = 0; i < vector.length; i++) {
    const val = vector[i];
    if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
      throw new UnmappedNumberError({
        message: `${vectorName} contains invalid element at index ${i}: ${String(val)}`,
        value: typeof val === "number" && Number.isFinite(val) ? val : 0,
        alphabetName: "Hebrew-Z22",
      });
    }
  }
  return vector;
}

/**
 * Cylinder Helical Transposition Quad (Spartan Scytale).
 *
 * Encapsulates deterministic geometric helical transposition where plaintext vectors
 * are wound around a baton of diameter/circumference $d$, packed row-by-row,
 * and unwrapped column-by-column.
 *
 * Roundtrip Algebraic Identity:
 * $$\text{decrypt}(\text{encrypt}(P)) \equiv P \quad \forall P \in (\mathbb{Z}/m\mathbb{Z})^N$$
 *
 * @example
 * ```typescript
 * import { CylinderHelicalTransposition } from "./cylinder-helical-transposition.ts";
 *
 * const cipher = new CylinderHelicalTransposition({ diameter: 3 });
 * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
 * const plaintext = cipher.decrypt(ciphertext);
 * console.log(plaintext); // [1, 13, 20, 12, 11, 4]
 * ```
 */
export class CylinderHelicalTransposition
  implements CylinderHelicalTranspositionInterface
{
  /**
   * Immutable snapshot of the resolved configuration.
   */
  readonly config: CylinderHelicalConfig;

  /**
   * Cylinder diameter / column count $d \ge 1$.
   */
  readonly diameter: number;

  /**
   * Alphabet quotient ring modulus $m \ge 2$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Instantiates a new CylinderHelicalTransposition cipher instance via configuration record.
   *
   * @param config Configuration options containing cylinder diameter and optional modulus.
   *
   * @example
   * ```typescript
   * const cipher = new CylinderHelicalTransposition({ diameter: 4, modulus: 22 });
   * ```
   */
  constructor(config: CylinderHelicalConfig);

  /**
   * Instantiates a new CylinderHelicalTransposition cipher instance via positional parameters.
   *
   * @param diameter Cylinder diameter / column count ($d \ge 1$).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   *
   * @example
   * ```typescript
   * const cipher = new CylinderHelicalTransposition(4, 22);
   * ```
   */
  constructor(diameter: number, modulus?: number);

  /**
   * Universal constructor implementation.
   *
   * @param configOrDiameter Configuration record or cylinder diameter.
   * @param maybeModulus Optional modulus if positional parameters are passed.
   */
  constructor(
    configOrDiameter: CylinderHelicalConfig | number,
    maybeModulus?: number
  ) {
    let rawDiameter: unknown;
    let rawModulus: unknown;

    if (isConfigObject(configOrDiameter)) {
      rawDiameter = configOrDiameter.diameter;
      rawModulus = configOrDiameter.modulus;
    } else if (typeof configOrDiameter === "number") {
      rawDiameter = configOrDiameter;
      rawModulus = maybeModulus;
    } else {
      throw new MatrixDimensionError({
        message: "Configuration must be an object with 'diameter' or a number",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const resolvedDiameter = validateDiameter(rawDiameter);
    const resolvedModulus = validateModulus(rawModulus);

    this.diameter = resolvedDiameter;
    this.modulus = resolvedModulus;
    this.config = Object.freeze({
      diameter: resolvedDiameter,
      modulus: resolvedModulus,
    });
  }

  /**
   * Static factory method to instantiate a new CylinderHelicalTransposition cipher from a config record.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated CylinderHelicalTransposition instance.
   *
   * @example
   * ```typescript
   * const cipher = CylinderHelicalTransposition.create({ diameter: 4 });
   * ```
   */
  static create(config: CylinderHelicalConfig): CylinderHelicalTransposition;

  /**
   * Static factory method to instantiate a new CylinderHelicalTransposition cipher via positional parameters.
   *
   * @param diameter Cylinder diameter ($d \ge 1$).
   * @param modulus Alphabet quotient ring modulus (defaults to 22).
   * @returns Newly instantiated CylinderHelicalTransposition instance.
   *
   * @example
   * ```typescript
   * const cipher = CylinderHelicalTransposition.create(4, 22);
   * ```
   */
  static create(
    diameter: number,
    modulus?: number
  ): CylinderHelicalTransposition;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrDiameter Configuration record or cylinder diameter.
   * @param maybeModulus Modulus if positional parameters are used.
   * @returns Newly instantiated CylinderHelicalTransposition instance.
   */
  static create(
    configOrDiameter: CylinderHelicalConfig | number,
    maybeModulus?: number
  ): CylinderHelicalTransposition {
    if (typeof configOrDiameter === "number") {
      return new CylinderHelicalTransposition(configOrDiameter, maybeModulus);
    }
    return new CylinderHelicalTransposition(configOrDiameter);
  }

  /**
   * Computes the canonical non-negative modular residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param n Input integer scalar.
   * @param m Ring modulus (defaults to 22).
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * CylinderHelicalTransposition.safeMod(-1, 22); // Returns 21
   * ```
   */
  static safeMod(n: number, m = 22): number {
    return ((n % m) + m) % m;
  }

  /**
   * Computes the canonical non-negative modular residue using this cipher's resolved modulus.
   *
   * @param n Input integer scalar.
   * @param m Optional modulus overriding the instance modulus.
   * @returns Canonical residue in $[0, m - 1]$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // Returns 21
   * ```
   */
  safeMod(n: number, m?: number): number {
    const mod = m ?? this.modulus;
    return ((n % mod) + mod) % mod;
  }

  /**
   * Encrypts a plaintext numerical vector into a transposed ciphertext vector.
   *
   * Algorithmic Steps:
   * 1. Validates input vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$ via `safeMod`.
   * 2. Computes matrix dimensions: $cols = d$, $rows = \lceil N / d \rceil$.
   * 3. Calculates remainder $rem = N \pmod d$ to accommodate irregular final row cells.
   * 4. Column $c \in [0, d-1]$ contains $rows$ items if $c < rem$ (or if $rem = 0$), else $rows - 1$ items.
   * 5. Reads out elements column-by-column. When $N$ is divisible by $d$, this satisfies
   *    $c_k = p_{(k \cdot d) \pmod N + \lfloor (k \cdot d) / N \rfloor}$.
   * 6. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated ciphertext array.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of transposed ciphertext scalars.
   * @throws {MatrixDimensionError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    validateVector(plaintext, "plaintext");

    const N = plaintext.length;
    if (N === 0) {
      return Object.freeze([]);
    }
    if (N === 1) {
      return Object.freeze([this.safeMod(plaintext[0]!)]);
    }

    const d = this.diameter;
    const rows = Math.ceil(N / d);
    const rem = N % d;

    const result = new Array<number>(N);
    let outIdx = 0;

    for (let col = 0; col < d; col++) {
      const colLen = rem === 0 || col < rem ? rows : rows - 1;
      for (let row = 0; row < colLen; row++) {
        const plainIdx = row * d + col;
        result[outIdx++] = this.safeMod(plaintext[plainIdx]!);
      }
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a transposed ciphertext numerical vector back into the original plaintext vector.
   *
   * Inversion Steps:
   * 1. Validates ciphertext vector and normalizes elements into $\mathbb{Z}/m\mathbb{Z}$.
   * 2. Computes matrix dimensions: $cols = d$, $rows = \lceil N / d \rceil$.
   * 3. Calculates column boundary offsets in the incoming column-major ciphertext stream.
   * 4. Reconstructs plaintext in row-major order: cell $(row, col)$ is located at
   *    ciphertext index $\text{colOffset}[col] + row$.
   * 5. Returns deeply frozen immutable array.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated plaintext array.
   *
   * @param ciphertext Immutable numerical array of transposed ciphertext scalars.
   * @returns Deeply frozen immutable array of recovered plaintext scalars.
   * @throws {MatrixDimensionError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    validateVector(ciphertext, "ciphertext");

    const N = ciphertext.length;
    if (N === 0) {
      return Object.freeze([]);
    }
    if (N === 1) {
      return Object.freeze([this.safeMod(ciphertext[0]!)]);
    }

    const d = this.diameter;
    const rows = Math.ceil(N / d);
    const rem = N % d;

    // Calculate column starting offsets in the ciphertext array
    const colStarts = new Array<number>(d);
    const colLengths = new Array<number>(d);
    let currentOffset = 0;

    for (let col = 0; col < d; col++) {
      const colLen = rem === 0 || col < rem ? rows : rows - 1;
      colStarts[col] = currentOffset;
      colLengths[col] = colLen;
      currentOffset += colLen;
    }

    const result = new Array<number>(N);
    let plainIdx = 0;

    // Read out in row-major order
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < d; col++) {
        if (row < colLengths[col]!) {
          const cipherIdx = colStarts[col]! + row;
          result[plainIdx++] = this.safeMod(ciphertext[cipherIdx]!);
        }
      }
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform(plaintext).map(v => v % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   *
   * @example
   * ```typescript
   * const { ciphertext } = cipher.encryptDetailed([1, 2, 3]);
   * ```
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Transposed ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([1, 2, 3]);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves a column position index with support for negative index offsets.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Column index (negative indices count backwards from diameter).
   * @returns Column index in $[0, diameter - 1]$ or undefined if out of range.
   *
   * @example
   * ```typescript
   * cipher.at(0);  // 0
   * cipher.at(-1); // diameter - 1
   * ```
   */
  at(index: number): number | undefined {
    const len = this.diameter;
    const resolved = index < 0 ? len + index : index;
    if (resolved < 0 || resolved >= len) {
      return undefined;
    }
    return resolved;
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "CylinderHelicalTransposition(diameter=4, modulus=22)".
   */
  toString(): string {
    return `CylinderHelicalTransposition(diameter=${this.diameter}, modulus=${this.modulus})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing diameter and modulus.
   */
  toJSON(): Record<string, unknown> {
    return {
      diameter: this.diameter,
      modulus: this.modulus,
    };
  }

  /**
   * Generates a multi-line ASCII diagnostic table of the cylinder transposition matrix.
   *
   * @param vector Optional vector to display packed into cylinder rows and columns.
   * @returns Formatted multi-line ASCII string.
   */
  toDebugTable(vector?: readonly number[]): string {
    const d = this.diameter;
    const lines: string[] = [
      `CylinderHelicalTransposition (diameter=${d}, modulus=${this.modulus})`,
    ];

    if (!vector || vector.length === 0) {
      lines.push(`Columns: ${d}`);
      lines.push("No vector provided for matrix layout rendering.");
      return lines.join("\n");
    }

    const N = vector.length;
    const rows = Math.ceil(N / d);

    // Build header row
    const headerCols = ["Row \\ Col"];
    for (let c = 0; c < d; c++) {
      headerCols.push(`Col ${c}`.padStart(6, " "));
    }
    lines.push(headerCols.join(" | "));
    lines.push("-".repeat(lines[lines.length - 1]!.length));

    // Build grid rows
    for (let r = 0; r < rows; r++) {
      const rowCols = [`Row ${r}`.padEnd(9, " ")];
      for (let c = 0; c < d; c++) {
        const idx = r * d + c;
        if (idx < N) {
          rowCols.push(String(vector[idx]).padStart(6, " "));
        } else {
          rowCols.push("  -   ");
        }
      }
      lines.push(rowCols.join(" | "));
    }

    return lines.join("\n");
  }

  /**
   * Native iterator yielding column offsets $[0, 1, \dots, diameter - 1]$.
   *
   * @returns Generator yielding column offset numbers.
   */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < this.diameter; i++) {
      yield i;
    }
  }
}
