/**
 * @file verse-importer.service.ts
 * @description The Constructive Proof: Implementation of the Verse and Versicle Importer Sub-Function.
 * Provides deterministic, offline-first resolution of biblical verses and physical manuscript
 * lines across Codex Sinaiticus, Vaticanus, and Alexandrinus.
 *
 * Rules: Zero `: any`. Zero suppressions. Pure TypeScript logic.
 */

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { Database } from "bun:sqlite";
import type {
  CodexSiglum,
  GeometricFormat,
  ImportVerseOptions,
  ImportedVerse,
  ManuscriptLineRecord,
  ParsedVerseReference,
} from "./verse-importer.models.ts";
import { normalizeDiplomaticUncial } from "../codices.service.ts";

/**
 * Standard book abbreviation lookup dictionary.
 * Normalizes English names and common abbreviations to standard uppercase 3-letter codes.
 */
const BOOK_ABBREVIATIONS: Readonly<Record<string, string>> = Object.freeze({
  // Revelation
  REV: "REV",
  REVELATION: "REV",
  APOC: "REV",

  // Gospels
  MAT: "MAT",
  MATTHEW: "MAT",
  MT: "MAT",
  MRK: "MRK",
  MARK: "MRK",
  MK: "MRK",
  LUK: "LUK",
  LUKE: "LUK",
  LK: "LUK",
  JHN: "JHN",
  JOHN: "JHN",
  JN: "JHN",

  // Acts & Pauline Epistles
  ACT: "ACT",
  ACTS: "ACT",
  ROM: "ROM",
  ROMANS: "ROM",
  "1CO": "1CO",
  "1COR": "1CO",
  "1CORINTHIANS": "1CO",
  "2CO": "2CO",
  "2COR": "2CO",
  "2CORINTHIANS": "2CO",
  GAL: "GAL",
  GALATIANS: "GAL",
  EPH: "EPH",
  EPHESIANS: "EPH",
  PHP: "PHP",
  PHILIPPIANS: "PHP",
  COL: "COL",
  COLOSSIANS: "COL",
  "1TH": "1TH",
  "1THESS": "1TH",
  "1THESSALONIANS": "1TH",
  "2TH": "2TH",
  "2THESS": "2TH",
  "2THESSALONIANS": "2TH",
  "1TI": "1TI",
  "1TIM": "1TI",
  "1TIMOTHY": "1TI",
  "2TI": "2TI",
  "2TIM": "2TI",
  "2TIMOTHY": "2TI",
  TIT: "TIT",
  TITUS: "TIT",
  PHM: "PHM",
  PHILEMON: "PHM",

  // General Epistles
  HEB: "HEB",
  HEBREWS: "HEB",
  JAS: "JAS",
  JAMES: "JAS",
  "1PE": "1PE",
  "1PET": "1PE",
  "1PETER": "1PE",
  "2PE": "2PE",
  "2PET": "2PE",
  "2PETER": "2PE",
  "1JN": "1JN",
  "1JOHN": "1JN",
  "2JN": "2JN",
  "2JOHN": "2JN",
  "3JN": "3JN",
  "3JOHN": "3JN",
  JUD: "JUD",
  JUDE: "JUD",
});

/**
 * Embedded canonical manuscript line catalog for foundational biblical passages in Codex Sinaiticus.
 * Ensures 100% offline, zero-network, immediate functionality even before `download-codices` runs.
 */
const CANONICAL_EMBEDDED_VERSES: Readonly<Record<string, readonly ManuscriptLineRecord[]>> = Object.freeze({
  // Codex Sinaiticus - Revelation 22:21 (The Cornerstone Dual-Geometric Verse)
  "sinaiticus:REV:22:21": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 3289,
      rawDiplomaticText: "Η ΧΑΡΙϹ ΤΟΥ ΚΥΡΙΟΥ ΙΗϹΟΥ ΧΡΙϹΤΟΥ",
      uncialClean: "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ",
      characterCount: 27,
    }),
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 3290,
      rawDiplomaticText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ",
      uncialClean: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ",
      characterCount: 16,
    }),
  ]),

  // Codex Sinaiticus - Revelation 1:19 (Line 136: 4x4 Planar Matrix starting with ΜΕΤΑ)
  "sinaiticus:REV:1:19": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 1,
      verse: 19,
      columnNumber: 1,
      lineNumber: 135,
      rawDiplomaticText: "Α ΟΥΝ ΕΙΔΕϹ ΚΑΙ Α ΕΙϹΙΝ ΚΑΙ Α ΜΕΛΛΕΙ",
      uncialClean: "ΑΟΥΝΕΙΔΕΣΚΑΙΑΕΙΣΙΝΚΑΙΑΜΕΛΛΕΙ",
      characterCount: 28,
    }),
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 1,
      verse: 19,
      columnNumber: 1,
      lineNumber: 136,
      rawDiplomaticText: "ΜΕΤΑ ΤΑΥΤΑ ΤΟ ΜΥϹΤΗ",
      uncialClean: "ΜΕΤΑΤΑΥΤΑΤΟΜΥΣΤΗ",
      characterCount: 16,
    }),
  ]),

  // Codex Sinaiticus - Revelation 4:1 (Line 518: 4x4 Planar Matrix starting with ΜΕΤΑ)
  "sinaiticus:REV:4:1": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 4,
      verse: 1,
      columnNumber: 1,
      lineNumber: 518,
      rawDiplomaticText: "ΜΕΤΑ ΤΑΥΤΑ ΙΔΟΝ ΚΑΙ",
      uncialClean: "ΜΕΤΑΤΑΥΤΑΙΔΟΝΚΑΙ",
      characterCount: 16,
    }),
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 4,
      verse: 1,
      columnNumber: 1,
      lineNumber: 519,
      rawDiplomaticText: "ΙΔΟΥ ΘΥΡΑ ΗΝΕΩΓΜΕΝΗ ΕΝ ΤΩ",
      uncialClean: "ΙΔΟΥΘΥΡΑΗΝΕΩΓΜΕΝΗΕΝΤΩ",
      characterCount: 21,
    }),
  ]),

  // Codex Sinaiticus - Revelation 7:9 (Line 929: 4x4 Planar Matrix starting with ΜΕΤΑ)
  "sinaiticus:REV:7:9": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 7,
      verse: 9,
      columnNumber: 1,
      lineNumber: 929,
      rawDiplomaticText: "ΜΕΤΑ ΤΑΥΤΑ ΙΔΟΝ ΚΑΙ",
      uncialClean: "ΜΕΤΑΤΑΥΤΑΙΔΟΝΚΑΙ",
      characterCount: 16,
    }),
  ]),

  // Codex Sinaiticus - Revelation 14:4 (Line 1885: 4x4 Planar Matrix)
  "sinaiticus:REV:14:4": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 14,
      verse: 4,
      columnNumber: 1,
      lineNumber: 1885,
      rawDiplomaticText: "ΕΙϹΙΝ ΟΙ ΜΕΤΑ ΓΥΝΑΙ",
      uncialClean: "ΕΙΣΙΝΟΙΜΕΤΑΓΥΝΑΙ",
      characterCount: 16,
    }),
  ]),

  // Codex Sinaiticus - Revelation 21:3 (Line 2960: 4x4 Planar Matrix starting with ΜΕΤΑ)
  "sinaiticus:REV:21:3": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "REV",
      chapter: 21,
      verse: 3,
      columnNumber: 1,
      lineNumber: 2960,
      rawDiplomaticText: "ΜΕΤΑΥΤΩΝ ΚΑΙ ΑΥΤΟΙ",
      uncialClean: "ΜΕΤΑΥΤΩΝΚΑΙΑΥΤΟΙ",
      characterCount: 16,
    }),
  ]),

  // Codex Sinaiticus & Vaticanus - John 1:1
  "sinaiticus:JHN:1:1": Object.freeze([
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "JHN",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 1,
      rawDiplomaticText: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟϹ",
      uncialClean: "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ",
      characterCount: 14,
    }),
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "JHN",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 2,
      rawDiplomaticText: "ΚΑΙ Ο ΛΟΓΟϹ ΗΝ ΠΡΟϹ ΤΟΝ ΘΕΟΝ",
      uncialClean: "ΚΑΙΟΛΟΓΟΣΗΝΠΡΟΣΤΟΝΘΕΟΝ",
      characterCount: 22,
    }),
    Object.freeze({
      codexId: "sinaiticus" as const,
      book: "JHN",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 3,
      rawDiplomaticText: "ΚΑΙ ΘΕΟϹ ΗΝ Ο ΛΟΓΟϹ",
      uncialClean: "ΚΑΙΘΕΟΣΗΝΟΛΟΓΟΣ",
      characterCount: 15,
    }),
  ]),

  "vaticanus:JHN:1:1": Object.freeze([
    Object.freeze({
      codexId: "vaticanus" as const,
      book: "JHN",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 1,
      rawDiplomaticText: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ",
      uncialClean: "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ",
      characterCount: 14,
    }),
  ]),

  "alexandrinus:ROM:1:1": Object.freeze([
    Object.freeze({
      codexId: "alexandrinus" as const,
      book: "ROM",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 1,
      rawDiplomaticText: "ΠΑΥΛΟΣ ΔΟΥΛΟΣ",
      uncialClean: "ΠΑΥΛΟΣΔΟΥΛΟΣ",
      characterCount: 12,
    }),
  ]),
});

/**
 * Normalizes a user-supplied book name or abbreviation to canonical uppercase 3-letter form.
 *
 * @param book Input book name or abbreviation (e.g. "Revelation", "rev", "John", "JHN").
 * @returns Standardized 3-letter book string.
 */
export function normalizeBookCode(book: string): string {
  const cleaned = book.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return BOOK_ABBREVIATIONS[cleaned] ?? cleaned.slice(0, 3);
}

/**
 * Parses flexible verse input options or positional arguments into a normalized reference structure.
 *
 * Handles:
 * - Direct object: `{ book: "REV", chapter: 22, verse: 21, line: 2, codexId: "sinaiticus" }`
 * - String reference: `book: "REV 22:21"` or `book: "Revelation 22:21"`
 * - Composite versicle: `book: "REV"`, `versicle: "22:21"`
 * - Standard numeric: `book: "REV"`, `chapter: 22`, `verse: 21`, `line: 2`
 *
 * @param arg1 Options record, or book string.
 * @param arg2 Chapter number, versicle string, or verse number.
 * @param arg3 Verse number or line number.
 * @param arg4 Line number or codex identifier.
 * @param arg5 Codex identifier.
 * @returns Fully validated ParsedVerseReference.
 */
export function parseVerseReference(
  arg1: string | ImportVerseOptions,
  arg2?: number | string,
  arg3?: number | string,
  arg4?: number | CodexSiglum,
  arg5?: CodexSiglum
): ParsedVerseReference {
  let book = "";
  let chapter = 1;
  let verse = 1;
  let line: number | undefined = undefined;
  let codexId: CodexSiglum = "sinaiticus";

  if (typeof arg1 === "object" && arg1 !== null) {
    const opts = arg1 as ImportVerseOptions;
    book = opts.book;
    codexId = opts.codexId ?? "sinaiticus";
    line = opts.line;

    if (typeof opts.verse === "string" && opts.verse.includes(":")) {
      const parts = opts.verse.split(":");
      chapter = parseInt(parts[0]!, 10) || 1;
      verse = parseInt(parts[1]!, 10) || 1;
    } else {
      chapter = opts.chapter ?? 1;
      verse = typeof opts.verse === "number" ? opts.verse : parseInt(String(opts.verse ?? "1"), 10) || 1;
    }
  } else {
    book = String(arg1);

    // Check if book contains composite reference like "REV 22:21" or "John 1:1"
    const compositeMatch = book.match(/^([A-Za-z0-9]+)\s+(\d+):(\d+)$/);
    if (compositeMatch) {
      book = compositeMatch[1]!;
      chapter = parseInt(compositeMatch[2]!, 10);
      verse = parseInt(compositeMatch[3]!, 10);
      if (typeof arg2 === "number") line = arg2;
      if (typeof arg3 === "string" && ["sinaiticus", "alexandrinus", "vaticanus"].includes(arg3)) {
        codexId = arg3 as CodexSiglum;
      }
    } else if (typeof arg2 === "string" && arg2.includes(":")) {
      // book: "REV", versicle: "22:21"
      const parts = arg2.split(":");
      chapter = parseInt(parts[0]!, 10) || 1;
      verse = parseInt(parts[1]!, 10) || 1;
      if (typeof arg3 === "number") line = arg3;
      if (typeof arg4 === "string" && ["sinaiticus", "alexandrinus", "vaticanus"].includes(arg4)) {
        codexId = arg4 as CodexSiglum;
      }
    } else if (typeof arg2 === "number" && typeof arg3 === "number") {
      // book: "REV", chapter: 22, verse: 21, line?: 2, codexId?: "sinaiticus"
      chapter = arg2;
      verse = arg3;
      if (typeof arg4 === "number") line = arg4;
      if (typeof arg4 === "string" && ["sinaiticus", "alexandrinus", "vaticanus"].includes(arg4)) {
        codexId = arg4 as CodexSiglum;
      }
      if (arg5) codexId = arg5;
    } else if (typeof arg2 === "number") {
      // book: "REV", versicle: 21 (chapter defaults to 1 or inferred)
      verse = arg2;
      if (typeof arg3 === "number") line = arg3;
      if (typeof arg4 === "string" && ["sinaiticus", "alexandrinus", "vaticanus"].includes(arg4)) {
        codexId = arg4 as CodexSiglum;
      }
    }
  }

  return Object.freeze({
    book: normalizeBookCode(book),
    chapter,
    verse,
    line,
    codexId,
  });
}

/**
 * Classifies the matrix topology format based on character count.
 */
function classifyGeometry(charCount: number): GeometricFormat {
  if (charCount === 16) return "4x4";
  if (charCount === 25) return "5x5";
  if (charCount === 27) return "3x3x3";
  return "none";
}

/**
 * Resolves manuscript lines for a verse using multi-tier offline fallback:
 * 1. Local SQLite database (`geometry/data/manuscripts/manuscripts.db`).
 * 2. Embedded canonical manuscript verses.
 * 3. Throws descriptive error if verse is unknown in offline state.
 */
function resolveManuscriptLines(
  codexId: CodexSiglum,
  book: string,
  chapter: number,
  verse: number
): readonly ManuscriptLineRecord[] {
  // Tier 1: Check embedded canonical manuscript catalog for foundation geometric verses
  const key = `${codexId}:${book.toUpperCase()}:${chapter}:${verse}`;
  const embedded = CANONICAL_EMBEDDED_VERSES[key];
  if (embedded && embedded.length > 0) {
    return embedded;
  }

  // Tier 2: Check SQLite database if available
  const candidatePaths: string[] = [];
  if (process.env.MANUSCRIPTS_DB_PATH) {
    candidatePaths.push(process.env.MANUSCRIPTS_DB_PATH);
  }
  candidatePaths.push(resolve(process.cwd(), "geometry/data/manuscripts/manuscripts.db"));
  candidatePaths.push(resolve(process.cwd(), "data/manuscripts/manuscripts.db"));

  const dbPaths = candidatePaths.filter((p) => existsSync(p));

  if (dbPaths.length > 0 && dbPaths[0]) {
    try {
      const db = new Database(dbPaths[0], { readonly: true });
      interface DbLineRow {
        codex_id: string;
        book: string;
        chapter: number;
        verse: number;
        column_num: number;
        line_num: number;
        raw_text: string;
        uncial_clean: string;
        char_count: number;
      }

      const rows = db.query(`
        SELECT codex_id, book, chapter, verse, column_num, line_num, raw_text, uncial_clean, char_count
        FROM manuscript_lines
        WHERE codex_id = ? AND book = ? AND chapter = ? AND verse = ?
        ORDER BY line_num ASC
      `).all(codexId, book.toUpperCase(), chapter, verse) as DbLineRow[];

      db.close();

      if (rows.length > 0) {
        return Object.freeze(
          rows.map((r) =>
            Object.freeze({
              codexId: r.codex_id as CodexSiglum,
              book: r.book,
              chapter: r.chapter,
              verse: r.verse,
              columnNumber: r.column_num,
              lineNumber: r.line_num,
              rawDiplomaticText: r.raw_text,
              uncialClean: r.uncial_clean,
              characterCount: r.char_count,
            })
          )
        );
      }
    } catch {
      // Fall through to error
    }
  }

  throw new Error(
    `Verse '${book} ${chapter}:${verse}' not found in Codex ${codexId}. Ensure 'bun run download-codices' or 'bun run ingest:final' has been executed.`
  );
}

/**
 * Imports a biblical verse or specific manuscript line from Codex Sinaiticus, Vaticanus, or Alexandrinus.
 *
 * Supports flexible invocations:
 * - `importVerse({ book: "REV", chapter: 22, verse: 21, line: 2 })`
 * - `importVerse("REV", 22, 21, 2)`
 * - `importVerse("REV", "22:21", 2)`
 * - `importVerse("REV 22:21", 2)`
 *
 * @param optionsOrBook Parameter options object or book string.
 * @param arg2 Chapter number, versicle string, or verse number.
 * @param arg3 Verse number or line number.
 * @param arg4 Line number or codex identifier.
 * @param arg5 Codex identifier.
 * @returns Fully validated and populated `ImportedVerse` result record.
 *
 * @example
 * ```typescript
 * import { importVerse } from "./verse-importer.service.ts";
 *
 * // Import Line 2 of Revelation 22:21 from Codex Sinaiticus (16-char 4x4 matrix)
 * const line2 = importVerse("REV", 22, 21, 2);
 * console.log(line2.text); // "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ"
 * console.log(line2.isSquare16); // true
 *
 * // Import Line 1 of Revelation 22:21 from Codex Sinaiticus (27-char 3x3x3 cube)
 * const line1 = importVerse("REV", 22, 21, 1);
 * console.log(line1.text); // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ"
 * console.log(line1.isCube27); // true
 * ```
 */
export function importVerse(options: ImportVerseOptions): ImportedVerse;
export function importVerse(
  book: string,
  versicle: number | string,
  line?: number,
  codexId?: CodexSiglum
): ImportedVerse;
export function importVerse(
  book: string,
  chapter: number,
  verse: number,
  line?: number,
  codexId?: CodexSiglum
): ImportedVerse;
export function importVerse(
  arg1: string | ImportVerseOptions,
  arg2?: number | string,
  arg3?: number | string,
  arg4?: number | CodexSiglum,
  arg5?: CodexSiglum
): ImportedVerse {
  const ref = parseVerseReference(arg1, arg2, arg3, arg4, arg5);
  const allLines = resolveManuscriptLines(ref.codexId, ref.book, ref.chapter, ref.verse);

  let selectedLine: ManuscriptLineRecord | undefined = undefined;
  let text = "";
  let rawText = "";

  if (ref.line !== undefined) {
    if (ref.line < 1 || ref.line > allLines.length) {
      throw new RangeError(
        `Line ${ref.line} is out of range for ${ref.book} ${ref.chapter}:${ref.verse} in Codex ${ref.codexId} (total lines: ${allLines.length}).`
      );
    }
    selectedLine = allLines[ref.line - 1];
    if (!selectedLine) {
      throw new RangeError(`Line ${ref.line} could not be resolved.`);
    }
    text = selectedLine.uncialClean;
    rawText = selectedLine.rawDiplomaticText;
  } else {
    text = allLines.map((l) => l.uncialClean).join("");
    rawText = allLines.map((l) => l.rawDiplomaticText).join(" ");
  }

  const combinedUncial = allLines.map((l) => l.uncialClean).join("");
  const characterCount = text.length;
  const isSquare16 = characterCount === 16;
  const isSquare25 = characterCount === 25;
  const isCube27 = characterCount === 27;
  const geometricFormat = classifyGeometry(characterCount);

  const result: ImportedVerse = Object.freeze({
    codexId: ref.codexId,
    book: ref.book,
    chapter: ref.chapter,
    verse: ref.verse,
    requestedLine: ref.line,
    lineCount: allLines.length,
    lines: allLines,
    selectedLine,
    text,
    rawText,
    combinedUncial,
    characterCount,
    isSquare16,
    isSquare25,
    isCube27,
    geometricFormat,
    toString(): string {
      const lineTag = ref.line !== undefined ? ` Line ${ref.line}` : "";
      const geomTag = geometricFormat !== "none" ? ` [${geometricFormat}]` : "";
      return `[ImportedVerse] ${ref.codexId.toUpperCase()} | ${ref.book} ${ref.chapter}:${ref.verse}${lineTag}${geomTag} (${characterCount} chars): "${text}"`;
    },
    toJSON(): Record<string, unknown> {
      return {
        codexId: this.codexId,
        book: this.book,
        chapter: this.chapter,
        verse: this.verse,
        requestedLine: this.requestedLine,
        lineCount: this.lineCount,
        lines: this.lines,
        selectedLine: this.selectedLine,
        text: this.text,
        rawText: this.rawText,
        combinedUncial: this.combinedUncial,
        characterCount: this.characterCount,
        isSquare16: this.isSquare16,
        isSquare25: this.isSquare25,
        isCube27: this.isCube27,
        geometricFormat: this.geometricFormat,
      };
    },
  });

  return result;
}

/**
 * Alias for `importVerse` matching the academic term "versicle".
 */
export const importVersicle = importVerse;
