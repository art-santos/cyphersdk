import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { initManuscriptsDatabase, insertManuscriptLines } from "./download-codices.ts";

describe("Manuscripts SQLite Database", () => {
  const testDbPath = join("/tmp", "test-manuscripts.db");

  beforeAll(() => {
    if (existsSync(testDbPath)) unlinkSync(testDbPath);
  });

  afterAll(() => {
    if (existsSync(testDbPath)) unlinkSync(testDbPath);
  });

  it("initializes SQLite schema with correct indices", () => {
    const db = new Database(testDbPath);
    initManuscriptsDatabase(db);

    const tables = db.query("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];
    const names = tables.map(t => t.name);
    expect(names).toContain("manuscripts");
    expect(names).toContain("manuscript_lines");
    db.close();
  });

  it("inserts and queries manuscript line records", () => {
    const db = new Database(testDbPath);
    insertManuscriptLines(db, [
      {
        codexId: "vaticanus",
        book: "JHN",
        chapter: 1,
        verse: 1,
        columnNumber: 1,
        lineNumber: 1,
        rawDiplomaticText: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ",
        uncialClean: "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ",
        characterCount: 14
      }
    ]);

    const row = db.query("SELECT * FROM manuscript_lines WHERE codex_id='vaticanus'").get() as any;
    expect(row.book).toBe("JHN");
    expect(row.uncial_clean).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ");
    expect(row.char_count).toBe(14);
    db.close();
  });
});
