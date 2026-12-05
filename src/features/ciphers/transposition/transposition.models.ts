/**
 * @file transposition.models.ts
 * @description Axiomatic pure TypeScript domain models for Transposition &
 * Geometric Matrix Rearrangements (Paradigm 7).
 *
 * Formal types for:
 * 1. Cylinder Helical Transposition (Spartan Scytale):
 *    Message written longitudinally along a cylinder of diameter $d$, read helically.
 * 2. Columnar Matrix Permutation (Single Columnar Transposition):
 *    Plaintext loaded row-by-row into $R \times W$ matrix, read out according to key rank order.
 * 3. Turning Grille Mask Rotation (Cardan Grille / Fleissner Grille):
 *    $S \times S$ square grid with $N^2$ aperture cutouts rotated four times through $90^\circ$.
 *
 * Curry-Howard Axioms: Pure types ONLY. Zero runtime code. Zero runtime library imports.
 */

/**
 * Configuration options for Cylinder Helical Transposition (Spartan Scytale).
 */
export interface CylinderHelicalConfig {
  /**
   * Diameter / circumference of the cylinder ($d \ge 1$), defining matrix columns.
   */
  readonly diameter: number;

  /**
   * Modulus for residue normalization. Defaults to 22.
   */
  readonly modulus?: number;
}

/**
 * Configuration options for Columnar Matrix Permutation.
 */
export interface ColumnarMatrixConfig {
  /**
   * Transposition key vector specifying the column ranking order.
   */
  readonly key: readonly number[];

  /**
   * Whether to pad the final incomplete row with nullValue. Defaults to false.
   */
  readonly padNulls?: boolean;

  /**
   * Value used to pad incomplete rows when padNulls is true. Defaults to 0.
   */
  readonly nullValue?: number;

  /**
   * Modulus for residue normalization. Defaults to 22.
   */
  readonly modulus?: number;
}

/**
 * Coordinate aperture pair [row, col] on a Cardan turning grille.
 */
export type ApertureCoordinate = readonly [row: number, col: number];

/**
 * Configuration options for Turning Grille Mask Rotation (Cardan Grille).
 */
export interface TurningGrilleConfig {
  /**
   * Dimension $S = 2N$ of the square transposition grid (must be even $\ge 2$).
   */
  readonly size: number;

  /**
   * Initial aperture cutouts at $0^\circ$ rotation.
   */
  readonly apertures: readonly (readonly [number, number])[];

  /**
   * Whether to pad inputs up to full block capacity $S^2$. Defaults to false.
   */
  readonly padNulls?: boolean;

  /**
   * Padding null value. Defaults to 0.
   */
  readonly nullValue?: number;

  /**
   * Modulus for residue normalization. Defaults to 22.
   */
  readonly modulus?: number;
}

/**
 * Result record from transposition operations.
 */
export interface TranspositionResult {
  readonly output: readonly number[];
  readonly rows?: number;
  readonly cols?: number;
}

/**
 * Public domain interface for Cylinder Helical Transposition.
 */
export interface CylinderHelicalCipher {
  readonly config: CylinderHelicalConfig;
  encrypt(plaintext: readonly number[]): TranspositionResult;
  decrypt(ciphertext: readonly number[]): TranspositionResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * Public domain interface for Columnar Matrix Permutation.
 */
export interface ColumnarMatrixCipher {
  readonly config: ColumnarMatrixConfig;
  encrypt(plaintext: readonly number[]): TranspositionResult;
  decrypt(ciphertext: readonly number[]): TranspositionResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}

/**
 * Public domain interface for Turning Grille Mask Rotation.
 */
export interface TurningGrilleCipher {
  readonly config: TurningGrilleConfig;
  encrypt(plaintext: readonly number[]): TranspositionResult;
  decrypt(ciphertext: readonly number[]): TranspositionResult;
  toString(): string;
  toJSON(): unknown;
  toDebugTable(): string;
}
