/**
 * @file export-geometric-squares-tiledb.ts
 * @description Extracts all square-matrix candidate lines from SQLite (manuscripts.db)
 * and persists them as 2D dense arrays in TileDB (data/tiledb/geometric/).
 *
 * Line Categories:
 * 1. Amen-12 (12-char + "ΑΜΗΝ" -> 16 chars -> 4x4 matrix)
 * 2. Native-16 (16 chars -> 4x4 matrix)
 * 3. Native-25 (25 chars -> 5x5 matrix)
 * 4. Amen-21 (21-char + "ΑΜΗΝ" -> 25 chars -> 5x5 matrix)
 * 5. Native-9  (9 chars -> 3x3 matrix)
 * 6. Amen-5   (5-char + "ΑΜΗΝ" -> 9 chars -> 3x3 matrix)
 * 7. Native-4  (4 chars -> 2x2 matrix)
 * 8. Amen-60  (60-char + "ΑΜΗΝ" -> 64 chars -> 8x8 matrix)
 */

import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { greekCharToIsopsephy } from "../src/features/matrix-planar/matrix-planar.service.ts";
import {
  createTileDBDenseMatrix,
  writeTileDBMatrix,
} from "../src/features/tiledb-matrix/tiledb-matrix.service.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");
const DB_PATH = join(REPO_ROOT, "data", "manuscripts", "manuscripts.db");
const TILEDB_GEOM_DIR = join(REPO_ROOT, "data", "tiledb", "geometric");
const AMEN_SUFFIX = "ΑΜΗΝ";

export interface SquareLineRecord {
  id: number;
  codex_id: string;
  book: string;
  chapter: number;
  verse: number;
  line_id: string;
  uncial_clean: string;
  char_count: number;
}

export interface GeometricSquareConfig {
  readonly charCount: number;
  readonly isAmenCoupled: boolean;
  readonly matrixDimension: number;
  readonly uriSuffix: string;
}

export const SQUARE_CONFIGURATIONS: readonly GeometricSquareConfig[] = Object.freeze([
  // 4x4 Matrices
  { charCount: 12, isAmenCoupled: true, matrixDimension: 4, uriSuffix: "amen_4x4" },
  { charCount: 16, isAmenCoupled: false, matrixDimension: 4, uriSuffix: "4x4" },

  // 5x5 Matrices
  { charCount: 25, isAmenCoupled: false, matrixDimension: 5, uriSuffix: "5x5" },
  { charCount: 21, isAmenCoupled: true, matrixDimension: 5, uriSuffix: "amen_5x5" },

  // 3x3 Matrices
  { charCount: 9, isAmenCoupled: false, matrixDimension: 3, uriSuffix: "3x3" },
  { charCount: 5, isAmenCoupled: true, matrixDimension: 3, uriSuffix: "amen_3x3" },

  // 2x2 Matrices
  { charCount: 4, isAmenCoupled: false, matrixDimension: 2, uriSuffix: "2x2" },

  // 8x8 Matrices
  { charCount: 60, isAmenCoupled: true, matrixDimension: 8, uriSuffix: "amen_8x8" },
]);

/**
 * Builds an NxN 2D isopsephy array from uncial text.
 */
export function buildSquareIsopsephyMatrix(text: string, dim: number): number[][] {
  const expectedCells = dim * dim;
  if (text.length !== expectedCells) {
    throw new Error(
      `Text length (${text.length}) does not match expected ${dim}x${dim} matrix cells (${expectedCells})`
    );
  }

  const matrix: number[][] = [];
  for (let r = 0; r < dim; r++) {
    const row: number[] = [];
    for (let c = 0; c < dim; c++) {
      const idx = r * dim + c;
      const char = text[idx] || "";
      row.push(greekCharToIsopsephy(char));
    }
    matrix.push(row);
  }

  return matrix;
}

/**
 * Writes or updates a single geometric matrix array in TileDB.
 */
export function persistGeometricMatrix(
  record: SquareLineRecord,
  config: GeometricSquareConfig,
  forceOverwrite = false
): string {
  const uri = join(
    TILEDB_GEOM_DIR,
    `sinaiticus_${record.book}_line_${record.line_id}_${config.uriSuffix}`
  );

  if (existsSync(uri)) {
    if (!forceOverwrite) {
      return uri;
    }
    rmSync(uri, { recursive: true, force: true });
  }

  const fullText = config.isAmenCoupled
    ? record.uncial_clean + AMEN_SUFFIX
    : record.uncial_clean;

  const matrix = buildSquareIsopsephyMatrix(fullText, config.matrixDimension);

  createTileDBDenseMatrix({
    uri,
    rows: config.matrixDimension,
    cols: config.matrixDimension,
    tileConfig: {
      rowTile: Math.min(2, config.matrixDimension),
      colTile: Math.min(2, config.matrixDimension),
    },
  });

  writeTileDBMatrix(uri, matrix);
  return uri;
}

/**
 * Main pipeline executing the extraction and TileDB push.
 */
export function runSquareMatrixIngestion(options: { forceOverwrite?: boolean } = {}): {
  totalProcessed: number;
  byCategory: Record<string, number>;
} {
  if (!existsSync(DB_PATH)) {
    throw new Error(`Database file not found at: ${DB_PATH}`);
  }

  mkdirSync(TILEDB_GEOM_DIR, { recursive: true });

  const db = new Database(DB_PATH, { readonly: true });
  const byCategory: Record<string, number> = {};
  let totalProcessed = 0;

  console.log("================================================================================");
  console.log("       CODEX SINAITICUS SQUARE & AMEN-COUPLED MATRIX EXPORT TO TILEDB           ");
  console.log("================================================================================");
  console.log(`Database Source:   ${DB_PATH}`);
  console.log(`TileDB Target:     ${TILEDB_GEOM_DIR}`);
  console.log(`Force Overwrite:   ${options.forceOverwrite ? "YES" : "NO"}`);
  console.log("");

  const tStart = performance.now();

  for (const config of SQUARE_CONFIGURATIONS) {
    const label = config.isAmenCoupled
      ? `${config.charCount} + AMEN -> ${config.matrixDimension}x${config.matrixDimension} (${config.uriSuffix})`
      : `${config.charCount} Native -> ${config.matrixDimension}x${config.matrixDimension} (${config.uriSuffix})`;

    const stmt = db.query(
      `SELECT id, codex_id, book, chapter, verse, line_id, uncial_clean, char_count 
       FROM manuscript_lines 
       WHERE char_count = ? 
       ORDER BY book, id`
    );

    const rows = stmt.all(config.charCount) as SquareLineRecord[];
    console.log(`[Category] ${label.padEnd(45)}: Found ${rows.length} lines`);

    let categoryCount = 0;
    const catStart = performance.now();

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row) continue;
      persistGeometricMatrix(row, config, options.forceOverwrite ?? false);
      categoryCount++;
      totalProcessed++;

      if (categoryCount % 1000 === 0 || categoryCount === rows.length) {
        process.stdout.write(
          `  -> Progress: ${categoryCount}/${rows.length} (${((categoryCount / rows.length) * 100).toFixed(1)}%)\r`
        );
      }
    }

    const catElapsed = ((performance.now() - catStart) / 1000).toFixed(1);
    console.log(`  -> Completed ${categoryCount} arrays in ${catElapsed}s.`);
    byCategory[config.uriSuffix] = categoryCount;
  }

  db.close();

  const totalElapsed = ((performance.now() - tStart) / 1000).toFixed(1);
  console.log("================================================================================");
  console.log(`Successfully exported ${totalProcessed} square matrices in ${totalElapsed}s.`);
  console.log("================================================================================");

  return { totalProcessed, byCategory };
}

if (import.meta.main) {
  const forceOverwrite = process.argv.includes("--force");
  runSquareMatrixIngestion({ forceOverwrite });
}
