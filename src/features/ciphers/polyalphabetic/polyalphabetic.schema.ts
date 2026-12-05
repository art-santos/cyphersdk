/**
 * @file polyalphabetic.schema.ts
 * @description Boundary proposition schemas and runtime validators for Polyalphabetic Ciphers.
 *
 * Under the Curry-Howard Isomorphism, these schemas act as I/O propositions.
 * Zero business logic.
 */

import { z } from "zod";

/**
 * Universal input schema for polyalphabetic operations (string or array of integers).
 */
export const polyalphabeticInputSchema = z.union([
  z.string(),
  z.array(z.number().int()),
]);

export type PolyalphabeticInputData = z.infer<typeof polyalphabeticInputSchema>;

/**
 * Universal key schema for polyalphabetic operations (string or non-empty array of integers).
 */
export const polyalphabeticKeySchema = z.union([
  z.string().min(1),
  z.array(z.number().int()).min(1),
]);

export type PolyalphabeticKeyData = z.infer<typeof polyalphabeticKeySchema>;

/**
 * Schema validating options for Periodic Key Shift (Vigenère).
 */
export const periodicKeyShiftOptionsSchema = z.object({
  modulus: z.number().int().positive().min(2).optional(),
  alphabet: z.array(z.string().min(1)).optional(),
});

export type PeriodicKeyShiftOptionsData = z.infer<typeof periodicKeyShiftOptionsSchema>;

/**
 * Schema validating options for Progressive Index Shift (Trithemius).
 */
export const progressiveIndexShiftOptionsSchema = z.object({
  modulus: z.number().int().positive().min(2).optional(),
  alphabet: z.array(z.string().min(1)).optional(),
  initialShift: z.number().int().optional(),
});

export type ProgressiveIndexShiftOptionsData = z.infer<typeof progressiveIndexShiftOptionsSchema>;

/**
 * Schema validating options for Involutory Key Subtraction (Beaufort).
 */
export const involutoryKeySubtractionOptionsSchema = z.object({
  modulus: z.number().int().positive().min(2).optional(),
  alphabet: z.array(z.string().min(1)).optional(),
});

export type InvolutoryKeySubtractionOptionsData = z.infer<typeof involutoryKeySubtractionOptionsSchema>;

/**
 * Schema validating options for Modular One-Time Pad (Vernam / OTP).
 */
export const modularOneTimePadOptionsSchema = z.object({
  modulus: z.number().int().positive().min(2).optional(),
  alphabet: z.array(z.string().min(1)).optional(),
});

export type ModularOneTimePadOptionsData = z.infer<typeof modularOneTimePadOptionsSchema>;
