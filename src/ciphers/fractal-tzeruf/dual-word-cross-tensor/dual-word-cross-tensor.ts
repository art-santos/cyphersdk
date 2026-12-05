/**
 * @file dual-word-cross-tensor.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/dual-word-cross-tensor
 * @description
 * Pure functional, deterministic implementation of the Dual-Word Cross-Tensor Generator Quad,
 * operating at Step 38d of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Constructs a 2D cross-tensor matrix canvas $M \in (\mathbb{Z}/22\mathbb{Z})^{R \times C}$
 * from two independent linguistic streams or consonant vectors $W_1 = (a_0, \dots, a_{R-1})$
 * and $W_2 = (b_0, \dots, b_{C-1})$.
 *
 * Outer-Product Tensor Formulas:
 * For each coordinate cell $(i, j)$ where $i \in [0..R-1]$ and $j \in [0..C-1]$:
 * - Addition: $M_{i,j} = ((a_i + b_j) \pmod{22} + 22) \pmod{22}$
 * - Subtraction: $M_{i,j} = ((a_i - b_j) \pmod{22} + 22) \pmod{22}$
 * - Multiplication: $M_{i,j} = ((a_i \cdot b_j) \pmod{22} + 22) \pmod{22}$
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Preservation Guarantees:
 * Every resulting cell is guaranteed to be a strictly non-negative integer residue
 * in the range $[0..21]$. Subtraction results are safely shifted to prevent negative modulo artifacts.
 *
 * Symmetries:
 * For symmetric operators (addition and multiplication), if $W_1 = W_2$, the generated
 * matrix satisfies transpose invariance: $M = M^T$.
 *
 * Complexity:
 * - Time Complexity: $O(R \times C)$ where $R = |W_1|$ and $C = |W_2|$.
 * - Space Complexity: $O(R \times C)$ deeply frozen 2D matrix allocation.
 */

import {
  MatrixDimensionError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";
import { STANDARD_HEBREW_ALPHABET_22 } from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import type {
  MatrixOperator,
  DualWordMatrixOptions,
  DualWordMatrixResult,
  GenerateDualWordMatrixFn,
} from "./dual-word-cross-tensor.types.ts";

/**
 * Coordinate final letter (sofit) consolidation map to base alphabet ordinals.
 */
const SOFIT_TO_BASE_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10, // final Kaf -> Kaf (10)
  "ם": 12, // final Mem -> Mem (12)
  "ן": 13, // final Nun -> Nun (13)
  "ף": 16, // final Pe -> Pe (16)
  "ץ": 17, // final Tsadi -> Tsadi (17)
});

/**
 * Euclidean non-negative modulo reduction for Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param n Integer value.
 * @returns Non-negative residue in $[0..21]$.
 */
function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Parses and normalizes an input word (string or number array) into a 0-indexed consonant vector.
 *
 * @param input Hebrew string or array of numerical ordinals.
 * @param alphabet Alphabet array mapping ordinals to character glyphs.
 * @returns Array of integer residues in $[0..21]$.
 * @throws {UnmappedNumberError} If a character or number cannot be mapped.
 */
function parseWordVector(
  input: readonly number[] | string,
  alphabet: readonly string[]
): number[] {
  const result: number[] = [];

  if (typeof input === "string") {
    for (let i = 0; i < input.length; i++) {
      const char = input[i] ?? "";
      const stdIndex = alphabet.indexOf(char);
      if (stdIndex >= 0) {
        result.push(stdIndex);
      } else {
        const sofitIndex = SOFIT_TO_BASE_ORDINAL_MAP[char];
        if (sofitIndex !== undefined) {
          result.push(sofitIndex);
        } else {
          throw new UnmappedNumberError({
            message: `Unmapped character "${char}" not found in Hebrew alphabet`,
            value: -1,
            alphabetName: "Hebrew",
          });
        }
      }
    }
  } else if (Array.isArray(input)) {
    for (let i = 0; i < input.length; i++) {
      const item: unknown = input[i];
      if (
        typeof item !== "number" ||
        !Number.isFinite(item) ||
        !Number.isInteger(item)
      ) {
        throw new UnmappedNumberError({
          message: `Invalid letter ordinal in input vector: expected finite integer, received ${String(item)}`,
          value: typeof item === "number" && !Number.isNaN(item) ? Math.trunc(item) : 0,
          alphabetName: "Hebrew",
        });
      }
      result.push(safeMod22(item));
    }
  } else {
    throw new UnmappedNumberError({
      message: `Invalid input: expected string or number[], received ${typeof input}`,
      value: -1,
      alphabetName: "Hebrew",
    });
  }

  return result;
}

/**
 * Immutable implementation of the DualWordMatrixResult interface.
 */
class DualWordMatrixResultImpl implements DualWordMatrixResult {
  readonly word1: readonly number[];
  readonly word2: readonly number[];
  readonly dimensions: { readonly rows: number; readonly cols: number };
  readonly matrix: readonly (readonly number[])[];
  readonly operator: MatrixOperator;
  readonly grandSum: number;

  constructor(
    word1: readonly number[],
    word2: readonly number[],
    dimensions: { readonly rows: number; readonly cols: number },
    matrix: readonly (readonly number[])[],
    operator: MatrixOperator,
    grandSum: number
  ) {
    this.word1 = word1;
    this.word2 = word2;
    this.dimensions = dimensions;
    this.matrix = matrix;
    this.operator = operator;
    this.grandSum = grandSum;
    Object.freeze(this);
  }

  toString(): string {
    return `DualWordMatrix(${this.dimensions.rows}x${this.dimensions.cols}, operator=${this.operator}, grandSum=${this.grandSum})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      word1: [...this.word1],
      word2: [...this.word2],
      dimensions: {
        rows: this.dimensions.rows,
        cols: this.dimensions.cols,
      },
      matrix: this.matrix.map((row) => [...row]),
      operator: this.operator,
      grandSum: this.grandSum,
    };
  }
}

/**
 * Generates a 2D cross-tensor matrix canvas in Ring $\mathbb{Z}/22\mathbb{Z}$
 * from two independent Hebrew consonant vectors or word streams.
 *
 * Outer-Product Tensor Formulas:
 * For each coordinate cell $(i, j)$ where $i \in [0..R-1]$ and $j \in [0..C-1]$:
 * - `"add"`: $M_{i,j} = ((a_i + b_j) \pmod{22} + 22) \pmod{22}$
 * - `"subtract"`: $M_{i,j} = ((a_i - b_j) \pmod{22} + 22) \pmod{22}$
 * - `"multiply"`: $M_{i,j} = ((a_i \cdot b_j) \pmod{22} + 22) \pmod{22}$
 *
 * Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Preservation:
 * Modular residues in $\mathbb{Z}/22\mathbb{Z}$ are strictly non-negative integers in $[0..21]$.
 *
 * Complexity:
 * - Time Complexity: $O(R \times C)$ where $R = |W_1|$ and $C = |W_2|$.
 * - Space Complexity: $O(R \times C)$ deeply frozen 2D matrix allocation.
 *
 * @param word1 First input word as string or 0-indexed consonant vector (rows).
 * @param word2 Second input word as string or 0-indexed consonant vector (columns).
 * @param options Configuration options specifying operator (`"add" | "subtract" | "multiply"`) and alphabet.
 * @returns Deeply frozen DualWordMatrixResult.
 * @throws {MatrixDimensionError} If either word1 or word2 is empty.
 * @throws {UnmappedNumberError} If input characters or numbers cannot be mapped.
 *
 * @example
 * ```typescript
 * import { generateDualWordMatrix } from "@geometry/matrix-sdk";
 *
 * const matrix3x3 = generateDualWordMatrix("אמת", "חסד", { operator: "add" });
 * console.log(matrix3x3.dimensions); // { rows: 3, cols: 3 }
 * console.log(matrix3x3.matrix);     // [[7, 14, 3], [19, 4, 15], [6, 13, 2]]
 * console.log(matrix3x3.grandSum);   // 83
 * console.log(matrix3x3.toString()); // "DualWordMatrix(3x3, operator=add, grandSum=83)"
 * ```
 */
export const generateDualWordMatrix: GenerateDualWordMatrixFn = (
  word1: readonly number[] | string,
  word2: readonly number[] | string,
  options?: DualWordMatrixOptions
): DualWordMatrixResult => {
  const alphabet = options?.alphabet ?? STANDARD_HEBREW_ALPHABET_22;
  const operator: MatrixOperator = options?.operator ?? "add";

  const parsedW1 = parseWordVector(word1, alphabet);
  const parsedW2 = parseWordVector(word2, alphabet);

  if (parsedW1.length === 0 || parsedW2.length === 0) {
    throw new MatrixDimensionError({
      message: `Dual word cross tensor requires non-empty inputs: word1 length=${parsedW1.length}, word2 length=${parsedW2.length}`,
      actualRows: parsedW1.length,
      actualCols: parsedW2.length,
      expectedRows: 1,
      expectedCols: 1,
    });
  }

  const rows = parsedW1.length;
  const cols = parsedW2.length;
  const matrixRows: number[][] = [];
  let grandSum = 0;

  for (let i = 0; i < rows; i++) {
    const a_i = parsedW1[i] ?? 0;
    const row: number[] = [];
    for (let j = 0; j < cols; j++) {
      const b_j = parsedW2[j] ?? 0;
      let val: number;
      switch (operator) {
        case "subtract":
          val = safeMod22(a_i - b_j);
          break;
        case "multiply":
          val = safeMod22(a_i * b_j);
          break;
        case "add":
        default:
          val = safeMod22(a_i + b_j);
          break;
      }
      row.push(val);
      grandSum += val;
    }
    matrixRows.push(row);
  }

  const frozenMatrix = Object.freeze(
    matrixRows.map((row) => Object.freeze([...row]))
  );
  const frozenW1 = Object.freeze([...parsedW1]);
  const frozenW2 = Object.freeze([...parsedW2]);
  const frozenDimensions = Object.freeze({ rows, cols });

  return new DualWordMatrixResultImpl(
    frozenW1,
    frozenW2,
    frozenDimensions,
    frozenMatrix,
    operator,
    grandSum
  );
};

/**
 * Functional component alias for `generateDualWordMatrix`.
 */
export const dualWordCrossTensor = generateDualWordMatrix;
