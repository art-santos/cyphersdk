/**
 * Types & Contracts for the High-Level Cipher Show Orchestration API Quad (TB-132).
 *
 * Architectural Position:
 * In the 50-step deciphering lifecycle (Step 49: Persistence & Export: High-Level Visualization Orchestration API),
 * CipherShow provides the developer-facing unified API surface that coordinates visualizer plugin lookup,
 * heuristic auto-detection, headless HTML generation, disk export, and desktop window launching.
 *
 * Mathematical Context & Symmetries:
 * In cryptographic matrix harmonics, geometric cipher artifacts (e.g. 3^k recursive fractal grids,
 * Chladni cymatic nodal lines, 22-vertex glyph mandalas) are projected into standalone visual formats.
 * Matrices M in M_{NxN}(R) with dimension N = 3^k invoke fractal multi-scale recursive decomposition,
 * while arbitrary square matrices m = n trigger continuous Chladni vibrational resonance.
 *
 * Ring Z/22Z Invariant:
 * Modular arithmetic across Hebrew alphabet residues adheres to the finite ring Z/22Z:
 *   mod_{22}(n) = ((n mod 22) + 22) mod 22
 *
 * Algorithmic Complexity:
 * - Plugin Resolution: O(1) via registry hash maps, or O(R) for heuristic auto-detection.
 * - Rendering: O(R) where R is the underlying visualizer plugin algorithmic complexity.
 * - Window Launching: O(1) OS process spawning.
 * - File Export: O(N) where N is HTML document byte length.
 *
 * @module CipherShowTypes
 */

import type {
  WindowProcessHandle,
  StandaloneWindowOptions,
} from "../open-standalone-window/open-standalone-window.types.ts";
import type { VisualizerRegistry } from "../visualizer-registry/visualizer-registry.ts";

/**
 * Configuration options for displaying a matrix visualization.
 * Extends StandaloneWindowOptions to provide full control over window geometry,
 * frameless mode, themes, and plugin routing.
 *
 * @example
 * ```typescript
 * const options: ShowMatrixOptions = {
 *   title: "Deciphered 3x3 Magic Grid",
 *   visualizer: "fractal",
 *   launchWindow: true,
 *   width: 1024,
 *   height: 768,
 * };
 * ```
 */
export interface ShowMatrixOptions extends StandaloneWindowOptions {
  /**
   * Optional visualizer plugin name or registered alias.
   * If omitted, automatically detects the optimal plugin via heuristic dimension analysis.
   */
  readonly visualizer?: "fractal" | "cymatic" | "mandala" | string;

  /**
   * Custom options forwarded directly to the target visualizer plugin's render function.
   */
  readonly pluginOptions?: Readonly<Record<string, unknown>>;

  /**
   * If false, generates and returns the standalone HTML without launching a desktop window.
   * Defaults to true.
   */
  readonly launchWindow?: boolean;

  /**
   * Optional custom VisualizerRegistry instance.
   * Defaults to the global singleton `defaultVisualizerRegistry`.
   */
  readonly registry?: VisualizerRegistry;
}

/**
 * Configuration options for exporting visualization HTML directly to a disk file.
 * Extends ShowMatrixOptions with a mandatory outputPath destination.
 *
 * @example
 * ```typescript
 * const exportOptions: ExportHtmlOptions = {
 *   outputPath: "./reports/matrix-visual.html",
 *   visualizer: "cymatic",
 *   title: "Chladni Resonance Report",
 * };
 * ```
 */
export interface ExportHtmlOptions extends ShowMatrixOptions {
  /**
   * Target filesystem destination for the exported standalone HTML file.
   */
  readonly outputPath: string;
}

/**
 * Immutable result payload returned from a showMatrix orchestration call.
 */
export interface ShowMatrixResult {
  /**
   * Complete, standalone, self-contained HTML markup string representing the visualization.
   */
  readonly html: string;

  /**
   * Optional process handle to the active desktop window and hosted file if a window was launched.
   * Undefined if launchWindow was set to false.
   */
  readonly windowHandle?: WindowProcessHandle;

  /**
   * Primary canonical identifier of the visualizer plugin utilized (e.g. "fractal", "cymatic").
   */
  readonly visualizerUsed: string;

  /**
   * Formats the result as a clean diagnostic summary string.
   */
  toString(): string;

  /**
   * Produces a JSON-serializable snapshot of the visualization result.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * High-level orchestration function to render and display a matrix visualization.
 *
 * @param matrix - 2D numeric matrix input.
 * @param options - Visualization and window configuration options.
 * @returns Promise resolving to a deeply frozen ShowMatrixResult.
 */
export type ShowMatrixFn = (
  matrix: readonly (readonly number[])[],
  options?: ShowMatrixOptions
) => Promise<ShowMatrixResult>;

/**
 * High-level orchestration function to render and write visualization HTML to disk.
 *
 * @param matrix - 2D numeric matrix input.
 * @param options - File export and visualizer configuration options.
 * @returns Promise resolving to the destination file path.
 */
export type ExportMatrixHtmlFn = (
  matrix: readonly (readonly number[])[],
  options: ExportHtmlOptions
) => Promise<string>;

/**
 * Backward compatibility type aliases for legacy consumers.
 */
export type CipherShowOptions = ShowMatrixOptions;
export type CipherShowResult = ShowMatrixResult;
