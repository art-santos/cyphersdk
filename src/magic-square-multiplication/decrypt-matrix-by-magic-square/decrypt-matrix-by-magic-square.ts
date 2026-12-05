import type {
  DecryptMatrixByMagicSquareParams,
  DecryptMatrixByMagicSquareResult,
  DecryptDirection,
} from "./decrypt-matrix-by-magic-square.types.ts";
import { STANDARD_HEBREW_ALPHABET_22 } from "./decrypt-matrix-by-magic-square.types.ts";
import { multiplyMatrixModular } from "../multiply-matrix-modular/index.ts";

/**
 * Pure, side-effect-free Decrypt Matrix by Magic Square operator:
 * Computes modular linear multiplication between a magic square key matrix and
 * a message matrix over the residue ring ℤ/mℤ, and maps the resulting numerical
 * indices to characters from an alphabet.
 *
 * Direction:
 * - "left":  C ≡ (S · M) mod m
 * - "right": C ≡ (M · S) mod m
 *
 * Mathematical Invariants:
 * - Closure: Every element indexMatrix[r][c] is in [0, modulus - 1].
 * - Bijective Character Mapping: characterMatrix[r][c] = alphabet[indexMatrix[r][c]].
 * - Non-Commutative Asymmetry: (S · M) mod m !== (M · S) mod m in general.
 * - Deep Immutability: All returned matrices, rows, and object structures are frozen.
 *
 * @param params Decryption parameters including messageMatrix, magicSquare, modulus, direction, alphabet.
 * @returns Deeply frozen DecryptMatrixByMagicSquareResult containing indexMatrix, characterMatrix, modulus, direction.
 * @throws Error if modulus is non-positive, non-integer, or non-finite.
 * @throws Error if alphabet length is less than modulus.
 * @throws Error if messageMatrix or magicSquare is empty or ragged.
 * @throws Error if matrix inner dimensions mismatch.
 */
export function decryptMatrixByMagicSquare(
  params: DecryptMatrixByMagicSquareParams
): DecryptMatrixByMagicSquareResult {
  const { messageMatrix, magicSquare, modulus } = params;

  if (
    typeof modulus !== "number" ||
    !Number.isFinite(modulus) ||
    !Number.isInteger(modulus) ||
    modulus <= 0
  ) {
    throw new Error(
      `Invalid modulus: modulus must be a finite integer strictly greater than 0, received ${modulus}.`
    );
  }

  const alphabet = params.alphabet ?? STANDARD_HEBREW_ALPHABET_22;
  if (!Array.isArray(alphabet) || alphabet.length < modulus) {
    const actualLen = alphabet ? alphabet.length : 0;
    throw new Error(
      `Invalid alphabet: alphabet length (${actualLen}) must be greater than or equal to modulus (${modulus}).`
    );
  }

  const direction: DecryptDirection = params.direction ?? "left";
  if (direction !== "left" && direction !== "right") {
    throw new Error(
      `Invalid direction: expected 'left' or 'right', received '${direction}'.`
    );
  }

  if (
    !Array.isArray(messageMatrix) ||
    messageMatrix.length === 0 ||
    !Array.isArray(messageMatrix[0]) ||
    messageMatrix[0].length === 0
  ) {
    throw new Error("messageMatrix must be a non-empty 2D matrix.");
  }

  if (
    !Array.isArray(magicSquare) ||
    magicSquare.length === 0 ||
    !Array.isArray(magicSquare[0]) ||
    magicSquare[0].length === 0
  ) {
    throw new Error("magicSquare must be a non-empty 2D matrix.");
  }

  const msgRows = messageMatrix.length;
  const msgCols = messageMatrix[0].length;
  for (let r = 0; r < msgRows; r++) {
    const row = messageMatrix[r];
    if (!Array.isArray(row) || row.length === 0 || row.length !== msgCols) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `messageMatrix is ragged or irregular: row ${r} has length ${actualCols}, expected ${msgCols}.`
      );
    }
  }

  const sqRows = magicSquare.length;
  const sqCols = magicSquare[0].length;
  for (let r = 0; r < sqRows; r++) {
    const row = magicSquare[r];
    if (!Array.isArray(row) || row.length === 0 || row.length !== sqCols) {
      const actualCols = row ? row.length : 0;
      throw new Error(
        `magicSquare is ragged or irregular: row ${r} has length ${actualCols}, expected ${sqCols}.`
      );
    }
  }

  if (direction === "left") {
    if (sqCols !== msgRows) {
      throw new Error(
        `Matrix dimension mismatch: magicSquare columns (${sqCols}) do not match messageMatrix rows (${msgRows}) for left multiplication.`
      );
    }
  } else {
    if (msgCols !== sqRows) {
      throw new Error(
        `Matrix dimension mismatch: messageMatrix columns (${msgCols}) do not match magicSquare rows (${sqRows}) for right multiplication.`
      );
    }
  }

  const productResult = multiplyMatrixModular({
    a: direction === "left" ? magicSquare : messageMatrix,
    b: direction === "left" ? messageMatrix : magicSquare,
    modulus,
  });

  const indexMatrix = productResult.matrix;

  const characterMatrix: (readonly string[])[] = [];
  for (let r = 0; r < indexMatrix.length; r++) {
    const row = indexMatrix[r]!;
    const charRow: string[] = new Array(row.length);
    for (let c = 0; c < row.length; c++) {
      charRow[c] = alphabet[row[c]!]!;
    }
    characterMatrix.push(Object.freeze(charRow));
  }

  return Object.freeze({
    indexMatrix,
    characterMatrix: Object.freeze(characterMatrix),
    modulus,
    direction,
  });
}

export { STANDARD_HEBREW_ALPHABET_22 } from "./decrypt-matrix-by-magic-square.types.ts";
