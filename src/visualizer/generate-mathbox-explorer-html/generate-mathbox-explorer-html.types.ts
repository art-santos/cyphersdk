/**
 * Type definitions and constants for MathBox Interactive Explorer HTML generator.
 * Integrates MathBox and Three.js for 3D Cube, 4D Tesseract projections, and Shader Matrices.
 */

export const MATHBOX_EXPLORER_HTML_TITLE = "MathBox Interactive Explorer: The Dual-Geometric Seal of Revelation 22:21" as const;
export const MATHBOX_JS_CDN_URL = "https://unpkg.com/mathbox@2.3.1/build/bundle/mathbox.js" as const;
export const MATHBOX_CSS_CDN_URL = "https://unpkg.com/mathbox@2.3.1/build/mathbox.css" as const;
export const MATHBOX_THREE_CDN_URL = "https://unpkg.com/three@0.137.0/build/three.min.js" as const;
export const MATHBOX_ORBIT_CONTROLS_CDN_URL = "https://unpkg.com/three@0.137.0/examples/js/controls/OrbitControls.js" as const;

export type MathBoxViewMode = "cube" | "tesseract" | "matrix" | "shaders";

export interface MathBoxExplorerHtmlOptions {
  readonly title?: string;
  readonly defaultView?: MathBoxViewMode;
  readonly threeCdnUrl?: string;
  readonly mathboxCdnUrl?: string;
  readonly mathboxCssCdnUrl?: string;
  readonly orbitControlsCdnUrl?: string;
  readonly embedData?: boolean;
}

export type GenerateMathBoxExplorerHtmlParams = MathBoxExplorerHtmlOptions;
