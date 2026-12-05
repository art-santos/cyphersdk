#!/usr/bin/env bun
/**
 * @file ingest-final-xml.ts
 * @description Ingestion & Transposition Pipeline for Codex Sinaiticus (FINAL.xml).
 *
 * Extracts the 4 Gospels (MAT, MRK, LUK, JHN) and Revelation (REV) directly
 * from the authoritative Codex Sinaiticus Project XML (/home/dev-env/geometry/FINAL.xml).
 *
 * Preserves 100% of the physical parchment layout:
 * - Line-by-line physical fidelity as written on the manuscript
 * - First-hand reading only (ignoring secondary correctors)
 * - Pure uppercase Greek uncials (scriptio continua, zero spaces, no hyphens)
 * - Saves into SQLite (data/manuscripts/manuscripts.db)
 * - Exports physical line and stream text files (data/manuscripts/processed/)
 * - Transposes into TileDB 2D dense matrices (data/tiledb/)
 *
 * Usage:
 *   bun run scripts/ingest-final-xml.ts
 */

import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { greekCharToIsopsephy } from "../src/features/matrix-planar/matrix-planar.service.ts";
import {
  createTileDBDenseMatrix,
  writeTileDBMatrix,
} from "../src/features/tiledb-matrix/tiledb-matrix.service.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");
const XML_PATH = join(REPO_ROOT, "FINAL.xml");
const MANUSCRIPTS_DIR = join(REPO_ROOT, "data", "manuscripts");
const PROCESSED_DIR = join(MANUSCRIPTS_DIR, "processed");
const DB_PATH = join(MANUSCRIPTS_DIR, "manuscripts.db");
const TILEDB_ROOT = join(REPO_ROOT, "data", "tiledb");
const TILEDB_BOOKS_DIR = join(TILEDB_ROOT, "books");
const TILEDB_GEOM_DIR = join(TILEDB_ROOT, "geometric");

export interface ManuscriptLineData {
  codexId: "sinaiticus";
  book: "MAT" | "MRK" | "LUK" | "JHN" | "REV";
  chapter: number;
  verse: number;
  columnNum: number;
  lineNum: number;
  lineId: string;
  quire: string;
  folio: string;
  rawText: string;
  uncialClean: string;
  charCount: number;
  isSquare16: boolean;
  isSquare25: boolean;
  isCube27: boolean;
}

export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

export function parsePhysicalUncialLine(raw: string): string {
  // 1. Keep only first-hand / original reading inside apparatus <app> tags
  let cleaned = raw.replace(
    /<app>[\s\S]*?<rdg\s+type="(?:orig|firsthand|main-corr)"[^>]*>([\s\S]*?)<\/rdg>[\s\S]*?<\/app>/g,
    "$1"
  );
  // Discard remaining secondary corrector readings
  cleaned = cleaned.replace(/<rdg\s+type="corr"[^>]*>[\s\S]*?<\/rdg>/g, "");

  // 2. Strip all XML tags and hyphens
  cleaned = cleaned.replace(/<[^>]+>/g, "");

  // 3. Map lunate sigmas and variants to standard Sigma
  cleaned = cleaned.replace(/[ϹϲϽϾϿςσC]/g, "Σ");

  // 4. Strip combining accents, breathing marks, and diacritics via NFD
  cleaned = cleaned
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // 5. Uppercase and filter strictly to classical Greek uncials Α-Ω (zero spaces, no punctuation)
  return cleaned.toUpperCase().replace(/[^Α-Ω]/g, "");
}

export function extractBookLines(
  bookId: "MAT" | "MRK" | "LUK" | "JHN" | "REV",
  bookXml: string
): ManuscriptLineData[] {
  const lines: ManuscriptLineData[] = [];

  // Match lines between <lb id="S-..." ...> and <lb id="E-..." />
  const lineRegex = /<lb\s+id="S-([^"]+)"([^>]*)>([\s\S]*?)<lb\s+id="E-\1"[^>]*\/>/g;

  // Track chapter and verse context
  let currentChapter = 1;
  let currentVerse = 1;

  let match: RegExpExecArray | null;
  while ((match = lineRegex.exec(bookXml)) !== null) {
    const fullLineId = match[1] || "";
    const lineAttrs = match[2] || "";
    const rawContent = match[3] || "";

    // Check if line tag or preceding block updates verse
    const vmatch = lineAttrs.match(/vnumber="(\d+)(?::(\d+))?"/);
    if (vmatch) {
      if (vmatch[2]) {
        currentChapter = parseInt(vmatch[1] || "1", 10);
        currentVerse = parseInt(vmatch[2], 10);
      } else {
        currentVerse = parseInt(vmatch[1] || "1", 10);
      }
    }

    // Parse physical coordinate: quire-folio-column-line
    // e.g. "74-1r-1-10" -> quire: 74, folio: 1r, col: 1, line: 10
    const parts = fullLineId.split("-");
    const quire = parts[0] || "0";
    const folio = parts[1] || "1r";
    const columnNum = parts.length >= 3 && parts[2] ? parseInt(parts[2], 10) || 1 : 1;
    const lineNum = parts.length >= 4 && parts[3] ? parseInt(parts[3], 10) || 1 : 1;

    // Extract uncial clean text
    const uncialClean = parsePhysicalUncialLine(rawContent);
    const charCount = uncialClean.length;

    // Only skip lines that have 0 letters (e.g. margin-only or blank ornament lines)
    if (charCount === 0) {
      continue;
    }

    lines.push({
      codexId: "sinaiticus",
      book: bookId,
      chapter: currentChapter,
      verse: currentVerse,
      columnNum,
      lineNum,
      lineId: fullLineId,
      quire,
      folio,
      rawText: rawContent.trim(),
      uncialClean,
      charCount,
      isSquare16: charCount === 16,
      isSquare25: charCount === 25,
      isCube27: charCount === 27,
    });
  }

  return lines;
}

export function initDatabase(db: Database): void {
  db.run("PRAGMA journal_mode = WAL;");
  db.run("PRAGMA synchronous = NORMAL;");

  db.run(`
    CREATE TABLE IF NOT EXISTS manuscripts (
      id TEXT PRIMARY KEY,
      ga_siglum TEXT NOT NULL,
      name TEXT NOT NULL,
      date_century TEXT NOT NULL,
      holding_institution TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS manuscript_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codex_id TEXT NOT NULL REFERENCES manuscripts(id),
      book TEXT NOT NULL,
      chapter INTEGER NOT NULL,
      verse INTEGER NOT NULL,
      column_num INTEGER NOT NULL,
      line_num INTEGER NOT NULL,
      line_id TEXT NOT NULL,
      quire TEXT NOT NULL,
      folio TEXT NOT NULL,
      raw_text TEXT NOT NULL,
      uncial_clean TEXT NOT NULL,
      char_count INTEGER NOT NULL,
      is_square_16 INTEGER NOT NULL,
      is_square_25 INTEGER NOT NULL,
      is_cube_27 INTEGER NOT NULL
    );
  `);

  db.run("CREATE INDEX IF NOT EXISTS idx_lines_ref ON manuscript_lines(codex_id, book, chapter, verse);");
  db.run("CREATE INDEX IF NOT EXISTS idx_lines_geom ON manuscript_lines(codex_id, char_count);");
  db.run("CREATE INDEX IF NOT EXISTS idx_lines_book ON manuscript_lines(book, line_id);");

  // Seed Sinaiticus metadata
  db.run(`
    INSERT OR REPLACE INTO manuscripts (id, ga_siglum, name, date_century, holding_institution)
    VALUES ('sinaiticus', '01', 'Codex Sinaiticus', '4th Century AD (c. 330-360)', 'British Library / St Catherine / Leipzig / St Petersburg');
  `);
}

export function saveLinesToDatabase(db: Database, lines: ManuscriptLineData[]): void {
  const insert = db.prepare(`
    INSERT INTO manuscript_lines (
      codex_id, book, chapter, verse, column_num, line_num, line_id, quire, folio,
      raw_text, uncial_clean, char_count, is_square_16, is_square_25, is_cube_27
    ) VALUES (
      $codex_id, $book, $chapter, $verse, $column_num, $line_num, $line_id, $quire, $folio,
      $raw_text, $uncial_clean, $char_count, $is_square_16, $is_square_25, $is_cube_27
    )
  `);

  db.transaction(() => {
    for (const l of lines) {
      insert.run({
        $codex_id: l.codexId,
        $book: l.book,
        $chapter: l.chapter,
        $verse: l.verse,
        $column_num: l.columnNum,
        $line_num: l.lineNum,
        $line_id: l.lineId,
        $quire: l.quire,
        $folio: l.folio,
        $raw_text: l.rawText,
        $uncial_clean: l.uncialClean,
        $char_count: l.charCount,
        $is_square_16: l.isSquare16 ? 1 : 0,
        $is_square_25: l.isSquare25 ? 1 : 0,
        $is_cube_27: l.isCube27 ? 1 : 0,
      });
    }
  })();
}

export function transposeToTileDB(book: string, lines: ManuscriptLineData[]): void {
  const rowCount = lines.length;
  if (rowCount === 0) return;

  // Max characters in any single physical line for dimension bounds
  const maxLineLen = Math.max(...lines.map((l) => l.charCount));
  const colCount = Math.max(maxLineLen, 16);

  const isopsephyUri = join(TILEDB_BOOKS_DIR, `sinaiticus_${book}_isopsephy`);
  const ring22Uri = join(TILEDB_BOOKS_DIR, `sinaiticus_${book}_ring22`);

  if (existsSync(isopsephyUri)) rmSync(isopsephyUri, { recursive: true, force: true });
  if (existsSync(ring22Uri)) rmSync(ring22Uri, { recursive: true, force: true });

  // 1. Create TileDB Dense Matrix Schemas
  createTileDBDenseMatrix({
    uri: isopsephyUri,
    rows: rowCount,
    cols: colCount,
    tileConfig: { rowTile: Math.min(rowCount, 256), colTile: colCount },
  });

  createTileDBDenseMatrix({
    uri: ring22Uri,
    rows: rowCount,
    cols: colCount,
    tileConfig: { rowTile: Math.min(rowCount, 256), colTile: colCount },
  });

  // 2. Build numerical grids
  const isopsephyGrid: number[][] = [];
  const ring22Grid: number[][] = [];

  for (let r = 0; r < rowCount; r++) {
    const lineItem = lines[r];
    if (!lineItem) continue;
    const uncial = lineItem.uncialClean;
    const isoRow: number[] = new Array(colCount).fill(0);
    const ringRow: number[] = new Array(colCount).fill(-1);

    for (let c = 0; c < uncial.length; c++) {
      const char = uncial[c] || "";
      const val = greekCharToIsopsephy(char);
      isoRow[c] = val;
      ringRow[c] = mod22(val);
    }
    isopsephyGrid.push(isoRow);
    ring22Grid.push(ringRow);
  }

  // 3. Write matrices to TileDB storage
  writeTileDBMatrix(isopsephyUri, isopsephyGrid);
  writeTileDBMatrix(ring22Uri, ring22Grid);

  // 4. Extract and persist all 16-character (4x4) candidate matrices into geometric store
  const square16Lines = lines.filter((l) => l.isSquare16);
  for (let i = 0; i < square16Lines.length; i++) {
    const sqLine = square16Lines[i];
    if (!sqLine) continue;
    const geomUri = join(TILEDB_GEOM_DIR, `sinaiticus_${book}_line_${sqLine.lineId}_4x4`);
    if (existsSync(geomUri)) rmSync(geomUri, { recursive: true, force: true });

    createTileDBDenseMatrix({
      uri: geomUri,
      rows: 4,
      cols: 4,
      tileConfig: { rowTile: 2, colTile: 2 },
    });

    const matrix4x4: number[][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    for (let idx = 0; idx < 16; idx++) {
      const r = Math.floor(idx / 4);
      const c = idx % 4;
      const char = sqLine.uncialClean[idx] || "";
      const rowArr = matrix4x4[r];
      if (rowArr) {
        rowArr[c] = greekCharToIsopsephy(char);
      }
    }

    writeTileDBMatrix(geomUri, matrix4x4);
  }
}

export function exportProcessedFiles(book: string, lines: ManuscriptLineData[]): void {
  // Format 1: Physical lines (one per line with coordinates)
  const lineDump = lines
    .map(
      (l) =>
        `[${l.lineId.padEnd(14)}] ${l.book} ${String(l.chapter).padStart(2, " ")}:${String(l.verse).padEnd(2, " ")} (${String(l.charCount).padStart(2, " ")}) ${l.uncialClean}`
    )
    .join("\n");
  writeFileSync(join(PROCESSED_DIR, `sinaiticus_${book}_lines.txt`), lineDump, "utf-8");

  // Format 2: Unbroken scriptio continua stream
  const stream = lines.map((l) => l.uncialClean).join("");
  writeFileSync(join(PROCESSED_DIR, `sinaiticus_${book}_stream.txt`), stream, "utf-8");
}

export async function runIngestionPipeline(): Promise<void> {
  console.log("================================================================================");
  console.log("      CODEX SINAITICUS GOSPELS & REVELATION INGESTION & MATRIX TRANSPOSITION   ");
  console.log("================================================================================");
  console.log(`Source File:       ${XML_PATH}`);
  console.log(`Database Target:   ${DB_PATH}`);
  console.log(`TileDB Root:       ${TILEDB_ROOT}`);
  console.log(`Processed Target:  ${PROCESSED_DIR}`);
  console.log("");

  mkdirSync(MANUSCRIPTS_DIR, { recursive: true });
  mkdirSync(PROCESSED_DIR, { recursive: true });
  mkdirSync(TILEDB_BOOKS_DIR, { recursive: true });
  mkdirSync(TILEDB_GEOM_DIR, { recursive: true });

  const xmlContent = readFileSync(XML_PATH, "utf-8");

  // Locate book segments in FINAL.xml
  const bookSegments: Array<{ id: "MAT" | "MRK" | "LUK" | "JHN" | "REV"; name: string; start: number; end: number }> = [
    {
      id: "MAT",
      name: "Gospel According to Matthew",
      start: xmlContent.indexOf('<div id="B-B33'),
      end: xmlContent.indexOf('<div id="B-B34'),
    },
    {
      id: "MRK",
      name: "Gospel According to Mark",
      start: xmlContent.indexOf('<div id="B-B34'),
      end: xmlContent.indexOf('<div id="B-B35'),
    },
    {
      id: "LUK",
      name: "Gospel According to Luke",
      start: xmlContent.indexOf('<div id="B-B35'),
      end: xmlContent.indexOf('<div id="B-B36'),
    },
    {
      id: "JHN",
      name: "Gospel According to John",
      start: xmlContent.indexOf('<div id="B-B36'),
      end: xmlContent.indexOf('<div id="B-B37'),
    },
    {
      id: "REV",
      name: "The Book of Revelation",
      start: xmlContent.indexOf('<div id="B-B59'),
      end: xmlContent.indexOf('<div id="B-B60'),
    },
  ];

  const db = new Database(DB_PATH);
  initDatabase(db);

  // Clear previous lines for sinaiticus to ensure fresh idempotent run
  db.run("DELETE FROM manuscript_lines WHERE codex_id = 'sinaiticus';");

  let totalLinesAllBooks = 0;
  let totalCharsAllBooks = 0;
  let totalSquare16AllBooks = 0;

  for (const seg of bookSegments) {
    console.log(`\n>>> Processing [${seg.id}] ${seg.name}...`);
    const bookXml = xmlContent.substring(seg.start, seg.end);
    const lines = extractBookLines(seg.id, bookXml);

    const totalChars = lines.reduce((acc, l) => acc + l.charCount, 0);
    const square16Count = lines.filter((l) => l.isSquare16).length;
    const square25Count = lines.filter((l) => l.isSquare25).length;
    const cube27Count = lines.filter((l) => l.isCube27).length;

    totalLinesAllBooks += lines.length;
    totalCharsAllBooks += totalChars;
    totalSquare16AllBooks += square16Count;

    console.log(`  - Physical lines parsed:  ${lines.length}`);
    console.log(`  - Total uncial letters:    ${totalChars.toLocaleString()}`);
    console.log(`  - 16-char (4x4) lines:    ${square16Count}`);
    console.log(`  - 25-char (5x5) lines:    ${square25Count}`);
    console.log(`  - 27-char (3x3x3) lines:  ${cube27Count}`);

    // 1. Insert into SQLite
    saveLinesToDatabase(db, lines);
    console.log(`  - Saved ${lines.length} lines into SQLite: ${DB_PATH}`);

    // 2. Export processed text files
    exportProcessedFiles(seg.id, lines);
    console.log(`  - Exported line-by-line & scriptio continua streams into ${PROCESSED_DIR}`);

    // 3. Transpose into TileDB Dense Matrices
    transposeToTileDB(seg.id, lines);
    console.log(`  - Transposed into TileDB dense arrays (isopsephy + ring22) & 4x4 candidate grids`);
  }

  db.close();

  console.log("\n================================================================================");
  console.log("                           INGESTION COMPLETE SUMMARY                           ");
  console.log("================================================================================");
  console.log(`Total Books Processed:         5 (MAT, MRK, LUK, JHN, REV)`);
  console.log(`Total Physical Scribe Lines:   ${totalLinesAllBooks.toLocaleString()}`);
  console.log(`Total Parchment Uncials:       ${totalCharsAllBooks.toLocaleString()}`);
  console.log(`Total 16-Char (4x4) Matrices:  ${totalSquare16AllBooks.toLocaleString()}`);
  console.log(`SQLite Database:               ${DB_PATH}`);
  console.log(`TileDB Storage Root:           ${TILEDB_ROOT}`);
  console.log("================================================================================");
}

// Direct CLI invocation
if (import.meta.main) {
  runIngestionPipeline().catch((err) => {
    console.error("Pipeline failed:", err);
    process.exit(1);
  });
}
