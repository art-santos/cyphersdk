/**
 * @file codices-ingestion.service.ts
 * @description The Constructive Proof: Functional implementation of Codex Sinaiticus,
 * Alexandrinus, and Vaticanus diplomatic ingestion, Ring Z/22Z invariants, and SQLite persistence.
 *
 * Mathematical Invariant:
 * Ring Z/22Z Euclidean Reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 */

import { Database } from "bun:sqlite";
import { normalizeDiplomaticUncial } from "../src/codices/normalize-diplomatic-uncial/normalize-diplomatic-uncial.ts";
import { GREEK_ISOPSEPHY_MAP } from "../src/matrix-2d/greek-char-to-isopsephy/greek-char-to-isopsephy.ts";
import type {
  CodexSiglum,
  GeometricFormat,
  CodexMetadata,
  ManuscriptLineRecord,
  CodexParsedLine,
  CodexDbLineRow,
  CodexIngestionSummary
} from "./codices-ingestion.models.ts";

/**
 * The 3 canonical Great Uncial Codices in order of Gregory-Aland sigla.
 */
export const CANONICAL_CODICES: readonly CodexSiglum[] = Object.freeze([
  "sinaiticus",
  "alexandrinus",
  "vaticanus"
]);

/**
 * Authoritative metadata and upstream transcription sources for the three codices.
 */
export const CODICES_METADATA: Readonly<Record<CodexSiglum, CodexMetadata>> = Object.freeze({
  sinaiticus: Object.freeze({
    id: "sinaiticus",
    gaSiglum: "01",
    name: "Codex Sinaiticus",
    dateCentury: "4th c. AD (~330-360 AD)",
    holdingInstitution: "British Library (Add MS 43725) & Saint Catherine's Monastery",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/01_Sinaiticus.txt"
  }),
  alexandrinus: Object.freeze({
    id: "alexandrinus",
    gaSiglum: "02",
    name: "Codex Alexandrinus",
    dateCentury: "5th c. AD (~400-440 AD)",
    holdingInstitution: "British Library (Royal MS 1. D. VIII)",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/02_Alexandrinus.txt"
  }),
  vaticanus: Object.freeze({
    id: "vaticanus",
    gaSiglum: "03",
    name: "Codex Vaticanus",
    dateCentury: "4th c. AD (~325-350 AD)",
    holdingInstitution: "Vatican Library (Vat.gr.1209)",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/03_Vaticanus.txt"
  })
});

/**
 * Computes the Euclidean modulo residue of an integer in Ring Z/22Z.
 *
 * Implements the Euclidean reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Any signed integer dividend.
 * @returns Non-negative residue in the interval [0, 21].
 *
 * @complexity O(1) constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { safeMod22 } from "./codices-ingestion.service.ts";
 *
 * const residue = safeMod22(-1); // returns 21
 * const zeroResidue = safeMod22(3916); // returns 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Computes canonical Milesian Greek isopsephy for an uncial text string.
 *
 * Sums the ancient scalar numerical values of the Greek uncials (Alpha = 1, ..., Omega = 800).
 * Non-Greek characters contribute 0 to the additive valuation.
 *
 * @param uncial String of classical Greek uncial characters.
 * @returns Non-negative integer scalar isopsephy sum.
 *
 * @complexity O(N) where N is character count of the uncial string.
 *
 * @example
 * ```typescript
 * import { computeGreekIsopsephy } from "./codices-ingestion.service.ts";
 *
 * const value = computeGreekIsopsephy("ΙΗΣΟΥΣ"); // returns 888
 * const christos = computeGreekIsopsephy("ΧΡΙΣΤΟΣ"); // returns 1480
 * ```
 */
export function computeGreekIsopsephy(uncial: string): number {
  if (!uncial) return 0;
  let total = 0;
  for (const char of uncial) {
    const upper = char.toUpperCase();
    total += GREEK_ISOPSEPHY_MAP[upper] ?? 0;
  }
  return total;
}

/**
 * Computes the Ring Z/22Z residue of a Greek uncial string from its isopsephy sum.
 *
 * Reduces cumulative isopsephy via safe Euclidean reduction:
 * $$\text{residue} = \text{safeMod22}(\text{computeGreekIsopsephy}(u))$$
 *
 * @param uncial Greek uncial string.
 * @returns Modular residue in range [0, 21].
 *
 * @complexity O(N) where N is character count.
 *
 * @example
 * ```typescript
 * import { computeGreekRingResidue } from "./codices-ingestion.service.ts";
 *
 * const res = computeGreekRingResidue("ΙΗΣΟΥΣ"); // 888 mod 22 = 8
 * ```
 */
export function computeGreekRingResidue(uncial: string): number {
  return safeMod22(computeGreekIsopsephy(uncial));
}

/**
 * Inspects whether a clean uncial string contains the MTA Anchor (Mu, Tau, Alpha).
 *
 * The MTA Anchor indicates thematic coupling to ancient liturgical and geometric colophons.
 *
 * @param uncial Clean Greek uncial text.
 * @returns True if 'Μ', 'Τ', and 'Α' are all present, false otherwise.
 *
 * @complexity O(N) linear scan over the string.
 *
 * @example
 * ```typescript
 * import { hasMTAAnchor } from "./codices-ingestion.service.ts";
 *
 * const anchor = hasMTAAnchor("ΜΕΤΑ"); // returns true
 * const absent = hasMTAAnchor("ΕΝΑΡΧΗ"); // returns false
 * ```
 */
export function hasMTAAnchor(uncial: string): boolean {
  if (!uncial) return false;
  const upper = uncial.toUpperCase();
  return upper.includes("Μ") && upper.includes("Τ") && upper.includes("Α");
}

/**
 * Classifies line character length into geometric candidate matrix topologies.
 *
 * Supported Topologies:
 * - 16 characters: 4x4 Planar Square Matrix
 * - 25 characters: 5x5 Expanded Square Matrix
 * - 27 characters: 3x3x3 Volumetric Cube
 * - Other lengths: "none"
 *
 * @param charCount Number of uncial characters in the line.
 * @returns GeometricFormat label ("4x4", "5x5", "3x3x3", or "none").
 *
 * @complexity O(1) constant time classification.
 *
 * @example
 * ```typescript
 * import { classifyGeometricFormat } from "./codices-ingestion.service.ts";
 *
 * const format16 = classifyGeometricFormat(16); // "4x4"
 * const format27 = classifyGeometricFormat(27); // "3x3x3"
 * ```
 */
export function classifyGeometricFormat(charCount: number): GeometricFormat {
  if (charCount === 16) return "4x4";
  if (charCount === 25) return "5x5";
  if (charCount === 27) return "3x3x3";
  return "none";
}

/**
 * Parses and normalizes a single diplomatic transcription line from raw text.
 *
 * Supports CNTR 6-tab delimited lines (`BOOK \t CH \t VS \t COL \t LINE \t TEXT`)
 * and reference formatted lines (`BOOK CH:VS.COL.LINE \t TEXT`).
 * Strips markup, punctuation, accents, and computes Ring Z/22Z residues and geometric matrix flags.
 *
 * @param codexId Canonical siglum of the originating codex.
 * @param rawLine Raw text line from diplomatic transcript file.
 * @param fallbackLineNum Optional line number counter fallback.
 * @returns Fully populated CodexParsedLine, or null if line is empty or a comment.
 *
 * @complexity O(L) where L is character length of the line.
 *
 * @example
 * ```typescript
 * import { parseCodexDiplomaticLine } from "./codices-ingestion.service.ts";
 *
 * const line = "JHN\t1\t1\t1\t1\tΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ";
 * const parsed = parseCodexDiplomaticLine("vaticanus", line);
 * ```
 */
export function parseCodexDiplomaticLine(
  codexId: CodexSiglum,
  rawLine: string,
  fallbackLineNum: number = 1
): CodexParsedLine | null {
  const trimmed = rawLine ? rawLine.trim() : "";
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return null;
  }

  const parts = trimmed.split(/\t+/);
  let book = "UNKNOWN";
  let chapter = 1;
  let verse = 1;
  let columnNumber = 1;
  let lineNumber = fallbackLineNum;
  let rawDiplomaticText = "";

  if (parts.length >= 6) {
    const p0 = parts[0];
    const p1 = parts[1];
    const p2 = parts[2];
    const p3 = parts[3];
    const p4 = parts[4];
    book = p0 !== undefined ? p0.trim().toUpperCase() : "UNKNOWN";
    chapter = p1 !== undefined ? parseInt(p1, 10) || 1 : 1;
    verse = p2 !== undefined ? parseInt(p2, 10) || 1 : 1;
    columnNumber = p3 !== undefined ? parseInt(p3, 10) || 1 : 1;
    lineNumber = p4 !== undefined ? parseInt(p4, 10) || fallbackLineNum : fallbackLineNum;
    rawDiplomaticText = parts.slice(5).join(" ").trim();
  } else if (parts.length >= 2) {
    const refPart = parts[0] !== undefined ? parts[0].trim() : "";
    rawDiplomaticText = parts.slice(1).join(" ").trim();
    const match = refPart.match(/^([A-Z0-9]+)\s+(\d+):(\d+)(?:\.(\d+))?(?:\.(\d+))?/i);

    const m1 = match?.[1];
    const m2 = match?.[2];
    const m3 = match?.[3];
    const m4 = match?.[4];
    const m5 = match?.[5];

    book = m1 !== undefined ? m1.toUpperCase() : "UNKNOWN";
    chapter = m2 !== undefined ? parseInt(m2, 10) || 1 : 1;
    verse = m3 !== undefined ? parseInt(m3, 10) || 1 : 1;
    columnNumber = m4 !== undefined ? parseInt(m4, 10) || 1 : 1;
    lineNumber = m5 !== undefined ? parseInt(m5, 10) || fallbackLineNum : fallbackLineNum;
  } else {
    return null;
  }

  const uncialClean = normalizeDiplomaticUncial(rawDiplomaticText);
  const characterCount = uncialClean.length;
  const isSquare16 = characterCount === 16;
  const isSquare25 = characterCount === 25;
  const isCube27 = characterCount === 27;
  const geometricFormat = classifyGeometricFormat(characterCount);
  const isopsephy = computeGreekIsopsephy(uncialClean);
  const ringResidue = safeMod22(isopsephy);
  const mtaAnchor = hasMTAAnchor(uncialClean);

  return Object.freeze({
    codexId,
    book,
    chapter,
    verse,
    columnNumber,
    lineNumber,
    rawDiplomaticText,
    uncialClean,
    characterCount,
    isSquare16,
    isSquare25,
    isCube27,
    geometricFormat,
    isopsephy,
    ringResidue,
    hasMTAAnchor: mtaAnchor
  });
}

/**
 * Parses an entire diplomatic transcription document into structured line records.
 *
 * @param codexId Canonical siglum of the target codex.
 * @param fileContent Multi-line string or array of line strings.
 * @returns Readonly collection of parsed and normalized diplomatic lines.
 *
 * @complexity O(N * L) where N is line count and L is average line length.
 *
 * @example
 * ```typescript
 * import { parseCodexDiplomaticLines } from "./codices-ingestion.service.ts";
 *
 * const lines = parseCodexDiplomaticLines("vaticanus", rawDocument);
 * console.log(`Parsed ${lines.length} lines.`);
 * ```
 */
export function parseCodexDiplomaticLines(
  codexId: CodexSiglum,
  fileContent: string | readonly string[]
): readonly CodexParsedLine[] {
  const lineArray = typeof fileContent === "string" ? fileContent.split(/\r?\n/) : fileContent;
  const result: CodexParsedLine[] = [];
  let lineNum = 1;

  for (const rawLine of lineArray) {
    const parsed = parseCodexDiplomaticLine(codexId, rawLine, lineNum);
    if (parsed) {
      result.push(parsed);
    }
    lineNum++;
  }

  return Object.freeze(result);
}

/**
 * Aggregates manuscript lines into DevEx diagnostics, ring residue distributions, and geometry census.
 *
 * @param records Collection of parsed lines or raw line records.
 * @param codexId Target codex identifier or "all".
 * @returns Summary object implementing .toString(), .toJSON(), and .toDebugTable().
 *
 * @complexity O(N) single aggregation pass.
 *
 * @example
 * ```typescript
 * import { createCodicesSummary } from "./codices-ingestion.service.ts";
 *
 * const summary = createCodicesSummary(lines, "sinaiticus");
 * console.log(summary.toDebugTable());
 * ```
 */
export function createCodicesSummary(
  records: readonly (CodexParsedLine | ManuscriptLineRecord)[],
  codexId: CodexSiglum | "all" = "all"
): CodexIngestionSummary {
  let square16Count = 0;
  let square25Count = 0;
  let cube27Count = 0;
  let mtaAnchorCount = 0;
  const moduloCounts: Record<number, number> = {};
  const bookDist: Record<string, number> = {};

  for (const r of records) {
    const count = r.characterCount;
    if (count === 16) square16Count++;
    if (count === 25) square25Count++;
    if (count === 27) cube27Count++;

    if (hasMTAAnchor(r.uncialClean)) {
      mtaAnchorCount++;
    }

    const isopsephy = computeGreekIsopsephy(r.uncialClean);
    const residue = safeMod22(isopsephy);
    moduloCounts[residue] = (moduloCounts[residue] ?? 0) + 1;

    bookDist[r.book] = (bookDist[r.book] ?? 0) + 1;
  }

  const frozenModulo = Object.freeze({ ...moduloCounts });
  const frozenBooks = Object.freeze({ ...bookDist });
  const total = records.length;

  return {
    codexId,
    totalProcessed: total,
    square16Count,
    square25Count,
    cube27Count,
    mtaAnchorCount,
    moduloRingCounts: frozenModulo,
    bookDistribution: frozenBooks,

    toString(): string {
      return [
        "=== CODICES INGESTION SUMMARY ===",
        `Codex Siglum: ${codexId}`,
        `Total Processed: ${total}`,
        `Square 16 (4x4): ${square16Count}`,
        `Square 25 (5x5): ${square25Count}`,
        `Cube 27 (3x3x3): ${cube27Count}`,
        `MTA Anchors Detected: ${mtaAnchorCount}`,
        `Unique Books: ${Object.keys(frozenBooks).length}`
      ].join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        codexId,
        totalProcessed: total,
        square16Count,
        square25Count,
        cube27Count,
        mtaAnchorCount,
        moduloRingCounts: frozenModulo,
        bookDistribution: frozenBooks
      };
    },

    toDebugTable(): string {
      const colMetric = 24;
      const colValue = 12;

      const header = `| ${"METRIC".padEnd(colMetric)} | ${"VALUE".padEnd(colValue)} |`;
      const sep = `|${"-".repeat(colMetric + 2)}|${"-".repeat(colValue + 2)}|`;

      const rows = [
        `| ${"Codex Scope".padEnd(colMetric)} | ${String(codexId).padEnd(colValue)} |`,
        `| ${"Total Lines".padEnd(colMetric)} | ${String(total).padEnd(colValue)} |`,
        `| ${"4x4 Matrices (16 chars)".padEnd(colMetric)} | ${String(square16Count).padEnd(colValue)} |`,
        `| ${"5x5 Matrices (25 chars)".padEnd(colMetric)} | ${String(square25Count).padEnd(colValue)} |`,
        `| ${"3x3x3 Cubes (27 chars)".padEnd(colMetric)} | ${String(cube27Count).padEnd(colValue)} |`,
        `| ${"MTA Anchor Lines".padEnd(colMetric)} | ${String(mtaAnchorCount).padEnd(colValue)} |`
      ];

      return [sep, header, sep, ...rows, sep].join("\n");
    }
  };
}

/**
 * Initializes the SQLite manuscripts database schema and geometry performance indices.
 *
 * Configures WAL mode, manuscripts table, and manuscript_lines table with reference
 * and character count indexes.
 *
 * @param db Active Bun SQLite database connection.
 *
 * @complexity O(1) DDL execution.
 *
 * @example
 * ```typescript
 * import { Database } from "bun:sqlite";
 * import { initManuscriptsDatabase } from "./codices-ingestion.service.ts";
 *
 * const db = new Database("manuscripts.db");
 * initManuscriptsDatabase(db);
 * ```
 */
export function initManuscriptsDatabase(db: Database): void {
  db.run("PRAGMA journal_mode = WAL;");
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
}

/**
 * Seeds metadata for the three Great Uncial Codices into the manuscripts table.
 *
 * Idempotently inserts or replaces archival records for Codex Sinaiticus (01),
 * Codex Alexandrinus (02), and Codex Vaticanus (03).
 *
 * @param db Active Bun SQLite database connection.
 *
 * @complexity O(1) inserts 3 metadata records.
 *
 * @example
 * ```typescript
 * import { seedManuscriptsMetadata } from "./codices-ingestion.service.ts";
 *
 * seedManuscriptsMetadata(db);
 * ```
 */
export function seedManuscriptsMetadata(db: Database): void {
  const insertStmt = db.prepare(`
    INSERT OR REPLACE INTO manuscripts (
      id, ga_siglum, name, date_century, holding_institution
    ) VALUES (
      $id, $ga_siglum, $name, $date_century, $holding_institution
    )
  `);

  const tx = db.transaction((metas: readonly CodexMetadata[]) => {
    for (const m of metas) {
      insertStmt.run({
        $id: m.id,
        $ga_siglum: m.gaSiglum,
        $name: m.name,
        $date_century: m.dateCentury,
        $holding_institution: m.holdingInstitution
      });
    }
  });

  tx(Object.values(CODICES_METADATA));
}

/**
 * Converts a typed manuscript line record into an immutable database row representation.
 *
 * @param record Manuscript line or parsed codex line.
 * @returns Strongly-typed CodexDbLineRow record.
 *
 * @complexity O(1) constant time transform.
 *
 * @example
 * ```typescript
 * import { toDbLineRow } from "./codices-ingestion.service.ts";
 *
 * const row = toDbLineRow(parsedLine);
 * ```
 */
export function toDbLineRow(
  record: CodexParsedLine | ManuscriptLineRecord
): CodexDbLineRow {
  const charCount = record.characterCount;
  return {
    codex_id: record.codexId,
    book: record.book,
    chapter: record.chapter,
    verse: record.verse,
    column_num: record.columnNumber,
    line_num: record.lineNumber,
    raw_text: record.rawDiplomaticText,
    uncial_clean: record.uncialClean,
    char_count: charCount,
    is_square_16: charCount === 16 ? 1 : 0,
    is_square_25: charCount === 25 ? 1 : 0,
    is_cube_27: charCount === 27 ? 1 : 0
  };
}

/**
 * Persists a batch of manuscript lines into the manuscript_lines table in an atomic transaction.
 *
 * @param db Active Bun SQLite database connection.
 * @param records Collection of line records to persist.
 * @returns Number of rows successfully inserted.
 *
 * @complexity O(N) batch insert in a single transaction.
 *
 * @example
 * ```typescript
 * import { ingestCodexBatch } from "./codices-ingestion.service.ts";
 *
 * const count = ingestCodexBatch(db, lines);
 * ```
 */
export function ingestCodexBatch(
  db: Database,
  records: readonly (CodexParsedLine | ManuscriptLineRecord)[]
): number {
  if (records.length === 0) return 0;

  const insert = db.prepare(`
    INSERT INTO manuscript_lines (
      codex_id, book, chapter, verse, column_num, line_num,
      raw_text, uncial_clean, char_count, is_square_16, is_square_25, is_cube_27
    ) VALUES (
      $codexId, $book, $chapter, $verse, $columnNumber, $lineNumber,
      $rawDiplomaticText, $uncialClean, $characterCount, $is16, $is25, $is27
    )
  `);

  const tx = db.transaction((rows: readonly (CodexParsedLine | ManuscriptLineRecord)[]) => {
    let count = 0;
    for (const r of rows) {
      const is16 = r.characterCount === 16 ? 1 : 0;
      const is25 = r.characterCount === 25 ? 1 : 0;
      const is27 = r.characterCount === 27 ? 1 : 0;

      insert.run({
        $codexId: r.codexId,
        $book: r.book,
        $chapter: r.chapter,
        $verse: r.verse,
        $columnNumber: r.columnNumber,
        $lineNumber: r.lineNumber,
        $rawDiplomaticText: r.rawDiplomaticText,
        $uncialClean: r.uncialClean,
        $characterCount: r.characterCount,
        $is16: is16,
        $is25: is25,
        $is27: is27
      });
      count++;
    }
    return count;
  });

  return tx(records);
}

/**
 * Backwards-compatible insertion adapter delegating to ingestCodexBatch.
 *
 * @param db Active Bun SQLite database connection.
 * @param records Collection of manuscript line records.
 *
 * @complexity O(N) batch insert.
 *
 * @example
 * ```typescript
 * import { insertManuscriptLines } from "./codices-ingestion.service.ts";
 *
 * insertManuscriptLines(db, lines);
 * ```
 */
export function insertManuscriptLines(
  db: Database,
  records: readonly ManuscriptLineRecord[]
): void {
  ingestCodexBatch(db, records);
}
