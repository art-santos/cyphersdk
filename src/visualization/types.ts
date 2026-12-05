/**
 * Extensible Visualization Engine - Domain Types & Contracts
 */

export interface CipherPoint {
  readonly x: number;
  readonly y: number;
}

export interface CipherGeometry {
  /** Sequential coordinates defining the word's geometric vector shape */
  readonly points: readonly CipherPoint[];
  /** 2D numeric matrix representing Chladni / cymatic resonant plate */
  readonly matrix: readonly (readonly number[])[];
}

export interface VisualizerRenderContext {
  /** Unique DOM container element ID */
  readonly containerId: string;
  /** Width of the render container in pixels */
  readonly width: number;
  /** Height of the render container in pixels */
  readonly height: number;
  /** Color theme */
  readonly theme: "dark" | "light";
  /** Optional custom styling/behavior parameters */
  readonly options?: Record<string, unknown>;
}

export type RequiredLibrary = "plotly" | "two";

/**
 * Pluggable Visualizer Plugin Interface.
 * Implement this interface to introduce new visualization modes into the SDK.
 */
export interface VisualizerPlugin<T = unknown> {
  /** Unique plugin identifier (e.g. 'cymatics', 'polygon', 'spectrogram') */
  readonly id: string;
  /** Human-readable display title */
  readonly name: string;
  /** Short description of the visualization */
  readonly description: string;
  /** Required client-side libraries */
  readonly requiredLibraries: readonly RequiredLibrary[];
  /** Checks whether this plugin can visualize the given data */
  canHandle(data: unknown): boolean;
  /** Emits the client-side JavaScript snippet executed in the standalone browser window */
  renderClientScript(data: T, context: VisualizerRenderContext): string;
  /** Optional custom CSS injected into the page */
  getStyles?(context: VisualizerRenderContext): string;
}

export interface WindowOptions {
  /** Window and document title */
  readonly title?: string;
  /** Total window width in pixels (default: 1080) */
  readonly width?: number;
  /** Total window height in pixels (default: 720) */
  readonly height?: number;
  /** Dark or light aesthetic (default: 'dark') */
  readonly theme?: "dark" | "light";
  /** Explicit plugin ID or list of plugin IDs to render in multi-panel layout */
  readonly view?: string | readonly string[];
  /** Launch in app mode (frameless, without browser URL/tabs) */
  readonly appMode?: boolean;
  /** Optional destination path to persist the standalone HTML file */
  readonly outputPath?: string;
  /** Whether to automatically launch the OS desktop window (default: true) */
  readonly autoOpen?: boolean;
  /** Inlines 100% of vendor scripts into the HTML file for true offline portability (default: true) */
  readonly inlineScripts?: boolean;
  /** Custom options passed down to visualizer plugins */
  readonly pluginOptions?: Record<string, unknown>;
}

export interface ShowResult {
  /** Absolute file path of the generated standalone HTML file */
  readonly filePath: string;
  /** Full HTML markup */
  readonly html: string;
  /** OS execution command used (if autoOpen was true) */
  readonly command?: string;
}
