/**
 * Visualizer Plugin Registry Quad Implementation.
 *
 * Mathematical Algorithm & Dimension Heuristics:
 * In the 50-step deciphering lifecycle (Step 49: Persistence & Export), geometric and numerical
 * cipher artifacts require automated routing to specialized visualizers:
 *
 * 1. Recursive Power-of-Three Fractal Grids:
 *    For square matrices M in M_{NxN}(R) where N = 3^k (k >= 1):
 *    Partitions the grid into nine recursive macro-quadrants delineated by primary focal
 *    power points at p_1 = floor(N / 3) and p_2 = floor(2N / 3).
 *    Routes to: "fractal" (aliases: ["rule-of-thirds", "thirds", "fractal-pixels"]).
 *
 * 2. Continuous Resonant Plates (Chladni Resonators):
 *    For general square matrices M in M_{NxN}(R) (arbitrary square dimension m = n):
 *    Models 2D vibrational nodal line acoustics using Chladni eigenfunctions:
 *    w(x, y) = a * sin(n * pi * x / L) * sin(m * pi * y / L) - b * sin(m * pi * x / L) * sin(n * pi * y / L) = 0
 *    Routes to: "cymatic" (aliases: ["chladni", "cymatics", "sand"]).
 *
 * 3. Polygonal Word Mandalas:
 *    For 1D sequences of words or glyph character paths W = (w_1, w_2, ..., w_m):
 *    Projects Hebrew characters onto the 22-vertex unit circle S^1 inscribed with
 *    regular 22-gons preserving modular distance in Z/22Z.
 *    Routes to: "mandala" (aliases: ["glyph-circle", "word-polygon", "polygon"]).
 *
 * Ring Z/22Z Invariant:
 * Canonical residue wrapping is preserved across Hebrew alphabet transformations:
 *   mod_{22}(n) = ((n mod 22) + 22) mod 22
 *
 * Algorithmic Complexity:
 * - Plugin registration: O(A) where A is the count of registered aliases.
 * - Primary and alias lookup: O(1) constant time via Map hash tables.
 * - Heuristic dimension inspection: O(R) where R is matrix row count.
 *
 * @module VisualizerRegistry
 */

// IMPLEMENTER INSTRUCTIONS:
// - Maintain internal Map<string, UnifiedVisualizerPlugin> for primary plugin lookup.
// - Maintain internal Map<string, string> for alias-to-primary-name resolution.
// - Resolve lookups in O(1) time complexity by checking primary map then alias map.
// - Deeply freeze all returned descriptors and descriptor arrays with Object.freeze().
// - Throw VisualizerNotFoundError for unregistered plugins or unrecognized topologies.

import type {
  VisualizerOutput,
  IVisualizerPlugin,
  VisualizerPluginDescriptor,
  VisualizerRegistryInterface,
} from "./visualizer-registry.types.ts";
import { VisualizerNotFoundError } from "./visualizer-registry.types.ts";
import type {
  VisualizerPlugin,
  VisualizerRenderContext,
  RequiredLibrary,
} from "../types.ts";
import { renderFractalViewer } from "../plugins/rule-of-thirds-fractal/index.ts";
import { renderCymaticPlate } from "../plugins/cymatic-plate/index.ts";
import { renderWordMandala } from "../plugins/word-polygon/index.ts";
import { ruleOfThirdsFractalPlugin } from "../plugins/rule-of-thirds-fractal/index.ts";
import { cymaticPlatePlugin } from "../plugins/cymatic-plate/index.ts";
import { wordPolygonPlugin } from "../plugins/word-polygon/index.ts";

/**
 * Checks whether an integer n >= 3 is an exact power of three (3^k for k >= 1).
 *
 * @param n - Candidate dimension integer.
 * @returns True if n in {3, 9, 27, 81, ...}.
 */
function isPowerOfThree(n: number): boolean {
  if (n < 3) return false;
  let val = n;
  while (val > 1) {
    if (val % 3 !== 0) return false;
    val = Math.floor(val / 3);
  }
  return val === 1;
}

/**
 * Checks whether an input represents a 2D square matrix of numbers.
 *
 * @param input - Arbitrary input value.
 * @returns True if input is a non-empty square matrix of numbers.
 */
function isSquareMatrix(input: unknown): input is readonly (readonly number[])[] {
  if (!Array.isArray(input) || input.length === 0) return false;
  const n = input.length;
  for (let i = 0; i < n; i++) {
    const row: unknown = input[i];
    if (!Array.isArray(row) || row.length !== n) return false;
    for (let j = 0; j < n; j++) {
      if (typeof row[j] !== "number") return false;
    }
  }
  return true;
}

/**
 * Checks whether an input is a 1D non-empty array of strings.
 *
 * @param input - Arbitrary input value.
 * @returns True if input is a non-empty array of strings.
 */
function isStringArray(input: unknown): input is readonly string[] {
  if (!Array.isArray(input) || input.length === 0) return false;
  for (let i = 0; i < input.length; i++) {
    if (typeof input[i] !== "string") return false;
  }
  return true;
}

/**
 * Unified plugin type fulfilling both IVisualizerPlugin and the legacy VisualizerPlugin contract.
 */
export interface UnifiedVisualizerPlugin extends IVisualizerPlugin {
  readonly id: string;
  readonly requiredLibraries: readonly RequiredLibrary[];
  canHandle(data: unknown): boolean;
  renderClientScript(data: unknown, context: VisualizerRenderContext): string;
}

/**
 * Adapts an incoming plugin into a UnifiedVisualizerPlugin satisfying all consumer contracts.
 *
 * @param plugin - Plugin conforming to IVisualizerPlugin or legacy VisualizerPlugin.
 * @returns Complete unified plugin representation.
 */
function adaptPlugin(plugin: IVisualizerPlugin | VisualizerPlugin): UnifiedVisualizerPlugin {
  if ("canRender" in plugin) {
    const p = plugin;
    const legacyId = "id" in p && typeof (p as { readonly id?: unknown }).id === "string"
      ? (p as { readonly id: string }).id
      : p.name;
    const reqLibs = "requiredLibraries" in p && Array.isArray((p as { readonly requiredLibraries?: unknown }).requiredLibraries)
      ? (p as { readonly requiredLibraries: readonly RequiredLibrary[] }).requiredLibraries
      : ([] as readonly RequiredLibrary[]);

    return {
      name: p.name,
      id: legacyId,
      aliases: p.aliases ?? [],
      description: p.description,
      requiredLibraries: reqLibs,
      canRender: (input: unknown) => p.canRender(input),
      canHandle: (data: unknown) => {
        if ("canHandle" in p && typeof (p as { readonly canHandle?: unknown }).canHandle === "function") {
          return (p as { readonly canHandle: (d: unknown) => boolean }).canHandle(data);
        }
        return p.canRender(data);
      },
      render: (input: unknown, options?: Readonly<Record<string, unknown>>) => p.render(input, options),
      renderClientScript: (data: unknown, context: VisualizerRenderContext) => {
        if ("renderClientScript" in p && typeof (p as { readonly renderClientScript?: unknown }).renderClientScript === "function") {
          return (p as { readonly renderClientScript: (d: unknown, c: VisualizerRenderContext) => string }).renderClientScript(data, context);
        }
        const output = p.render(data);
        return `
          (function() {
            var container = document.getElementById("${context.containerId}");
            if (container) {
              container.innerHTML = ${JSON.stringify(output.html)};
            }
          })();
        `;
      },
    };
  }

  const legacy = plugin;
  return {
    name: legacy.id,
    id: legacy.id,
    aliases: [],
    description: legacy.description,
    requiredLibraries: legacy.requiredLibraries ?? [],
    canRender: (input: unknown) => legacy.canHandle(input),
    canHandle: (data: unknown) => legacy.canHandle(data),
    render: (input: unknown) => ({
      html: `<div id="legacy-viz-${legacy.id}"></div>`,
      data: input,
    }),
    renderClientScript: (data: unknown, context: VisualizerRenderContext) =>
      legacy.renderClientScript(data, context),
  };
}

/** Pre-registered default Rule of Thirds Fractal Visualizer plugin. */
const defaultFractalPlugin: UnifiedVisualizerPlugin = Object.freeze({
  name: "fractal",
  id: "rule-of-thirds",
  aliases: Object.freeze(["rule-of-thirds", "thirds", "fractal-pixels"]),
  description: "Rule of Thirds fractal pixel visualizer with 3x3 macro region dividers and focal node power points",
  requiredLibraries: Object.freeze([]),
  canRender: (input: unknown): boolean => isSquareMatrix(input),
  canHandle: (data: unknown): boolean => isSquareMatrix(data),
  render: (input: unknown, options?: Readonly<Record<string, unknown>>): VisualizerOutput => {
    if (isSquareMatrix(input)) {
      const result = renderFractalViewer(input, options);
      return Object.freeze({
        html: `<div class="fractal-visualizer-container">${result.svg}</div>`,
        svg: result.svg,
        data: result,
      });
    }
    return Object.freeze({
      html: `<div class="visualizer-error">Fractal visualizer requires a square numeric matrix.</div>`,
    });
  },
  renderClientScript: (data: unknown, context: VisualizerRenderContext): string => {
    return ruleOfThirdsFractalPlugin.renderClientScript(data, context);
  },
});

/** Pre-registered default Cymatic Resonant Plate Visualizer plugin. */
const defaultCymaticPlugin: UnifiedVisualizerPlugin = Object.freeze({
  name: "cymatic",
  id: "cymatics",
  aliases: Object.freeze(["chladni", "cymatics", "sand"]),
  description: "Cymatics resonant plate simulating vibrational nodal sand patterns on a square plate",
  requiredLibraries: Object.freeze(["plotly" as RequiredLibrary]),
  canRender: (input: unknown): boolean => isSquareMatrix(input),
  canHandle: (data: unknown): boolean => isSquareMatrix(data),
  render: (input: unknown, options?: Readonly<Record<string, unknown>>): VisualizerOutput => {
    if (isSquareMatrix(input)) {
      const result = renderCymaticPlate(input, options);
      return Object.freeze({
        html: result.html,
        data: result,
      });
    }
    return Object.freeze({
      html: `<div class="visualizer-error">Cymatic plate visualizer requires a square numeric matrix.</div>`,
    });
  },
  renderClientScript: (data: unknown, context: VisualizerRenderContext): string => {
    return cymaticPlatePlugin.renderClientScript(data, context);
  },
});

/** Pre-registered default Word Polygon Mandala Visualizer plugin. */
const defaultMandalaPlugin: UnifiedVisualizerPlugin = Object.freeze({
  name: "mandala",
  id: "polygon",
  aliases: Object.freeze(["glyph-circle", "word-polygon", "polygon"]),
  description: "Word geometric vector path circular mandala visualizer using Two.js vector graphics",
  requiredLibraries: Object.freeze(["two" as RequiredLibrary]),
  canRender: (input: unknown): boolean => isStringArray(input) || (Array.isArray(input) && input.length > 0),
  canHandle: (data: unknown): boolean => isStringArray(data) || (typeof data === "object" && data !== null && "points" in data),
  render: (input: unknown, options?: Readonly<Record<string, unknown>>): VisualizerOutput => {
    if (isStringArray(input)) {
      const result = renderWordMandala(input, options);
      return Object.freeze({
        html: `<div class="mandala-visualizer-container">${result.svg}</div>`,
        svg: result.svg,
        data: result,
      });
    }
    return Object.freeze({
      html: `<div class="visualizer-error">Mandala visualizer requires a 1D word array or coordinate vectors.</div>`,
    });
  },
  renderClientScript: (data: unknown, context: VisualizerRenderContext): string => {
    return wordPolygonPlugin.renderClientScript(data, context);
  },
});

/**
 * Extensible Visualizer Plugin Registry.
 *
 * Manages visualization plugin registration, alias resolution, and automatic dimension-based
 * heuristic routing for cipher artifacts.
 *
 * @example
 * ```typescript
 * const registry = new VisualizerRegistry();
 * const fractal = registry.get("fractal");
 * const byAlias = registry.get("rule-of-thirds");
 * const detected = registry.autoDetect([[1, 2], [3, 4]]);
 * ```
 */
export class VisualizerRegistry implements VisualizerRegistryInterface {
  private readonly plugins = new Map<string, UnifiedVisualizerPlugin>();
  private readonly aliases = new Map<string, string>();

  /**
   * Constructs a new VisualizerRegistry instance.
   *
   * @param registerDefaults - If true, pre-registers fractal, cymatic, and mandala plugins.
   */
  constructor(registerDefaults: boolean = true) {
    if (registerDefaults) {
      this.register(defaultFractalPlugin);
      this.register(defaultCymaticPlugin);
      this.register(defaultMandalaPlugin);
    }
  }

  /**
   * Total number of registered primary plugins.
   */
  get size(): number {
    return this.plugins.size;
  }

  /**
   * Registers a new visualizer plugin, indexing its primary name and all specified aliases.
   *
   * Algorithmic Complexity: O(A) where A is the count of aliases.
   *
   * @param plugin - Plugin implementation satisfying IVisualizerPlugin or VisualizerPlugin.
   *
   * @example
   * ```typescript
   * registry.register({
   *   name: "custom-viz",
   *   aliases: ["custom-alias"],
   *   description: "Custom visualizer plugin",
   *   canRender: (input) => Array.isArray(input),
   *   render: () => ({ html: "<div>Custom</div>" }),
   * });
   * ```
   */
  register(plugin: IVisualizerPlugin | VisualizerPlugin): void {
    const unified = adaptPlugin(plugin);
    const primaryKey = unified.name.toLowerCase();
    this.plugins.set(primaryKey, unified);

    if (unified.aliases) {
      for (const alias of unified.aliases) {
        this.aliases.set(alias.toLowerCase(), primaryKey);
      }
    }
  }

  /**
   * Retrieves a plugin by primary name or registered alias (case-insensitive).
   *
   * Algorithmic Complexity: O(1) hash map lookup.
   *
   * @param nameOrAlias - Primary identifier or alias key.
   * @returns The resolved UnifiedVisualizerPlugin instance.
   * @throws {VisualizerNotFoundError} If no plugin matches the provided identifier.
   *
   * @example
   * ```typescript
   * const plugin = registry.get("fractal");
   * const aliasPlugin = registry.get("rule-of-thirds");
   * ```
   */
  get(nameOrAlias: string): UnifiedVisualizerPlugin {
    const key = nameOrAlias.toLowerCase();
    const direct = this.plugins.get(key);
    if (direct) return direct;

    const target = this.aliases.get(key);
    if (target) {
      const resolved = this.plugins.get(target);
      if (resolved) return resolved;
    }

    throw new VisualizerNotFoundError({
      name: nameOrAlias,
      message: `Visualizer plugin not found: '${nameOrAlias}'`,
    });
  }

  /**
   * Returns true if a plugin is registered under the given primary name or alias.
   *
   * Algorithmic Complexity: O(1).
   *
   * @param nameOrAlias - Primary identifier or alias key.
   *
   * @example
   * ```typescript
   * if (registry.has("fractal")) {
   *   // Proceed with rendering
   * }
   * ```
   */
  has(nameOrAlias: string): boolean {
    const key = nameOrAlias.toLowerCase();
    return this.plugins.has(key) || this.aliases.has(key);
  }

  /**
   * Automatically selects the optimal visualizer plugin based on input dimensions and topology.
   *
   * Dimension Heuristics:
   * - 2D square matrix with dimension N = 3^k (k >= 1) -> "fractal"
   * - General 2D square matrix (m = n) -> "cymatic"
   * - 1D string array -> "mandala"
   * - Fallback: First registered plugin where plugin.canRender(input) returns true.
   *
   * Algorithmic Complexity: O(R) where R is row count of matrix.
   *
   * @param input - Candidate matrix, word array, or geometric structure.
   * @returns The resolved UnifiedVisualizerPlugin instance.
   * @throws {VisualizerNotFoundError} If no compatible plugin is registered.
   *
   * @example
   * ```typescript
   * const plugin = registry.autoDetect([[1, 2], [3, 4]]);
   * console.log(plugin.name); // "cymatic"
   * ```
   */
  autoDetect(input: unknown): UnifiedVisualizerPlugin {
    if (isSquareMatrix(input)) {
      const n = input.length;
      if (isPowerOfThree(n) && this.has("fractal")) {
        return this.get("fractal");
      }
      if (this.has("cymatic")) {
        return this.get("cymatic");
      }
    }

    if (isStringArray(input) && this.has("mandala")) {
      return this.get("mandala");
    }

    for (const plugin of this.plugins.values()) {
      if (plugin.canRender(input)) {
        return plugin;
      }
    }

    throw new VisualizerNotFoundError({
      name: "auto-detect",
      message: "No compatible visualizer plugin found for the provided input data.",
    });
  }

  /**
   * Lists descriptors for all registered plugins.
   * All returned descriptor records and arrays are deeply frozen.
   *
   * Algorithmic Complexity: O(P) where P is plugin count.
   *
   * @returns Readonly frozen array of frozen VisualizerPluginDescriptor records.
   *
   * @example
   * ```typescript
   * const descriptors = registry.listPlugins();
   * console.log(descriptors.map(d => d.name)); // ["fractal", "cymatic", "mandala"]
   * ```
   */
  listPlugins(): readonly VisualizerPluginDescriptor[] {
    return Object.freeze(
      Array.from(this.plugins.values()).map((p) =>
        Object.freeze({
          name: p.name,
          aliases: Object.freeze([...(p.aliases ?? [])]),
          description: p.description,
        })
      )
    );
  }

  /**
   * Unregisters a plugin by primary name, removing both the primary registration and all aliases.
   *
   * Algorithmic Complexity: O(A) where A is count of aliases.
   *
   * @param name - Primary identifier of the plugin to unregister.
   * @returns True if the plugin existed and was removed, false otherwise.
   *
   * @example
   * ```typescript
   * const removed = registry.unregister("custom-plugin");
   * ```
   */
  unregister(name: string): boolean {
    const key = name.toLowerCase();
    const plugin = this.plugins.get(key);
    if (!plugin) return false;

    this.plugins.delete(key);

    if (plugin.aliases) {
      for (const alias of plugin.aliases) {
        if (this.aliases.get(alias.toLowerCase()) === key) {
          this.aliases.delete(alias.toLowerCase());
        }
      }
    }

    for (const [alias, target] of this.aliases.entries()) {
      if (target === key) {
        this.aliases.delete(alias);
      }
    }

    return true;
  }

  /**
   * Backward-compatibility method to find a plugin capable of handling the data.
   *
   * @param data - Candidate payload.
   * @returns Resolved plugin or undefined if none compatible.
   */
  findHandler(data: unknown): UnifiedVisualizerPlugin | undefined {
    try {
      return this.autoDetect(data);
    } catch {
      return undefined;
    }
  }

  /**
   * Backward-compatibility method listing all registered plugins.
   *
   * @returns Readonly array of active plugins.
   */
  list(): readonly UnifiedVisualizerPlugin[] {
    return Object.freeze(Array.from(this.plugins.values()));
  }

  /**
   * Iterator implementation allowing for...of traversal over all registered plugins.
   */
  [Symbol.iterator](): Iterator<UnifiedVisualizerPlugin> {
    return this.plugins.values();
  }

  /**
   * Formats the registry as a clean diagnostic string.
   *
   * @returns String summary in the form "VisualizerRegistry(N plugins: p1, p2, ...)".
   */
  toString(): string {
    const names = Array.from(this.plugins.keys()).join(", ");
    return `VisualizerRegistry(${this.plugins.size} plugins: ${names})`;
  }
}

/**
 * Global singleton default visualizer plugin registry pre-configured with core plugins.
 */
export const defaultVisualizerRegistry = new VisualizerRegistry();
