import type { NumericalGridResult } from "../../matrix-2d/index.ts";
import type { ExtractedWordPath } from "../extract-ray-word-paths/index.ts";
import type { CipherOptions } from "../trace-all-geometric-paths/index.ts";
import type { GeometricRay } from "../trace-geometric-rays/index.ts";

export type { CipherOptions };

export interface CipherPipelineResult {
  readonly sourceRaw: string;
  readonly cleanedUncial: string;
  readonly dimension: number;
  readonly sourceMatrix: readonly (readonly string[])[];
  readonly sourceNumericalGrid: NumericalGridResult;
  readonly greekRays: readonly GeometricRay[];
  readonly greekWordPaths: readonly ExtractedWordPath[];
  readonly atbashGreekMatrix: readonly (readonly string[])[];
  readonly mirroredGreekMatrix: readonly (readonly string[])[];
  readonly numericalGrid: NumericalGridResult;
  readonly hebrewMatrix: readonly (readonly string[])[];
  readonly rays: readonly GeometricRay[];
  readonly wordPaths: readonly ExtractedWordPath[];
  readonly directMirroredGreekMatrix: readonly (readonly string[])[];
  readonly directNumericalGrid: NumericalGridResult;
  readonly directHebrewMatrix: readonly (readonly string[])[];
  readonly directRays: readonly GeometricRay[];
  readonly directWordPaths: readonly ExtractedWordPath[];
}

export interface RunSquareGeometricCipherParams {
  readonly rawText: string;
  readonly options?: CipherOptions;
}
