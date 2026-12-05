/**
 * @file transposition.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Transposition
 * & Geometric Matrix Rearrangements (Paradigm 7).
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

const PositiveInt = Schema.Int.pipe(Schema.positive());

const EvenPositiveInt = Schema.Int.pipe(
  Schema.positive(),
  Schema.filter((n) => n % 2 === 0, {
    message: () => "Grid size must be an even integer >= 2",
  })
);

/**
 * Effect schema for Cylinder Helical Transposition (Spartan Scytale).
 */
export const CylinderHelicalConfigSchema = Schema.Struct({
  diameter: PositiveInt,
  modulus: Schema.optional(PositiveInt),
});

export type CylinderHelicalConfigInput = Schema.Schema.Type<typeof CylinderHelicalConfigSchema>;

/**
 * Effect schema for Columnar Matrix Permutation.
 */
export const ColumnarMatrixConfigSchema = Schema.Struct({
  key: Schema.NonEmptyArray(Schema.Int),
  padNulls: Schema.optional(Schema.Boolean),
  nullValue: Schema.optional(Schema.Int),
  modulus: Schema.optional(PositiveInt),
});

export type ColumnarMatrixConfigInput = Schema.Schema.Type<typeof ColumnarMatrixConfigSchema>;

/**
 * Effect schema for Turning Grille Mask Rotation (Cardan Grille).
 */
export const TurningGrilleConfigSchema = Schema.Struct({
  size: EvenPositiveInt,
  apertures: Schema.NonEmptyArray(Schema.Tuple(Schema.NonNegativeInt, Schema.NonNegativeInt)),
  padNulls: Schema.optional(Schema.Boolean),
  nullValue: Schema.optional(Schema.Int),
  modulus: Schema.optional(PositiveInt),
});

export type TurningGrilleConfigInput = Schema.Schema.Type<typeof TurningGrilleConfigSchema>;
