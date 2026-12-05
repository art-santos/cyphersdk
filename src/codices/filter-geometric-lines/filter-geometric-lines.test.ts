import { describe, it, expect } from "bun:test";
import { filterGeometricLines } from "./filter-geometric-lines.ts";
import type { ManuscriptLineRecord } from "../parse-diplomatic-transcription/index.ts";

describe("filterGeometricLines", () => {
  const sampleRecords: ManuscriptLineRecord[] = [
    {
      codexId: "sinaiticus",
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 3290,
      rawDiplomaticText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ",
      uncialClean: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ",
      characterCount: 16
    },
    {
      codexId: "sinaiticus",
      book: "REV",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 1,
      rawDiplomaticText: "ΕΠΙΦΑΝΕΙΑ ΙΗΣΟΥ ΧΡΙΣΤΟΥ",
      uncialClean: "ΕΠΙΦΑΝΕΙΑΙΗΣΟΥΧΡΙΣΤΟΥ",
      characterCount: 22
    }
  ];

  it("identifies 16-letter lines as 4x4 format with isopsephy 2459", () => {
    const candidates = filterGeometricLines(sampleRecords);
    expect(candidates.length).toBe(1);
    expect(candidates[0]!.geometryFormat).toBe("4x4");
    expect(candidates[0]!.hasMTAAnchor).toBe(true);
    expect(candidates[0]!.greekIsopsephySum).toBe(2459);
  });
});
