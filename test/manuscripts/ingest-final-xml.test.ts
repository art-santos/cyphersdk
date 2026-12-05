import { describe, it, expect } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parsePhysicalUncialLine } from "../../scripts/ingest-final-xml.ts";
import { readTileDBMatrix } from "../../src/features/tiledb-matrix/tiledb-matrix.service.ts";

describe("Codex Sinaiticus Physical Line Ingestion & Transposition", () => {
  it("normalizes physical XML line to pure uppercase uncials (first-hand reading only)", () => {
    const sample = `<w n="35">με</w> <w n="36"><hi rend="ol2">κϲ</hi></w> <w n="37">προϲ</w> <w n="38">ϋμαϲ</w> <w n="39">·</w>`;
    const uncial = parsePhysicalUncialLine(sample);
    expect(uncial).toBe("ΜΕΚΣΠΡΟΣΥΜΑΣ");
    expect(uncial.length).toBe(12);
  });

  it("handles apparatus corrections by preserving only the first-hand reading", () => {
    const sample = `<app><rdg type="main-corr"><w n="40">λαληϲε</w></rdg><rdg type="corr" n="cb3"><w n="40">λαληϲαι</w></rdg></app> <w n="41">ειϲ</w> <w n="42">τα</w> <w n="43">ωτα</w>`;
    const uncial = parsePhysicalUncialLine(sample);
    expect(uncial).toBe("ΛΑΛΗΣΕΕΙΣΤΑΩΤΑ");
    expect(uncial.length).toBe(14);
  });

  it("confirms all 5 target books are populated in manuscripts.db with physical line fidelity", () => {
    const dbPath = resolve(import.meta.dir, "../../data/manuscripts/manuscripts.db");
    expect(existsSync(dbPath)).toBe(true);

    const db = new Database(dbPath, { readonly: true });
    interface BookStats {
      book: string;
      line_count: number;
      char_count: number;
      square_16_count: number;
    }

    const rows = db.query(`
      SELECT book, count(*) as line_count, sum(char_count) as char_count, sum(is_square_16) as square_16_count
      FROM manuscript_lines
      GROUP BY book
      ORDER BY book ASC
    `).all() as BookStats[];

    db.close();

    const bookMap = new Map(rows.map((r) => [r.book, r]));

    // All four Gospels + Revelation must be present
    expect(bookMap.has("MAT")).toBe(true);
    expect(bookMap.has("MRK")).toBe(true);
    expect(bookMap.has("LUK")).toBe(true);
    expect(bookMap.has("JHN")).toBe(true);
    expect(bookMap.has("REV")).toBe(true);

    // Assert exact physical lines parsed from Sinaiticus
    expect(bookMap.get("MAT")!.line_count).toBe(6670);
    expect(bookMap.get("MRK")!.line_count).toBe(4084);
    expect(bookMap.get("LUK")!.line_count).toBe(7173);
    expect(bookMap.get("JHN")!.line_count).toBe(5166);
    expect(bookMap.get("REV")!.line_count).toBe(3273);

    // Over 1,000 exact 16-character (4x4) candidate matrices identified
    const totalSquare16 = rows.reduce((acc, r) => acc + r.square_16_count, 0);
    expect(totalSquare16).toBe(1082);
  });

  it("confirms TileDB dense 2D matrices can be sliced and queried", () => {
    const geomUri = resolve(import.meta.dir, "../../data/tiledb/geometric/sinaiticus_REV_line_90-1v-2-7_4x4");
    expect(existsSync(geomUri)).toBe(true);

    const matrix = readTileDBMatrix(geomUri, {
      rowStart: 0,
      rowEnd: 3,
      colStart: 0,
      colEnd: 3,
    });

    expect(matrix.length).toBe(4);
    expect(matrix[0]?.length).toBe(4);

    // Row 0: Ε (5), Γ (3), Ω (800), Ε (5) -> Revelation 1:8 ("ΕΓΩ ΕΙΜΙ...")
    expect(matrix[0]).toEqual([5, 3, 800, 5]);
  });
});
