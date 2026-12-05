/**
 * @file fractionating.models.ts
 * @description Axiomatic pure TypeScript domain models for Fractionating &
 * Coordinate Ciphers (Paradigm 6).
 *
 * Formal types for:
 * 1. Tabular Coordinate Projection (Polybius Square):
 *    $$p_i \mapsto (r_i, c_i) \quad \text{such that } \mathcal{G}[r_i, c_i] \equiv p_i \pmod m$$
 * 2. 2D Fractionated Coordinate Split (Bifid Cipher):
 *    Polybius fractionation combined with period block transposition.
 * 3. 3D Fractionated Coordinate Split (Trifid Cipher):
 *    3-dimensional tensor coordinate decomposition $(l_i, r_i, c_i)$ over period blocks.
 * 4. Morse Homophonic Fractionation (Pollux Cipher):
 *    Ternary Morse alphabet $\{\cdot, -, \times\}$ mapped to disjoint homophonic digits.
 *
 * Curry-Howard Axioms: Pure types ONLY. Zero runtime code. Zero runtime library imports.
 */

/**
 * Discrete 2D Cartesian coordinate pair [row, col].
 */
export type CoordinatePair = readonly [row: number, col: number];

/**
 * Discrete 3D tensor coordinate triad [layer, row, col].
 */
export type CoordinateTriad = readonly [layer: number, row: number, col: number];

/**
 * Single cell projection entry in a tabular coordinate grid.
 */
export interface TabularCoordinateEntry {
  readonly value: number;
  readonly row: number;
  readonly col: number;
  readonly coordinate: CoordinatePair;
}

/**
 * Configuration options for Tabular Coordinate Projection (Polybius Square).
 */
export interface TabularCoordinateProjectionConfig {
  readonly grid: readonly (readonly number[])[];
  readonly alphabetSize?: number;
  readonly keyShift?: number;
}

/**
 * Encrypted/decrypted result from tabular coordinate projection.
 */
export interface TabularProjectionResult {
  readonly output: readonly number[];
  readonly coordinates: readonly CoordinatePair[];
}

/**
 * Configuration options for 2D Fractionated Coordinate Split (Bifid Cipher).
 */
export interface BifidConfig {
  readonly grid: readonly (readonly number[])[];
  readonly period: number;
  readonly alphabetSize?: number;
}

/**
 * Result contract from 2D Bifid cipher operation.
 */
export interface BifidResult {
  readonly output: readonly number[];
  readonly period: number;
}

/**
 * Configuration options for 3D Fractionated Coordinate Split (Trifid Cipher).
 */
export interface TrifidConfig {
  readonly cube: readonly (readonly (readonly number[])[])[];
  readonly period: number;
  readonly alphabetSize?: number;
}

/**
 * Result contract from 3D Trifid cipher operation.
 */
export interface TrifidResult {
  readonly output: readonly number[];
  readonly period: number;
}

/**
 * Ternary Morse code symbol.
 */
export type MorseSymbol = "." | "-" | "x";

/**
 * Configuration options for Morse Homophonic Fractionation (Pollux Cipher).
 */
export interface MorseHomophonicConfig {
  readonly dotDigits: readonly number[];
  readonly dashDigits: readonly number[];
  readonly sepDigits: readonly number[];
  readonly alphabetSize?: number;
}

/**
 * Result contract from Morse homophonic fractionation.
 */
export interface MorseHomophonicResult {
  readonly output: readonly number[];
  readonly morseStream: string;
}

/**
 * Public domain interface for Tabular Coordinate Projection.
 */
export interface TabularCoordinateCipher {
  readonly config: TabularCoordinateProjectionConfig;
  encrypt(plaintext: readonly number[]): TabularProjectionResult;
  decrypt(linearCoordinates: readonly number[]): TabularProjectionResult;
  toCoordinates(input: readonly number[]): readonly CoordinatePair[];
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * Public domain interface for 2D Bifid Cipher.
 */
export interface BifidCipher {
  readonly config: BifidConfig;
  encrypt(plaintext: readonly number[]): BifidResult;
  decrypt(ciphertext: readonly number[]): BifidResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * Public domain interface for 3D Trifid Cipher.
 */
export interface TrifidCipher {
  readonly config: TrifidConfig;
  encrypt(plaintext: readonly number[]): TrifidResult;
  decrypt(ciphertext: readonly number[]): TrifidResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * Public domain interface for Morse Homophonic Fractionation.
 */
export interface MorseHomophonicCipher {
  readonly config: MorseHomophonicConfig;
  encrypt(plaintext: readonly number[]): MorseHomophonicResult;
  decrypt(ciphertext: readonly number[]): MorseHomophonicResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}
