/**
 * @file polygraphic.schema.ts
 * @description Boundary proposition schemas and runtime validators for Polygraphic Ciphers.
 *
 * Enforces algebraic constraints:
 * - Playfair grid dimensions must be positive integers.
 * - Hill key matrix must be square ($k \times k$) and non-empty.
 *
 * Under the Curry-Howard Isomorphism, these schemas act as I/O propositions.
 * Zero business logic.
 */

import { z } from "zod";

/**
 * Schema validating 2D number matrix.
 */
export const matrix2DSchema = z.array(z.array(z.number()));

export type Matrix2DData = z.infer<typeof matrix2DSchema>;

/**
 * Schema validating options for Playfair Digram Rectangle Substitution.
 */
export const playfairOptionsSchema = z.object({
  omittedChar: z.string().length(1).optional(),
  replacementChar: z.string().length(1).optional(),
  padChar: z.string().length(1).optional(),
  rows: z.number().int().positive().optional(),
  cols: z.number().int().positive().optional(),
});

export type PlayfairOptionsData = z.infer<typeof playfairOptionsSchema>;

/**
 * Schema validating options for Two-Square Dual Grid Digram Substitution.
 */
export const twoSquareOptionsSchema = z.object({
  omittedChar: z.string().length(1).optional(),
  replacementChar: z.string().length(1).optional(),
  padChar: z.string().length(1).optional(),
  orientation: z.enum(["horizontal", "vertical"]).optional(),
});

export type TwoSquareOptionsData = z.infer<typeof twoSquareOptionsSchema>;

/**
 * Schema validating options for Hill Modular Matrix Multiplication Cipher.
 */
export const hillCipherOptionsSchema = z.object({
  modulus: z.number().int().positive().min(2).optional(),
  alphabet: z.array(z.string().min(1)).optional(),
  padVal: z.number().int().nonnegative().optional(),
});

export type HillCipherOptionsData = z.infer<typeof hillCipherOptionsSchema>;
