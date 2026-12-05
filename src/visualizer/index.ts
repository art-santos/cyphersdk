/**
 * Visualizer Subsystem Barrel.
 * Exports 3D/4D projections, vector SVGs, HTML visualizers, terminal projections, and artifact export engine.
 */

// 1. Constants & Common Types
export * from "./constants.ts";
export type * from "./types.ts";

// 2. Mathematical Projections
export { projectCubeNodeIsometric } from "./project-cube-node-isometric/index.ts";
export type * from "./project-cube-node-isometric/index.ts";

export { projectCubeNodeDimetric } from "./project-cube-node-dimetric/index.ts";
export type * from "./project-cube-node-dimetric/index.ts";

// 3. Vector SVG Generators
export {
  renderKeystoneSvg
} from "./render-keystone-svg/index.ts";
export type * from "./render-keystone-svg/index.ts";

export {
  renderIsometricCubeSvg
} from "./render-isometric-cube-svg/index.ts";
export type * from "./render-isometric-cube-svg/index.ts";

export {
  renderTesseractSvg,
  renderTesseractSvg as generateTesseractSvg
} from "./render-tesseract-svg/index.ts";
export type * from "./render-tesseract-svg/index.ts";

// 4. Standalone Seal Visualizer HTML
export {
  generateSealVisualizerHtml,
  VISUALIZER_HTML_TITLE,
  THREE_JS_CDN_URL,
  ORBIT_CONTROLS_CDN_URL
} from "./generate-seal-visualizer-html/index.ts";
export type * from "./generate-seal-visualizer-html/index.ts";

// 5. MathBox Interactive Explorer HTML
export {
  generateMathBoxExplorerHtml,
  MATHBOX_EXPLORER_HTML_TITLE,
  MATHBOX_JS_CDN_URL,
  MATHBOX_CSS_CDN_URL,
  MATHBOX_THREE_CDN_URL,
  MATHBOX_ORBIT_CONTROLS_CDN_URL
} from "./generate-mathbox-explorer-html/index.ts";
export type * from "./generate-mathbox-explorer-html/index.ts";

// 6. High-Res Terminal Projections
export { renderTerminalProjections } from "./render-terminal-projections/index.ts";
export type * from "./render-terminal-projections/index.ts";

// 7. Artifact Export Engine
export { exportVisualizerArtifacts } from "./export-visualizer-artifacts/index.ts";
export type * from "./export-visualizer-artifacts/index.ts";
