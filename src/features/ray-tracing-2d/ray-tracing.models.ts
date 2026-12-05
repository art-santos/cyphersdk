/**
 * @file ray-tracing.models.ts
 * @description Axiomatic type definitions for 2D Ray Tracing & Geometric Optics (TB-177).
 *
 * Models Cartesian matrix coordinates, triangle geometry types, geometric rays,
 * multi-algorithm trajectory configurations, lexicon matches, and DevEx inspection entities.
 *
 * Zero runtime code. Zero external dependencies.
 */

/**
 * 2D zero-indexed integer coordinate $(row, col) \in [0, N-1] \times [0, N-1]$
 * within a planar matrix grid.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Geometric classification category for a 3-point directed trajectory.
 */
export type TriangleGeometryType =
  | "RIGHT_ANGLED_CHEVRON"
  | "KNIGHTS_LEAP_TRIANGLE"
  | "ISOSCELES_TRIANGLE"
  | "SCALENE_TRIANGLE";

/**
 * Geometric properties and metrics of a directed 3-point triangle trajectory.
 */
export interface TriangleGeometry {
  readonly type: TriangleGeometryType;
  readonly label: string;
  readonly apexIndex: number;
  readonly apexCoordinate: MatrixCoordinate;
  readonly leg1Vector: readonly [number, number];
  readonly leg2Vector: readonly [number, number];
  readonly leg1Length: number;
  readonly leg2Length: number;
  readonly apexAngleDegrees: number;
}

/**
 * Parameter record for classifying 3-point triangle geometry.
 */
export interface ClassifyTriangleGeometryParams {
  readonly v1: MatrixCoordinate;
  readonly v2: MatrixCoordinate;
  readonly v3: MatrixCoordinate;
}

/**
 * Parameter record for normalizing Hebrew orthography.
 */
export interface NormalizeHebrewOrthographyParams {
  readonly word: string;
}

/**
 * Return type of Hebrew orthographic normalization.
 */
export type NormalizeHebrewOrthographyResult = string;

/**
 * Algorithmic category of geometric ray trajectory.
 */
export type AlgorithmType =
  | "STRAIGHT_RAY"
  | "LINEAR_RAY"
  | "BOUSTROPHEDON_RIBBON"
  | "SPIRAL_PERIMETER"
  | "EQUIDISTANT_SKIP"
  | "ELS_SKIP"
  | "DIAMOND_RHOMBUS"
  | "DIAMOND_SYMMETRY"
  | "GEOMETRIC_TRIANGLE"
  | "DISCRETE_TRIANGLE";

/**
 * Directional orientation of a traced geometric ray.
 */
export type RayDirection =
  | "HORIZONTAL_LTR"
  | "HORIZONTAL_RTL"
  | "VERTICAL_TTB"
  | "VERTICAL_BTT"
  | "MAIN_DIAG_DOWN"
  | "MAIN_DIAG_UP"
  | "ANTI_DIAG_DOWN"
  | "ANTI_DIAG_UP"
  | "OFFSET_DIAG_DOWN_RIGHT"
  | "OFFSET_DIAG_UP_LEFT"
  | "OFFSET_DIAG_DOWN_LEFT"
  | "OFFSET_DIAG_UP_RIGHT"
  | "BOUSTROPHEDON_SERPENT"
  | "SPIRAL_PERIMETER"
  | "EQUIDISTANT_SKIP"
  | "DIAMOND_RHOMBUS"
  | "GEOMETRIC_TRIANGLE"
  | "LTR"
  | "RTL";

/**
 * Represents a single directed ray trajectory traversing a square matrix.
 */
export interface GeometricRay {
  readonly id: string;
  readonly name: string;
  readonly direction: RayDirection;
  readonly algorithmType: AlgorithmType;
  readonly triangleGeometry?: TriangleGeometry;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly characters: readonly string[];
  readonly text: string;
  readonly values: readonly number[];
  readonly gematriaSum: number;
}

/**
 * Parameter record for tracing straight geometric rays.
 */
export interface TraceGeometricRaysParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

/**
 * Parameter record for tracing Boustrophedon ribbons.
 */
export interface TraceBoustrophedonRibbonsParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

/**
 * Parameter record for tracing spiral perimeter paths.
 */
export interface TraceSpiralPerimeterPathsParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

/**
 * Parameter record for tracing equidistant letter sequences.
 */
export interface TraceEquidistantLetterSequencesParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
  readonly skips?: readonly number[];
}

/**
 * Parameter record for tracing diamond symmetries.
 */
export interface TraceDiamondSymmetriesParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

/**
 * Parameter record for tracing all discrete triangles.
 */
export interface TraceAllDiscreteTrianglesParams {
  readonly matrix: readonly (readonly string[])[];
  readonly language?: "hebrew" | "greek";
}

/**
 * Options for customizing cipher trajectory extraction.
 */
export interface CipherOptions {
  readonly dimension?: number;
  readonly mirrorAxis?: "horizontal" | "vertical" | "both" | "none";
  readonly minWordLength?: number;
  readonly maxWordLength?: number;
  readonly includeBoustrophedon?: boolean;
  readonly includeSpiral?: boolean;
  readonly includeEls?: boolean;
  readonly includeDiamond?: boolean;
  readonly includeTriangles?: boolean;
}

/**
 * Parameter record for tracing all geometric paths.
 */
export interface TraceAllGeometricPathsParams {
  readonly matrix: readonly (readonly string[])[];
  readonly options?: CipherOptions;
  readonly language?: "hebrew" | "greek";
}

/**
 * Summary record of a dictionary lexicon match.
 */
export interface LexiconMatchSummary {
  readonly strongNumber: string | null;
  readonly lemma: string;
  readonly definition: string;
  readonly language: "hebrew" | "aramaic" | "greek";
  readonly source: string;
}

/**
 * Extracted word path along a geometric ray trajectory.
 */
export interface ExtractedWordPath {
  readonly word: string;
  readonly orthographicWord: string;
  readonly length: number;
  readonly rayId: string;
  readonly rayName: string;
  readonly direction: RayDirection;
  readonly algorithmType: AlgorithmType;
  readonly triangleGeometry?: TriangleGeometry;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly values: readonly number[];
  readonly gematriaSum: number;
  readonly numericalSequence: string;
  readonly semanticCluster?: string;
  readonly hebrewMatches: readonly LexiconMatchSummary[];
  readonly aramaicMatches: readonly LexiconMatchSummary[];
  readonly greekMatches?: readonly LexiconMatchSummary[];
  readonly hasDictionaryMatch: boolean;
}

/**
 * Options for extracting ray word paths.
 */
export interface ExtractRayWordPathsOptions {
  readonly lookupLexicon?: boolean;
  readonly lexiconInstance?: unknown;
  readonly language?: "hebrew" | "greek";
}

/**
 * Parameter record for extracting ray word paths.
 */
export interface ExtractRayWordPathsParams {
  readonly rays: readonly GeometricRay[];
  readonly minLen?: number;
  readonly maxLen?: number;
  readonly options?: ExtractRayWordPathsOptions;
}

/**
 * Numerical grid result containing values, row sums, col sums, and grand total.
 */
export interface NumericalGridResult {
  readonly grid: readonly (readonly number[])[];
  readonly rowSums: readonly number[];
  readonly colSums: readonly number[];
  readonly mainDiagonalSum: number;
  readonly antiDiagonalSum: number;
  readonly totalSum: number;
}

/**
 * Complete pipeline result from running square geometric cipher.
 */
export interface CipherPipelineResult {
  readonly sourceRaw: string;
  readonly cleanedUncial: string;
  readonly dimension: number;
  readonly sourceMatrix: readonly (readonly string[])[];
  readonly sourceNumericalGrid: NumericalGridResult;
  readonly greekRays: readonly GeometricRay[];
  readonly greekWordPaths: readonly ExtractedWordPath[];
  readonly atbashGreekMatrix: readonly (readonly string[])[];
  readonly mirroredGreekMatrix: readonly (readonly string[])[];
  readonly numericalGrid: NumericalGridResult;
  readonly hebrewMatrix: readonly (readonly string[])[];
  readonly rays: readonly GeometricRay[];
  readonly wordPaths: readonly ExtractedWordPath[];
  readonly directMirroredGreekMatrix: readonly (readonly string[])[];
  readonly directNumericalGrid: NumericalGridResult;
  readonly directHebrewMatrix: readonly (readonly string[])[];
  readonly directRays: readonly GeometricRay[];
  readonly directWordPaths: readonly ExtractedWordPath[];
}

/**
 * Parameter record for running square geometric cipher.
 */
export interface RunSquareGeometricCipherParams {
  readonly rawText: string;
  readonly options?: CipherOptions;
}

/**
 * DevEx inspection interface for a collection of traced rays.
 */
export interface RayTraceCollection {
  readonly rays: readonly GeometricRay[];
  readonly count: number;
  readonly totalGematria: number;

  byDirection(direction: RayDirection): readonly GeometricRay[];
  byAlgorithm(algorithm: AlgorithmType): readonly GeometricRay[];
  filter(predicate: (ray: GeometricRay) => boolean): RayTraceCollection;

  toString(): string;
  toJSON(): readonly GeometricRay[];
  toDebugTable(): string;
}
