import { greekCharToIsopsephy } from "../../matrix-2d/greek-char-to-isopsephy/index.ts";
import type { ManuscriptLineRecord } from "../parse-diplomatic-transcription/index.ts";
import type { FilterGeometricLinesOptions, GeometricCandidateLine } from "./filter-geometric-lines.types.ts";

export function filterGeometricLines(
  records: readonly ManuscriptLineRecord[],
  options: FilterGeometricLinesOptions = {}
): readonly GeometricCandidateLine[] {
  const result: GeometricCandidateLine[] = [];

  for (const rec of records) {
    const len = rec.characterCount;
    let format: "4x4" | "5x5" | "3x3x3" | undefined;

    if (len === 16) format = "4x4";
    else if (len === 25) format = "5x5";
    else if (len === 27) format = "3x3x3";

    if (!format) continue;

    const hasM = rec.uncialClean.includes("Μ");
    const hasT = rec.uncialClean.includes("Τ");
    const hasA = rec.uncialClean.includes("Α");
    const hasMTAAnchor = hasM && hasT && hasA;

    if (options.requireMTAAnchor && !hasMTAAnchor) {
      continue;
    }

    let isopsephySum = 0;
    for (const ch of rec.uncialClean) {
      isopsephySum += greekCharToIsopsephy(ch);
    }

    result.push({
      ...rec,
      geometryFormat: format,
      hasMTAAnchor,
      greekIsopsephySum: isopsephySum
    });
  }

  return Object.freeze(result);
}
