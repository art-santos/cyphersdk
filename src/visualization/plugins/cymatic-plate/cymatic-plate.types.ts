/**
 * Types & Contracts for Headless Cymatic Chladni Resonance Plate Quad.
 *
 * Mathematical Context:
 * In physical acoustic experimentation and matrix vibration harmonics, 2D matrices
 * map to standing acoustic wave resonance patterns over a square resonant plate.
 * The classical Chladni wave equation is formulated as:
 *
 * $$w(x, y) = a \sin(n \pi x) \sin(m \pi y) + b \sin(m \pi x) \sin(n \pi y)$$
 *
 * Modal Parameters:
 * - Vertical Harmonic Mode:   $$n = (\text{row\_sum} \pmod 7) + 1$$
 * - Horizontal Harmonic Mode: $$m = (\text{col\_sum} \pmod 7) + 1$$
 * - Horizontal Amplitude:     $$a = \cos(\text{grand\_total} \times \pi / 22)$$
 * - Vertical Amplitude:       $$b = \sin(\text{grand\_total} \times \pi / 22)$$
 *
 * Ring Preservation:
 * In Hebrew gematria matrix arithmetic, residues reside in the finite ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Parameter Derivation: $O(N \times M)$ where input matrix is $N \times M$.
 * - Headless Wave Grid Computation: $O(R^2)$ where $R$ is calculation grid resolution.
 *
 * @module CymaticPlateTypes
 */

import { Schema } from "effect";
import type { VisualizerRenderContext, CipherGeometry } from "../../types.ts";

/**
 * Derived physical wave parameters for Chladni resonance calculation.
 */
export interface ChladniParameters {
  /** Harmonic mode along horizontal axis. */
  readonly m: number;
  /** Harmonic mode along vertical axis. */
  readonly n: number;
  /** Horizontal modal amplitude. */
  readonly a: number;
  /** Vertical modal amplitude. */
  readonly b: number;
  /** Grid resolution per axis. */
  readonly resolution: number;
}

/**
 * Effect-TS Schema validator for ChladniParameters.
 */
export const ChladniParametersSchema = Schema.Struct({
  m: Schema.Number,
  n: Schema.Number,
  a: Schema.Number,
  b: Schema.Number,
  resolution: Schema.Number,
});

/**
 * Visual styling and computation options for CymaticPlate.
 */
export interface CymaticPlateConfig {
  /** Grid resolution across each axis (default: 50). */
  readonly resolution?: number;
  /** Plotly color scale identifier (default: "Viridis"). */
  readonly colorScale?: string;
  /** Chart title text. */
  readonly title?: string;
}

/**
 * Effect-TS Schema validator for CymaticPlateConfig.
 */
export const CymaticPlateConfigSchema = Schema.Struct({
  resolution: Schema.optional(Schema.Number),
  colorScale: Schema.optional(Schema.String),
  title: Schema.optional(Schema.String),
});

/**
 * Plotly-compatible contour dataset descriptor.
 */
export interface PlotlyContourData {
  readonly type: "contour";
  readonly z: readonly (readonly number[])[];
  readonly x: readonly number[];
  readonly y: readonly number[];
  readonly colorscale: string;
  readonly showscale?: boolean;
}

/**
 * Complete cymatic render result payload.
 */
export interface CymaticRenderResult {
  /** Physical Chladni wave parameters used. */
  readonly parameters: ChladniParameters;
  /** Headless Plotly JSON data structures. */
  readonly plotlyData: readonly [PlotlyContourData];
  /** Standalone valid HTML string embedding Plotly configuration. */
  readonly html: string;

  /** Diagnostic string summary in the form "CymaticRenderResult(mode: MxN, res: RxR)". */
  toString(): string;
  /** JSON-serializable snapshot record. */
  toJSON(): Record<string, unknown>;
}

/**
 * Derives Chladni wave parameters from matrix invariants.
 */
export type DeriveChladniParametersFn = (
  matrix: readonly (readonly number[])[],
  resolution?: number
) => ChladniParameters;

/**
 * Generates headless Plotly contour data and standalone HTML.
 */
export type RenderCymaticPlateFn = (
  matrix: readonly (readonly number[])[],
  config?: CymaticPlateConfig
) => CymaticRenderResult;

/**
 * Legacy matrix or geometry input for VisualizerPlugin consumers.
 */
export type CymaticInput = CipherGeometry | readonly (readonly number[])[];

/**
 * Legacy configuration options for backward compatibility with VisualizerPlugin.
 */
export interface CymaticPlateOptions {
  readonly inverted?: boolean;
}
