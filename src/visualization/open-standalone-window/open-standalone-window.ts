/**
 * @file Standalone Desktop Window Launcher Implementation (TB-131).
 * @module open-standalone-window
 */

import { writeFileSync, mkdirSync, unlinkSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir, platform } from "node:os";
import { spawn } from "node:child_process";
import {
  OfflineViolationError,
  WindowLaunchError,
  type AssertOfflineHtmlFn,
  type FormatLaunchArgumentsFn,
  type LaunchArgumentsResult,
  type OpenStandaloneWindowFn,
  type StandaloneWindowOptions,
  type StandaloneWindowExecution,
  type WindowProcessHandle,
  type WindowChildProcess,
} from "./open-standalone-window.types.ts";

/**
 * Regular expression detecting external network resources in HTML markup.
 */
const EXTERNAL_URL_REGEX =
  /<(?:script|link|img|iframe)\b[^>]*?\b(?:src|href)=["']?(https?:\/\/[^\s"'>]+)["']?/i;

/**
 * Asserts that an HTML string contains zero external network references.
 *
 * @param html - Raw HTML markup string to audit.
 * @throws {OfflineViolationError} If external network URLs are detected.
 */
export const assertOfflineHtml: AssertOfflineHtmlFn = function assertOfflineHtml(
  html: string
): void {
  const match = EXTERNAL_URL_REGEX.exec(html);
  if (match && match[1]) {
    throw new OfflineViolationError({
      url: match[1],
      message: `Offline violation: external resource detected: ${match[1]}`,
    });
  }
};

/**
 * Formats OS execution command and arguments for launching a standalone desktop window.
 *
 * @param filePath - Absolute filesystem path to the HTML document.
 * @param options - Window configuration options.
 * @param osPlatform - Target operating system platform identifier.
 */
export const formatLaunchArguments: FormatLaunchArgumentsFn = function formatLaunchArguments(
  filePath: string,
  options?: StandaloneWindowOptions,
  osPlatform: NodeJS.Platform = platform()
): LaunchArgumentsResult {
  const width = options?.width ?? 1024;
  const height = options?.height ?? 768;
  const frameless = options?.frameless ?? options?.appMode ?? true;
  const fileUrl = `file://${filePath}`;

  if (frameless) {
    if (osPlatform === "darwin") {
      return {
        command: "open",
        args: [
          "-na",
          "Google Chrome",
          "--args",
          `--app=${fileUrl}`,
          `--window-size=${width},${height}`,
        ],
      };
    }

    if (osPlatform === "win32") {
      return {
        command: "cmd.exe",
        args: [
          "/c",
          "start",
          "chrome",
          `--app=${fileUrl}`,
          `--window-size=${width},${height}`,
        ],
      };
    }

    // Linux and default
    return {
      command: "google-chrome",
      args: [`--app=${fileUrl}`, `--window-size=${width},${height}`],
    };
  }

  // Non-frameless standard OS browser open
  if (osPlatform === "darwin") {
    return {
      command: "open",
      args: [filePath],
    };
  }

  if (osPlatform === "win32") {
    return {
      command: "cmd.exe",
      args: ["/c", "start", filePath],
    };
  }

  return {
    command: "xdg-open",
    args: [filePath],
  };
};

/**
 * Launches a standalone desktop window rendering the provided HTML.
 *
 * @param html - Self-contained HTML document string.
 * @param options - Configuration options controlling window geometry and launch behavior.
 * @returns Combined Promise and WindowProcessHandle with teardown controls.
 */
export const openStandaloneWindow: OpenStandaloneWindowFn = function openStandaloneWindow(
  html: string,
  options?: StandaloneWindowOptions
): StandaloneWindowExecution {
  // Step 1: Strict offline audit
  assertOfflineHtml(html);

  // Step 2: Determine output file path and write HTML
  const outputPath =
    options?.outputPath ??
    join(
      tmpdir(),
      `cipher-visualizer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.html`
    );

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, html, "utf-8");

  const autoOpen = options?.autoOpen ?? true;
  const autoCleanTempFile = options?.autoCleanTempFile ?? true;
  const launchConfig = formatLaunchArguments(outputPath, options);

  let child: WindowChildProcess | undefined;

  if (autoOpen) {
    try {
      if (options?.spawnFn) {
        child = options.spawnFn(launchConfig.command, launchConfig.args, {
          detached: true,
          stdio: "ignore",
        });
      } else {
        const nativeChild = spawn(launchConfig.command, launchConfig.args as string[], {
          detached: true,
          stdio: "ignore",
        });
        nativeChild.unref();
        child = nativeChild;
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new WindowLaunchError({
        command: `${launchConfig.command} ${launchConfig.args.join(" ")}`,
        message: `Failed to spawn desktop window process: ${message}`,
        cause: err,
      });
    }
  }

  let isClosed = false;
  const close = (): void => {
    if (isClosed) return;
    isClosed = true;

    if (child?.kill) {
      try {
        child.kill();
      } catch {
        // Ignore kill errors
      }
    }

    if (autoCleanTempFile && existsSync(outputPath)) {
      try {
        unlinkSync(outputPath);
      } catch {
        // Ignore deletion errors
      }
    }
  };

  const handle: WindowProcessHandle = {
    pid: child?.pid,
    filePath: outputPath,
    close,
    html,
    command: `${launchConfig.command} ${launchConfig.args.join(" ")}`,
  };

  const promise = Promise.resolve(handle);

  const combined: StandaloneWindowExecution = Object.assign(promise, handle);
  return combined;
};
