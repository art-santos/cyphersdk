import type { Database } from "bun:sqlite";
import type { CodexSiglum, ManuscriptLineRecord } from "../parse-diplomatic-transcription/index.ts";
import type { CodexVerseResult } from "./query-codex-verse.types.ts";

export function queryCodexVerse(
  db: Database,
  codexId: CodexSiglum,
  book: string,
  chapter: number,
  verse: number
): CodexVerseResult {
  const rows = db.query(`
    SELECT codex_id, book, chapter, verse, column_num, line_num, raw_text, uncial_clean, char_count
    FROM manuscript_lines
    WHERE codex_id = ? AND book = ? AND chapter = ? AND verse = ?
    ORDER BY line_num ASC
  `).all(codexId, book.toUpperCase(), chapter, verse) as any[];

  const lines: ManuscriptLineRecord[] = rows.map(r => ({
    codexId: r.codex_id as CodexSiglum,
    book: r.book,
    chapter: r.chapter,
    verse: r.verse,
    columnNumber: r.column_num,
    lineNumber: r.line_num,
    rawDiplomaticText: r.raw_text,
    uncialClean: r.uncial_clean,
    characterCount: r.char_count
  }));

  const combinedUncial = lines.map(l => l.uncialClean).join("");

  return {
    codexId,
    book: book.toUpperCase(),
    chapter,
    verse,
    lines: Object.freeze(lines),
    combinedUncial
  };
}
