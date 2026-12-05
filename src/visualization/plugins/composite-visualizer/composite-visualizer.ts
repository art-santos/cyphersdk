import type { VisualizerPlugin, VisualizerRenderContext, CipherGeometry } from "../../types.ts";
import { cymaticPlatePlugin } from "../cymatic-plate/index.ts";
import { wordPolygonPlugin } from "../word-polygon/index.ts";

function isCipherGeometry(data: unknown): data is CipherGeometry {
  return (
    typeof data === "object" &&
    data !== null &&
    "points" in data &&
    Array.isArray((data as CipherGeometry).points) &&
    "matrix" in data &&
    Array.isArray((data as CipherGeometry).matrix)
  );
}

export const compositeVisualizerPlugin: VisualizerPlugin<CipherGeometry> = {
  id: "composite",
  name: "Composite Cymatics & Word Geometry Dashboard",
  description: "Dual-panel view rendering the Chladni sand resonance plate side-by-side with the geometric vector path",
  requiredLibraries: ["plotly", "two"],

  canHandle(data: unknown): boolean {
    return isCipherGeometry(data);
  },

  renderClientScript(data: CipherGeometry, context: VisualizerRenderContext): string {
    const halfWidth = Math.floor((context.width - 48) / 2);
    const leftId = `${context.containerId}_cymatics`;
    const rightId = `${context.containerId}_polygon`;

    const leftContext: VisualizerRenderContext = {
      ...context,
      containerId: leftId,
      width: halfWidth,
      height: context.height,
    };

    const rightContext: VisualizerRenderContext = {
      ...context,
      containerId: rightId,
      width: halfWidth,
      height: context.height,
    };

    const scriptLeft = cymaticPlatePlugin.renderClientScript(data.matrix, leftContext);
    const scriptRight = wordPolygonPlugin.renderClientScript(data.points, rightContext);

    return `
      (function() {
        var parent = document.getElementById("${context.containerId}");
        if (!parent) return;
        parent.innerHTML = [
          '<div style="display:flex; flex-direction:row; gap:24px; justify-content:center; align-items:center; width:100%; height:100%;">',
          '  <div style="display:flex; flex-direction:column; align-items:center;">',
          '    <div style="font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; color:#a1a1aa; margin-bottom:12px;">Cymatics Resonant Plate</div>',
          '    <div id="${leftId}" style="width:${halfWidth}px; height:${context.height}px; border-radius:8px; overflow:hidden; background:#000;"></div>',
          '  </div>',
          '  <div style="display:flex; flex-direction:column; align-items:center;">',
          '    <div style="font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; color:#a1a1aa; margin-bottom:12px;">Word Sacred Geometry</div>',
          '    <div id="${rightId}" style="width:${halfWidth}px; height:${context.height}px; border-radius:8px; overflow:hidden; background:#000;"></div>',
          '  </div>',
          '</div>'
        ].join('\\n');

        ${scriptLeft}
        ${scriptRight}
      })();
    `;
  },
};
