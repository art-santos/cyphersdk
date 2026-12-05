/**
 * @file emet-squared-lines.service.ts
 * @description The Constructive Proof: Deterministic business logic and SQLite persistence
 * for the EMET Squared Lines Subgroup in Codex Diplomatic Matrices.
 *
 * Mathematical Invariants:
 * 1. Greek Atbash Involution:
 *    - Ε (5) <-> Υ (20, numerical 400) -> ת (Tav)
 *    - Ω (24) <-> Α (1, numerical 1) -> א (Aleph)
 *    - Ν (13) <-> Μ (12, numerical 40) -> מ (Mem)
 *
 * 2. Euclidean Reduction in Quotient Ring Z/22Z:
 *    $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * 3. Chebyshev Distance Metric:
 *    $$d_\infty(c_1, c_2) = \max(|r_1 - r_2|, |c_1 - c_2|)$$
 *    An EMET triplet is contiguous iff $\max(d(א, מ), d(מ, ת), d(א, ת)) \le 1$.
 *
 * Rules: Zero : any types. Zero type-checking suppressions. Zero barrel files.
 */

import type { Database } from "bun:sqlite";
import { applyGreekAtbashMatrix } from "../../../matrix-2d/apply-greek-atbash-matrix/apply-greek-atbash-matrix.ts";
import { createSquareMatrix } from "../../../matrix-2d/create-square-matrix/create-square-matrix.ts";
import { matrixToNumericalGrid } from "../../../matrix-2d/matrix-to-numerical-grid/matrix-to-numerical-grid.ts";
import { mirrorMatrix } from "../../../matrix-2d/mirror-matrix/mirror-matrix.ts";
import { numericalGridToHebrewMatrix } from "../../../matrix-2d/numerical-grid-to-hebrew-matrix/numerical-grid-to-hebrew-matrix.ts";
import { computeGreekIsopsephy, safeMod22 } from "../codices.service.ts";
import type {
  EmetDbRow,
  EmetQueryFilter,
  EmetSquaredLineRecord,
  EmetSubgroupCensus,
  EmetTripletOccurrence,
  MatrixCoordinate,
} from "./emet-squared-lines.models.ts";

export const AMEN_SUFFIX = "ΑΜΗΝ";

export interface SquareLineConfig {
  readonly charCount: number;
  readonly isAmenCoupled: boolean;
  readonly matrixDimension: number;
  readonly name: string;
}

export const SQUARE_LINE_CONFIGS: readonly SquareLineConfig[] = Object.freeze([
  // 4x4 Matrices
  { charCount: 16, isAmenCoupled: false, matrixDimension: 4, name: "native_16_4x4" },
  { charCount: 12, isAmenCoupled: true, matrixDimension: 4, name: "amen_12_4x4" },

  // 5x5 Matrices
  { charCount: 25, isAmenCoupled: false, matrixDimension: 5, name: "native_25_5x5" },
  { charCount: 21, isAmenCoupled: true, matrixDimension: 5, name: "amen_21_5x5" },

  // 3x3 Matrices
  { charCount: 9, isAmenCoupled: false, matrixDimension: 3, name: "native_9_3x3" },
  { charCount: 5, isAmenCoupled: true, matrixDimension: 3, name: "amen_5_3x3" },

  // 2x2 Matrices
  { charCount: 4, isAmenCoupled: false, matrixDimension: 2, name: "native_4_2x2" },

  // 8x8 Matrices
  { charCount: 60, isAmenCoupled: true, matrixDimension: 8, name: "amen_60_8x8" },
]);

/**
 * Checks whether an uncial sequence contains the precursor letters (Ε, Ω, Ν)
 * that guarantee the presence of EMET (א, מ, ת) after Atbash and mirroring.
 */
export function hasEmetPrecursors(uncialClean: string, isAmenCoupled = false): boolean {
  const fullText = isAmenCoupled ? uncialClean + AMEN_SUFFIX : uncialClean;
  return fullText.includes("Ε") && fullText.includes("Ω") && fullText.includes("Ν");
}

/**
 * Computes Chebyshev distance between two coordinates in the matrix.
 */
export function chebyshevDistance(c1: MatrixCoordinate, c2: MatrixCoordinate): number {
  return Math.max(Math.abs(c1.row - c2.row), Math.abs(c1.col - c2.col));
}

/**
 * Transposes a Greek square matrix string into a Hebrew matrix via Greek Atbash
 * and horizontal spatial mirroring (LTR -> RTL).
 */
export function transposeGreekToHebrewMatrix(
  squareUncial: string,
  dimension: number
): readonly (readonly string[])[] {
  const greekMatrix = createSquareMatrix({ sequence: squareUncial, dimension });
  const atbashGreek = applyGreekAtbashMatrix(greekMatrix);
  const mirroredAtbash = mirrorMatrix({ matrix: atbashGreek, axis: "horizontal" });
  const hebrewNumerical = matrixToNumericalGrid(mirroredAtbash);
  return numericalGridToHebrewMatrix(hebrewNumerical.grid);
}

/**
 * Locates all occurrences of Aleph, Mem, and Tav in the Hebrew matrix and evaluates
 * their minimum pairwise Chebyshev distance and contiguity.
 */
export function analyzeEmetTopology(
  hebrewMatrix: readonly (readonly string[])[],
  dimension: number
): {
  alephCoords: readonly MatrixCoordinate[];
  memCoords: readonly MatrixCoordinate[];
  tavCoords: readonly MatrixCoordinate[];
  minChebyshevSpan: number;
  isContiguousEmet: boolean;
  bestTriplet: EmetTripletOccurrence | null;
} {
  const alephCoords: MatrixCoordinate[] = [];
  const memCoords: MatrixCoordinate[] = [];
  const tavCoords: MatrixCoordinate[] = [];

  for (let r = 0; r < dimension; r++) {
    const row = hebrewMatrix[r];
    if (!row) continue;
    for (let c = 0; c < dimension; c++) {
      const char = row[c];
      if (char === "א") alephCoords.push(Object.freeze({ row: r, col: c }));
      if (char === "מ" || char === "ם") memCoords.push(Object.freeze({ row: r, col: c }));
      if (char === "ת") tavCoords.push(Object.freeze({ row: r, col: c }));
    }
  }

  if (alephCoords.length === 0 || memCoords.length === 0 || tavCoords.length === 0) {
    return {
      alephCoords: Object.freeze(alephCoords),
      memCoords: Object.freeze(memCoords),
      tavCoords: Object.freeze(tavCoords),
      minChebyshevSpan: -1,
      isContiguousEmet: false,
      bestTriplet: null,
    };
  }

  let minSpan = Number.POSITIVE_INFINITY;
  let bestTriplet: EmetTripletOccurrence | null = null;

  for (const a of alephCoords) {
    for (const m of memCoords) {
      const dAM = chebyshevDistance(a, m);
      for (const t of tavCoords) {
        const dMT = chebyshevDistance(m, t);
        const dAT = chebyshevDistance(a, t);
        const span = Math.max(dAM, dMT, dAT);

        if (span < minSpan) {
          minSpan = span;
          bestTriplet = Object.freeze({
            aleph: a,
            mem: m,
            tav: t,
            chebyshevSpan: span,
            isContiguous: span <= 1,
          });
        }
      }
    }
  }

  const finalSpan = Number.isFinite(minSpan) ? minSpan : -1;
  const isContiguous = finalSpan >= 0 && finalSpan <= 1;

  return {
    alephCoords: Object.freeze(alephCoords),
    memCoords: Object.freeze(memCoords),
    tavCoords: Object.freeze(tavCoords),
    minChebyshevSpan: finalSpan,
    isContiguousEmet: isContiguous,
    bestTriplet,
  };
}

/**
 * Initializes the `square_lines_emet` table and performance views in manuscripts.db.
 */
export function initEmetSquaredLinesTable(db: Database): void {
  db.run("PRAGMA journal_mode = WAL;");
  db.run(`
    CREATE TABLE IF NOT EXISTS square_lines_emet (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_line_id INTEGER NOT NULL REFERENCES manuscript_lines(id),
      codex_id TEXT NOT NULL,
      book TEXT NOT NULL,
      chapter INTEGER NOT NULL,
      verse INTEGER NOT NULL,
      column_num INTEGER NOT NULL,
      line_num INTEGER NOT NULL,
      line_id TEXT NOT NULL,
      raw_text TEXT NOT NULL,
      uncial_clean TEXT NOT NULL,
      is_amen_coupled INTEGER NOT NULL,
      matrix_dimension INTEGER NOT NULL,
      square_uncial TEXT NOT NULL,
      greek_isopsephy INTEGER NOT NULL,
      ring_residue_22 INTEGER NOT NULL,
      hebrew_letters TEXT NOT NULL,
      aleph_coords TEXT NOT NULL,
      mem_coords TEXT NOT NULL,
      tav_coords TEXT NOT NULL,
      min_chebyshev_span INTEGER NOT NULL,
      is_contiguous_emet INTEGER NOT NULL
    );
  `);

  db.run(
    "CREATE INDEX IF NOT EXISTS idx_emet_book_verse ON square_lines_emet(book, chapter, verse);"
  );
  db.run(
    "CREATE INDEX IF NOT EXISTS idx_emet_dim_contig ON square_lines_emet(matrix_dimension, is_contiguous_emet);"
  );
  db.run(
    "CREATE INDEX IF NOT EXISTS idx_emet_source_line ON square_lines_emet(source_line_id);"
  );

  db.run(`
    CREATE VIEW IF NOT EXISTS v_square_lines_emet AS
    SELECT 
      e.id,
      e.source_line_id,
      e.codex_id,
      e.book,
      e.chapter,
      e.verse,
      e.line_id,
      e.matrix_dimension,
      e.is_amen_coupled,
      e.is_contiguous_emet,
      e.min_chebyshev_span,
      e.square_uncial,
      e.hebrew_letters,
      e.greek_isopsephy,
      e.ring_residue_22
    FROM square_lines_emet e;
  `);
}

/**
 * Builds an EmetSquaredLineRecord from a manuscript_lines database row and square configuration.
 */
export function buildEmetSquaredLineRecord(
  sourceLine: {
    id: number;
    codex_id: string;
    book: string;
    chapter: number;
    verse: number;
    column_num: number;
    line_num: number;
    line_id: string;
    raw_text: string;
    uncial_clean: string;
  },
  config: SquareLineConfig
): EmetSquaredLineRecord | null {
  const clean = sourceLine.uncial_clean;
  if (!hasEmetPrecursors(clean, config.isAmenCoupled)) {
    return null;
  }

  const squareUncial = config.isAmenCoupled ? clean + AMEN_SUFFIX : clean;
  if (squareUncial.length !== config.matrixDimension * config.matrixDimension) {
    return null;
  }

  const hebrewMatrix = transposeGreekToHebrewMatrix(squareUncial, config.matrixDimension);
  const flatHebrew = hebrewMatrix.map((r) => r.join("")).join("");
  const isopsephy = computeGreekIsopsephy(squareUncial);
  const ringResidue = safeMod22(isopsephy);

  const topology = analyzeEmetTopology(hebrewMatrix, config.matrixDimension);

  return Object.freeze({
    sourceLineId: sourceLine.id,
    codexId: sourceLine.codex_id,
    book: sourceLine.book,
    chapter: sourceLine.chapter,
    verse: sourceLine.verse,
    columnNum: sourceLine.column_num,
    lineNum: sourceLine.line_num,
    lineId: sourceLine.line_id,
    rawText: sourceLine.raw_text,
    uncialClean: clean,
    isAmenCoupled: config.isAmenCoupled,
    matrixDimension: config.matrixDimension,
    squareUncial,
    greekIsopsephy: isopsephy,
    ringResidue22: ringResidue,
    hebrewLetters: flatHebrew,
    alephCoords: topology.alephCoords,
    memCoords: topology.memCoords,
    tavCoords: topology.tavCoords,
    minChebyshevSpan: topology.minChebyshevSpan,
    isContiguousEmet: topology.isContiguousEmet,
  });
}

/**
 * Scans `manuscript_lines` in the database, extracts all squared lines containing
 * EMET precursors, and persists them into `square_lines_emet`.
 */
export function populateEmetSquaredLines(
  db: Database,
  options: { forceRebuild?: boolean } = {}
): number {
  initEmetSquaredLinesTable(db);

  if (options.forceRebuild) {
    db.run("DELETE FROM square_lines_emet;");
  } else {
    const existing = db.query("SELECT count(*) as count FROM square_lines_emet").get() as {
      count: number;
    } | null;
    if (existing && existing.count > 0) {
      return existing.count;
    }
  }

  interface SourceLineRow {
    id: number;
    codex_id: string;
    book: string;
    chapter: number;
    verse: number;
    column_num: number;
    line_num: number;
    line_id: string;
    raw_text: string;
    uncial_clean: string;
    char_count: number;
  }

  const insertStmt = db.prepare(`
    INSERT INTO square_lines_emet (
      source_line_id, codex_id, book, chapter, verse, column_num, line_num, line_id,
      raw_text, uncial_clean, is_amen_coupled, matrix_dimension, square_uncial,
      greek_isopsephy, ring_residue_22, hebrew_letters, aleph_coords, mem_coords, tav_coords,
      min_chebyshev_span, is_contiguous_emet
    ) VALUES (
      $sourceLineId, $codexId, $book, $chapter, $verse, $columnNum, $lineNum, $lineId,
      $rawText, $uncialClean, $isAmenCoupled, $matrixDimension, $squareUncial,
      $greekIsopsephy, $ringResidue22, $hebrewLetters, $alephCoords, $memCoords, $tavCoords,
      $minChebyshevSpan, $isContiguousEmet
    )
  `);

  let totalInserted = 0;

  const tx = db.transaction(() => {
    for (const config of SQUARE_LINE_CONFIGS) {
      const rows = db
        .query(
          `SELECT id, codex_id, book, chapter, verse, column_num, line_num, raw_text, uncial_clean, char_count,
                  COALESCE(line_id, book || '-' || chapter || ':' || verse || '.' || line_num) as line_id
           FROM manuscript_lines
           WHERE char_count = ?
           ORDER BY id ASC`
        )
        .all(config.charCount) as SourceLineRow[];

      for (const row of rows) {
        const record = buildEmetSquaredLineRecord(row, config);
        if (!record) continue;

        insertStmt.run({
          $sourceLineId: record.sourceLineId,
          $codexId: record.codexId,
          $book: record.book,
          $chapter: record.chapter,
          $verse: record.verse,
          $columnNum: record.columnNum,
          $lineNum: record.lineNum,
          $lineId: record.lineId,
          $rawText: record.rawText,
          $uncialClean: record.uncialClean,
          $isAmenCoupled: record.isAmenCoupled ? 1 : 0,
          $matrixDimension: record.matrixDimension,
          $squareUncial: record.squareUncial,
          $greekIsopsephy: record.greekIsopsephy,
          $ringResidue22: record.ringResidue22,
          $hebrewLetters: record.hebrewLetters,
          $alephCoords: JSON.stringify(record.alephCoords),
          $memCoords: JSON.stringify(record.memCoords),
          $tavCoords: JSON.stringify(record.tavCoords),
          $minChebyshevSpan: record.minChebyshevSpan,
          $isContiguousEmet: record.isContiguousEmet ? 1 : 0,
        });

        totalInserted++;
      }
    }
  });

  tx();
  return totalInserted;
}

/**
 * Queries persistent EMET squared line records from the SQLite database.
 */
export function queryEmetSquaredLines(
  db: Database,
  filter: EmetQueryFilter = {}
): readonly EmetSquaredLineRecord[] {
  const whereClauses: string[] = [];
  const params: (string | number)[] = [];

  if (filter.codexId !== undefined) {
    whereClauses.push("codex_id = ?");
    params.push(filter.codexId);
  }
  if (filter.book !== undefined) {
    whereClauses.push("book = ?");
    params.push(filter.book.toUpperCase());
  }
  if (filter.chapter !== undefined) {
    whereClauses.push("chapter = ?");
    params.push(filter.chapter);
  }
  if (filter.verse !== undefined) {
    whereClauses.push("verse = ?");
    params.push(filter.verse);
  }
  if (filter.matrixDimension !== undefined) {
    whereClauses.push("matrix_dimension = ?");
    params.push(filter.matrixDimension);
  }
  if (filter.contiguousOnly) {
    whereClauses.push("is_contiguous_emet = 1");
  }
  if (filter.isAmenCoupled !== undefined) {
    whereClauses.push("is_amen_coupled = ?");
    params.push(filter.isAmenCoupled ? 1 : 0);
  }

  let sql = "SELECT * FROM square_lines_emet";
  if (whereClauses.length > 0) {
    sql += " WHERE " + whereClauses.join(" AND ");
  }
  sql += " ORDER BY book, chapter, verse, line_num ASC";

  if (filter.limit !== undefined) {
    sql += ` LIMIT ${filter.limit}`;
    if (filter.offset !== undefined) {
      sql += ` OFFSET ${filter.offset}`;
    }
  }

  const rows = db.query(sql).all(...params) as EmetDbRow[];

  return Object.freeze(
    rows.map((r) =>
      Object.freeze({
        id: r.id,
        sourceLineId: r.source_line_id,
        codexId: r.codex_id,
        book: r.book,
        chapter: r.chapter,
        verse: r.verse,
        columnNum: r.column_num,
        lineNum: r.line_num,
        lineId: r.line_id,
        rawText: r.raw_text,
        uncialClean: r.uncial_clean,
        isAmenCoupled: r.is_amen_coupled === 1,
        matrixDimension: r.matrix_dimension,
        squareUncial: r.square_uncial,
        greekIsopsephy: r.greek_isopsephy,
        ringResidue22: r.ring_residue_22,
        hebrewLetters: r.hebrew_letters,
        alephCoords: JSON.parse(r.aleph_coords) as readonly MatrixCoordinate[],
        memCoords: JSON.parse(r.mem_coords) as readonly MatrixCoordinate[],
        tavCoords: JSON.parse(r.tav_coords) as readonly MatrixCoordinate[],
        minChebyshevSpan: r.min_chebyshev_span,
        isContiguousEmet: r.is_contiguous_emet === 1,
      })
    )
  );
}

/**
 * Computes census statistics over the EMET squared lines subgroup.
 */
export function computeEmetSubgroupCensus(db: Database): EmetSubgroupCensus {
  const totalRow = db.query("SELECT count(*) as count FROM square_lines_emet").get() as {
    count: number;
  } | null;
  const total = totalRow?.count ?? 0;

  const contigRow = db
    .query("SELECT count(*) as count FROM square_lines_emet WHERE is_contiguous_emet = 1")
    .get() as { count: number } | null;
  const contiguous = contigRow?.count ?? 0;

  const dimRows = db
    .query(
      "SELECT matrix_dimension, count(*) as count FROM square_lines_emet GROUP BY matrix_dimension"
    )
    .all() as { matrix_dimension: number; count: number }[];
  const byDimension: Record<number, number> = {};
  for (const r of dimRows) {
    byDimension[r.matrix_dimension] = r.count;
  }

  const bookRows = db
    .query("SELECT book, count(*) as count FROM square_lines_emet GROUP BY book")
    .all() as { book: string; count: number }[];
  const byBook: Record<string, number> = {};
  for (const r of bookRows) {
    byBook[r.book] = r.count;
  }

  const amenRows = db
    .query(
      "SELECT is_amen_coupled, count(*) as count FROM square_lines_emet GROUP BY is_amen_coupled"
    )
    .all() as { is_amen_coupled: number; count: number }[];
  let native = 0;
  let amenCoupled = 0;
  for (const r of amenRows) {
    if (r.is_amen_coupled === 1) amenCoupled = r.count;
    else native = r.count;
  }

  return Object.freeze({
    totalEmetSquaredLines: total,
    contiguousCount: contiguous,
    byDimension: Object.freeze(byDimension),
    byBook: Object.freeze(byBook),
    byAmenCoupling: Object.freeze({ native, amenCoupled }),
  });
}
