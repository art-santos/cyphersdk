/**
 * Types & Contracts for the Standalone Desktop Window Launcher Quad (TB-131).
 *
 * Architectural Position:
 * In the 50-step deciphering lifecycle (Step 49: Persistence & Export: Standalone Desktop Window Launcher),
 * StandaloneWindowLauncher provides an offline, self-contained desktop runtime host for cryptographic visualizers.
 * It ensures that interactive matrix representations (e.g. Rule-of-Thirds fractals, Chladni
 * cymatic plates, and 22-letter glyph mandalas) can be visually inspected on researchers'
 * desktops without requiring external web servers or network connectivity.
 *
 * Ring Preservation:
 * Modular arithmetic across Hebrew alphabet residues adheres to the finite ring Z/22Z:
 *   mod_{22}(n) = ((n mod 22) + 22) mod 22
 *
 * Offline Security Guarantee:
 * Strictly audits generated HTML markup using:
 *   /<(?:script|link|img|iframe)\b[^>]*?\b(?:src|href)=["']?(https?:\/\/[^\s"'>]+)["']?/i
 * Rejecting any external CDN or remote web URL with an OfflineViolationError.
 *
 * Process Spawning Lifecycle & OS Dispatching:
 * Spawns dedicated desktop windows using Chromium's `--app=file://${filePath}` flag,
 * suppressing browser chrome (URL bar, tabs, bookmarks) for an application-grade experience.
 * Seamless cross-platform command dispatching:
 * - Darwin (macOS): `open -na "Google Chrome" --args --app=file://... --window-size=W,H` -> fallback `open`
 * - Linux: `google-chrome --app=file://... --window-size=W,H` -> fallback `xdg-open`
 * - Windows (win32): `cmd.exe /c start chrome --app=file://... --window-size=W,H` -> fallback `cmd.exe /c start`
 *
 * Algorithmic Complexity:
 * - URL Security Audit: O(N) single-pass regex inspection over HTML string length N.
 * - Temp File Allocation: O(1) random identifier generation and write.
 * - Process Dispatching: O(1) OS process spawning.
 *
 * @module OpenStandaloneWindowTypes
 */

import { Schema } from "effect";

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
export class OfflineViolationError extends Schema.TaggedError<OfflineViolationError>()(
  "OfflineViolationError",
  {
    url: Schema.String,
    message: Schema.String,
  }
) {}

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
export class WindowLaunchError extends Schema.TaggedError<WindowLaunchError>()(
  "WindowLaunchError",
  {
    command: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Minimal interface contract for child process instances returned by process launchers.
 */
export interface WindowChildProcess {
  /** Process identifier of the spawned browser instance. */
  readonly pid?: number;
  /** Unreferences process from Node/Bun event loop. */
  readonly unref?: () => void;
  /** Attaches event listeners (e.g. "error", "exit"). */
  readonly on?: (event: string, listener: (...args: readonly unknown[]) => void) => void;
  /** Terminates child process. */
  readonly kill?: (
    signal?: Parameters<NonNullable<import("node:child_process").ChildProcess["kill"]>>[0]
  ) => boolean | void;
}

/**
 * Pluggable process spawning function signature for dependency injection and testing.
 */
export type SpawnFunction = (
  command: string,
  args: readonly string[],
  options?: Readonly<Record<string, unknown>>
) => WindowChildProcess;

/**
 * Configuration options for opening a standalone desktop window.
 */
export interface StandaloneWindowOptions {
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
export interface WindowProcessHandle {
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
export interface StandaloneWindowExecution
  extends Promise<WindowProcessHandle>,
    WindowProcessHandle {}

/**
 * Asserts that an HTML string contains zero external network references.
 *
 * @param html - Raw HTML markup string to audit.
 * @throws {OfflineViolationError} If external network URLs are detected.
 */
export type AssertOfflineHtmlFn = (html: string) => void;

/**
 * Command and argument tuple produced by formatLaunchArguments.
 */
export interface LaunchArgumentsResult {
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
export type FormatLaunchArgumentsFn = (
  filePath: string,
  options?: StandaloneWindowOptions,
  osPlatform?: NodeJS.Platform
) => LaunchArgumentsResult;

/**
 * Launches a standalone desktop window rendering the provided HTML.
 *
 * @param html - Self-contained HTML document string.
 * @param options - Configuration options controlling window geometry and launch behavior.
 * @returns Promise resolving to a WindowProcessHandle with teardown controls.
 */
export type OpenStandaloneWindowFn = (
  html: string,
  options?: StandaloneWindowOptions
) => StandaloneWindowExecution;

/** Legacy type aliases for backward compatibility across SDK visualization components. */
export type OpenStandaloneWindowOptions = StandaloneWindowOptions;
export type OpenStandaloneWindowResult = WindowProcessHandle;
