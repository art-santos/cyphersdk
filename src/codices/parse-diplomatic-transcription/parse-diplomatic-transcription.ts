import { normalizeDiplomaticUncial } from "../normalize-diplomatic-uncial/index.ts";
import type { CodexSiglum, ManuscriptLineRecord } from "./parse-diplomatic-transcription.types.ts";

export function parseDiplomaticTranscription(
  codexId: CodexSiglum,
  fileContent: string
): readonly ManuscriptLineRecord[] {
  const lines = fileContent.split(/\r?\n/);
  const records: ManuscriptLineRecord[] = [];

  let fallbackLineNum = 1;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) {
      continue;
    }

    const parts = trimmed.split(/\t+/);
    if (parts.length >= 6) {
      const book = parts[0]!.trim().toUpperCase();
      const chapter = parseInt(parts[1]!, 10) || 1;
      const verse = parseInt(parts[2]!, 10) || 1;
      const columnNumber = parseInt(parts[3]!, 10) || 1;
      const lineNumber = parseInt(parts[4]!, 10) || fallbackLineNum;
      const rawDiplomaticText = parts.slice(5).join(" ").trim();
      const uncialClean = normalizeDiplomaticUncial(rawDiplomaticText);

      records.push({
        codexId,
        book,
        chapter,
        verse,
        columnNumber,
        lineNumber,
        rawDiplomaticText,
        uncialClean,
        characterCount: uncialClean.length
      });
    } else if (parts.length >= 2) {
      const refPart = parts[0]!.trim();
      const rawDiplomaticText = parts.slice(1).join(" ").trim();
      const match = refPart.match(/^([A-Z0-9]+)\s+(\d+):(\d+)(?:\.(\d+))?(?:\.(\d+))?/i);

      const book = match ? match[1]!.toUpperCase() : "UNKNOWN";
      const chapter = match ? parseInt(match[2]!, 10) : 1;
      const verse = match ? parseInt(match[3]!, 10) : 1;
      const columnNumber = match && match[4] ? parseInt(match[4]!, 10) : 1;
      const lineNumber = match && match[5] ? parseInt(match[5]!, 10) : fallbackLineNum;
      const uncialClean = normalizeDiplomaticUncial(rawDiplomaticText);

      records.push({
        codexId,
        book,
        chapter,
        verse,
        columnNumber,
        lineNumber,
        rawDiplomaticText,
        uncialClean,
        characterCount: uncialClean.length
      });
    }
    fallbackLineNum++;
  }

  return Object.freeze(records);
}
