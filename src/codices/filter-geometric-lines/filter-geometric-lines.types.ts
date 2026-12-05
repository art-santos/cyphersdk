import type { ManuscriptLineRecord } from "../parse-diplomatic-transcription/index.ts";

export type GeometricFormat = "4x4" | "5x5" | "3x3x3";

export interface GeometricCandidateLine extends ManuscriptLineRecord {
  readonly geometryFormat: GeometricFormat;
  readonly hasMTAAnchor: boolean;
  readonly greekIsopsephySum: number;
}

export interface FilterGeometricLinesOptions {
  readonly requireMTAAnchor?: boolean;
}
