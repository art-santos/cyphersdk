/**
 * @file polygraphic.models.ts
 * @description Axiomatic pure TypeScript domain models for Polygraphic Substitution Ciphers (Paradigm 3).
 *
 * Implements formal types for:
 * - Digram Rectangle Substitution (Playfair 5x5 / Grid)
 * - Dual Grid Digram Substitution (Two-Square Cipher)
 * - Modular Matrix Multiplication Block Cipher (Hill Cipher: $\mathbf{c} \equiv K \cdot \mathbf{p} \pmod m$)
 *
 * Under the Curry-Howard Isomorphism, these types define the propositional state space.
 * Zero runtime code. Zero runtime library imports. Zero external dependencies.
 */

/**
 * Supported polygraphic cipher identifiers.
 */
export type PolygraphicCipherKind =
  | "digram-rectangle-substitution"
  | "dual-grid-digram-substitution"
  | "modular-matrix-multiplication";

/**
 * Immutable 2D grid matrix of string characters (e.g. 5x5 Playfair grid).
 */
export type PlayfairGrid = readonly (readonly string[])[];

/**
 * Immutable 2D matrix of numbers for linear algebraic block ciphers.
 */
export type Matrix2D = readonly (readonly number[])[];

/**
 * Configuration options for Digram Rectangle Substitution (Playfair).
 */
export interface PlayfairOptions {
  /**
   * Character omitted from the alphabet to fit grid dimensions (defaults to "J").
   */
  readonly omittedChar?: string;

  /**
   * Replacement character for the omitted symbol (defaults to "I").
   */
  readonly replacementChar?: string;

  /**
   * Padding character inserted for repeated digram letters or trailing odd length (defaults to "X").
   */
  readonly padChar?: string;

  /**
   * Number of grid rows (defaults to 5).
   */
  readonly rows?: number;

  /**
   * Number of grid columns (defaults to 5).
   */
  readonly cols?: number;
}

/**
 * Configuration options for Dual Grid Digram Substitution (Two-Square).
 */
export interface TwoSquareOptions {
  /**
   * Character omitted from alphabet to fit 5x5 grid (defaults to "J").
   */
  readonly omittedChar?: string;

  /**
   * Replacement character for the omitted symbol (defaults to "I").
   */
  readonly replacementChar?: string;

  /**
   * Padding character for odd-length strings (defaults to "X").
   */
  readonly padChar?: string;

  /**
   * Grid alignment orientation: "horizontal" (default) or "vertical".
   */
  readonly orientation?: "horizontal" | "vertical";
}

/**
 * Configuration options for Modular Matrix Multiplication Block Cipher (Hill).
 */
export interface HillCipherOptions {
  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$. Defaults to 22 (Hebrew).
   */
  readonly modulus?: number;

  /**
   * Custom alphabet ordered by residue $0 \dots m - 1$.
   */
  readonly alphabet?: readonly string[];

  /**
   * Padding residue inserted if input length is not a multiple of block size. Defaults to 0.
   */
  readonly padVal?: number;
}
