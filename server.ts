#!/usr/bin/env bun
/**
 * Zero-Dependency Local Visualizer HTTP Server Entrypoint
 * Re-exports server module from ./src/server/ and allows direct script execution.
 */

import { startVisualizerServer } from "./src/server/index.ts";

export * from "./src/server/index.ts";

if (import.meta.main) {
  const args = process.argv.slice(2);
  let port: number | undefined = undefined;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--port" || arg === "-p") {
      const p = parseInt(args[i + 1] ?? "", 10);
      if (!isNaN(p)) port = p;
    } else if (!arg?.startsWith("-")) {
      const p = parseInt(arg ?? "", 10);
      if (!isNaN(p)) port = p;
    }
  }

  const server = startVisualizerServer({ port });
  console.log("======================================================================");
  console.log("LOCAL VISUALIZER HTTP SERVER ACTIVE");
  console.log("======================================================================");
  console.log(`Server URL:          ${server.url}`);
  console.log(`MathBox Explorer:    ${server.url}`);
  console.log(`Three.js Visualizer: ${server.url}three`);
  console.log(`4D Tesseract SVG:    ${server.url}tesseract`);
  console.log(`Health Check:        ${server.url}health`);
  console.log("======================================================================\n");
  console.log("Press Ctrl+C to stop.\n");
}
