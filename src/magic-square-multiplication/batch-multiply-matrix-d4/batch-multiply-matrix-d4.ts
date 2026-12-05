import {
  decryptMatrixByMagicSquare,
  STANDARD_HEBREW_ALPHABET_22,
} from "../decrypt-matrix-by-magic-square/index.ts";
import { generateD4MagicMatrices } from "../generate-d4-magic-matrices/index.ts";
import type {
  BatchMultiplyMatrixD4Params,
  BatchMultiplyMatrixD4Result,
  D4DecryptedMatrix,
  D4MagicSquareEntry,
  Matrix2D,
} from "./batch-multiply-matrix-d4.types.ts";

/**
 * Canonical Revelation Line 2 Hebrew index matrix H:
 * Mod 22 consonant alphabet indices (Alef=0 ... Tav=21).
 * Row 0: [Pe-sofit (16), Zayin (6), Tav (21), Nun (13)]
 * Row 1: [Pe-sofit (16), Mem (12), Alef (0), Zayin (6)]
 * Row 2: [Mem (12), Alef (0), Pe (16), Mem (12)]
 * Row 3: [Mem (12), Resh (19), Nun (13), Pe-sofit (16)]
 */
export const DEFAULT_MESSAGE_INDEX_MATRIX: Matrix2D<number> = Object.freeze([
  Object.freeze([16, 6, 21, 13]),
  Object.freeze([16, 12, 0, 6]),
  Object.freeze([12, 0, 16, 12]),
  Object.freeze([12, 19, 13, 16]),
]);

/**
 * Helper to ensure a 2D matrix structure and its rows are completely frozen.
 */
function freezeMatrix<T>(matrix: Matrix2D<T>): Matrix2D<T> {
  const isOuterFrozen = Object.isFrozen(matrix);
  const areRowsFrozen = matrix.every((r) => Object.isFrozen(r));
  if (isOuterFrozen && areRowsFrozen) {
    return matrix;
  }
  return Object.freeze(
    matrix.map((row) => (Object.isFrozen(row) ? row : Object.freeze([...row])))
  );
}

/**
 * Pure, side-effect-free Batch D_4 Dihedral Matrix Decryption Operator:
 * Executes the full batch of 16 directional modular multiplications across all 8 planar
 * symmetries of the D_4 dihedral group:
 * - 8 Left-multiplications:  C_left  ≡ (K_sym · M) mod m
 * - 8 Right-multiplications: C_right ≡ (M · K_sym) mod m
 *
 * Mathematical Invariants:
 * - Non-Commutative Asymmetry: Left and right products produce distinct message spaces.
 * - Distinctness: All 16 transformed grids are mutually distinct for standard keys.
 * - Deep Immutability: Returns completely frozen structures with zero side-effects.
 *
 * @param params Optional configuration parameters for message matrix, magic square type, custom keys, modulus, alphabet.
 * @returns Deeply frozen BatchMultiplyMatrixD4Result with 8 left, 8 right, 16 total matrices, and dictionary map.
 * @throws Error if modulus is non-positive, non-integer, or non-finite.
 * @throws Error if alphabet length is less than modulus.
 * @throws Error if magicSquareType is unsupported.
 * @throws Error if messageMatrix is empty, ragged, contains non-finite numbers, or has incompatible dimensions.
 * @throws Error if customKeyMatrices is empty or has mismatched dimensions.
 */
export function batchMultiplyMatrixD4(
  params?: BatchMultiplyMatrixD4Params
): BatchMultiplyMatrixD4Result {
  // 1. Validate magicSquareType if provided
  const magicSquareType = params?.magicSquareType ?? "harmonic-33";
  if (magicSquareType !== "harmonic-33" && magicSquareType !== "jupiter-34") {
    throw new Error(
      `Unsupported or invalid magicSquareType: "${String(
        magicSquareType
      )}". Supported types are "harmonic-33" and "jupiter-34".`
    );
  }

  // 2. Validate modulus
  const modulus = params?.modulus ?? 22;
  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus <= 0
  ) {
    throw new Error(
      `Invalid modulus: modulus must be a positive finite integer, received ${modulus}.`
    );
  }

  // 3. Validate alphabet
  const alphabet = params?.alphabet ?? STANDARD_HEBREW_ALPHABET_22;
  if (!Array.isArray(alphabet) || alphabet.length < modulus) {
    const actualLen = Array.isArray(alphabet) ? alphabet.length : 0;
    throw new Error(
      `Invalid alphabet: alphabet length (${actualLen}) must be greater than or equal to modulus (${modulus}).`
    );
  }

  // 4. Validate messageMatrix
  const rawMessageMatrix =
    params?.messageMatrix ?? DEFAULT_MESSAGE_INDEX_MATRIX;

  if (
    !Array.isArray(rawMessageMatrix) ||
    rawMessageMatrix.length === 0 ||
    !Array.isArray(rawMessageMatrix[0]) ||
    rawMessageMatrix[0].length === 0
  ) {
    throw new Error(
      "Invalid messageMatrix: messageMatrix cannot be empty or have empty rows. Matrix dimension invalid."
    );
  }

  const msgRows = rawMessageMatrix.length;
  const msgCols = rawMessageMatrix[0].length;

  for (let r = 0; r < msgRows; r++) {
    const row = rawMessageMatrix[r];
    if (!Array.isArray(row) || row.length !== msgCols) {
      const actualCols = Array.isArray(row) ? row.length : 0;
      throw new Error(
        `Invalid messageMatrix: ragged row length at row ${r} (expected ${msgCols}, got ${actualCols}). Matrix is ragged or irregular, dimension mismatch.`
      );
    }
    for (let c = 0; c < msgCols; c++) {
      const val = row[c];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        Number.isNaN(val)
      ) {
        throw new Error(
          `Invalid messageMatrix element at (${r}, ${c}): ${val}. All elements must be finite numbers (no NaN or Infinity).`
        );
      }
    }
  }

  if (msgRows !== msgCols) {
    throw new Error(
      `Invalid messageMatrix dimension: matrix must be square (received ${msgRows}x${msgCols}). Square matrix required, dimension mismatch.`
    );
  }

  // Defensive clone to prevent caller mutation leakage
  const messageMatrix: Matrix2D<number> = Object.freeze(
    rawMessageMatrix.map((row) => Object.freeze([...row]))
  );

  // 5. Determine key entries (customKeyMatrices or generateD4MagicMatrices)
  let entries: readonly D4MagicSquareEntry[];

  if (params?.customKeyMatrices !== undefined) {
    if (
      !Array.isArray(params.customKeyMatrices) ||
      params.customKeyMatrices.length === 0
    ) {
      throw new Error(
        "Invalid customKeyMatrices: customKeyMatrices cannot be empty."
      );
    }

    for (let i = 0; i < params.customKeyMatrices.length; i++) {
      const entry = params.customKeyMatrices[i];
      if (
        !entry ||
        !Array.isArray(entry.matrix) ||
        entry.matrix.length === 0 ||
        !Array.isArray(entry.matrix[0]) ||
        entry.matrix[0].length === 0
      ) {
        throw new Error(
          `Invalid customKeyMatrices: entry at index ${i} has empty or invalid matrix dimension.`
        );
      }

      const kRows = entry.matrix.length;
      const kCols = entry.matrix[0].length;

      if (kRows !== msgRows || kCols !== msgCols) {
        throw new Error(
          `Invalid customKeyMatrices: entry "${entry.symmetry}" matrix dimensions (${kRows}x${kCols}) mismatch messageMatrix dimensions (${msgRows}x${msgCols}). Matrix dimension mismatch.`
        );
      }

      for (let r = 0; r < kRows; r++) {
        const row = entry.matrix[r];
        if (!Array.isArray(row) || row.length !== kCols) {
          throw new Error(
            `Invalid customKeyMatrices: entry "${entry.symmetry}" row ${r} is ragged. Dimension mismatch.`
          );
        }
        for (let c = 0; c < kCols; c++) {
          const val = row[c];
          if (
            typeof val !== "number" ||
            !Number.isFinite(val) ||
            Number.isNaN(val)
          ) {
            throw new Error(
              `Invalid customKeyMatrices: entry "${entry.symmetry}" contains invalid non-finite value at (${r}, ${c}): ${val}.`
            );
          }
        }
      }
    }

    entries = params.customKeyMatrices;
  } else {
    const generated = generateD4MagicMatrices({ type: magicSquareType });
    const keyDim = generated.baseMatrix.length;
    if (msgRows !== keyDim || msgCols !== keyDim) {
      throw new Error(
        `Matrix dimension mismatch: messageMatrix dimensions (${msgRows}x${msgCols}) are incompatible with key matrix dimensions (${keyDim}x${keyDim}).`
      );
    }
    entries = generated.entries;
  }

  // 6. Execute batch modular multiplications
  const leftMatrices: D4DecryptedMatrix[] = [];
  const rightMatrices: D4DecryptedMatrix[] = [];

  for (const entry of entries) {
    const keyMatrix = freezeMatrix(entry.matrix);

    // Left multiplication: (K · M) mod m
    const leftRes = decryptMatrixByMagicSquare({
      messageMatrix,
      magicSquare: keyMatrix,
      modulus,
      direction: "left",
      alphabet,
    });

    const leftDecrypted: D4DecryptedMatrix = Object.freeze({
      id: `left-${entry.symmetry}`,
      symmetry: entry.symmetry,
      direction: "left",
      keyMatrix,
      indexMatrix: leftRes.indexMatrix,
      characterMatrix: leftRes.characterMatrix,
      modulus,
    });
    leftMatrices.push(leftDecrypted);

    // Right multiplication: (M · K) mod m
    const rightRes = decryptMatrixByMagicSquare({
      messageMatrix,
      magicSquare: keyMatrix,
      modulus,
      direction: "right",
      alphabet,
    });

    const rightDecrypted: D4DecryptedMatrix = Object.freeze({
      id: `right-${entry.symmetry}`,
      symmetry: entry.symmetry,
      direction: "right",
      keyMatrix,
      indexMatrix: rightRes.indexMatrix,
      characterMatrix: rightRes.characterMatrix,
      modulus,
    });
    rightMatrices.push(rightDecrypted);
  }

  const frozenLeftMatrices = Object.freeze(leftMatrices);
  const frozenRightMatrices = Object.freeze(rightMatrices);
  const allMatrices = Object.freeze([...leftMatrices, ...rightMatrices]);

  const matrixMap: Record<string, D4DecryptedMatrix> = {};
  for (const m of allMatrices) {
    matrixMap[m.id] = m;
  }
  const frozenMatrixMap = Object.freeze(matrixMap);

  const uniqueHashes = new Set(
    allMatrices.map((m) => JSON.stringify(m.indexMatrix))
  );
  const areAll16Distinct = uniqueHashes.size === 16;

  return Object.freeze({
    leftMatrices: frozenLeftMatrices,
    rightMatrices: frozenRightMatrices,
    allMatrices,
    matrixMap: frozenMatrixMap,
    areAll16Distinct,
    modulus,
  });
}
