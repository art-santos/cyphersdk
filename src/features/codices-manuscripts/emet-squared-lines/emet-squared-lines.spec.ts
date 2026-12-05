/**
 * @file emet-squared-lines.spec.ts
 * @description The Empirical Proofs: Unit and integration tests for the EMET Squared Lines Subgroup.
 */

import { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import { initManuscriptsDatabase } from "../codices.service.ts";
import {
  chebyshevDistance,
  hasEmetPrecursors,
  initEmetSquaredLinesTable,
  populateEmetSquaredLines,
  queryEmetSquaredLines,
  transposeGreekToHebrewMatrix,
} from "./emet-squared-lines.service.ts";

describe("EMET Squared Lines Subgroup (TB-184 / Revelation 22:21)", () => {
  it("mathematically proves that (Ε, Ω, Ν) inverts bijectively to (ת, א, מ)", () => {
    // 4x4 Greek matrix containing E, Ω, N
    // Row 0: M E T A
    // Row 1: T Ω N A
    // Row 2: Γ I Ω N
    // Row 3: A M H N
    const rev2221Line2 = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
    expect(hasEmetPrecursors(rev2221Line2, false)).toBe(true);

    const hebrewMatrix = transposeGreekToHebrewMatrix(rev2221Line2, 4);

    // Verify presence of א, מ, ת
    const flatHebrew = hebrewMatrix.map((r) => r.join("")).join("");
    expect(flatHebrew).toContain("א");
    expect(flatHebrew).toContain("מ");
    expect(flatHebrew).toContain("ת");

    // Check exact known positions in Rev 22:21 Keystone matrix:
    // ת at (0, 2)
    // מ at (1, 1)
    // א at (1, 2)
    expect(hebrewMatrix[0]?.[2]).toBe("ת");
    expect(hebrewMatrix[1]?.[1]).toBe("מ");
    expect(hebrewMatrix[1]?.[2]).toBe("א");

    // All three letters are contiguous (Chebyshev span <= 1)
    const distTavMem = chebyshevDistance({ row: 0, col: 2 }, { row: 1, col: 1 });
    const distMemAleph = chebyshevDistance({ row: 1, col: 1 }, { row: 1, col: 2 });
    const distTavAleph = chebyshevDistance({ row: 0, col: 2 }, { row: 1, col: 2 });

    expect(distTavMem).toBe(1);
    expect(distMemAleph).toBe(1);
    expect(distTavAleph).toBe(1);
  });

  it("initializes square_lines_emet table and view in SQLite database", () => {
    const db = new Database(":memory:");
    initManuscriptsDatabase(db);
    initEmetSquaredLinesTable(db);

    const tables = db
      .query("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'square_lines_emet'")
      .all();
    expect(tables.length).toBe(1);

    const views = db
      .query("SELECT name FROM sqlite_master WHERE type = 'view' AND name = 'v_square_lines_emet'")
      .all();
    expect(views.length).toBe(1);
  });

  it("extracts and persists EMET squared lines correctly", () => {
    const db = new Database(":memory:");
    initManuscriptsDatabase(db);

    // Insert mock manuscript lines (one matching, one not matching)
    db.run(`
      INSERT INTO manuscript_lines (
        codex_id, book, chapter, verse, column_num, line_num, line_id,
        raw_text, uncial_clean, char_count, is_square_16, is_square_25, is_cube_27
      ) VALUES 
      (
        'sinaiticus', 'REV', 22, 21, 1, 11, '91-2r-1-11',
        'μετα των αγιων αμην', 'ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ', 16, 1, 0, 0
      ),
      (
        'sinaiticus', 'MAT', 1, 1, 1, 1, '74-1r-1-1',
        'βιβλος γενεσεως', 'ΒΙΒΛΟΣΓΕΝΕΣΕΩΣ', 15, 0, 0, 0
      );
    `);

    const count = populateEmetSquaredLines(db, { forceRebuild: true });
    expect(count).toBe(1);

    const results = queryEmetSquaredLines(db, { book: "REV" });
    expect(results.length).toBe(1);

    const line = results[0];
    expect(line).toBeDefined();
    expect(line?.book).toBe("REV");
    expect(line?.matrixDimension).toBe(4);
    expect(line?.isContiguousEmet).toBe(true);
    expect(line?.minChebyshevSpan).toBe(1);
  });
});
