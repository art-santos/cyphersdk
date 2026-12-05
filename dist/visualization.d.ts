import { Schema } from 'effect';
import * as node_child_process from 'node:child_process';

/**
 * Extensible Visualization Engine - Domain Types & Contracts
 */
interface CipherPoint {
    readonly x: number;
    readonly y: number;
}
interface CipherGeometry {
    /** Sequential coordinates defining the word's geometric vector shape */
    readonly points: readonly CipherPoint[];
    /** 2D numeric matrix representing Chladni / cymatic resonant plate */
    readonly matrix: readonly (readonly number[])[];
}
interface VisualizerRenderContext {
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
type RequiredLibrary = "plotly" | "two";
/**
 * Pluggable Visualizer Plugin Interface.
 * Implement this interface to introduce new visualization modes into the SDK.
 */
interface VisualizerPlugin<T = unknown> {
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
interface WindowOptions {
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
interface ShowResult {
    /** Absolute file path of the generated standalone HTML file */
    readonly filePath: string;
    /** Full HTML markup */
    readonly html: string;
    /** OS execution command used (if autoOpen was true) */
    readonly command?: string;
}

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

declare const VisualizerNotFoundError_base: Schema.TaggedErrorClass<VisualizerNotFoundError, "VisualizerNotFoundError", {
    readonly _tag: Schema.tag<"VisualizerNotFoundError">;
} & {
    name: typeof Schema.String;
    message: typeof Schema.String;
}>;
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
declare class VisualizerNotFoundError extends VisualizerNotFoundError_base {
}
/**
 * Output structure produced by any visualizer plugin render call.
 */
interface VisualizerOutput {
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
interface IVisualizerPlugin {
    /** Unique primary identifier (e.g. "fractal", "cymatic", "mandala"). */
    readonly name: string;
    /** Alternate lookup aliases (e.g. ["rule-of-thirds", "thirds"]). */
    readonly aliases?: readonly string[];
    /** Short descriptive summary of visualizer capabilities and algorithms. */
    readonly description: string;
    /** Returns true if plugin supports rendering the given matrix or data structure. */
    readonly canRender: (input: unknown) => boolean;
    /** Executes the visualization rendering pipeline to generate standalone markup. */
    readonly render: (input: unknown, options?: Readonly<Record<string, unknown>>) => VisualizerOutput;
}
/**
 * Summary descriptor of a registered visualizer plugin.
 */
interface VisualizerPluginDescriptor {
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
interface VisualizerRegistryInterface extends Iterable<IVisualizerPlugin> {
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
type IVisualizerRegistry = VisualizerRegistryInterface;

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

/**
 * Unified plugin type fulfilling both IVisualizerPlugin and the legacy VisualizerPlugin contract.
 */
interface UnifiedVisualizerPlugin extends IVisualizerPlugin {
    readonly id: string;
    readonly requiredLibraries: readonly RequiredLibrary[];
    canHandle(data: unknown): boolean;
    renderClientScript(data: unknown, context: VisualizerRenderContext): string;
}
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
declare class VisualizerRegistry implements VisualizerRegistryInterface {
    private readonly plugins;
    private readonly aliases;
    /**
     * Constructs a new VisualizerRegistry instance.
     *
     * @param registerDefaults - If true, pre-registers fractal, cymatic, and mandala plugins.
     */
    constructor(registerDefaults?: boolean);
    /**
     * Total number of registered primary plugins.
     */
    get size(): number;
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
    register(plugin: IVisualizerPlugin | VisualizerPlugin): void;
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
    get(nameOrAlias: string): UnifiedVisualizerPlugin;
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
    has(nameOrAlias: string): boolean;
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
    autoDetect(input: unknown): UnifiedVisualizerPlugin;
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
    listPlugins(): readonly VisualizerPluginDescriptor[];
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
    unregister(name: string): boolean;
    /**
     * Backward-compatibility method to find a plugin capable of handling the data.
     *
     * @param data - Candidate payload.
     * @returns Resolved plugin or undefined if none compatible.
     */
    findHandler(data: unknown): UnifiedVisualizerPlugin | undefined;
    /**
     * Backward-compatibility method listing all registered plugins.
     *
     * @returns Readonly array of active plugins.
     */
    list(): readonly UnifiedVisualizerPlugin[];
    /**
     * Iterator implementation allowing for...of traversal over all registered plugins.
     */
    [Symbol.iterator](): Iterator<UnifiedVisualizerPlugin>;
    /**
     * Formats the registry as a clean diagnostic string.
     *
     * @returns String summary in the form "VisualizerRegistry(N plugins: p1, p2, ...)".
     */
    toString(): string;
}
/**
 * Global singleton default visualizer plugin registry pre-configured with core plugins.
 */
declare const defaultVisualizerRegistry: VisualizerRegistry;

interface BuildStandaloneHtmlParams {
    readonly plugins: readonly VisualizerPlugin[];
    readonly data: unknown;
    readonly options?: WindowOptions;
}

/**
 * Builds a standalone, self-contained HTML document rendering one or more visualizer plugins.
 */
declare function buildStandaloneHtml(params: BuildStandaloneHtmlParams): string;

declare const OfflineViolationError_base: Schema.TaggedErrorClass<OfflineViolationError, "OfflineViolationError", {
    readonly _tag: Schema.tag<"OfflineViolationError">;
} & {
    url: typeof Schema.String;
    message: typeof Schema.String;
}>;
/**
 * Thrown when generated HTML contains an external CDN, stylesheet, script, or web URL.
 * Extends Schema.TaggedError for algebraic pattern matching via Effect.catchTags.
 *
 * @example
 * ```typescript
 * throw new OfflineViolationError({
 *   url: "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
 *   message: "Offline violation: external resource detected: https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
 * });
 * ```
 */
declare class OfflineViolationError extends OfflineViolationError_base {
}
declare const WindowLaunchError_base: Schema.TaggedErrorClass<WindowLaunchError, "WindowLaunchError", {
    readonly _tag: Schema.tag<"WindowLaunchError">;
} & {
    command: typeof Schema.String;
    message: typeof Schema.String;
    cause: Schema.optional<typeof Schema.Unknown>;
}>;
/**
 * Thrown when spawning the desktop window process fails (e.g. binary not found or permission error).
 * Extends Schema.TaggedError for algebraic pattern matching via Effect.catchTags.
 *
 * @example
 * ```typescript
 * throw new WindowLaunchError({
 *   command: "google-chrome --app=file:///tmp/test.html",
 *   message: "Failed to spawn desktop window process: spawn ENOENT",
 * });
 * ```
 */
declare class WindowLaunchError extends WindowLaunchError_base {
}
/**
 * Minimal interface contract for child process instances returned by process launchers.
 */
interface WindowChildProcess {
    /** Process identifier of the spawned browser instance. */
    readonly pid?: number;
    /** Unreferences process from Node/Bun event loop. */
    readonly unref?: () => void;
    /** Attaches event listeners (e.g. "error", "exit"). */
    readonly on?: (event: string, listener: (...args: readonly unknown[]) => void) => void;
    /** Terminates child process. */
    readonly kill?: (signal?: Parameters<NonNullable<node_child_process.ChildProcess["kill"]>>[0]) => boolean | void;
}
/**
 * Pluggable process spawning function signature for dependency injection and testing.
 */
type SpawnFunction = (command: string, args: readonly string[], options?: Readonly<Record<string, unknown>>) => WindowChildProcess;
/**
 * Configuration options for opening a standalone desktop window.
 */
interface StandaloneWindowOptions {
    /** Window title bar text (default: "Matrix SDK Visualizer"). */
    readonly title?: string;
    /** Window width in pixels (default: 1024). */
    readonly width?: number;
    /** Window height in pixels (default: 768). */
    readonly height?: number;
    /** If true, opens window without browser address bars or navigation controls (default: true). */
    readonly frameless?: boolean;
    /** If true, removes the temporary HTML file when window is closed (default: true). */
    readonly autoCleanTempFile?: boolean;
    /** Custom destination path to persist the standalone HTML file. */
    readonly outputPath?: string;
    /** Whether to automatically launch the OS desktop window (default: true). */
    readonly autoOpen?: boolean;
    /** Backwards compatibility alias for frameless. */
    readonly appMode?: boolean;
    /** Optional custom command override for specialized desktop environments. */
    readonly customCommand?: string;
    /** Optional custom spawn function for dependency injection or testing. */
    readonly spawnFn?: SpawnFunction;
    /** Optional theme setting ('dark' | 'light'). */
    readonly theme?: "dark" | "light";
    /** Optional view plugin filter for multi-panel views. */
    readonly view?: string | readonly string[];
    /** Optional inline scripts flag. */
    readonly inlineScripts?: boolean;
    /** Optional custom plugin options. */
    readonly pluginOptions?: Readonly<Record<string, unknown>>;
}
/**
 * Handle to the active desktop window process and hosted temporary HTML file.
 */
interface WindowProcessHandle {
    /** Process ID of the spawned browser instance, if launched. */
    readonly pid: number | undefined;
    /** Absolute filesystem path to the hosted temporary HTML file. */
    readonly filePath: string;
    /** Terminates window process and deletes temporary HTML file if autoCleanTempFile is true. */
    readonly close: () => void;
    /** Complete standalone HTML string rendered in the window. */
    readonly html: string;
    /** OS execution command string used to launch the window, if launched. */
    readonly command?: string;
}
/**
 * Combined dual return type that functions synchronously and as a Promise for seamless ergonomics.
 */
interface StandaloneWindowExecution extends Promise<WindowProcessHandle>, WindowProcessHandle {
}
/**
 * Asserts that an HTML string contains zero external network references.
 *
 * @param html - Raw HTML markup string to audit.
 * @throws {OfflineViolationError} If external network URLs are detected.
 */
type AssertOfflineHtmlFn = (html: string) => void;
/**
 * Command and argument tuple produced by formatLaunchArguments.
 */
interface LaunchArgumentsResult {
    /** Executable binary name or command path. */
    readonly command: string;
    /** Array of CLI arguments passed to spawn. */
    readonly args: readonly string[];
}
/**
 * Formats OS execution command and arguments for launching a standalone desktop window.
 *
 * @param filePath - Absolute filesystem path to the HTML document.
 * @param options - Window configuration options.
 * @param osPlatform - Target operating system platform identifier.
 */
type FormatLaunchArgumentsFn = (filePath: string, options?: StandaloneWindowOptions, osPlatform?: NodeJS.Platform) => LaunchArgumentsResult;
/**
 * Launches a standalone desktop window rendering the provided HTML.
 *
 * @param html - Self-contained HTML document string.
 * @param options - Configuration options controlling window geometry and launch behavior.
 * @returns Promise resolving to a WindowProcessHandle with teardown controls.
 */
type OpenStandaloneWindowFn = (html: string, options?: StandaloneWindowOptions) => StandaloneWindowExecution;
/** Legacy type aliases for backward compatibility across SDK visualization components. */
type OpenStandaloneWindowOptions = StandaloneWindowOptions;
type OpenStandaloneWindowResult = WindowProcessHandle;

/**
 * @file Standalone Desktop Window Launcher Implementation (TB-131).
 * @module open-standalone-window
 */

/**
 * Asserts that an HTML string contains zero external network references.
 *
 * @param html - Raw HTML markup string to audit.
 * @throws {OfflineViolationError} If external network URLs are detected.
 */
declare const assertOfflineHtml: AssertOfflineHtmlFn;
/**
 * Formats OS execution command and arguments for launching a standalone desktop window.
 *
 * @param filePath - Absolute filesystem path to the HTML document.
 * @param options - Window configuration options.
 * @param osPlatform - Target operating system platform identifier.
 */
declare const formatLaunchArguments: FormatLaunchArgumentsFn;
/**
 * Launches a standalone desktop window rendering the provided HTML.
 *
 * @param html - Self-contained HTML document string.
 * @param options - Configuration options controlling window geometry and launch behavior.
 * @returns Combined Promise and WindowProcessHandle with teardown controls.
 */
declare const openStandaloneWindow: OpenStandaloneWindowFn;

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
interface ShowMatrixOptions extends StandaloneWindowOptions {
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
interface ExportHtmlOptions extends ShowMatrixOptions {
    /**
     * Target filesystem destination for the exported standalone HTML file.
     */
    readonly outputPath: string;
}
/**
 * Immutable result payload returned from a showMatrix orchestration call.
 */
interface ShowMatrixResult {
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
type ShowMatrixFn = (matrix: readonly (readonly number[])[], options?: ShowMatrixOptions) => Promise<ShowMatrixResult>;
/**
 * High-level orchestration function to render and write visualization HTML to disk.
 *
 * @param matrix - 2D numeric matrix input.
 * @param options - File export and visualizer configuration options.
 * @returns Promise resolving to the destination file path.
 */
type ExportMatrixHtmlFn = (matrix: readonly (readonly number[])[], options: ExportHtmlOptions) => Promise<string>;
/**
 * Backward compatibility type aliases for legacy consumers.
 */
type CipherShowOptions = ShowMatrixOptions;
type CipherShowResult = ShowMatrixResult;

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
declare const showMatrix: ShowMatrixFn;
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
declare const exportMatrixHtml: ExportMatrixHtmlFn;
/**
 * Backward compatibility function for showing a matrix or geometric dataset.
 *
 * @deprecated Prefer `showMatrix` for type-safe matrix visualization orchestration.
 * @param matrix - 2D numeric matrix input.
 * @param options - Visualization options.
 * @param registry - Optional custom visualizer registry.
 * @returns Promise resolving to ShowMatrixResult.
 */
declare function show(matrix: readonly (readonly number[])[], options?: ShowMatrixOptions, registry?: VisualizerRegistry): Promise<ShowMatrixResult>;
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
declare function exportHtml(matrix: readonly (readonly number[])[], outputPath: string, options?: Omit<ExportHtmlOptions, "outputPath">, registry?: VisualizerRegistry): Promise<string>;
/**
 * Registers a new visualizer plugin into the global singleton registry.
 *
 * @param plugin - Plugin conforming to IVisualizerPlugin or legacy VisualizerPlugin.
 */
declare function registerVisualizer(plugin: IVisualizerPlugin | VisualizerPlugin): void;

/**
 * Types & Contracts for Headless Cymatic Chladni Resonance Plate Quad.
 *
 * Mathematical Context:
 * In physical acoustic experimentation and matrix vibration harmonics, 2D matrices
 * map to standing acoustic wave resonance patterns over a square resonant plate.
 * The classical Chladni wave equation is formulated as:
 *
 * $$w(x, y) = a \sin(n \pi x) \sin(m \pi y) + b \sin(m \pi x) \sin(n \pi y)$$
 *
 * Modal Parameters:
 * - Vertical Harmonic Mode:   $$n = (\text{row\_sum} \pmod 7) + 1$$
 * - Horizontal Harmonic Mode: $$m = (\text{col\_sum} \pmod 7) + 1$$
 * - Horizontal Amplitude:     $$a = \cos(\text{grand\_total} \times \pi / 22)$$
 * - Vertical Amplitude:       $$b = \sin(\text{grand\_total} \times \pi / 22)$$
 *
 * Ring Preservation:
 * In Hebrew gematria matrix arithmetic, residues reside in the finite ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Parameter Derivation: $O(N \times M)$ where input matrix is $N \times M$.
 * - Headless Wave Grid Computation: $O(R^2)$ where $R$ is calculation grid resolution.
 *
 * @module CymaticPlateTypes
 */

/**
 * Derived physical wave parameters for Chladni resonance calculation.
 */
interface ChladniParameters {
    /** Harmonic mode along horizontal axis. */
    readonly m: number;
    /** Harmonic mode along vertical axis. */
    readonly n: number;
    /** Horizontal modal amplitude. */
    readonly a: number;
    /** Vertical modal amplitude. */
    readonly b: number;
    /** Grid resolution per axis. */
    readonly resolution: number;
}
/**
 * Effect-TS Schema validator for ChladniParameters.
 */
declare const ChladniParametersSchema: Schema.Struct<{
    m: typeof Schema.Number;
    n: typeof Schema.Number;
    a: typeof Schema.Number;
    b: typeof Schema.Number;
    resolution: typeof Schema.Number;
}>;
/**
 * Visual styling and computation options for CymaticPlate.
 */
interface CymaticPlateConfig {
    /** Grid resolution across each axis (default: 50). */
    readonly resolution?: number;
    /** Plotly color scale identifier (default: "Viridis"). */
    readonly colorScale?: string;
    /** Chart title text. */
    readonly title?: string;
}
/**
 * Effect-TS Schema validator for CymaticPlateConfig.
 */
declare const CymaticPlateConfigSchema: Schema.Struct<{
    resolution: Schema.optional<typeof Schema.Number>;
    colorScale: Schema.optional<typeof Schema.String>;
    title: Schema.optional<typeof Schema.String>;
}>;
/**
 * Plotly-compatible contour dataset descriptor.
 */
interface PlotlyContourData {
    readonly type: "contour";
    readonly z: readonly (readonly number[])[];
    readonly x: readonly number[];
    readonly y: readonly number[];
    readonly colorscale: string;
    readonly showscale?: boolean;
}
/**
 * Complete cymatic render result payload.
 */
interface CymaticRenderResult {
    /** Physical Chladni wave parameters used. */
    readonly parameters: ChladniParameters;
    /** Headless Plotly JSON data structures. */
    readonly plotlyData: readonly [PlotlyContourData];
    /** Standalone valid HTML string embedding Plotly configuration. */
    readonly html: string;
    /** Diagnostic string summary in the form "CymaticRenderResult(mode: MxN, res: RxR)". */
    toString(): string;
    /** JSON-serializable snapshot record. */
    toJSON(): Record<string, unknown>;
}
/**
 * Derives Chladni wave parameters from matrix invariants.
 */
type DeriveChladniParametersFn = (matrix: readonly (readonly number[])[], resolution?: number) => ChladniParameters;
/**
 * Generates headless Plotly contour data and standalone HTML.
 */
type RenderCymaticPlateFn = (matrix: readonly (readonly number[])[], config?: CymaticPlateConfig) => CymaticRenderResult;
/**
 * Legacy matrix or geometry input for VisualizerPlugin consumers.
 */
type CymaticInput = CipherGeometry | readonly (readonly number[])[];
/**
 * Legacy configuration options for backward compatibility with VisualizerPlugin.
 */
interface CymaticPlateOptions {
    readonly inverted?: boolean;
}

/**
 * Headless Cymatic Chladni Resonance Plate Quad Implementation.
 *
 * Mathematical Algorithm:
 * Ernst Chladni demonstrated that 2D vibrating plates produce stationary nodal curves
 * where sand grains settle at zero-amplitude equilibrium points ($w(x, y) = 0$).
 * In cryptographic matrix harmonics, matrix invariants (row sums, column sums, and grand totals)
 * map directly into modal parameters of the classical 2D Chladni wave equation:
 *
 * $$w(x, y) = a \sin(n \pi x) \sin(m \pi y) + b \sin(m \pi x) \sin(n \pi y)$$
 *
 * Modal Parameter Mapping:
 * - Vertical Harmonic Mode:   $$n = (\text{row\_sum} \pmod 7) + 1 \in [1, 7]$$
 * - Horizontal Harmonic Mode: $$m = (\text{col\_sum} \pmod 7) + 1 \in [1, 7]$$
 * - Horizontal Amplitude:     $$a = \cos(\text{grand\_total} \times \pi / 22) \in [-1, 1]$$
 * - Vertical Amplitude:       $$b = \sin(\text{grand\_total} \times \pi / 22) \in [-1, 1]$$
 *
 * Ring Z/22Z Preservation:
 * In Hebrew gematria matrix arithmetic, canonical residues satisfy:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Harmonic Parameter Derivation: $O(N \times M)$ for an $N \times M$ input matrix.
 * - Headless Wave Grid Computation: $O(R^2)$ where $R$ is calculation grid resolution.
 *
 * @module CymaticPlate
 */

/**
 * Derives physical Chladni wave parameters from matrix invariants.
 *
 * Mathematical Logic:
 * 1. Computes the primary row sum from row 0 (or fallback 0 for empty matrix).
 * 2. Computes the primary column sum from column 0 (or fallback 0 for empty matrix).
 * 3. Computes the grand total sum across all matrix elements.
 * 4. Determines harmonic modal frequencies:
 *    $$n = (row\_sum \pmod 7) + 1, \quad m = (col\_sum \pmod 7) + 1$$
 * 5. Determines orthogonal superposition amplitudes in Ring Z/22Z:
 *    $$a = \cos(grand\_total \times \pi / 22), \quad b = \sin(grand\_total \times \pi / 22)$$
 * 6. Returns a deeply frozen ChladniParameters record.
 *
 * @param matrix - 2D rectangular array of numbers.
 * @param resolution - Calculation grid resolution per axis (default: 50).
 * @returns Deeply frozen ChladniParameters.
 *
 * @example
 * ```typescript
 * const matrix = [
 *   [1, 14, 14, 4],
 *   [11, 7, 6, 9],
 *   [8, 10, 10, 5],
 *   [13, 2, 3, 15]
 * ];
 * const params = deriveChladniParameters(matrix, 50);
 * console.log(params.m, params.n); // 6, 6
 * console.log(params.a, params.b); // 1, 0
 * ```
 */
declare function deriveChladniParameters(matrix: readonly (readonly number[])[], resolution?: number): ChladniParameters;
/**
 * Generates headless Plotly contour datasets and standalone offline HTML
 * simulating 2D Chladni sand resonance patterns.
 *
 * Mathematical Algorithm:
 * 1. Derives physical wave parameters $(m, n, a, b)$ from the input matrix invariants.
 * 2. Generates linear spatial coordinate vectors $x, y \in [0, 1]^R$.
 * 3. Evaluates standing wave superposition heights for each grid cell $(x_i, y_j)$:
 *    $$z_{j, i} = a \sin(n \pi x_i) \sin(m \pi y_j) + b \sin(m \pi x_i) \sin(n \pi y_j)$$
 * 4. Assembles a headless PlotlyContourData object with frozen coordinates and z-heights.
 * 5. Builds an offline-pure standalone HTML string with zero external CDN dependencies.
 * 6. Returns a deeply frozen CymaticRenderResult with DevEx diagnostic formatters.
 *
 * @param matrix - 2D numerical matrix input.
 * @param config - Optional configuration for resolution, colorScale, and chart title.
 * @returns Deeply frozen CymaticRenderResult.
 *
 * @example
 * ```typescript
 * const result = renderCymaticPlate(matrix, {
 *   resolution: 60,
 *   colorScale: "Viridis",
 *   title: "Chladni Resonance Plate"
 * });
 * console.log(result.plotlyData[0].type); // "contour"
 * console.log(result.toString()); // "CymaticRenderResult(mode: 6x6, res: 60x60)"
 * ```
 */
declare function renderCymaticPlate(matrix: readonly (readonly number[])[], config?: CymaticPlateConfig): CymaticRenderResult;
/**
 * Legacy VisualizerPlugin adapter for Cymatics Resonant Plate.
 * Maintains complete backward compatibility with VisualizerRegistry and CompositeVisualizer.
 */
declare const cymaticPlatePlugin: VisualizerPlugin;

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

/**
 * Geometric node descriptor of a letter vertex along the 22-gon mandala perimeter.
 */
interface MandalaVertex {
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
declare const MandalaVertexSchema: Schema.Struct<{
    index: typeof Schema.Number;
    x: typeof Schema.Number;
    y: typeof Schema.Number;
    label: typeof Schema.String;
}>;
/**
 * Geometric polygon path descriptor representing a single word.
 */
interface MandalaPolygon {
    /** Word or phrase string represented. */
    readonly word: string;
    /** Ordered sequence of 2D vertex points visited by the word letters. */
    readonly points: readonly {
        readonly x: number;
        readonly y: number;
    }[];
}
/**
 * Visual styling options for the mandala SVG generator.
 */
interface MandalaPolygonConfig {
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
declare const MandalaPolygonConfigSchema: Schema.Struct<{
    radius: Schema.optional<typeof Schema.Number>;
    width: Schema.optional<typeof Schema.Number>;
    height: Schema.optional<typeof Schema.Number>;
    strokeColor: Schema.optional<typeof Schema.String>;
    fillColor: Schema.optional<typeof Schema.String>;
    strokeWidth: Schema.optional<typeof Schema.Number>;
    showLabels: Schema.optional<typeof Schema.Boolean>;
}>;
/**
 * Result payload containing the generated standalone SVG and geometry data.
 */
interface MandalaSvgResult {
    /** Standalone valid SVG XML string. */
    readonly svg: string;
    /** 22 perimeter alphabet vertex coordinates. */
    readonly vertices: readonly MandalaVertex[];
    /** Rendered word polygon paths. */
    readonly polygons: readonly MandalaPolygon[];
    /** Canvas dimensions. */
    readonly dimensions: {
        readonly width: number;
        readonly height: number;
    };
    /** Diagnostic string summary. */
    toString(): string;
    /** JSON-serializable snapshot. */
    toJSON(): Record<string, unknown>;
}
/**
 * Generates the 22 circular vertex coordinates for the Hebrew alphabet disk.
 */
type GenerateAlphabetVerticesFn = (radius: number, center?: {
    readonly x: number;
    readonly y: number;
}) => readonly MandalaVertex[];
/**
 * Renders a collection of words or word vectors as a standalone mandala SVG.
 */
type RenderWordMandalaFn = (words: readonly (string | readonly number[])[], config?: MandalaPolygonConfig) => MandalaSvgResult;
/**
 * Input payload types supported by the legacy visualizer plugin.
 */
type WordPolygonInput = CipherGeometry | readonly CipherPoint[];
/**
 * Configuration options for the legacy visualizer plugin.
 */
interface WordPolygonOptions {
    readonly stroke?: string;
    readonly strokeWidth?: number;
    readonly showNodes?: boolean;
}

/**
 * Vector Glyph Mandala Visualizer Quad Implementation.
 *
 * Mathematical Algorithm:
 * In ancient Semitic cryptanalysis and sacred geometry, Hebrew words are inscribed
 * onto a circular 22-node letter disk representing the consonants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * The angular coordinate for alphabet letter index $k \in \{0, \dots, 21\}$ begins at the
 * zenith ($-\pi/2$, Alef) and steps uniformly clockwise:
 *
 * $$\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}$$
 *
 * The corresponding Cartesian coordinates on a 2D Euclidean canvas are:
 *
 * $$x_k = cx + R \cos(\theta_k)$$
 * $$y_k = cy + R \sin(\theta_k)$$
 *
 * Ring Z/22Z Invariant:
 * Consonant index normalization satisfies canonical non-negative modular arithmetic:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Vertex Generation: $O(V)$ where $V = 22$.
 * - Word Path Tracing: $O(\sum |w_i|)$ where $|w_i|$ is letter length of input words.
 * - Total Space Complexity: $O(V + \sum |w_i|)$ for polygon coordinate nodes.
 *
 * @module WordPolygonMandala
 */

/**
 * Canonical 22-letter Hebrew alphabet consonant series ordered 0..21.
 */
declare const HEBREW_ALPHABET_22: readonly string[];
/**
 * Mapping of final letter forms (sofit) to their base consonant alphabet indices.
 */
declare const SOFIT_TO_BASE_INDEX: Readonly<Record<string, number>>;
/**
 * Generates the 22 circular vertex coordinates for the Hebrew alphabet disk.
 *
 * Mathematical Algorithm:
 * 1. Derives center coordinates $(cx, cy)$, defaulting to $(R, R)$ when omitted.
 * 2. For each consonant index $k \in \{0, \dots, 21\}$:
 *    $$\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}$$
 *    $$x_k = cx + R \cos(\theta_k), \quad y_k = cy + R \sin(\theta_k)$$
 * 3. Associates each coordinate pair with the corresponding Hebrew consonant glyph.
 * 4. Deeply freezes and returns the array of 22 vertex descriptors.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant 22 iterations.
 * - Space Complexity: $O(1)$ constant 22 descriptors.
 *
 * @param radius Radius of the circular letter disk in pixels.
 * @param center Optional Cartesian center coordinates `{ x, y }`.
 * @returns Immutable array of 22 perimeter `MandalaVertex` nodes.
 *
 * @example
 * ```typescript
 * import { generateAlphabetVertices } from "./word-polygon.ts";
 * const vertices = generateAlphabetVertices(200, { x: 250, y: 250 });
 * console.log(vertices[0].label); // "א" at (250, 50)
 * ```
 */
declare const generateAlphabetVertices: GenerateAlphabetVerticesFn;
/**
 * Renders a collection of words or word vectors as a standalone mandala SVG.
 *
 * Mathematical Algorithm:
 * 1. Computes circular 22-letter disk perimeter vertices at radius $R$ centered at $(W/2, H/2)$.
 * 2. Maps each input token (Hebrew string or numerical residue sequence):
 *    - Strings: resolves characters to base consonant indices in $\mathbb{Z}/22\mathbb{Z}$,
 *      normalizing sofit forms (ך -> כ, ם -> מ, ן -> נ, ף -> פ, ץ -> צ).
 *    - Numbers: projects residues modulo 22 into corresponding vertex coordinates.
 * 3. Assembles closed polygonal chord paths connecting vertices sequentially.
 * 4. Generates standalone valid SVG XML markup containing disk circles, polygon chords,
 *    and letter glyph labels.
 * 5. Returns deeply frozen `MandalaSvgResult` with `toString()` and `toJSON()` formatters.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(V + \sum |w_i|)$ where $V = 22$ and $|w_i|$ is token length.
 * - Space Complexity: $O(V + \sum |w_i|)$ for geometry point arrays and SVG string markup.
 *
 * @param words Collection of Hebrew words (strings) or numerical residue vectors.
 * @param config Optional visual configuration options.
 * @returns Standalone `MandalaSvgResult` containing vector SVG markup and polygon geometries.
 *
 * @example
 * ```typescript
 * import { renderWordMandala } from "./word-polygon.ts";
 * const result = renderWordMandala(["אמת", "שלום"], {
 *   radius: 200,
 *   width: 500,
 *   height: 500,
 * });
 * console.log(result.svg.startsWith("<svg")); // true
 * console.log(result.polygons.length); // 2
 * ```
 */
declare const renderWordMandala: RenderWordMandalaFn;
/**
 * Visualizer plugin registering the Mandala word polygon visualizer with VisualizerRegistry.
 */
declare const wordPolygonPlugin: VisualizerPlugin;

type NumericMatrixInput = CipherGeometry | readonly (readonly number[])[];

declare const numericMatrixPlugin: VisualizerPlugin;

type CompositeInput = CipherGeometry;

declare const compositeVisualizerPlugin: VisualizerPlugin<CipherGeometry>;

/**
 * Types & Contracts for the Rule of Thirds Fractal Visualizer Quad.
 *
 * Mathematical Context:
 * In fractal matrix multiplication and hermetic grid analysis, a square matrix
 * $M \in M_{N \times N}(\mathbb{R})$ (typically $N = 3^k$ where $k \in \{1, 2, 3\}$) represents
 * recursive $3 \times 3$ subdivisions. The classical Rule of Thirds partitions the 2D coordinate plane
 * into nine macro-quadrants using two horizontal and two vertical dividers placed at:
 *
 * $$p_1 = \lfloor N / 3 \rfloor, \quad p_2 = \lfloor 2N / 3 \rfloor$$
 *
 * The four focal nodes where these lines intersect are the primary mathematical Power Points:
 * $(p_1, p_1)$, $(p_1, p_2)$, $(p_2, p_1)$, and $(p_2, p_2)$.
 *
 * Ring Preservation:
 * In Hebrew gematria matrix arithmetic, numerical values reside in the finite ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @module RuleOfThirdsFractalTypes
 */

/**
 * Coordinate and value descriptor of a Rule of Thirds focal Power Point.
 */
interface PowerPointCoordinate {
    /** 0-based row coordinate in Cartesian matrix space. */
    readonly row: number;
    /** 0-based column coordinate in Cartesian matrix space. */
    readonly col: number;
    /** Numerical value at coordinate in Ring Z/22Z or matrix residue space. */
    readonly value: number;
    /** Descriptive quadrant label (e.g. "Top-Left Power Point"). */
    readonly label: string;
}
/**
 * Effect-TS Schema validator for PowerPointCoordinate.
 */
declare const PowerPointCoordinateSchema: Schema.Struct<{
    row: typeof Schema.Number;
    col: typeof Schema.Number;
    value: typeof Schema.Number;
    label: typeof Schema.String;
}>;
/**
 * Visual styling options for the fractal SVG renderer.
 */
interface FractalViewerConfig {
    /** Width and height of individual matrix cells in pixels (default: 40). */
    readonly cellSize?: number;
    /** Hex or CSS color for focal power point nodes (default: "#FFD700"). */
    readonly highlightColor?: string;
    /** Hex or CSS stroke color for matrix and third grid lines (default: "#4A5568"). */
    readonly gridStrokeColor?: string;
    /** If true, renders numerical or Hebrew letter text inside cells (default: true). */
    readonly showValues?: boolean;
}
/**
 * Effect-TS Schema validator for FractalViewerConfig.
 */
declare const FractalViewerConfigSchema: Schema.Struct<{
    cellSize: Schema.optional<typeof Schema.Number>;
    highlightColor: Schema.optional<typeof Schema.String>;
    gridStrokeColor: Schema.optional<typeof Schema.String>;
    showValues: Schema.optional<typeof Schema.Boolean>;
}>;
/**
 * Result payload containing the generated SVG and metadata.
 */
interface FractalRenderResult {
    /** Standalone valid SVG XML string. */
    readonly svg: string;
    /** List of the 4 calculated power point coordinates. */
    readonly powerPoints: readonly PowerPointCoordinate[];
    /** Outer dimensions of the rendered SVG in pixels. */
    readonly dimensions: {
        readonly width: number;
        readonly height: number;
    };
    /** Diagnostic string summary in the form "FractalRenderResult(NxN, 4 power points, WxHpx)". */
    toString(): string;
    /** JSON-serializable snapshot record. */
    toJSON(): Record<string, unknown>;
}
/**
 * Standalone pure function computing power point coordinates.
 */
type CalculatePowerPointsFn = (matrix: readonly (readonly number[])[]) => readonly PowerPointCoordinate[];
/**
 * Standalone pure function generating the SVG fractal visualization.
 */
type RenderFractalViewerFn = (matrix: readonly (readonly number[])[], config?: FractalViewerConfig) => FractalRenderResult;
/**
 * Legacy interface for backward compatibility with VisualizerPlugin consumers.
 */
interface FocalPowerPoint {
    /** Column index in matrix space (0..N-1) */
    readonly colIndex: number;
    /** Row index in matrix space (0..N-1) */
    readonly rowIndex: number;
    /** Exact pixel X position inside render viewport */
    readonly pixelX: number;
    /** Exact pixel Y position inside render viewport */
    readonly pixelY: number;
}
/**
 * Legacy configuration options for backward compatibility.
 */
interface RuleOfThirdsFractalOptions {
    /** Whether to render the four intersection power-point markers (default: true) */
    readonly showPowerPoints?: boolean;
    /** Whether to overlay the 3x3 macro region boundary guidelines (default: true) */
    readonly showGuidelines?: boolean;
    /** Primary guideline stroke color (default: '#38bdf8' in dark mode) */
    readonly guidelineColor?: string;
    /** Power point accent glow color (default: '#f43f5e') */
    readonly powerPointColor?: string;
    /** Cell border rendering style ('none' | 'subtle' | 'crisp') */
    readonly cellBorder?: "none" | "subtle" | "crisp";
}

/**
 * Rule of Thirds Fractal Visualizer Quad Implementation.
 *
 * Mathematical Algorithm:
 * In historical cryptanalysis and sacred composition, $3^k \times 3^k$ matrices
 * are analyzed through recursive $3 \times 3$ grid partitions. The Rule of Thirds
 * establishes four primary focal intersection nodes ("Power Points"):
 *
 * $$p_1 = \lfloor N / 3 \rfloor, \quad p_2 = \lfloor 2N / 3 \rfloor$$
 *
 * Intersection Nodes:
 * - Top-Left:     $(p_1, p_1)$
 * - Top-Right:    $(p_1, p_2)$
 * - Bottom-Left:  $(p_2, p_1)$
 * - Bottom-Right: $(p_2, p_2)$
 *
 * Ring Z/22Z Invariant:
 * Numerical residues in Hebrew gematria matrix arithmetic satisfy:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Calculation of Power Points: $O(1)$
 * - Headless Vector SVG Generation: $O(N^2)$ for an $N \times N$ cell grid.
 *
 * @module RuleOfThirdsFractal
 */

/**
 * Preserves canonical residues in the Hebrew alphabet Ring Z/22Z.
 *
 * Mathematical Formula:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Guarantees that any integer gematria sum or matrix transformation wraps
 * deterministically into the range $[0..21]$.
 *
 * @param n - Any integer gematria or matrix residue.
 * @returns Non-negative canonical residue in $[0..21]$.
 *
 * @example
 * ```typescript
 * const residue = mod22(-1); // 21
 * const identity = mod22(22); // 0
 * const wrapped = mod22(25); // 3
 * ```
 */
declare function mod22(n: number): number;
/**
 * Computes the four Rule-of-Thirds focal Power Point intersection nodes for a 2D matrix.
 *
 * Mathematical Algorithm:
 * 1. For a square matrix of dimension $N$:
 *    - First third partition index: $p_1 = \lfloor N / 3 \rfloor$
 *    - Second third partition index: $p_2 = \lfloor 2N / 3 \rfloor$
 * 2. Combines the partition indices into four Cartesian coordinates $(row, col)$:
 *    - $(p_1, p_1)$ -> "Top-Left Power Point"
 *    - $(p_1, p_2)$ -> "Top-Right Power Point"
 *    - $(p_2, p_1)$ -> "Bottom-Left Power Point"
 *    - $(p_2, p_2)$ -> "Bottom-Right Power Point"
 * 3. Extracts cell values directly from matrix coordinates.
 * 4. Deeply freezes coordinate descriptors and returns immutable array.
 *
 * Complexity:
 * - Time: $O(1)$ coordinate derivation and cell access.
 * - Space: $O(1)$ auxiliary memory.
 *
 * @param matrix - 2D numerical matrix of dimension $N \times N$.
 * @returns Readonly frozen array of 4 `PowerPointCoordinate` descriptors (empty if $N < 3$).
 *
 * @example
 * ```typescript
 * const matrix = [
 *   [10, 20, 30],
 *   [40, 50, 60],
 *   [70, 80, 90]
 * ];
 * const points = calculatePowerPoints(matrix);
 * console.log(points[0]);
 * // { row: 1, col: 1, value: 50, label: "Top-Left Power Point" }
 * ```
 */
declare function calculatePowerPoints(matrix: readonly (readonly number[])[]): readonly PowerPointCoordinate[];
/**
 * Headlessly renders a 2D numerical matrix as a standalone vector SVG string
 * structured according to the Rule of Thirds geometric grid.
 *
 * Mathematical Algorithm:
 * 1. Computes total pixel dimensions from $N$ and `cellSize`:
 *    $$\text{width} = N \times \text{cellSize}, \quad \text{height} = N \times \text{cellSize}$$
 * 2. Calculates third partition boundary positions in pixels:
 *    $$x_1 = \lfloor N / 3 \rfloor \times \text{cellSize}, \quad x_2 = \lfloor 2N / 3 \rfloor \times \text{cellSize}$$
 *    $$y_1 = \lfloor N / 3 \rfloor \times \text{cellSize}, \quad y_2 = \lfloor 2N / 3 \rfloor \times \text{cellSize}$$
 * 3. Emits `<line>` elements with class `rule-of-thirds-line` along $x_1, x_2, y_1, y_2$.
 * 4. Renders `<rect>` elements for all $N \times N$ cells. When a cell matches a focal Power Point,
 *    it is tagged with class `power-point-cell` and styled with `highlightColor`.
 * 5. If `showValues` is enabled (default `true`), renders `<text>` elements with cell values.
 * 6. Bundles SVG markup, power point descriptors, dimensions, and DevEx formatters (`toString`, `toJSON`).
 *
 * Complexity:
 * - Time: $O(N^2)$ to render each cell into SVG string format.
 * - Space: $O(N^2)$ to assemble SVG markup.
 *
 * @param matrix - 2D numerical matrix of dimension $N \times N$.
 * @param config - Optional configuration overrides (cellSize, highlightColor, gridStrokeColor, showValues).
 * @returns Deeply frozen `FractalRenderResult` containing SVG XML string and metadata.
 *
 * @example
 * ```typescript
 * const matrix = [
 *   [1, 2, 3],
 *   [4, 5, 6],
 *   [7, 8, 9]
 * ];
 * const result = renderFractalViewer(matrix, { cellSize: 40 });
 * console.log(result.dimensions); // { width: 120, height: 120 }
 * console.log(result.toString()); // "FractalRenderResult(3x3, 4 power points, 120x120px)"
 * ```
 */
declare function renderFractalViewer(matrix: readonly (readonly number[])[], config?: FractalViewerConfig): FractalRenderResult;
/**
 * Computes exact grid indices and pixel coordinates for the four
 * Rule of Thirds focal intersection power points (legacy API).
 *
 * @param n - Matrix row/column dimension
 * @param viewWidth - Viewport width in pixels
 * @param viewHeight - Viewport height in pixels
 * @returns Array of 4 focal power points
 */
declare function calculateFocalPowerPoints(n: number, viewWidth: number, viewHeight: number): readonly FocalPowerPoint[];
/**
 * The Rule of Thirds Fractal Pixel Visualizer Plugin for VisualizerRegistry.
 */
declare const ruleOfThirdsFractalPlugin: VisualizerPlugin;

export { type AssertOfflineHtmlFn, type BuildStandaloneHtmlParams, type CalculatePowerPointsFn, type ChladniParameters, ChladniParametersSchema, type CipherGeometry, type CipherPoint, type CipherShowOptions, type CipherShowResult, type CompositeInput, type CymaticInput, type CymaticPlateConfig, CymaticPlateConfigSchema, type CymaticPlateOptions, type CymaticRenderResult, type DeriveChladniParametersFn, type ExportHtmlOptions, type ExportMatrixHtmlFn, type FocalPowerPoint, type FormatLaunchArgumentsFn, type FractalRenderResult, type FractalViewerConfig, FractalViewerConfigSchema, type GenerateAlphabetVerticesFn, HEBREW_ALPHABET_22, type IVisualizerPlugin, type IVisualizerRegistry, type LaunchArgumentsResult, type MandalaPolygon, type MandalaPolygonConfig, MandalaPolygonConfigSchema, type MandalaSvgResult, type MandalaVertex, MandalaVertexSchema, type NumericMatrixInput, OfflineViolationError, type OpenStandaloneWindowFn, type OpenStandaloneWindowOptions, type OpenStandaloneWindowResult, type PlotlyContourData, type PowerPointCoordinate, PowerPointCoordinateSchema, type RenderCymaticPlateFn, type RenderFractalViewerFn, type RenderWordMandalaFn, type RequiredLibrary, type RuleOfThirdsFractalOptions, SOFIT_TO_BASE_INDEX, type ShowMatrixFn, type ShowMatrixOptions, type ShowMatrixResult, type ShowResult, type SpawnFunction, type StandaloneWindowExecution, type StandaloneWindowOptions, type UnifiedVisualizerPlugin, VisualizerNotFoundError, type VisualizerOutput, type VisualizerPlugin, type VisualizerPluginDescriptor, VisualizerRegistry, type VisualizerRegistryInterface, type VisualizerRenderContext, type WindowChildProcess, WindowLaunchError, type WindowOptions, type WindowProcessHandle, type WordPolygonInput, type WordPolygonOptions, assertOfflineHtml, buildStandaloneHtml, calculateFocalPowerPoints, calculatePowerPoints, compositeVisualizerPlugin, cymaticPlatePlugin, defaultVisualizerRegistry, deriveChladniParameters, exportHtml, exportMatrixHtml, formatLaunchArguments, generateAlphabetVertices, mod22, numericMatrixPlugin, openStandaloneWindow, registerVisualizer, renderCymaticPlate, renderFractalViewer, renderWordMandala, ruleOfThirdsFractalPlugin, show, showMatrix, wordPolygonPlugin };
