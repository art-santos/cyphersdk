/**
 * Types & Contracts for the Visualizer Plugin Registry Quad.
 *
 * Mathematical Context:
 * In the 50-step deciphering lifecycle (Step 49: Persistence & Export), visualizer plugins
 * transform matrix representations, gematria residues, and linguistic graphs into visual artifacts.
 * Matrices M in M_{NxN}(R) with dimension N = 3^k (k >= 1) invoke fractal multi-scale recursive
 * decomposition, while general square matrices m = n utilize cymatic Chladni nodal line vibrations.
 * Linear character sequences and polygonal word boundaries invoke circular mandala projection.
 *
 * Ring Preservation:
 * Modular arithmetic across Hebrew alphabet residues adheres to the finite ring Z/22Z:
 *   mod_{22}(n) = ((n mod 22) + 22) mod 22
 *
 * Algorithmic Complexity:
 * - Plugin registration: O(A) where A is the number of aliases registered.
 * - Primary and alias lookup: O(1) constant time via hash maps.
 * - Heuristic auto-detection: O(R * C) for dimension inspection where R, C are matrix dimensions.
 *
 * @module VisualizerRegistryTypes
 */

import { Schema } from "effect";

/**
 * Thrown when requesting an unregistered visualizer plugin or when auto-detection fails.
 * Extends Schema.TaggedError for algebraic pattern matching via Effect.catchTags.
 *
 * @example
 * ```typescript
 * throw new VisualizerNotFoundError({
 *   name: "unknown-plugin",
 *   message: "Visualizer plugin not found: 'unknown-plugin'",
 * });
 * ```
 */
export class VisualizerNotFoundError extends Schema.TaggedError<VisualizerNotFoundError>()(
  "VisualizerNotFoundError",
  {
    name: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Output structure produced by any visualizer plugin render call.
 */
export interface VisualizerOutput {
  /** Complete standalone HTML string markup. */
  readonly html: string;
  /** Optional standalone SVG markup string. */
  readonly svg?: string;
  /** Optional raw rendering data, coordinate models, or geometry artifacts. */
  readonly data?: unknown;
}

/**
 * Interface contract required of all visualizer plugins.
 */
export interface IVisualizerPlugin {
  /** Unique primary identifier (e.g. "fractal", "cymatic", "mandala"). */
  readonly name: string;
  /** Alternate lookup aliases (e.g. ["rule-of-thirds", "thirds"]). */
  readonly aliases?: readonly string[];
  /** Short descriptive summary of visualizer capabilities and algorithms. */
  readonly description: string;
  /** Returns true if plugin supports rendering the given matrix or data structure. */
  readonly canRender: (input: unknown) => boolean;
  /** Executes the visualization rendering pipeline to generate standalone markup. */
  readonly render: (
    input: unknown,
    options?: Readonly<Record<string, unknown>>
  ) => VisualizerOutput;
}

/**
 * Summary descriptor of a registered visualizer plugin.
 */
export interface VisualizerPluginDescriptor {
  /** Primary identifier of the registered plugin. */
  readonly name: string;
  /** All secondary registered aliases. */
  readonly aliases: readonly string[];
  /** Human-readable description of visualizer capabilities. */
  readonly description: string;
}

/**
 * Public interface contract for the VisualizerRegistry domain entity.
 */
export interface VisualizerRegistryInterface extends Iterable<IVisualizerPlugin> {
  /** Total number of primary registered plugins. */
  readonly size: number;

  /**
   * Registers a new visualizer plugin, indexing both its primary name and all aliases.
   *
   * @param plugin - Plugin conforming to IVisualizerPlugin.
   */
  register(plugin: IVisualizerPlugin): void;

  /**
   * Retrieves a plugin by primary name or registered alias.
   *
   * @param nameOrAlias - Primary identifier or alias key.
   * @returns The resolved IVisualizerPlugin instance.
   * @throws {VisualizerNotFoundError} If no plugin matches the name or alias.
   */
  get(nameOrAlias: string): IVisualizerPlugin;

  /**
   * Returns true if a plugin is registered under the given primary name or alias.
   *
   * @param nameOrAlias - Primary identifier or alias key.
   */
  has(nameOrAlias: string): boolean;

  /**
   * Automatically selects the best matching visualizer plugin based on input dimensions and topology.
   *
   * @param input - Candidate matrix, word array, or geometric structure.
   * @returns The optimal IVisualizerPlugin instance.
   * @throws {VisualizerNotFoundError} If no compatible plugin is registered.
   */
  autoDetect(input: unknown): IVisualizerPlugin;

  /**
   * Lists descriptors for all registered plugins.
   * All returned descriptor objects and arrays are deeply frozen.
   */
  listPlugins(): readonly VisualizerPluginDescriptor[];

  /**
   * Unregisters a plugin by primary name, removing both primary registration and associated aliases.
   *
   * @param name - Primary identifier of the plugin to remove.
   * @returns True if the plugin existed and was unregistered, false otherwise.
   */
  unregister(name: string): boolean;

  /** Formats the registry as a clean diagnostic string. */
  toString(): string;
}

/** Legacy interface alias for backward compatibility across SDK components. */
export type IVisualizerRegistry = VisualizerRegistryInterface;
