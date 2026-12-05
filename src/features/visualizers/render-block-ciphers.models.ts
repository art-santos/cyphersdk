/**
 * @file render-block-ciphers.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for TB-173 Playfair Rectangle Corner Swap & Hill Modular Dot-Product Visualizers.
 *
 * Curry-Howard Role: The Axioms
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 *
 * Mathematical Invariants:
 * - Playfair 2D rectangular grid geometry with rectangle corner swaps and cyclic shifts.
 * - Hill linear block matrix multiplication: c = (p * K + b) mod m.
 * - Safe Euclidean reduction over Ring Z/mZ (modulus m, default m = 22).
 */

/**
 * 0-indexed Cartesian coordinate [row, col] on a 2D matrix grid.
 */
export type MatrixCoordinate = readonly [row: number, col: number];

/**
 * 2D bounding box designating the minimal rectangle enclosing coordinate pairs.
 */
export interface MatrixBoundingBox {
  readonly minRow: number;
  readonly maxRow: number;
  readonly minCol: number;
  readonly maxCol: number;
}

/**
 * Deeply immutable two-dimensional character grid representing a Playfair key matrix.
 */
export type PlayfairGrid = readonly (readonly string[])[];

/**
 * Geometric substitution rule classified during Playfair digram transformation.
 */
export type PlayfairRule = "rectangle" | "same-row" | "same-column";

/**
 * Transformation direction for Playfair operations.
 */
export type PlayfairMode = "encrypt" | "decrypt";

/**
 * Visual topological role of a cell within a Playfair transformation grid.
 */
export type PlayfairRole =
  | "plaintext-1"
  | "plaintext-2"
  | "ciphertext-1"
  | "ciphertext-2"
  | "rectangle-boundary"
  | "neutral";

/**
 * 24-bit TrueColor styling specification for a Playfair visualizer cell.
 */
export interface PlayfairCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for Playfair visualizer elements.
 */
export interface PlayfairVisualizerPalette {
  readonly plaintext1: PlayfairCellColor;
  readonly plaintext2: PlayfairCellColor;
  readonly ciphertext1: PlayfairCellColor;
  readonly ciphertext2: PlayfairCellColor;
  readonly rectangleBox: PlayfairCellColor;
  readonly neutral: PlayfairCellColor;
}

/**
 * Structural details of a Playfair corner swap or shift transformation.
 */
export interface PlayfairSwapInfo {
  readonly p1Char: string;
  readonly p1Coord: MatrixCoordinate;
  readonly p2Char: string;
  readonly p2Coord: MatrixCoordinate;
  readonly c1Char: string;
  readonly c1Coord: MatrixCoordinate;
  readonly c2Char: string;
  readonly c2Coord: MatrixCoordinate;
  readonly rule: PlayfairRule;
  readonly mode: PlayfairMode;
  readonly boundingBox: MatrixBoundingBox;
}

/**
 * Render metadata for an individual cell in the Playfair matrix grid.
 */
export interface PlayfairCellRenderInfo {
  readonly coordinate: MatrixCoordinate;
  readonly char: string;
  readonly role: PlayfairRole;
  readonly isCorner: boolean;
  readonly isPlaintext: boolean;
  readonly isCiphertext: boolean;
  readonly color: PlayfairCellColor;
  readonly symbol: string;
}

/**
 * Configuration options governing Playfair corner swap rendering.
 */
export interface RenderPlayfairOptions {
  readonly mode?: PlayfairMode;
  readonly enableAnsi?: boolean;
  readonly cellWidth?: number;
  readonly showCoordinates?: boolean;
  readonly showLegend?: boolean;
  readonly customPalette?: Partial<PlayfairVisualizerPalette>;
}

/**
 * Immutable rendered Playfair output container with DevEx inspection methods.
 */
export interface RenderedPlayfairOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly cells: readonly (readonly PlayfairCellRenderInfo[])[];
  readonly swapInfo: PlayfairSwapInfo;
  readonly dimensions: {
    readonly rows: number;
    readonly cols: number;
  };
  readonly options: RenderPlayfairOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report interface for Playfair corner swap metrics and geometry.
 */
export interface PlayfairInspectionReport {
  readonly rule: PlayfairRule;
  readonly mode: PlayfairMode;
  readonly plaintextDigram: readonly [string, string];
  readonly ciphertextDigram: readonly [string, string];
  readonly cornerCoordinates: readonly MatrixCoordinate[];
  readonly boundingBox: MatrixBoundingBox;
  readonly gridDimensions: {
    readonly rows: number;
    readonly cols: number;
  };

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Numerical vector representing an n-dimensional block in a Hill cipher.
 */
export type HillVector = readonly number[];

/**
 * Square n x n numerical matrix representing a linear Hill cipher transformation.
 */
export type HillKeyMatrix = readonly (readonly number[])[];

/**
 * 24-bit TrueColor styling specification for a Hill visualizer element.
 */
export interface HillCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for Hill visualizer elements.
 */
export interface HillVisualizerPalette {
  readonly vectorP: HillCellColor;
  readonly matrixK: HillCellColor;
  readonly activeColumn: HillCellColor;
  readonly productTerm: HillCellColor;
  readonly bias: HillCellColor;
  readonly resultC: HillCellColor;
  readonly header: HillCellColor;
}

/**
 * Single multiplication product term in an n-dimensional dot product.
 */
export interface HillProductTerm {
  readonly index: number;
  readonly pVal: number;
  readonly kVal: number;
  readonly product: number;
  readonly productMod: number;
}

/**
 * Detailed step breakdown of a single output dimension in a Hill modular dot product.
 */
export interface HillDotProductStep {
  readonly outputIndex: number;
  readonly terms: readonly HillProductTerm[];
  readonly rawSum: number;
  readonly biasVal: number;
  readonly totalBeforeMod: number;
  readonly modulus: number;
  readonly resultResidue: number;
  readonly pGlyph?: string;
  readonly cGlyph?: string;
}

/**
 * Structural details of an entire Hill matrix-vector modular dot product.
 */
export interface HillDotProductInfo {
  readonly dimension: number;
  readonly modulus: number;
  readonly inputVector: HillVector;
  readonly keyMatrix: HillKeyMatrix;
  readonly biasVector?: HillVector;
  readonly outputVector: HillVector;
  readonly steps: readonly HillDotProductStep[];
  readonly alphabet?: readonly string[];
}

/**
 * Configuration options governing Hill modular dot-product rendering.
 */
export interface RenderHillOptions {
  readonly modulus?: number;
  readonly bias?: readonly number[];
  readonly alphabet?: readonly string[];
  readonly enableAnsi?: boolean;
  readonly showFormula?: boolean;
  readonly showLegend?: boolean;
  readonly activeColumnIndex?: number;
  readonly cellWidth?: number;
  readonly customPalette?: Partial<HillVisualizerPalette>;
}

/**
 * Immutable rendered Hill output container with DevEx inspection methods.
 */
export interface RenderedHillOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly dotProductInfo: HillDotProductInfo;
  readonly dimensions: {
    readonly dimension: number;
    readonly modulus: number;
  };
  readonly options: RenderHillOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report interface for Hill modular dot-product metrics.
 */
export interface HillInspectionReport {
  readonly dimension: number;
  readonly modulus: number;
  readonly inputVector: HillVector;
  readonly outputVector: HillVector;
  readonly biasVector?: HillVector;
  readonly activeColumnIndex?: number;
  readonly totalSteps: number;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
