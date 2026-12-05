/**
 * @file render-seal-projections.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for TB-175 3D Cube Slices & 4D Tesseract Temple Partition Visualizers.
 *
 * Curry-Howard Role: The Axioms
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 *
 * Mathematical Invariants:
 * - Line 1 3D Cube: 3x3x3 tensor (27 cells) with centroid (1,1,1) = 70 ('Ο').
 *   Layer sums: L0 = 1689, L1 = 1218, L2 = 2150 -> Grand Total = 5057.
 *   4 Space Diagonals passing through centroid: 478, 371, 970, 540.
 * - Line 2 4D Tesseract Temple Partition:
 *   16 vertices of Q_4 partitioned into 4 Inner Sanctuary (122 / 742 / 153) and 12 Outer Wall (3794 / 3174 / 3763).
 *   Grand Total Invariant: 3916 conserved.
 *   8 Cubic Hyper-Facets (W-, W+, Z-, Z+, Y-, Y+, X-, X+).
 *   Centroid of Inner and Outer = (0, 0, 0, 0) in centered coordinates.
 * - Combined Dual-Seal Invariant Energy: 5057 + 3916 = 8973.
 * - Ring Z/22Z Euclidean safe reduction: ((n % 22) + 22) % 22 in [0, 21].
 */

/**
 * 0-indexed 3D Cartesian coordinate [z, y, x] in a 3x3x3 tensor cube.
 */
export type CubeCoordinate = readonly [z: number, y: number, x: number];

/**
 * 0-indexed 2D Cartesian coordinate [row, col] in a 4x4 matrix grid.
 */
export type MatrixCoordinate = readonly [row: number, col: number];

/**
 * 4D vector representation [x, y, z, w].
 */
export interface Vector4D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

/**
 * Visual and operational role of a cell within the dual-seal projections.
 */
export type SealCellRole =
  | "centroid"
  | "space-diagonal"
  | "inner-sanctuary"
  | "outer-wall"
  | "keystone"
  | "neutral";

/**
 * 24-bit TrueColor styling specification for a visualizer cell.
 */
export interface SealCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for dual-seal visualizer elements.
 */
export interface SealVisualizerPalette {
  readonly innerSanctuary: SealCellColor;
  readonly outerWall: SealCellColor;
  readonly keystoneTav: SealCellColor;
  readonly cubeCentroid: SealCellColor;
  readonly spaceDiagonal: SealCellColor;
  readonly neutral: SealCellColor;
  readonly satisfied: SealCellColor;
  readonly violated: SealCellColor;
}

/**
 * Render metadata for an individual cell within the 3D cube slices.
 */
export interface CubeCellRenderInfo {
  readonly coordinate: CubeCoordinate;
  readonly char: string;
  readonly value: number;
  readonly valueMod22: number;
  readonly role: SealCellRole;
  readonly isCentroid: boolean;
  readonly isDiagonal: boolean;
  readonly color: SealCellColor;
}

/**
 * Render metadata for an individual layer slice (z = 0, 1, 2) of the 3D cube.
 */
export interface CubeLayerRenderInfo {
  readonly layerIndex: number;
  readonly title: string;
  readonly cells: readonly CubeCellRenderInfo[];
  readonly layerSum: number;
  readonly layerSumMod22: number;
  readonly asciiGrid: string;
}

/**
 * Detailed representation of a space diagonal passing through the 3D cube centroid.
 */
export interface CubeSpaceDiagonalInfo {
  readonly name: string;
  readonly coordinates: readonly CubeCoordinate[];
  readonly chars: readonly string[];
  readonly values: readonly number[];
  readonly sum: number;
  readonly sumMod22: number;
  readonly formula: string;
}

/**
 * Summary of layer sums and grand total for the 3D cube.
 */
export interface CubeLayerSums {
  readonly layer0: number;
  readonly layer1: number;
  readonly layer2: number;
  readonly grandTotal: number;
  readonly layers: readonly [number, number, number];
  readonly total: number;
  readonly layer0Mod22: number;
  readonly layer1Mod22: number;
  readonly layer2Mod22: number;
  readonly grandTotalMod22: number;
}

/**
 * Partition operating mode for the 4D Tesseract Temple.
 */
export type TemplePartitionMode = "canonical" | "paschal-lamb" | "colophon-seal";

/**
 * Configuration options governing seal visualizer rendering.
 */
export interface RenderSealProjectionsOptions {
  readonly enableAnsi?: boolean;
  readonly includeDiagonals?: boolean;
  readonly cellWidth?: number;
  readonly showMod22?: boolean;
  readonly mode?: TemplePartitionMode;
  readonly customPalette?: Partial<SealVisualizerPalette>;
  readonly cube?: readonly (readonly (readonly string[])[])[];
  readonly numericCube?: readonly (readonly (readonly number[])[])[];
  readonly matrix?: readonly (readonly string[])[];
  readonly numGrid?: readonly (readonly number[])[];
}

/**
 * Immutable rendered 3D cube slices output container with DevEx inspection methods.
 */
export interface CubeSlicesOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly layers: readonly CubeLayerRenderInfo[];
  readonly layerSums: CubeLayerSums;
  readonly centroid: CubeCellRenderInfo;
  readonly spaceDiagonals: readonly CubeSpaceDiagonalInfo[];
  readonly options: RenderSealProjectionsOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Render metadata for an individual cell in the 4x4 temple grid.
 */
export interface TempleCellRenderInfo {
  readonly coordinate: MatrixCoordinate;
  readonly index: number;
  readonly char: string;
  readonly value: number;
  readonly valueMod22: number;
  readonly zone: "innerSanctuary" | "outerWall";
  readonly isKeystone: boolean;
  readonly color: SealCellColor;
  readonly symbol?: string;
}

/**
 * Partition zone metadata (Inner Sanctuary or Outer Wall) for the 4D Tesseract Temple.
 */
export interface TemplePartitionZone {
  readonly zone: "innerSanctuary" | "outerWall";
  readonly title: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly indices: readonly number[];
  readonly chars: readonly string[];
  readonly rawSum: number;
  readonly keterTransfer: number;
  readonly consecratedSum: number;
  readonly sumMod22: number;
  readonly centroid: Vector4D;
}

/**
 * 3-Cell Cubic Hyper-Facet of the 4D Tesseract (x_i = +/- 1).
 */
export interface TesseractHyperFacet {
  readonly axis: "X" | "Y" | "Z" | "W";
  readonly sign: number;
  readonly label: string;
  readonly vertexIndices: readonly number[];
}

/**
 * Immutable rendered 4D Tesseract Temple Partition output container with DevEx inspection methods.
 */
export interface TesseractTempleOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly innerSanctuary: TemplePartitionZone;
  readonly outerWall: TemplePartitionZone;
  readonly keystone: TempleCellRenderInfo;
  readonly grandTotalSum: number;
  readonly grandTotalMod22: number;
  readonly isConserved: boolean;
  readonly hyperFacets: readonly TesseractHyperFacet[];
  readonly cells: readonly TempleCellRenderInfo[];
  readonly mode: TemplePartitionMode;
  readonly options: RenderSealProjectionsOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Immutable rendered Dual-Seal Projections output container combining 3D Cube and 4D Tesseract.
 */
export interface DualSealProjectionsOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly cube: CubeSlicesOutput;
  readonly tesseract: TesseractTempleOutput;
  readonly combinedEnergySum: number;
  readonly combinedEnergyMod22: number;
  readonly isCombinedEnergyConserved: boolean;
  readonly options: RenderSealProjectionsOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Inspection report detailing mathematical invariants across both dual seals.
 */
export interface SealProjectionsInspectionReport {
  readonly cubeSum: number;
  readonly tesseractSum: number;
  readonly combinedSum: number;
  readonly isCubeSumValid: boolean;
  readonly isTesseractSumValid: boolean;
  readonly isCombinedEnergyValid: boolean;
  readonly isAllInvariantsValid: boolean;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
