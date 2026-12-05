/**
 * High-Level Cipher Show Visualization Orchestration API Implementation (TB-132).
 *
 * Architectural Position:
 * In the 50-step deciphering lifecycle (Step 49: Persistence & Export: High-Level Visualization Orchestration API),
 * this module coordinates visualizer plugin lookup, heuristic dimension routing, offline HTML rendering,
 * disk file exporting, and OS desktop window launching.
 *
 * Mathematical Algorithm & Orchestration Pipeline:
 * 1. Registry Resolution:
 *    Identifies the active plugin repository, defaulting to `defaultVisualizerRegistry`.
 * 2. Plugin Resolution & Heuristic Auto-Detection:
 *    If an explicit visualizer or alias is provided, fetches the matching plugin via `registry.get(nameOrAlias)`
 *    (O(1) lookup). If omitted, delegates to `registry.autoDetect(matrix)` which analyzes matrix dimensions:
 *    - For matrices M in M_{NxN}(R) where N = 3^k (k >= 1): routes to "fractal" (Rule of Thirds).
 *    - For general square matrices (m = n): routes to "cymatic" (Chladni Resonant Plate).
 *    - For string sequences / word arrays: routes to "mandala" (22-Vertex Glyph Mandala).
 * 3. Headless Offline HTML Rendering:
 *    Invokes `plugin.render(matrix, options.pluginOptions)` to generate standalone visual markup.
 * 4. Purity & Offline Verification:
 *    Audits markup via `assertOfflineHtml(html)` to guarantee zero external CDN or network dependencies.
 * 5. Window Launching or Disk Export:
 *    - If `launchWindow !== false`: dispatches to `openStandaloneWindow(html, options)` spawning a browser window.
 *    - If `exportMatrixHtml`: writes markup directly to `options.outputPath` using `node:fs/promises`.
 *
 * Ring Z/22Z Invariant:
 * Canonical residue wrapping is preserved across Hebrew alphabet transformations:
 *   mod_{22}(n) = ((n mod 22) + 22) mod 22
 *
 * Algorithmic Complexity:
 * - Plugin lookup: O(1) via hash maps, or O(R) for matrix dimension inspection.
 * - Rendering: O(R) where R is the plugin-specific rendering complexity.
 * - Window launching: O(1) OS process spawning.
 * - Disk write: O(N) where N is output HTML byte size.
 *
 * @module CipherShow
 */

// IMPLEMENTER INSTRUCTIONS:
// - Maintain zero external dependencies outside node:fs/promises, node:path, and internal SDK modules.
// - Strict prohibition of untyped expressions or type suppression directives.
// - Ensure all returned result objects are deeply frozen with Object.freeze().
// - Re-assert offline HTML integrity before writing to disk or launching windows.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import {
  defaultVisualizerRegistry,
  VisualizerRegistry,
  type IVisualizerPlugin,
} from "../visualizer-registry/index.ts";
import {
  openStandaloneWindow,
  assertOfflineHtml,
  type WindowProcessHandle,
} from "../open-standalone-window/index.ts";
import type { VisualizerPlugin } from "../types.ts";
import type {
  ShowMatrixOptions,
  ExportHtmlOptions,
  ShowMatrixResult,
  ShowMatrixFn,
  ExportMatrixHtmlFn,
} from "./cipher-show.types.ts";

/**
 * High-level orchestration function to render and display a matrix visualization.
 * Unifies plugin lookup, heuristic auto-detection, offline HTML rendering, and desktop window launching.
 *
 * Algorithmic Complexity: O(R) where R is renderer complexity.
 *
 * @param matrix - 2D numeric matrix input.
 * @param options - Visualization and window configuration options.
 * @returns Promise resolving to a deeply frozen ShowMatrixResult.
 * @throws {VisualizerNotFoundError} If an unknown visualizer name is specified or auto-detect fails.
 * @throws {OfflineViolationError} If generated markup contains external network references.
 *
 * @example
 * ```typescript
 * import { showMatrix } from "./cipher-show.ts";
 *
 * const matrix = [
 *   [0, 1, 2],
 *   [3, 4, 5],
 *   [6, 7, 8],
 * ];
 *
 * const result = await showMatrix(matrix, {
 *   title: "3x3 Magic Grid",
 *   launchWindow: true,
 * });
 * console.log(result.visualizerUsed); // "fractal"
 * ```
 */
export const showMatrix: ShowMatrixFn = async function showMatrix(
  matrix: readonly (readonly number[])[],
  options?: ShowMatrixOptions
): Promise<ShowMatrixResult> {
  const registry = options?.registry ?? defaultVisualizerRegistry;

  const plugin = options?.visualizer
    ? registry.get(options.visualizer)
    : registry.autoDetect(matrix);

  const output = plugin.render(matrix, options?.pluginOptions);
  const html = output.html;

  assertOfflineHtml(html);

  const shouldLaunch = options?.launchWindow ?? true;
  let windowHandle: WindowProcessHandle | undefined;

  if (shouldLaunch) {
    const handle = await openStandaloneWindow(html, options);
    windowHandle = handle;
  }

  const visualizerUsed = plugin.name;

  const result: ShowMatrixResult = {
    html,
    windowHandle,
    visualizerUsed,

    toString(): string {
      const winState = windowHandle ? `PID ${windowHandle.pid ?? "active"}` : "headless";
      return `ShowMatrixResult(visualizer: "${visualizerUsed}", window: ${winState}, bytes: ${html.length})`;
    },

    toJSON(): Record<string, unknown> {
      return {
        visualizerUsed,
        html,
        windowHandle: windowHandle
          ? {
              pid: windowHandle.pid,
              filePath: windowHandle.filePath,
              command: windowHandle.command,
            }
          : undefined,
      };
    },
  };

  return Object.freeze(result);
};

/**
 * High-level orchestration function to render and write visualization HTML directly to disk.
 * Does not spawn an OS desktop window.
 *
 * Algorithmic Complexity: O(R + N) where R is renderer complexity and N is HTML byte size.
 *
 * @param matrix - 2D numeric matrix input.
 * @param options - File export and visualizer configuration options.
 * @returns Promise resolving to the destination file path.
 * @throws {VisualizerNotFoundError} If an unknown visualizer name is specified or auto-detect fails.
 * @throws {OfflineViolationError} If generated markup contains external network references.
 *
 * @example
 * ```typescript
 * import { exportMatrixHtml } from "./cipher-show.ts";
 *
 * const matrix = [
 *   [1, 2],
 *   [3, 4],
 * ];
 *
 * await exportMatrixHtml(matrix, {
 *   outputPath: "./reports/chladni.html",
 *   visualizer: "cymatic",
 * });
 * ```
 */
export const exportMatrixHtml: ExportMatrixHtmlFn = async function exportMatrixHtml(
  matrix: readonly (readonly number[])[],
  options: ExportHtmlOptions
): Promise<string> {
  const registry = options.registry ?? defaultVisualizerRegistry;

  const plugin = options.visualizer
    ? registry.get(options.visualizer)
    : registry.autoDetect(matrix);

  const output = plugin.render(matrix, options.pluginOptions);
  const html = output.html;

  assertOfflineHtml(html);

  const destPath = options.outputPath;
  await mkdir(dirname(destPath), { recursive: true });
  await writeFile(destPath, html, "utf-8");

  return destPath;
};

/**
 * Backward compatibility function for showing a matrix or geometric dataset.
 *
 * @deprecated Prefer `showMatrix` for type-safe matrix visualization orchestration.
 * @param matrix - 2D numeric matrix input.
 * @param options - Visualization options.
 * @param registry - Optional custom visualizer registry.
 * @returns Promise resolving to ShowMatrixResult.
 */
export async function show(
  matrix: readonly (readonly number[])[],
  options?: ShowMatrixOptions,
  registry?: VisualizerRegistry
): Promise<ShowMatrixResult> {
  return showMatrix(matrix, {
    ...options,
    registry: registry ?? options?.registry,
  });
}

/**
 * Backward compatibility function for exporting visualization HTML to disk.
 *
 * @deprecated Prefer `exportMatrixHtml` for type-safe file export orchestration.
 * @param matrix - 2D numeric matrix input.
 * @param outputPath - Destination filesystem path.
 * @param options - Visualization options.
 * @param registry - Optional custom visualizer registry.
 * @returns Promise resolving to destination file path.
 */
export async function exportHtml(
  matrix: readonly (readonly number[])[],
  outputPath: string,
  options?: Omit<ExportHtmlOptions, "outputPath">,
  registry?: VisualizerRegistry
): Promise<string> {
  return exportMatrixHtml(matrix, {
    ...options,
    outputPath,
    registry: registry ?? options?.registry,
  });
}

/**
 * Registers a new visualizer plugin into the global singleton registry.
 *
 * @param plugin - Plugin conforming to IVisualizerPlugin or legacy VisualizerPlugin.
 */
export function registerVisualizer(plugin: IVisualizerPlugin | VisualizerPlugin): void {
  defaultVisualizerRegistry.register(plugin);
}
