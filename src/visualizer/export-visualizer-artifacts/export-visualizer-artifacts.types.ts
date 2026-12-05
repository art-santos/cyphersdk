/**
 * Type definitions for Visualizer Artifact Export Engine.
 * Exports HTML, SVG, and Terminal artifacts to the designated target directory.
 */

export interface VisualizerArtifactsOptions {
  readonly outputDir?: string;
  readonly htmlFilename?: string;
  readonly mathboxFilename?: string;
  readonly keystoneSvgFilename?: string;
  readonly cubeSvgFilename?: string;
  readonly tesseractSvgFilename?: string;
  readonly terminalFilename?: string;
  readonly templeMode?: boolean;
}

export interface VisualizerArtifactsResult {
  readonly htmlPath: string;
  readonly mathboxPath?: string;
  readonly keystoneSvgPath: string;
  readonly cubeSvgPath: string;
  readonly tesseractSvgPath?: string;
  readonly terminalPath?: string;
  readonly outputDir: string;
}

export type ExportVisualizerArtifactsInput = string | VisualizerArtifactsOptions;
