import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { initManuscriptsDatabase, insertManuscriptLines } from "../../../scripts/download-codices.ts";
import { queryCodexVerse } from "./query-codex-verse.ts";

describe("queryCodexVerse", () => {
  const testDb = join("/tmp", "test-query-codex.db");
  let db: Database;

  beforeAll(() => {
    if (existsSync(testDb)) unlinkSync(testDb);
    db = new Database(testDb);
    initManuscriptsDatabase(db);
    insertManuscriptLines(db, [
      {
        codexId: "sinaiticus",
        book: "REV",
        chapter: 22,
        verse: 21,
        columnNumber: 1,
        lineNumber: 3289,
        rawDiplomaticText: "Η ΧΑΡΙΣ ΤΟΥ ΚΥΡΙΟΥ ΙΗΣΟΥ ΧΡΙΣΤΟΥ",
        uncialClean: "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ",
        characterCount: 27
      },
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
      }
    ]);
  });

  afterAll(() => {
    db.close();
    if (existsSync(testDb)) unlinkSync(testDb);
  });

  it("retrieves lines and combines uncials for Revelation 22:21", () => {
    const res = queryCodexVerse(db, "sinaiticus", "REV", 22, 21);
    expect(res.lines.length).toBe(2);
    expect(res.lines[0]!.characterCount).toBe(27);
    expect(res.lines[1]!.characterCount).toBe(16);
    expect(res.combinedUncial).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
  });
});
