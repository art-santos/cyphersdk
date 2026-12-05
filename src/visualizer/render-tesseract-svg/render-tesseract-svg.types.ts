/**
 * 4D Tesseract Vector SVG Generator Types and Interfaces.
 * Generates standalone SVG XML for the 4D Hypercube (16 Vertices, 32 Edges, Keystone Tav, Gray Code Ribbon).
 */

import type { TesseractVertex4D } from "../../tesseract-4d/get-tesseract-vertices/index.ts";
import type { TesseractEdge4D } from "../../tesseract-4d/get-tesseract-edges/index.ts";
import type { RotationAngles4D } from "../../tesseract-4d/rotate-4d/index.ts";

export interface TesseractSvgOptions {
  readonly width?: number;
  readonly height?: number;
  readonly viewBox?: string;
  readonly viewBoxSize?: number;
  readonly scale?: number;
  readonly cameraDistance?: number;
  readonly rotationAngles?: RotationAngles4D;
  readonly showRibbon?: boolean;
  readonly showEdges?: boolean;
  readonly showVertices?: boolean;
  readonly showLabels?: boolean;
  readonly matrix?: readonly (readonly string[])[];
  readonly numericalGrid?: readonly (readonly number[])[];
  readonly vertices?: readonly TesseractVertex4D[];
  readonly edges?: readonly TesseractEdge4D[];
}
