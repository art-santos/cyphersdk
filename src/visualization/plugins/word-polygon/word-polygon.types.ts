/**
 * Type Contracts and Interfaces for Vector Glyph Mandala Visualizer Quad.
 *
 * Mathematical Algorithm:
 * A circular 22-node regular polygon represents the 22 consonants of the
 * Hebrew alphabet distributed uniformly along a circle of radius $R$:
 *
 * $$\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}, \quad k \in \{0, \dots, 21\}$$
 * $$x_k = cx + R \cos(\theta_k), \quad y_k = cy + R \sin(\theta_k)$$
 *
 * Ring Z/22Z Residues:
 * Invariant modulo arithmetic preserves consonant index identity:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @module WordPolygonTypes
 */

import { Schema } from "effect";
import type { CipherPoint, CipherGeometry } from "../../types.ts";

/**
 * Geometric node descriptor of a letter vertex along the 22-gon mandala perimeter.
 */
export interface MandalaVertex {
  /** 0-based alphabet index (0..21). */
  readonly index: number;
  /** Cartesian X coordinate in pixels. */
  readonly x: number;
  /** Cartesian Y coordinate in pixels. */
  readonly y: number;
  /** Hebrew letter glyph character. */
  readonly label: string;
}

/**
 * Effect Schema for MandalaVertex validation.
 */
export const MandalaVertexSchema = Schema.Struct({
  index: Schema.Number,
  x: Schema.Number,
  y: Schema.Number,
  label: Schema.String,
});

/**
 * Geometric polygon path descriptor representing a single word.
 */
export interface MandalaPolygon {
  /** Word or phrase string represented. */
  readonly word: string;
  /** Ordered sequence of 2D vertex points visited by the word letters. */
  readonly points: readonly { readonly x: number; readonly y: number }[];
}

/**
 * Visual styling options for the mandala SVG generator.
 */
export interface MandalaPolygonConfig {
  /** Radius of the circular letter disk in pixels (default: 200). */
  readonly radius?: number;
  /** Total canvas width in pixels (default: 500). */
  readonly width?: number;
  /** Total canvas height in pixels (default: 500). */
  readonly height?: number;
  /** Polygon stroke outline color (default: "#38B2AC"). */
  readonly strokeColor?: string;
  /** Polygon fill color (default: "rgba(56, 178, 172, 0.15)"). */
  readonly fillColor?: string;
  /** Stroke line width in pixels (default: 2). */
  readonly strokeWidth?: number;
  /** If true, renders letter glyphs and circle at each vertex (default: true). */
  readonly showLabels?: boolean;
}

/**
 * Effect Schema for MandalaPolygonConfig validation.
 */
export const MandalaPolygonConfigSchema = Schema.Struct({
  radius: Schema.optional(Schema.Number),
  width: Schema.optional(Schema.Number),
  height: Schema.optional(Schema.Number),
  strokeColor: Schema.optional(Schema.String),
  fillColor: Schema.optional(Schema.String),
  strokeWidth: Schema.optional(Schema.Number),
  showLabels: Schema.optional(Schema.Boolean),
});

/**
 * Result payload containing the generated standalone SVG and geometry data.
 */
export interface MandalaSvgResult {
  /** Standalone valid SVG XML string. */
  readonly svg: string;
  /** 22 perimeter alphabet vertex coordinates. */
  readonly vertices: readonly MandalaVertex[];
  /** Rendered word polygon paths. */
  readonly polygons: readonly MandalaPolygon[];
  /** Canvas dimensions. */
  readonly dimensions: { readonly width: number; readonly height: number };

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Generates the 22 circular vertex coordinates for the Hebrew alphabet disk.
 */
export type GenerateAlphabetVerticesFn = (
  radius: number,
  center?: { readonly x: number; readonly y: number }
) => readonly MandalaVertex[];

/**
 * Renders a collection of words or word vectors as a standalone mandala SVG.
 */
export type RenderWordMandalaFn = (
  words: readonly (string | readonly number[])[],
  config?: MandalaPolygonConfig
) => MandalaSvgResult;

/**
 * Input payload types supported by the legacy visualizer plugin.
 */
export type WordPolygonInput = CipherGeometry | readonly CipherPoint[];

/**
 * Configuration options for the legacy visualizer plugin.
 */
export interface WordPolygonOptions {
  readonly stroke?: string;
  readonly strokeWidth?: number;
  readonly showNodes?: boolean;
}
