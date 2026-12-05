/**
 * Visual Geometry Plotter & Temple Mode (Phase 5 / Saga 5).
 * Standalone 3D WebGL (Three.js), Vector SVG, High-Res Terminal Projections, and MathBox Explorer.
 *
 * Backwards compatibility facade delegating to geometry/src/visualizer/.
 */

export {
  COLOR_OUTER_WALL_AMBER,
  COLOR_INNER_SANCTUARY_BLUE,
  COLOR_CENTROID_GOLD,
  COLOR_KEYSTONE_PURPLE,
  COLOR_KEYSTONE_GOLD,
  DEFAULT_SVG_VIEWBOX_SIZE,
  projectCubeNodeIsometric,
  projectCubeNodeDimetric,
  renderKeystoneSvg,
  renderIsometricCubeSvg,
  renderTesseractSvg,
  generateSealVisualizerHtml,
  generateMathBoxExplorerHtml,
  renderTerminalProjections,
  exportVisualizerArtifacts,
  VISUALIZER_HTML_TITLE,
  THREE_JS_CDN_URL,
  ORBIT_CONTROLS_CDN_URL,
  MATHBOX_EXPLORER_HTML_TITLE,
  MATHBOX_JS_CDN_URL,
  MATHBOX_CSS_CDN_URL,
  MATHBOX_THREE_CDN_URL,
  MATHBOX_ORBIT_CONTROLS_CDN_URL
} from "../src/visualizer/index.ts";

export type {
  Point2D,
  KeystoneSvgOptions,
  IsometricCubeSvgOptions,
  TesseractSvgOptions,
  ProjectCubeNodeIsometricParams,
  ProjectCubeNodeDimetricParams,
  VisualizerHtmlOptions,
  VisualizerViewMode,
  GenerateSealVisualizerHtmlParams,
  MathBoxExplorerHtmlOptions,
  MathBoxViewMode,
  GenerateMathBoxExplorerHtmlParams,
  TerminalProjectionsOptions,
  TerminalProjectionsResult,
  RenderTerminalProjectionsParams,
  VisualizerArtifactsOptions,
  VisualizerArtifactsResult,
  ExportVisualizerArtifactsInput
} from "../src/visualizer/index.ts";
