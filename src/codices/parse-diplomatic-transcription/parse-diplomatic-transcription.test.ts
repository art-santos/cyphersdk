import { describe, it, expect } from "bun:test";
import { parseDiplomaticTranscription } from "./parse-diplomatic-transcription.ts";

describe("parseDiplomaticTranscription", () => {
  const sampleColumnarLines = [
    "REV\t22\t21\t1\t3290\tΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ"
  ].join("\n");

  it("parses tab-delimited diplomatic lines into normalized manuscript records", () => {
    const records = parseDiplomaticTranscription("sinaiticus", sampleColumnarLines);
    expect(records.length).toBe(1);
    expect(records[0]!).toEqual({
      codexId: "sinaiticus",
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 3290,
      rawDiplomaticText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ",
      uncialClean: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ",
      characterCount: 16
    });
  });

  it("filters empty lines and comment lines", () => {
    const content = "# Header comment\n\n" + sampleColumnarLines + "\n";
    const records = parseDiplomaticTranscription("sinaiticus", content);
    expect(records.length).toBe(1);
  });
});
