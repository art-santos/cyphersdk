import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { Schema } from "effect";
import {
  safeMod22,
  computeGreekIsopsephy,
  computeGreekRingResidue,
  hasMTAAnchor,
  classifyGeometricFormat,
  parseCodexDiplomaticLine,
  parseCodexDiplomaticLines,
  createCodicesSummary,
  initManuscriptsDatabase,
  seedManuscriptsMetadata,
  toDbLineRow,
  ingestCodexBatch,
  CODICES_METADATA,
  CANONICAL_CODICES
} from "./codices-ingestion.service.ts";
import {
  CodexSiglumSchema,
  CodexMetadataSchema,
  CodexLineRecordSchema,
  CodexParsedLineSchema,
  CodexIngestionOptionsSchema
} from "./codices-ingestion.schema.ts";
import type {
  CodexSiglum,
  CodexMetadata,
  CodexParsedLine,
  CodexIngestionSummary
} from "./codices-ingestion.models.ts";

describe("TB-163: Codex Sinaiticus, Vaticanus & Alexandrinus Ingestion into manuscripts.db", () => {
  describe("Given: Three Great Uncial Codices Metadata & Ring Z/22Z Invariants", () => {
    it("When: inspecting canonical codices, Then: contains sinaiticus, alexandrinus, and vaticanus with complete metadata", () => {
      expect(CANONICAL_CODICES.length).toBe(3);
      expect(CANONICAL_CODICES).toEqual(["sinaiticus", "alexandrinus", "vaticanus"]);

      const sin = CODICES_METADATA.sinaiticus;
      expect(sin.id).toBe("sinaiticus");
      expect(sin.gaSiglum).toBe("01");
      expect(sin.name).toBe("Codex Sinaiticus");
      expect(sin.dateCentury).toContain("4th");
      expect(sin.holdingInstitution).toBeDefined();
      expect(sin.url).toContain("01_Sinaiticus.txt");

      const alex = CODICES_METADATA.alexandrinus;
      expect(alex.id).toBe("alexandrinus");
      expect(alex.gaSiglum).toBe("02");
      expect(alex.name).toBe("Codex Alexandrinus");
      expect(alex.dateCentury).toContain("5th");
      expect(alex.url).toContain("02_Alexandrinus.txt");

      const vat = CODICES_METADATA.vaticanus;
      expect(vat.id).toBe("vaticanus");
      expect(vat.gaSiglum).toBe("03");
      expect(vat.name).toBe("Codex Vaticanus");
      expect(vat.dateCentury).toContain("4th");
      expect(vat.url).toContain("03_Vaticanus.txt");
    });

    it("When: testing negative modulo bounds, zero cases, and Euclidean ring reductions, Then: preserves Ring Z/22Z invariants", () => {
      // Zero cases
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(44)).toBe(0);

      // Positive bounds
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);

      // Negative bounds (safe Euclidean reduction)
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-2)).toBe(20);
      expect(safeMod22(-21)).toBe(1);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-43)).toBe(1);
      expect(safeMod22(-44)).toBe(0);

      // Monorepo invariant conservation:
      // Grand Total Sum: 3916 == 0 (mod 22)
      expect(safeMod22(3916)).toBe(0);
      // Corner Diagonal Coupling: 1690 == 18 (mod 22)
      expect(safeMod22(1690)).toBe(18);
      // Anti-Diagonal Trace: 92 == 4 (mod 22)
      expect(safeMod22(92)).toBe(4);
      // Main Diagonal Trace: 1720 == 4 (mod 22)
      expect(safeMod22(1720)).toBe(4);
    });
  });

  describe("Given: Greek Isopsephy and Geometric Matrix Classifications", () => {
    it("When: computing canonical Greek Milesian isopsephy, Then: yields exact positive integer scalar sums", () => {
      // Alpha = 1, Omega = 800
      expect(computeGreekIsopsephy("Α")).toBe(1);
      expect(computeGreekIsopsephy("Ω")).toBe(800);

      // Nomina Sacra & theological titles:
      // ΙΗΣΟΥΣ (10 + 8 + 200 + 70 + 400 + 200 = 888)
      expect(computeGreekIsopsephy("ΙΗΣΟΥΣ")).toBe(888);
      // ΧΡΙΣΤΟΣ (600 + 100 + 10 + 200 + 300 + 70 + 200 = 1480)
      expect(computeGreekIsopsephy("ΧΡΙΣΤΟΣ")).toBe(1480);
      // ΛΟΓΟΣ (30 + 70 + 3 + 70 + 200 = 373)
      expect(computeGreekIsopsephy("ΛΟΓΟΣ")).toBe(373);

      // Non-Greek characters yield 0 additive valuation
      expect(computeGreekIsopsephy("")).toBe(0);
      expect(computeGreekIsopsephy("123 !?")).toBe(0);
    });

    it("When: calculating Greek ring residues in Ring Z/22Z, Then: reduces isopsephy modulo 22", () => {
      const isopsephy = computeGreekIsopsephy("ΙΗΣΟΥΣ"); // 888
      const residue = computeGreekRingResidue("ΙΗΣΟΥΣ");
      expect(residue).toBe(safeMod22(isopsephy)); // 888 % 22 = 8
      expect(residue).toBe(8);

      expect(computeGreekRingResidue("ΧΡΙΣΤΟΣ")).toBe(safeMod22(1480)); // 1480 % 22 = 6
    });

    it("When: classifying line lengths into geometric candidate matrices, Then: identifies 4x4, 5x5, 3x3x3, and none", () => {
      expect(classifyGeometricFormat(16)).toBe("4x4");
      expect(classifyGeometricFormat(25)).toBe("5x5");
      expect(classifyGeometricFormat(27)).toBe("3x3x3");
      expect(classifyGeometricFormat(14)).toBe("none");
      expect(classifyGeometricFormat(0)).toBe("none");
    });

    it("When: inspecting uncial strings for MTA Anchor (M, T, A consonants), Then: detects presence correctly", () => {
      // Contains Μ, Τ, Α
      expect(hasMTAAnchor("ΜΕΤΑ")).toBe(true);
      expect(hasMTAAnchor("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΜΕΤΑ")).toBe(true);

      // Missing at least one
      expect(hasMTAAnchor("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ")).toBe(false); // missing M and T
      expect(hasMTAAnchor("ΜΑΘΗΜΑ")).toBe(false); // has M and A, missing T
      expect(hasMTAAnchor("ΜΑΘΗΤΗΣ")).toBe(true); // has M, T, and A
      expect(hasMTAAnchor("ΘΕΟΣ")).toBe(false);
    });
  });

  describe("Given: Raw Diplomatic Transcription Line Parsing & Normalization", () => {
    it("When: parsing 6-part tab-delimited CNTR line, Then: returns structured CodexParsedLine", () => {
      const line = "JHN\t1\t1\t1\t1\tΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ";
      const parsed = parseCodexDiplomaticLine("vaticanus", line);

      expect(parsed).not.toBeNull();
      if (!parsed) return;

      expect(parsed.codexId).toBe("vaticanus");
      expect(parsed.book).toBe("JHN");
      expect(parsed.chapter).toBe(1);
      expect(parsed.verse).toBe(1);
      expect(parsed.columnNumber).toBe(1);
      expect(parsed.lineNumber).toBe(1);
      expect(parsed.rawDiplomaticText).toBe("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ");
      expect(parsed.uncialClean).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ");
      expect(parsed.characterCount).toBe(14);
      expect(parsed.isSquare16).toBe(false);
      expect(parsed.isSquare25).toBe(false);
      expect(parsed.isCube27).toBe(false);
      expect(parsed.geometricFormat).toBe("none");
      expect(parsed.isopsephy).toBe(1265);
      expect(parsed.ringResidue).toBe(safeMod22(1265));
    });

    it("When: parsing 2-part reference formatted line, Then: parses book, chapter, verse, and coordinates", () => {
      const line = "MAT 1:1.2.3\tΒΙΒΛΟΣ ΓΕΝΕΣΕΩΣ";
      const parsed = parseCodexDiplomaticLine("sinaiticus", line);

      expect(parsed).not.toBeNull();
      if (!parsed) return;

      expect(parsed.codexId).toBe("sinaiticus");
      expect(parsed.book).toBe("MAT");
      expect(parsed.chapter).toBe(1);
      expect(parsed.verse).toBe(1);
      expect(parsed.columnNumber).toBe(2);
      expect(parsed.lineNumber).toBe(3);
      expect(parsed.uncialClean).toBe("ΒΙΒΛΟΣΓΕΝΕΣΕΩΣ");
      expect(parsed.characterCount).toBe(14);
    });

    it("When: parsing 16-character line, Then: correctly classifies as 4x4 matrix candidate", () => {
      // 16 classical Greek characters
      const line = "REV\t1\t1\t1\t1\tΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠ";
      const parsed = parseCodexDiplomaticLine("alexandrinus", line);

      expect(parsed).not.toBeNull();
      if (!parsed) return;

      expect(parsed.characterCount).toBe(16);
      expect(parsed.isSquare16).toBe(true);
      expect(parsed.isSquare25).toBe(false);
      expect(parsed.isCube27).toBe(false);
      expect(parsed.geometricFormat).toBe("4x4");
    });

    it("When: parsing 25-character and 27-character lines, Then: classifies as 5x5 and 3x3x3 candidates", () => {
      const line25 = "REV\t1\t2\t1\t2\t" + "Α".repeat(25);
      const parsed25 = parseCodexDiplomaticLine("sinaiticus", line25);
      expect(parsed25?.isSquare25).toBe(true);
      expect(parsed25?.geometricFormat).toBe("5x5");

      const line27 = "REV\t1\t3\t1\t3\t" + "Α".repeat(27);
      const parsed27 = parseCodexDiplomaticLine("sinaiticus", line27);
      expect(parsed27?.isCube27).toBe(true);
      expect(parsed27?.geometricFormat).toBe("3x3x3");
    });

    it("When: parsing blank lines, comments, and invalid inputs, Then: returns null safely", () => {
      expect(parseCodexDiplomaticLine("vaticanus", "")).toBeNull();
      expect(parseCodexDiplomaticLine("vaticanus", "   ")).toBeNull();
      expect(parseCodexDiplomaticLine("vaticanus", "# Commentary header")).toBeNull();
      expect(parseCodexDiplomaticLine("vaticanus", "// Diplomatic notice")).toBeNull();
    });

    it("When: parsing multi-line document via parseCodexDiplomaticLines, Then: parses all valid rows", () => {
      const content = [
        "# Header",
        "MAT\t1\t1\t1\t1\tΒΙΒΛΟΣ ΓΕΝΕΣΕΩΣ",
        "",
        "MAT\t1\t2\t1\t2\tΑΒΡΑΑΜ ΕΓΕΝΝΗΣΕΝ",
        "// Footer"
      ].join("\n");

      const lines = parseCodexDiplomaticLines("vaticanus", content);
      expect(lines.length).toBe(2);
      expect(lines[0]?.book).toBe("MAT");
      expect(lines[1]?.lineNumber).toBe(2);
    });
  });

  describe("Given: Effect Schema Validation Propositions", () => {
    it("When: validating CodexSiglumSchema, Then: accepts valid codex identifiers and rejects others", () => {
      expect(Schema.decodeUnknownSync(CodexSiglumSchema)("sinaiticus")).toBe("sinaiticus");
      expect(Schema.decodeUnknownSync(CodexSiglumSchema)("alexandrinus")).toBe("alexandrinus");
      expect(Schema.decodeUnknownSync(CodexSiglumSchema)("vaticanus")).toBe("vaticanus");

      expect(() => Schema.decodeUnknownSync(CodexSiglumSchema)("bezoe")).toThrow();
      expect(() => Schema.decodeUnknownSync(CodexSiglumSchema)("")).toThrow();
    });

    it("When: validating CodexMetadataSchema, Then: succeeds on valid metadata structure", () => {
      const meta: CodexMetadata = {
        id: "sinaiticus",
        gaSiglum: "01",
        name: "Codex Sinaiticus",
        dateCentury: "4th c. AD",
        holdingInstitution: "British Library",
        url: "https://example.com/01.txt"
      };

      const decoded = Schema.decodeUnknownSync(CodexMetadataSchema)(meta);
      expect(decoded.id).toBe("sinaiticus");
      expect(decoded.gaSiglum).toBe("01");
    });

    it("When: validating CodexParsedLineSchema, Then: validates parsed line records", () => {
      const line: CodexParsedLine = {
        codexId: "vaticanus",
        book: "JHN",
        chapter: 1,
        verse: 1,
        columnNumber: 1,
        lineNumber: 1,
        rawDiplomaticText: "ΕΝ ΑΡΧΗ",
        uncialClean: "ΕΝΑΡΧΗ",
        characterCount: 6,
        isSquare16: false,
        isSquare25: false,
        isCube27: false,
        geometricFormat: "none",
        isopsephy: 169,
        ringResidue: 15,
        hasMTAAnchor: false
      };

      const decoded = Schema.decodeUnknownSync(CodexParsedLineSchema)(line);
      expect(decoded.book).toBe("JHN");
      expect(decoded.uncialClean).toBe("ΕΝΑΡΧΗ");
      expect(decoded.characterCount).toBe(6);
    });

    it("When: validating CodexIngestionOptionsSchema, Then: allows optional ingestion flags", () => {
      const opts = { filterGeometricOnly: true, requireMTAAnchor: true };
      const decoded = Schema.decodeUnknownSync(CodexIngestionOptionsSchema)(opts);
      expect(decoded.filterGeometricOnly).toBe(true);
      expect(decoded.requireMTAAnchor).toBe(true);
    });
  });

  describe("Given: Ingestion Summary & DevEx Diagnostics", () => {
    it("When: aggregating lines into summary via createCodicesSummary, Then: provides toString, toJSON, and toDebugTable", () => {
      const lines: readonly CodexParsedLine[] = [
        {
          codexId: "sinaiticus",
          book: "MAT",
          chapter: 1,
          verse: 1,
          columnNumber: 1,
          lineNumber: 1,
          rawDiplomaticText: "Α".repeat(16),
          uncialClean: "Α".repeat(16),
          characterCount: 16,
          isSquare16: true,
          isSquare25: false,
          isCube27: false,
          geometricFormat: "4x4",
          isopsephy: 16,
          ringResidue: 16,
          hasMTAAnchor: false
        },
        {
          codexId: "sinaiticus",
          book: "REV",
          chapter: 22,
          verse: 21,
          columnNumber: 1,
          lineNumber: 2,
          rawDiplomaticText: "ΜΕΤΑ" + "Α".repeat(21),
          uncialClean: "ΜΕΤΑ" + "Α".repeat(21),
          characterCount: 25,
          isSquare16: false,
          isSquare25: true,
          isCube27: false,
          geometricFormat: "5x5",
          isopsephy: 367,
          ringResidue: safeMod22(367),
          hasMTAAnchor: true
        }
      ];

      const summary: CodexIngestionSummary = createCodicesSummary(lines, "sinaiticus");

      expect(summary.totalProcessed).toBe(2);
      expect(summary.square16Count).toBe(1);
      expect(summary.square25Count).toBe(1);
      expect(summary.cube27Count).toBe(0);
      expect(summary.mtaAnchorCount).toBe(1);

      // .toString()
      const str = summary.toString();
      expect(str).toContain("CODICES INGESTION SUMMARY");
      expect(str).toContain("Total Processed: 2");
      expect(str).toContain("Square 16 (4x4): 1");
      expect(str).toContain("Square 25 (5x5): 1");

      // .toJSON()
      const json = summary.toJSON();
      expect(json.totalProcessed).toBe(2);
      expect(json.codexId).toBe("sinaiticus");

      // .toDebugTable()
      const table = summary.toDebugTable();
      expect(table).toContain("METRIC");
      expect(table).toContain("VALUE");
      expect(table).toContain("4x4 Matrices");
    });
  });

  describe("Given: SQLite Database Persistence & Batch Operations", () => {
    let db: Database;

    beforeEach(() => {
      db = new Database(":memory:");
      initManuscriptsDatabase(db);
    });

    afterEach(() => {
      db.close();
    });

    it("When: initializing database, Then: creates manuscripts and manuscript_lines tables with indexes", () => {
      const tables = db.query("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];
      const names = tables.map((t) => t.name);
      expect(names).toContain("manuscripts");
      expect(names).toContain("manuscript_lines");

      const indices = db.query("SELECT name FROM sqlite_master WHERE type='index'").all() as { name: string }[];
      const idxNames = indices.map((i) => i.name);
      expect(idxNames).toContain("idx_lines_ref");
      expect(idxNames).toContain("idx_lines_geom");
    });

    it("When: seeding metadata via seedManuscriptsMetadata, Then: populates all three codices into manuscripts table", () => {
      seedManuscriptsMetadata(db);

      const rows = db.query("SELECT * FROM manuscripts ORDER BY ga_siglum ASC").all() as {
        id: string;
        ga_siglum: string;
        name: string;
      }[];

      expect(rows.length).toBe(3);
      expect(rows[0]?.id).toBe("sinaiticus");
      expect(rows[0]?.ga_siglum).toBe("01");
      expect(rows[1]?.id).toBe("alexandrinus");
      expect(rows[1]?.ga_siglum).toBe("02");
      expect(rows[2]?.id).toBe("vaticanus");
      expect(rows[2]?.ga_siglum).toBe("03");
    });

    it("When: converting parsed line to DB row via toDbLineRow, Then: creates valid row mapping", () => {
      const parsed: CodexParsedLine = {
        codexId: "vaticanus",
        book: "JHN",
        chapter: 1,
        verse: 1,
        columnNumber: 1,
        lineNumber: 1,
        rawDiplomaticText: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ",
        uncialClean: "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ",
        characterCount: 14,
        isSquare16: false,
        isSquare25: false,
        isCube27: false,
        geometricFormat: "none",
        isopsephy: 1265,
        ringResidue: safeMod22(1265),
        hasMTAAnchor: false
      };

      const row = toDbLineRow(parsed);
      expect(row.codex_id).toBe("vaticanus");
      expect(row.book).toBe("JHN");
      expect(row.chapter).toBe(1);
      expect(row.verse).toBe(1);
      expect(row.column_num).toBe(1);
      expect(row.line_num).toBe(1);
      expect(row.raw_text).toBe("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ");
      expect(row.uncial_clean).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ");
      expect(row.char_count).toBe(14);
      expect(row.is_square_16).toBe(0);
      expect(row.is_square_25).toBe(0);
      expect(row.is_cube_27).toBe(0);
    });

    it("When: batch inserting lines via ingestCodexBatch, Then: persists all lines in atomic transaction", () => {
      seedManuscriptsMetadata(db);

      const parsedLines: readonly CodexParsedLine[] = [
        {
          codexId: "vaticanus",
          book: "JHN",
          chapter: 1,
          verse: 1,
          columnNumber: 1,
          lineNumber: 1,
          rawDiplomaticText: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ",
          uncialClean: "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ",
          characterCount: 14,
          isSquare16: false,
          isSquare25: false,
          isCube27: false,
          geometricFormat: "none",
          isopsephy: 1265,
          ringResidue: 11,
          hasMTAAnchor: false
        },
        {
          codexId: "vaticanus",
          book: "JHN",
          chapter: 1,
          verse: 2,
          columnNumber: 1,
          lineNumber: 2,
          rawDiplomaticText: "Α".repeat(16),
          uncialClean: "Α".repeat(16),
          characterCount: 16,
          isSquare16: true,
          isSquare25: false,
          isCube27: false,
          geometricFormat: "4x4",
          isopsephy: 16,
          ringResidue: 16,
          hasMTAAnchor: false
        }
      ];

      const inserted = ingestCodexBatch(db, parsedLines);
      expect(inserted).toBe(2);

      const dbRows = db.query("SELECT * FROM manuscript_lines WHERE codex_id='vaticanus' ORDER BY line_num ASC").all() as {
        book: string;
        uncial_clean: string;
        is_square_16: number;
      }[];

      expect(dbRows.length).toBe(2);
      expect(dbRows[0]?.book).toBe("JHN");
      expect(dbRows[0]?.is_square_16).toBe(0);
      expect(dbRows[1]?.is_square_16).toBe(1);
    });

    it("When: ingesting empty batch, Then: returns 0 and does not modify database", () => {
      const inserted = ingestCodexBatch(db, []);
      expect(inserted).toBe(0);

      const count = (db.query("SELECT COUNT(*) as c FROM manuscript_lines").get() as { c: number }).c;
      expect(count).toBe(0);
    });
  });
});
