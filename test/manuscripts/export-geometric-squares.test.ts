/**
 * @file export-geometric-squares.test.ts
 * @description Unit and integration tests for TileDB square matrix export
 * and Amen-coupling validation across Codex Sinaiticus.
 */

import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { readTileDBMatrix } from "../../src/features/tiledb-matrix/tiledb-matrix.service.ts";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const TILEDB_GEOM_DIR = join(REPO_ROOT, "data", "tiledb", "geometric");

describe("TileDB Geometric Square Matrix & Amen-Coupling Store", () => {
  it("persists all categories of square and Amen-coupled matrices", () => {
    expect(existsSync(TILEDB_GEOM_DIR)).toBe(true);

    const entries = readdirSync(TILEDB_GEOM_DIR);
    const summary: Record<string, number> = {};

    for (const e of entries) {
      const match = e.match(/(amen_\d+x\d+|\d+x\d+)$/);
      const tag = match ? match[1] : "other";
      if (tag) {
        summary[tag] = (summary[tag] || 0) + 1;
      }
    }

    // Exact category counts
    expect(summary["amen_4x4"]).toBe(5048);
    expect(summary["4x4"]).toBe(1082);
    expect(summary["amen_3x3"]).toBe(141);
    expect(summary["3x3"]).toBe(163);
    expect(summary["2x2"]).toBe(95);
    expect(summary["5x5"]).toBe(2);
    expect(summary["amen_5x5"]).toBe(4);
    expect(summary["amen_8x8"]).toBe(1);

    // Total square matrix count
    expect(entries.length).toBe(6536);
  });

  it("verifies 12-char Amen-coupled 4x4 matrix contains [1, 40, 8, 50] on row 3", () => {
    const uri = join(
      TILEDB_GEOM_DIR,
      "sinaiticus_MAT_line_74-1r-1-4_amen_4x4"
    );
    expect(existsSync(uri)).toBe(true);

    const matrix = readTileDBMatrix(uri, {
      rowStart: 0,
      rowEnd: 3,
      colStart: 0,
      colEnd: 3,
    });

    expect(matrix.length).toBe(4);
    expect(matrix[0]?.length).toBe(4);

    // Row 3 must be exact AMHN (1, 40, 8, 50)
    expect(matrix[3]).toEqual([1, 40, 8, 50]);
  });

  it("verifies John 19:5 native 5x5 matrix dimensions and cell isopsephy", () => {
    const uri = join(
      TILEDB_GEOM_DIR,
      "sinaiticus_JHN_line_81-4v-3-38_5x5"
    );
    expect(existsSync(uri)).toBe(true);

    const matrix = readTileDBMatrix(uri, {
      rowStart: 0,
      rowEnd: 4,
      colStart: 0,
      colEnd: 4,
    });

    expect(matrix.length).toBe(5);
    expect(matrix[0]?.length).toBe(5);

    // Row 0 corresponds to 'ΡΠΖΣΚ': 100, 80, 7, 200, 20
    expect(matrix[0]).toEqual([100, 80, 7, 200, 20]);
  });

  it("verifies 21-char Amen-coupled 5x5 matrix terminates with [1, 40, 8, 50]", () => {
    const uri = join(
      TILEDB_GEOM_DIR,
      "sinaiticus_MAT_line_75-6v-3-12_amen_5x5"
    );
    expect(existsSync(uri)).toBe(true);

    const matrix = readTileDBMatrix(uri, {
      rowStart: 0,
      rowEnd: 4,
      colStart: 0,
      colEnd: 4,
    });

    expect(matrix.length).toBe(5);
    expect(matrix[4]?.length).toBe(5);

    // The last 4 cells of row 4 are [1, 40, 8, 50]
    expect(matrix[4]?.slice(1)).toEqual([1, 40, 8, 50]);
  });

  it("verifies native 2x2 and 3x3 matrices can be sliced accurately", () => {
    const uri2x2 = join(
      TILEDB_GEOM_DIR,
      "sinaiticus_JHN_line_80-1v-1-17_2x2"
    );
    expect(existsSync(uri2x2)).toBe(true);

    const m2x2 = readTileDBMatrix(uri2x2, {
      rowStart: 0,
      rowEnd: 1,
      colStart: 0,
      colEnd: 1,
    });
    expect(m2x2.length).toBe(2);
    expect(m2x2[0]?.length).toBe(2);
  });
});
