/**
 * @file d4-symmetries.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas defining data entering
 * and exiting the Magic Square Multiplication & D4 Symmetries boundary layer (TB-183).
 *
 * Rules: Zero business logic. Exports inferred TypeScript types. Zero suppressions.
 */

import { Schema } from "effect";

/**
 * Effect Schema for Dihedral group D_4 symmetry operations (order 8).
 */
export const D4SymmetryTypeSchema = Schema.Literal(
  "R0",
  "R90",
  "R180",
  "R270",
  "FV",
  "FH",
  "T",
  "FA"
);
export type D4SymmetryTypeDecoded = Schema.Schema.Type<typeof D4SymmetryTypeSchema>;

/**
 * Effect Schema for supported magic square archetypes.
 */
export const MagicSquareTypeSchema = Schema.Literal(
  "jupiter-34",
  "harmonic-33",
  "saturn-15"
);
export type MagicSquareTypeDecoded = Schema.Schema.Type<typeof MagicSquareTypeSchema>;

/**
 * Effect Schema for modular decryption direction.
 */
export const DecryptDirectionSchema = Schema.Literal("left", "right");
export type DecryptDirectionDecoded = Schema.Schema.Type<typeof DecryptDirectionSchema>;

/**
 * Effect Schema for 0-indexed Cartesian coordinate object { row, col }.
 */
export const MatrixCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
});
export type MatrixCoordinateDecoded = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Effect Schema for 2D numerical matrix.
 */
export const Matrix2DNumberSchema = Schema.Array(Schema.Array(Schema.Number));
export type Matrix2DNumberDecoded = Schema.Schema.Type<typeof Matrix2DNumberSchema>;

/**
 * Effect Schema for 2D string matrix.
 */
export const Matrix2DStringSchema = Schema.Array(Schema.Array(Schema.String));
export type Matrix2DStringDecoded = Schema.Schema.Type<typeof Matrix2DStringSchema>;

/**
 * Effect Schema for magic square generation parameters.
 */
export const GenerateMagicSquareMatrixParamsSchema = Schema.Struct({
  type: Schema.optional(MagicSquareTypeSchema),
});
export type GenerateMagicSquareMatrixParamsDecoded = Schema.Schema.Type<
  typeof GenerateMagicSquareMatrixParamsSchema
>;

/**
 * Effect Schema for magic square matrix result.
 */
export const MagicSquareMatrixResultSchema = Schema.Struct({
  matrix: Matrix2DNumberSchema,
  magicConstant: Schema.Number,
  grandTotal: Schema.Number,
  determinant: Schema.Number,
  isSingular: Schema.Boolean,
  isUnimodularMod23: Schema.Boolean,
  numberSet: Schema.Array(Schema.Number),
});
export type MagicSquareMatrixResultDecoded = Schema.Schema.Type<
  typeof MagicSquareMatrixResultSchema
>;

/**
 * Effect Schema for a single D_4 magic square symmetry entry.
 */
export const D4MagicSquareEntrySchema = Schema.Struct({
  symmetry: D4SymmetryTypeSchema,
  name: Schema.String,
  matrix: Matrix2DNumberSchema,
  magicConstant: Schema.Number,
  determinant: Schema.Number,
});
export type D4MagicSquareEntryDecoded = Schema.Schema.Type<
  typeof D4MagicSquareEntrySchema
>;

/**
 * Effect Schema for generating all 8 D_4 symmetry matrices.
 */
export const GenerateD4MagicMatricesParamsSchema = Schema.Struct({
  baseMatrix: Schema.optional(Matrix2DNumberSchema),
  type: Schema.optional(MagicSquareTypeSchema),
});
export type GenerateD4MagicMatricesParamsDecoded = Schema.Schema.Type<
  typeof GenerateD4MagicMatricesParamsSchema
>;

/**
 * Effect Schema for the complete D_4 symmetry orbit result.
 */
export const GenerateD4MagicMatricesResultSchema = Schema.Struct({
  baseMatrix: Matrix2DNumberSchema,
  magicConstant: Schema.Number,
  entries: Schema.Array(D4MagicSquareEntrySchema),
  symmetries: Schema.Record({
    key: D4SymmetryTypeSchema,
    value: D4MagicSquareEntrySchema,
  }),
  areAllDistinct: Schema.Boolean,
  isMagicConstantPreserved: Schema.Boolean,
});
export type GenerateD4MagicMatricesResultDecoded = Schema.Schema.Type<
  typeof GenerateD4MagicMatricesResultSchema
>;

/**
 * Effect Schema for modular matrix multiplication parameters.
 */
export const MultiplyMatrixModularParamsSchema = Schema.Struct({
  a: Matrix2DNumberSchema,
  b: Matrix2DNumberSchema,
  modulus: Schema.Number,
});
export type MultiplyMatrixModularParamsDecoded = Schema.Schema.Type<
  typeof MultiplyMatrixModularParamsSchema
>;

/**
 * Effect Schema for modular matrix multiplication result.
 */
export const MultiplyMatrixModularResultSchema = Schema.Struct({
  matrix: Matrix2DNumberSchema,
  modulus: Schema.Number,
  rows: Schema.Number,
  cols: Schema.Number,
});
export type MultiplyMatrixModularResultDecoded = Schema.Schema.Type<
  typeof MultiplyMatrixModularResultSchema
>;

/**
 * Effect Schema for decrypt matrix by magic square parameters.
 */
export const DecryptMatrixByMagicSquareParamsSchema = Schema.Struct({
  messageMatrix: Matrix2DNumberSchema,
  magicSquare: Matrix2DNumberSchema,
  modulus: Schema.Number,
  direction: Schema.optional(DecryptDirectionSchema),
  alphabet: Schema.optional(Schema.Array(Schema.String)),
});
export type DecryptMatrixByMagicSquareParamsDecoded = Schema.Schema.Type<
  typeof DecryptMatrixByMagicSquareParamsSchema
>;

/**
 * Effect Schema for decrypt matrix by magic square result.
 */
export const DecryptMatrixByMagicSquareResultSchema = Schema.Struct({
  indexMatrix: Matrix2DNumberSchema,
  characterMatrix: Matrix2DStringSchema,
  modulus: Schema.Number,
  direction: DecryptDirectionSchema,
});
export type DecryptMatrixByMagicSquareResultDecoded = Schema.Schema.Type<
  typeof DecryptMatrixByMagicSquareResultSchema
>;

/**
 * Effect Schema for monorepo algebraic invariant audit report.
 */
export const RingInvariantsReportSchema = Schema.Struct({
  grandTotal: Schema.Number,
  cornerSum: Schema.Number,
  mainDiagonalTrace: Schema.Number,
  antiDiagonalTrace: Schema.Number,
  isGrandTotalValid: Schema.Boolean,
  isCornerSumValid: Schema.Boolean,
  isMainDiagonalValid: Schema.Boolean,
  isAntiDiagonalValid: Schema.Boolean,
  isModuloPreserved: Schema.Boolean,
});
export type RingInvariantsReportDecoded = Schema.Schema.Type<
  typeof RingInvariantsReportSchema
>;
