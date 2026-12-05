/**
 * @file rotor-machine.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for Mechanical
 * Rotor, Pin-Wheel & Stepping Machines (Paradigm 5).
 *
 * Rules: Zero business logic. Exports inferred TypeScript types.
 */

import { Schema } from "effect";

const PositiveInt = Schema.Int.pipe(Schema.positive());

/**
 * Effect schema for Spindle Disks Permutation configuration.
 */
export const SpindleDisksPermutationConfigSchema = Schema.Struct({
  disks: Schema.NonEmptyArray(Schema.Array(Schema.NonNegativeInt)),
  diskOrder: Schema.NonEmptyArray(Schema.NonNegativeInt),
  offset: Schema.Int,
  alphabetSize: Schema.optional(PositiveInt),
});

export type SpindleDisksPermutationConfigInput = Schema.Schema.Type<typeof SpindleDisksPermutationConfigSchema>;

/**
 * Effect schema for Pin Wheel definition in Hagelin pin-wheel bank.
 */
export const PinWheelDefinitionSchema = Schema.Struct({
  size: PositiveInt,
  activePins: Schema.Array(Schema.Boolean),
  initialPosition: Schema.optional(Schema.NonNegativeInt),
});

export type PinWheelDefinitionInput = Schema.Schema.Type<typeof PinWheelDefinitionSchema>;

/**
 * Effect schema for Drum Bar definition in Hagelin drum.
 */
export const DrumBarDefinitionSchema = Schema.Struct({
  lugs: Schema.Array(Schema.NonNegativeInt),
});

export type DrumBarDefinitionInput = Schema.Schema.Type<typeof DrumBarDefinitionSchema>;

/**
 * Effect schema for Cam Lug Pin Wheels configuration.
 */
export const CamLugPinWheelsConfigSchema = Schema.Struct({
  wheels: Schema.NonEmptyArray(PinWheelDefinitionSchema),
  bars: Schema.NonEmptyArray(DrumBarDefinitionSchema),
  alphabetSize: Schema.optional(PositiveInt),
});

export type CamLugPinWheelsConfigInput = Schema.Schema.Type<typeof CamLugPinWheelsConfigSchema>;

/**
 * Effect schema for Rotor Wiring specification.
 */
export const RotorWiringSchema = Schema.Struct({
  forward: Schema.Array(Schema.NonNegativeInt),
  turnoverNotches: Schema.Array(Schema.NonNegativeInt),
});

export type RotorWiringInput = Schema.Schema.Type<typeof RotorWiringSchema>;

/**
 * Effect schema for Multi-Wheel Rotation (Enigma) configuration.
 */
export const MultiWheelRotationConfigSchema = Schema.Struct({
  rotors: Schema.NonEmptyArray(RotorWiringSchema),
  initialPositions: Schema.Array(Schema.NonNegativeInt),
  reflector: Schema.Array(Schema.NonNegativeInt),
  plugboard: Schema.optional(Schema.Array(Schema.Array(Schema.NonNegativeInt))),
  ringSettings: Schema.optional(Schema.Array(Schema.NonNegativeInt)),
  alphabetSize: Schema.optional(PositiveInt),
});

export type MultiWheelRotationConfigInput = Schema.Schema.Type<typeof MultiWheelRotationConfigSchema>;

/**
 * Effect schema for numerical vector inputs.
 */
export const NumericalVectorSchema = Schema.Array(Schema.Int);

export type NumericalVectorInput = Schema.Schema.Type<typeof NumericalVectorSchema>;
