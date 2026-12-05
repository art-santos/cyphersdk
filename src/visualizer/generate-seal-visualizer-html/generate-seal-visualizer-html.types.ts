/**
 * Type definitions and constants for Standalone HTML5 Seal Visualizer.
 * Generates Three.js 3D WebGL / 2D Canvas interactive visualizer for the Dual-Geometric Seal.
 */

export const VISUALIZER_HTML_TITLE = "The Dual-Geometric Seal of Revelation 22:21" as const;
export const THREE_JS_CDN_URL = "https://unpkg.com/three@0.160.0/build/three.min.js" as const;
export const ORBIT_CONTROLS_CDN_URL = "https://unpkg.com/three@0.160.0/examples/js/controls/OrbitControls.js" as const;

export type VisualizerViewMode = "cube" | "keystone" | "temple" | "tesseract";

export interface VisualizerHtmlOptions {
  readonly title?: string;
  readonly embedData?: boolean;
  readonly defaultView?: VisualizerViewMode;
  readonly threeCdnUrl?: string;
  readonly orbitControlsCdnUrl?: string;
}

export type GenerateSealVisualizerHtmlParams = VisualizerHtmlOptions;
