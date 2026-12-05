/**
 * Visualizer Artifact Export Engine.
 * Exports standalone HTML, SVG, and Terminal projections artifacts to the designated target directory.
 */

import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { generateSealVisualizerHtml } from "../generate-seal-visualizer-html/index.ts";
import { generateMathBoxExplorerHtml } from "../generate-mathbox-explorer-html/index.ts";
import { renderTerminalProjections } from "../render-terminal-projections/index.ts";
import { renderKeystoneSvg } from "../render-keystone-svg/index.ts";
import { renderIsometricCubeSvg } from "../render-isometric-cube-svg/index.ts";
import { renderTesseractSvg } from "../render-tesseract-svg/index.ts";
import type {
  VisualizerArtifactsOptions,
  VisualizerArtifactsResult
} from "./export-visualizer-artifacts.types.ts";

function isOptionsObject(
  input: unknown
): input is VisualizerArtifactsOptions {
  return typeof input === "object" && input !== null;
}

/**
 * Exports standalone HTML, SVG, and terminal visualizer artifacts to the designated target directory.
 */
export function exportVisualizerArtifacts(
  outputDirOrOptions?: string | VisualizerArtifactsOptions,
  optionsParam?: VisualizerArtifactsOptions
): VisualizerArtifactsResult {
  let targetDir: string | undefined;
  let options: VisualizerArtifactsOptions | undefined;

  if (typeof outputDirOrOptions === "string") {
    targetDir = outputDirOrOptions;
    options = optionsParam;
  } else if (isOptionsObject(outputDirOrOptions)) {
    targetDir = outputDirOrOptions.outputDir;
    options = outputDirOrOptions;
  } else {
    options = optionsParam;
  }

  const finalDir = targetDir ? resolve(targetDir) : process.cwd();
  if (!existsSync(finalDir)) {
    mkdirSync(finalDir, { recursive: true });
  }

  const htmlFilename = options?.htmlFilename ?? "seal_visualizer.html";
  const keystoneSvgFilename = options?.keystoneSvgFilename ?? "seal_keystone_2d.svg";
  const cubeSvgFilename = options?.cubeSvgFilename ?? "seal_cube_3d.svg";
  const tesseractSvgFilename = options?.tesseractSvgFilename ?? "seal_tesseract_4d.svg";
  const terminalFilename = options?.terminalFilename ?? "seal_terminal_projections.txt";

  const htmlPath = join(finalDir, htmlFilename);
  const keystoneSvgPath = join(finalDir, keystoneSvgFilename);
  const cubeSvgPath = join(finalDir, cubeSvgFilename);
  const tesseractSvgPath = join(finalDir, tesseractSvgFilename);
  const terminalPath = join(finalDir, terminalFilename);

  const htmlContent = generateSealVisualizerHtml();
  const keystoneSvgContent = renderKeystoneSvg({ templeMode: options?.templeMode });
  const cubeSvgContent = renderIsometricCubeSvg();
  const tesseractSvgContent = renderTesseractSvg();
  const terminalContent = renderTerminalProjections().fullReport;

  writeFileSync(htmlPath, htmlContent, "utf-8");
  writeFileSync(keystoneSvgPath, keystoneSvgContent, "utf-8");
  writeFileSync(cubeSvgPath, cubeSvgContent, "utf-8");
  writeFileSync(tesseractSvgPath, tesseractSvgContent, "utf-8");
  writeFileSync(terminalPath, terminalContent, "utf-8");

  let mathboxPath: string | undefined;
  if (options?.mathboxFilename) {
    mathboxPath = join(finalDir, options.mathboxFilename);
    const mathboxContent = generateMathBoxExplorerHtml();
    writeFileSync(mathboxPath, mathboxContent, "utf-8");
  }

  return {
    htmlPath,
    mathboxPath,
    keystoneSvgPath,
    cubeSvgPath,
    tesseractSvgPath,
    terminalPath,
    outputDir: finalDir
  };
}
