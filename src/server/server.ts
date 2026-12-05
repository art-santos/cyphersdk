/**
 * Universal Linguistic Matrix Model (ULMM) - Visualizer HTTP Server
 *
 * Implements a zero-dependency, native Bun.serve HTTP server powering:
 * - Root / and /mathbox -> MathBox + Three.js interactive explorer (mathbox_seal_explorer.html)
 * - /three -> Standalone Three.js 3D seal visualizer (seal_visualizer.html)
 * - /tesseract -> Standalone 4D Tesseract Vector SVG (seal_tesseract_4d.svg)
 * - /health -> JSON health check { status: "ok", port, uptime }
 *
 * Adheres strictly to the Matrix Multiplication Paradigm and pure functional design.
 */

import { resolve, join, normalize } from "node:path";
import { existsSync } from "node:fs";
import { buildTesseract4D } from "../tesseract-4d/index.ts";
import { generateSealVisualizerHtml } from "../visualizer/generate-seal-visualizer-html/index.ts";
import { generateMathBoxExplorerHtml } from "../visualizer/generate-mathbox-explorer-html/index.ts";
export { generateMathBoxExplorerHtml };
import {
  DEFAULT_SERVER_HOSTNAME,
  DEFAULT_SERVER_PORT,
  type HealthResponse,
  type ServerInstance,
  type ServerOptions,
} from "./server.types.ts";

/**
 * Maps file extensions to standard MIME types.
 */
function getMimeType(filePath: string): string {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml; charset=utf-8";
  if (filePath.endsWith(".json")) return "application/json; charset=utf-8";
  if (filePath.endsWith(".js") || filePath.endsWith(".mjs")) return "application/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".txt")) return "text/plain; charset=utf-8";
  return "application/octet-stream";
}

/**
 * Searches for a static file across configured directories and project roots.
 */
function findStaticFile(filename: string, staticDir?: string): string | null {
  if (staticDir) {
    const candidate = resolve(staticDir, filename);
    const rootDir = resolve(staticDir);
    if (candidate.startsWith(rootDir) && existsSync(candidate)) {
      return candidate;
    }
    return null;
  }

  const searchRoots = [
    process.cwd(),
    join(process.cwd(), "artifacts"),
    join(process.cwd(), "geometry"),
    join(process.cwd(), ".."),
    join(import.meta.dir, "../../../"),
    join(import.meta.dir, "../../../../"),
  ];

  for (const root of searchRoots) {
    const candidate = resolve(root, filename);
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Generates standalone SVG representation of the 4D Tesseract hypercube (2^4 = 16 vertices, 32 edges).
 * Uses matrix-projected coordinates from buildTesseract4D().
 */
export function generateTesseractSvg(): string {
  const model = buildTesseract4D();
  const width = 800;
  const height = 800;
  const cx = 400;
  const cy = 400;

  // Project 4D coordinates {-1, 1}^4 to 2D canvas coordinates
  const projectedVertices = model.vertices.map((v) => {
    const { x, y, z, w } = v.coords4D;
    const s = w > 0 ? 210 : 100;
    const px = x * 1.0 - y * 0.35;
    const py = z * 0.9 + y * 0.45;
    const canvasX = Math.round(cx + s * px);
    const canvasY = Math.round(cy + s * py);
    return {
      ...v,
      canvasX,
      canvasY,
    };
  });

  const svgParts: string[] = [];
  svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`);
  svgParts.push(`  <defs>`);
  svgParts.push(`    <filter id="tess-glow" x="-30%" y="-30%" width="160%" height="160%">`);
  svgParts.push(`      <feGaussianBlur stdDeviation="6" result="blur" />`);
  svgParts.push(`      <feMerge>`);
  svgParts.push(`        <feMergeNode in="blur" />`);
  svgParts.push(`        <feMergeNode in="SourceGraphic" />`);
  svgParts.push(`      </feMerge>`);
  svgParts.push(`    </filter>`);
  svgParts.push(`  </defs>`);

  // Background
  svgParts.push(`  <rect width="${width}" height="${height}" fill="#090D16" />`);

  // Header Title & Metadata
  svgParts.push(`  <text x="400" y="46" text-anchor="middle" fill="#F8FAFC" font-family="system-ui, sans-serif" font-size="20" font-weight="700" letter-spacing="1">4D TESSERACT HYPERCUBE (2⁴ = 16 VERTICES, 32 EDGES)</text>`);
  svgParts.push(`  <text x="400" y="70" text-anchor="middle" fill="#94A3B8" font-family="system-ui, sans-serif" font-size="12">Euler-Poincaré: V - E + F - C = 16 - 32 + 24 - 8 = 0 | Grand Total: ${model.templePartition.grandTotalSum}</text>`);

  // Render 32 Topological Edges
  svgParts.push(`  <g id="edges" stroke-width="1.6" opacity="0.65">`);
  for (const edge of model.edges) {
    const u = projectedVertices[edge.u];
    const v = projectedVertices[edge.v];
    if (!u || !v) continue;

    let edgeColor = "#64748B";
    if (edge.axis === "W") edgeColor = "#A855F7";
    else if (edge.axis === "Z") edgeColor = "#38BDF8";
    else if (edge.axis === "Y") edgeColor = "#10B981";
    else if (edge.axis === "X") edgeColor = "#F59E0B";

    svgParts.push(`    <line x1="${u.canvasX}" y1="${u.canvasY}" x2="${v.canvasX}" y2="${v.canvasY}" stroke="${edgeColor}" />`);
  }
  svgParts.push(`  </g>`);

  // Render 16 Vertices
  svgParts.push(`  <g id="vertices">`);
  for (const v of projectedVertices) {
    const isKeystone = v.isKeystone;
    const isInner = v.isInnerSanctuary;
    const r = isKeystone ? 22 : isInner ? 17 : 14;
    const fill = isKeystone ? "#F59E0B" : isInner ? "#2563EB" : "#334155";
    const stroke = isKeystone ? "#FDE68A" : isInner ? "#93C5FD" : "#64748B";

    const filterAttr = isKeystone ? `filter="url(#tess-glow)"` : "";
    svgParts.push(`    <circle cx="${v.canvasX}" cy="${v.canvasY}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${filterAttr} />`);
    svgParts.push(`    <text x="${v.canvasX}" y="${v.canvasY + 6}" text-anchor="middle" fill="#F8FAFC" font-family="serif" font-size="${isKeystone ? 18 : 14}" font-weight="bold">${v.char}</text>`);
    svgParts.push(`    <text x="${v.canvasX}" y="${v.canvasY - r - 4}" text-anchor="middle" fill="#CBD5E1" font-family="monospace" font-size="10">${v.value}</text>`);
  }
  svgParts.push(`  </g>`);

  // Invariant Badges Footer
  svgParts.push(`  <g id="footer" transform="translate(0, 740)">`);
  svgParts.push(`    <text x="400" y="20" text-anchor="middle" fill="#E2E8F0" font-family="system-ui, sans-serif" font-size="13" font-weight="600">Keystone Hyper-Cross: ${model.keystoneHyperCross.totalHyperCrossSum} = 11³ | Inner Throne: ${model.templePartition.innerSanctuary.consecratedSum} | Outer Wall: ${model.templePartition.outerWall.consecratedSum}</text>`);
  svgParts.push(`    <text x="400" y="40" text-anchor="middle" fill="#64748B" font-family="system-ui, sans-serif" font-size="11">Dual 16-Matrix Coupling Invariant: ${model.dualCoupling.combinedCouplingInvariant} (Revelation 22:21 ULMM)</text>`);
  svgParts.push(`  </g>`);
  svgParts.push(`</svg>`);

  return svgParts.join("\n");
}

/**
 * Pure request handler for visualizer routes.
 */
export async function handleVisualizerRequest(
  req: Request,
  options?: ServerOptions & { readonly port?: number }
): Promise<Response> {
  const url = new URL(req.url);
  const pathname = url.pathname;
  const staticDir = options?.staticDir;
  const port = options?.port ?? DEFAULT_SERVER_PORT;

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  // Health check route: /health
  if (pathname === "/health") {
    const payload: HealthResponse = {
      status: "ok",
      port,
      uptime: process.uptime(),
    };
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // Root & MathBox route: / or /mathbox or /index.html
  if (pathname === "/" || pathname === "/mathbox" || pathname === "/index.html") {
    const diskPath = findStaticFile("mathbox_seal_explorer.html", staticDir);
    if (diskPath) {
      const file = Bun.file(diskPath);
      if (await file.exists()) {
        return new Response(file, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }
    }
    return new Response(generateMathBoxExplorerHtml(), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // Three.js visualizer route: /three or /seal_visualizer.html
  if (pathname === "/three" || pathname === "/seal_visualizer.html") {
    const diskPath = findStaticFile("seal_visualizer.html", staticDir);
    if (diskPath) {
      const file = Bun.file(diskPath);
      if (await file.exists()) {
        return new Response(file, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }
    }
    return new Response(generateSealVisualizerHtml(), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // 4D Tesseract route: /tesseract or /seal_tesseract_4d.svg
  if (pathname === "/tesseract" || pathname === "/seal_tesseract_4d.svg") {
    const diskPath = findStaticFile("seal_tesseract_4d.svg", staticDir);
    if (diskPath) {
      const file = Bun.file(diskPath);
      if (await file.exists()) {
        return new Response(file, {
          headers: {
            "Content-Type": "image/svg+xml; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }
    }
    return new Response(generateTesseractSvg(), {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // Cipher game browser route: /game or /cipher_game.html
  if (pathname === "/game" || pathname === "/cipher_game.html") {
    const diskPath = findStaticFile("cipher_game.html", staticDir);
    if (diskPath) {
      return new Response(Bun.file(diskPath), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
  }

  // Auto-bundle frontend TS requests via Bun's transpiler
  const cleanPath = normalize(pathname).replace(/^(\.\.[\/\\])+/, "").replace(/^\/+/, "");
  if (cleanPath.startsWith("src/game-client/") || cleanPath.startsWith("geometry/src/game-client/")) {
    const tsPath = findStaticFile(cleanPath, staticDir);
    if (tsPath) {
      const build = await Bun.build({
        entrypoints: [tsPath],
        target: "browser",
        format: "esm",
      });
      if (build.success && build.outputs.length > 0) {
        return new Response(build.outputs[0]!, {
          headers: { "Content-Type": "application/javascript; charset=utf-8" },
        });
      }
    }
  }

  // Generic static file delivery (with directory traversal sanitization)
  if (cleanPath && !cleanPath.includes("..")) {
    const diskPath = findStaticFile(cleanPath, staticDir);
    if (diskPath) {
      const file = Bun.file(diskPath);
      if (await file.exists()) {
        return new Response(file, {
          headers: {
            "Content-Type": getMimeType(diskPath),
            "Access-Control-Allow-Origin": "*",
          },
        });
      }
    }
  }

  return new Response("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

/**
 * Starts the native Bun visualizer HTTP server.
 */
export function startVisualizerServer(options?: ServerOptions): ServerInstance {
  const port = options?.port ?? DEFAULT_SERVER_PORT;
  const hostname = options?.hostname ?? DEFAULT_SERVER_HOSTNAME;
  const staticDir = options?.staticDir;

  let boundServer: ReturnType<typeof Bun.serve> | null = null;

  const bunServer = Bun.serve({
    port,
    hostname,
    fetch(req): Promise<Response> | Response {
      const activePort = boundServer !== null ? boundServer.port : port;
      return handleVisualizerRequest(req, {
        port: activePort,
        hostname,
        staticDir,
      });
    },
  });

  boundServer = bunServer;

  const boundPort = bunServer.port ?? port;
  const boundHostname = options?.hostname ?? bunServer.hostname ?? DEFAULT_SERVER_HOSTNAME;
  const serverUrl = bunServer.url ? bunServer.url.toString() : `http://${boundHostname}:${boundPort}/`;

  let stopped = false;
  return {
    port: boundPort,
    hostname: boundHostname,
    url: serverUrl,
    stop: () => {
      if (!stopped) {
        bunServer.stop(true);
        stopped = true;
      }
    },
  };
}

/**
 * Alias for startVisualizerServer.
 */
export const startServer = startVisualizerServer;
