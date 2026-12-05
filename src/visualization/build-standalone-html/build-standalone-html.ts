import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { VisualizerRenderContext, RequiredLibrary } from "../types.ts";
import type { BuildStandaloneHtmlParams } from "./build-standalone-html.types.ts";

function resolveVendorScript(lib: RequiredLibrary): string | null {
  const searchPaths: Record<RequiredLibrary, string[]> = {
    plotly: [
      resolve("node_modules/plotly.js-dist-min/plotly.min.js"),
      resolve("../node_modules/plotly.js-dist-min/plotly.min.js"),
      resolve("geometry/node_modules/plotly.js-dist-min/plotly.min.js"),
    ],
    two: [
      resolve("node_modules/two.js/build/two.min.js"),
      resolve("../node_modules/two.js/build/two.min.js"),
      resolve("geometry/node_modules/two.js/build/two.min.js"),
    ],
  };

  for (const candidate of searchPaths[lib]) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function buildLibraryTags(libraries: ReadonlySet<RequiredLibrary>, inline: boolean): string {
  const tags: string[] = [];

  for (const lib of libraries) {
    const localPath = resolveVendorScript(lib);

    if (localPath && inline) {
      try {
        const code = readFileSync(localPath, "utf-8");
        tags.push(`<!-- ${lib} (inlined offline) -->\n<script>\n${code}\n</script>`);
        continue;
      } catch {
        // fallback to file reference if read fails
      }
    }

    if (localPath) {
      tags.push(`<script src="file://${localPath}"></script>`);
    } else {
      const cdnMap: Record<RequiredLibrary, string> = {
        plotly: "https://cdn.plot.ly/plotly-2.35.2.min.js",
        two: "https://cdnjs.cloudflare.com/ajax/libs/two.js/0.8.14/two.min.js",
      };
      tags.push(`<script src="${cdnMap[lib]}"></script>`);
    }
  }

  return tags.join("\n");
}

/**
 * Builds a standalone, self-contained HTML document rendering one or more visualizer plugins.
 */
export function buildStandaloneHtml(params: BuildStandaloneHtmlParams): string {
  const { plugins, data, options } = params;
  const title = options?.title ?? "Geometric Matrix Visualizer";
  const theme = options?.theme ?? "dark";
  const inlineScripts = options?.inlineScripts ?? true;
  const isLight = theme === "light";

  const bg = isLight ? "#f4f4f5" : "#09090b";
  const cardBg = isLight ? "#ffffff" : "#18181b";
  const textColor = isLight ? "#18181b" : "#f4f4f5";
  const subtextColor = isLight ? "#71717a" : "#a1a1aa";
  const border = isLight ? "#e4e4e7" : "#27272a";

  const requiredLibs = new Set<RequiredLibrary>();
  for (const p of plugins) {
    for (const lib of p.requiredLibraries) {
      requiredLibs.add(lib);
    }
  }

  const scriptTags = buildLibraryTags(requiredLibs, inlineScripts);

  const totalW = options?.width ?? (plugins.length > 1 ? 1160 : 640);
  const totalH = options?.height ?? 640;
  const panelW = plugins.length > 1 ? Math.floor((totalW - 80) / plugins.length) : totalW - 60;
  const panelH = totalH - 120;

  const panelContainers: string[] = [];
  const clientScripts: string[] = [];

  plugins.forEach((plugin, index) => {
    const containerId = `panel_container_${plugin.id}_${index}`;
    const context: VisualizerRenderContext = {
      containerId,
      width: panelW,
      height: panelH,
      theme,
      options: options?.pluginOptions,
    };

    panelContainers.push(`
      <div class="panel-card">
        <div class="panel-header">
          <span class="panel-title">${plugin.name}</span>
          <span class="panel-badge">${plugin.id}</span>
        </div>
        <div id="${containerId}" class="panel-canvas"></div>
      </div>
    `);

    clientScripts.push(plugin.renderClientScript(data, context));
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  ${scriptTags}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: ${bg};
      color: ${textColor};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      overflow-x: hidden;
    }
    .header {
      width: 100%;
      max-width: ${totalW}px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .title-group h1 {
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    .title-group p {
      font-size: 12px;
      color: ${subtextColor};
      margin-top: 4px;
    }
    .dashboard-grid {
      display: flex;
      flex-direction: row;
      gap: 20px;
      width: 100%;
      max-width: ${totalW}px;
      justify-content: center;
      align-items: stretch;
    }
    .panel-card {
      background: ${cardBg};
      border: 1px solid ${border};
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 24px rgba(0,0,0,0.25);
    }
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .panel-title {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: ${textColor};
    }
    .panel-badge {
      font-size: 10px;
      font-family: monospace;
      padding: 2px 8px;
      border-radius: 4px;
      background: ${border};
      color: ${subtextColor};
      text-transform: uppercase;
    }
    .panel-canvas {
      width: ${panelW}px;
      height: ${panelH}px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      overflow: hidden;
      background: ${theme === "light" ? "#ffffff" : "#000000"};
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="title-group">
      <h1>${title}</h1>
      <p>Universal Linguistic Matrix Model • Standalone Geometric Viewer</p>
    </div>
  </div>

  <div class="dashboard-grid">
    ${panelContainers.join("\n")}
  </div>

  <script>
    document.addEventListener("DOMContentLoaded", function() {
      ${clientScripts.join("\n")}
    });
  </script>
</body>
</html>`;
}
