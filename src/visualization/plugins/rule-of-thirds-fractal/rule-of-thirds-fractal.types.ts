/**
 * Types & Contracts for the Rule of Thirds Fractal Visualizer Quad.
 *
 * Mathematical Context:
 * In fractal matrix multiplication and hermetic grid analysis, a square matrix
 * $M \in M_{N \times N}(\mathbb{R})$ (typically $N = 3^k$ where $k \in \{1, 2, 3\}$) represents
 * recursive $3 \times 3$ subdivisions. The classical Rule of Thirds partitions the 2D coordinate plane
 * into nine macro-quadrants using two horizontal and two vertical dividers placed at:
 *
 * $$p_1 = \lfloor N / 3 \rfloor, \quad p_2 = \lfloor 2N / 3 \rfloor$$
 *
 * The four focal nodes where these lines intersect are the primary mathematical Power Points:
 * $(p_1, p_1)$, $(p_1, p_2)$, $(p_2, p_1)$, and $(p_2, p_2)$.
 *
 * Ring Preservation:
 * In Hebrew gematria matrix arithmetic, numerical values reside in the finite ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @module RuleOfThirdsFractalTypes
 */

import { Schema } from "effect";

/**
 * Coordinate and value descriptor of a Rule of Thirds focal Power Point.
 */
export interface PowerPointCoordinate {
  /** 0-based row coordinate in Cartesian matrix space. */
  readonly row: number;
  /** 0-based column coordinate in Cartesian matrix space. */
  readonly col: number;
  /** Numerical value at coordinate in Ring Z/22Z or matrix residue space. */
  readonly value: number;
  /** Descriptive quadrant label (e.g. "Top-Left Power Point"). */
  readonly label: string;
}

/**
 * Effect-TS Schema validator for PowerPointCoordinate.
 */
export const PowerPointCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
  value: Schema.Number,
  label: Schema.String,
});

/**
 * Visual styling options for the fractal SVG renderer.
 */
export interface FractalViewerConfig {
  /** Width and height of individual matrix cells in pixels (default: 40). */
  readonly cellSize?: number;
  /** Hex or CSS color for focal power point nodes (default: "#FFD700"). */
  readonly highlightColor?: string;
  /** Hex or CSS stroke color for matrix and third grid lines (default: "#4A5568"). */
  readonly gridStrokeColor?: string;
  /** If true, renders numerical or Hebrew letter text inside cells (default: true). */
  readonly showValues?: boolean;
}

/**
 * Effect-TS Schema validator for FractalViewerConfig.
 */
export const FractalViewerConfigSchema = Schema.Struct({
  cellSize: Schema.optional(Schema.Number),
  highlightColor: Schema.optional(Schema.String),
  gridStrokeColor: Schema.optional(Schema.String),
  showValues: Schema.optional(Schema.Boolean),
});

/**
 * Result payload containing the generated SVG and metadata.
 */
export interface FractalRenderResult {
  /** Standalone valid SVG XML string. */
  readonly svg: string;
  /** List of the 4 calculated power point coordinates. */
  readonly powerPoints: readonly PowerPointCoordinate[];
  /** Outer dimensions of the rendered SVG in pixels. */
  readonly dimensions: { readonly width: number; readonly height: number };

  /** Diagnostic string summary in the form "FractalRenderResult(NxN, 4 power points, WxHpx)". */
  toString(): string;
  /** JSON-serializable snapshot record. */
  toJSON(): Record<string, unknown>;
}

/**
 * Standalone pure function computing power point coordinates.
 */
export type CalculatePowerPointsFn = (
  matrix: readonly (readonly number[])[]
) => readonly PowerPointCoordinate[];

/**
 * Standalone pure function generating the SVG fractal visualization.
 */
export type RenderFractalViewerFn = (
  matrix: readonly (readonly number[])[],
  config?: FractalViewerConfig
) => FractalRenderResult;

/**
 * Legacy interface for backward compatibility with VisualizerPlugin consumers.
 */
export interface FocalPowerPoint {
  /** Column index in matrix space (0..N-1) */
  readonly colIndex: number;
  /** Row index in matrix space (0..N-1) */
  readonly rowIndex: number;
  /** Exact pixel X position inside render viewport */
  readonly pixelX: number;
  /** Exact pixel Y position inside render viewport */
  readonly pixelY: number;
}

/**
 * Legacy configuration options for backward compatibility.
 */
export interface RuleOfThirdsFractalOptions {
  /** Whether to render the four intersection power-point markers (default: true) */
  readonly showPowerPoints?: boolean;
  /** Whether to overlay the 3x3 macro region boundary guidelines (default: true) */
  readonly showGuidelines?: boolean;
  /** Primary guideline stroke color (default: '#38bdf8' in dark mode) */
  readonly guidelineColor?: string;
  /** Power point accent glow color (default: '#f43f5e') */
  readonly powerPointColor?: string;
  /** Cell border rendering style ('none' | 'subtle' | 'crisp') */
  readonly cellBorder?: "none" | "subtle" | "crisp";
}
