/**
 * @file codices.spec.ts
 * @description Empirical Proofs: Outside-In BDD Behavioral Specifications for
 * Codices Manuscript Query Engine Migration (TB-184).
 *
 * Verifies:
 * 1. Three Great Uncial Codices metadata & Ring Z/22Z invariants conservation.
 * 2. Uncial normalization, punctuation/diacritic stripping, and Nomina Sacra expansions.
 * 3. Milesian Greek isopsephy valuation, Ring Z/22Z reduction, and MTA Anchor identification.
 * 4. Geometric candidate matrix topology classification (4x4, 5x5, 3x3x3, none).
 * 5. Diplomatic transcription line parsing (CNTR 6-part tab and reference formats).
 * 6. Geometric candidate line filtering with isopsephy calculations.
 * 7. Effect schema validations for domain models and input propositions.
 * 8. In-memory offline CodexQueryEngine (querying, verse retrieval, census, DevEx inspection).
 * 9. SQLite database integration (table provisioning, metadata seeding, batch ingestion, queries).
 */

import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { Schema } from "effect";
import {
  CANONICAL_CODICES,
  CODICES_METADATA,
  GREEK_ISOPSEPHY_MAP,
  NOMINA_SACRA_EXPANSIONS,
  safeMod22,
  normalizeDiplomaticUncial,
  computeGreekIsopsephy,
  computeGreekRingResidue,
  hasMTAAnchor,
  classifyGeometricFormat,
  parseCodexDiplomaticLine,
  parseCodexDiplomaticLines,
  filterGeometricLines,
  createCodicesSummary,
  computeGeometricCensus,
  CodexQueryEngine,
  initManuscriptsDatabase,
  seedManuscriptsMetadata,
  toDbLineRow,
  ingestCodexBatch,
  insertManuscriptLines,
  queryCodexVerseDb
} from "./codices.service.ts";
import {
  CodexSiglumSchema,
  GeometricFormatSchema,
  CodexMetadataSchema,
  ManuscriptLineRecordSchema,
  CodexParsedLineSchema,
  GeometricCandidateLineSchema,
  CodexVerseResultSchema,
  CodexIngestionOptionsSchema,
  CodexQueryFilterSchema
} from "./codices.schema.ts";
import type {
  CodexSiglum,
  CodexMetadata,
  ManuscriptLineRecord,
  CodexParsedLine,
  GeometricCandidateLine,
  CodexVerseResult,
  CodexIngestionSummary,
  CodexGeometricCensus
} from "./codices.models.ts";

describe("TB-184: Codices Manuscript Query Engine Migration", () => {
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

  describe("Given: Diplomatic Uncial Normalization & Nomina Sacra", () => {
    it("When: normalizing diplomatic text with punctuation and whitespace, Then: strips extraneous marks and keeps Greek uncials", () => {
      const input = "  [ΕΝ] (ΑΡΧΗ) {ΗΝ} <Ο> ⟦ΛΟΓΟΣ⟧. · 123! ";
      const normalized = normalizeDiplomaticUncial(input);
      expect(normalized).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ");
    });

    it("When: normalizing lunate sigmas and diacritics, Then: maps all variants to standard sigma Σ", () => {
      const input = "ϹΥΝ ϲυν ϽΥΝ ϾΥΝ ϿΥΝ σαρξ ς";
      const normalized = normalizeDiplomaticUncial(input);
      expect(normalized).toBe("ΣΥΝΣΥΝΣΥΝΣΥΝΣΥΝΣΑΡΞΣ");
    });

    it("When: normalizing with Nomina Sacra expansion requested, Then: expands standard abbreviations", () => {
      expect(NOMINA_SACRA_EXPANSIONS.size).toBeGreaterThanOrEqual(10);
      expect(NOMINA_SACRA_EXPANSIONS.get("ΘΣ")).toBe("ΘΕΟΣ");
      expect(NOMINA_SACRA_EXPANSIONS.get("ΙΣ")).toBe("ΙΗΣΟΥΣ");
      expect(NOMINA_SACRA_EXPANSIONS.get("ΧΣ")).toBe("ΧΡΙΣΤΟΣ");

      const expanded = normalizeDiplomaticUncial({
        rawText: "ΙΣ ΧΣ ΘΣ",
        expandNominaSacra: true
      });
      expect(expanded).toBe("ΙΗΣΟΥΣΧΡΙΣΤΟΣΘΕΟΣ");
    });

    it("When: normalizing empty or falsy strings, Then: returns empty string", () => {
      expect(normalizeDiplomaticUncial("")).toBe("");
      expect(normalizeDiplomaticUncial({ rawText: "" })).toBe("");
    });
  });

  describe("Given: Greek Milesian Isopsephy and Ring Invariants", () => {
    it("When: inspecting GREEK_ISOPSEPHY_MAP, Then: maps classical characters accurately", () => {
      expect(GREEK_ISOPSEPHY_MAP["Α"]).toBe(1);
      expect(GREEK_ISOPSEPHY_MAP["Β"]).toBe(2);
      expect(GREEK_ISOPSEPHY_MAP["Ι"]).toBe(10);
      expect(GREEK_ISOPSEPHY_MAP["Ρ"]).toBe(100);
      expect(GREEK_ISOPSEPHY_MAP["Ω"]).toBe(800);
    });

    it("When: computing Greek Milesian isopsephy sums, Then: returns correct scalar sums", () => {
      expect(computeGreekIsopsephy("Α")).toBe(1);
      expect(computeGreekIsopsephy("Ω")).toBe(800);
      expect(computeGreekIsopsephy("ΙΗΣΟΥΣ")).toBe(888);
      expect(computeGreekIsopsephy("ΧΡΙΣΤΟΣ")).toBe(1480);
      expect(computeGreekIsopsephy("ΛΟΓΟΣ")).toBe(373);
      expect(computeGreekIsopsephy("")).toBe(0);
      expect(computeGreekIsopsephy("Non-Greek 123")).toBe(0);
    });

    it("When: computing Ring Z/22Z residues, Then: reduces isopsephy modulo 22 safely", () => {
      expect(computeGreekRingResidue("ΙΗΣΟΥΣ")).toBe(safeMod22(888)); // 888 % 22 = 8
      expect(computeGreekRingResidue("ΧΡΙΣΤΟΣ")).toBe(safeMod22(1480)); // 1480 % 22 = 6
    });

    it("When: checking for MTA Anchor, Then: detects Μ, Τ, and Α concurrently", () => {
      expect(hasMTAAnchor("ΜΕΤΑ")).toBe(true);
      expect(hasMTAAnchor("ΜΑΘΗΤΗΣ")).toBe(true);
      expect(hasMTAAnchor("ΕΝΑΡΧΗ")).toBe(false);
      expect(hasMTAAnchor("ΜΑΘΗΜΑ")).toBe(false); // Has M and A, lacks T
      expect(hasMTAAnchor("")).toBe(false);
    });
  });

  describe("Given: Geometric Matrix Topologies & Diplomatic Line Parsing", () => {
    it("When: classifying line lengths, Then: resolves 4x4, 5x5, 3x3x3, and none", () => {
      expect(classifyGeometricFormat(16)).toBe("4x4");
      expect(classifyGeometricFormat(25)).toBe("5x5");
      expect(classifyGeometricFormat(27)).toBe("3x3x3");
      expect(classifyGeometricFormat(10)).toBe("none");
      expect(classifyGeometricFormat(0)).toBe("none");
    });

    it("When: parsing 6-part tab CNTR diplomatic line, Then: returns structured CodexParsedLine", () => {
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
      expect(parsed.hasMTAAnchor).toBe(false);
    });

    it("When: parsing 2-part reference line, Then: parses reference coordinates and clean uncials", () => {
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

    it("When: parsing 16-character line, Then: classifies as 4x4 planar matrix candidate", () => {
      const line = "REV\t1\t1\t1\t1\tΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠ";
      const parsed = parseCodexDiplomaticLine("alexandrinus", line);

      expect(parsed).not.toBeNull();
      if (!parsed) return;

      expect(parsed.characterCount).toBe(16);
      expect(parsed.isSquare16).toBe(true);
      expect(parsed.geometricFormat).toBe("4x4");
    });

    it("When: parsing invalid or comment lines, Then: returns null safely", () => {
      expect(parseCodexDiplomaticLine("vaticanus", "")).toBeNull();
      expect(parseCodexDiplomaticLine("vaticanus", "   ")).toBeNull();
      expect(parseCodexDiplomaticLine("vaticanus", "# Commentary header")).toBeNull();
      expect(parseCodexDiplomaticLine("vaticanus", "// Diplomatic notice")).toBeNull();
    });

    it("When: parsing multi-line text document via parseCodexDiplomaticLines, Then: parses all valid records", () => {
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

  describe("Given: Geometric Line Filtering & Census Aggregation", () => {
    const testRecords: readonly CodexParsedLine[] = [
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
      },
      {
        codexId: "sinaiticus",
        book: "REV",
        chapter: 1,
        verse: 1,
        columnNumber: 1,
        lineNumber: 3,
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
      }
    ];

    it("When: filtering geometric lines without MTA restriction, Then: returns only 16, 25, or 27 char lines", () => {
      const geom = filterGeometricLines(testRecords);
      expect(geom.length).toBe(2);
      expect(geom[0]?.geometryFormat).toBe("4x4");
      expect(geom[1]?.geometryFormat).toBe("5x5");
      expect(geom[0]?.greekIsopsephySum).toBe(16);
      expect(geom[1]?.greekIsopsephySum).toBe(367);
    });

    it("When: filtering geometric lines requiring MTA Anchor, Then: filters strictly to anchor matches", () => {
      const geomMTA = filterGeometricLines(testRecords, { requireMTAAnchor: true });
      expect(geomMTA.length).toBe(1);
      expect(geomMTA[0]?.geometryFormat).toBe("5x5");
      expect(geomMTA[0]?.hasMTAAnchor).toBe(true);
    });

    it("When: computing geometric census, Then: returns complete distribution counts", () => {
      const census: CodexGeometricCensus = computeGeometricCensus(testRecords);
      expect(census.totalLines).toBe(3);
      expect(census.square16Lines).toBe(1);
      expect(census.square25Lines).toBe(1);
      expect(census.cube27Lines).toBe(0);
      expect(census.mtaAnchorLines).toBe(1);
      expect(census.geometricCandidates).toBe(2);

      expect(census.toString()).toContain("CODEX GEOMETRIC CENSUS");
      expect(census.toJSON().totalLines).toBe(3);
      expect(census.toDebugTable()).toContain("Square 16 (4x4)");
    });

    it("When: creating codices ingestion summary, Then: outputs formatted strings and debug table", () => {
      const summary: CodexIngestionSummary = createCodicesSummary(testRecords, "sinaiticus");
      expect(summary.totalProcessed).toBe(3);
      expect(summary.square16Count).toBe(1);
      expect(summary.square25Count).toBe(1);
      expect(summary.mtaAnchorCount).toBe(1);

      expect(summary.toString()).toContain("CODICES INGESTION SUMMARY");
      expect(summary.toJSON().codexId).toBe("sinaiticus");
      expect(summary.toDebugTable()).toContain("VALUE");
    });
  });

  describe("Given: Effect Schema Validation Propositions", () => {
    it("When: validating CodexSiglumSchema, Then: accepts valid and rejects unknown sigla", () => {
      expect(Schema.decodeUnknownSync(CodexSiglumSchema)("sinaiticus")).toBe("sinaiticus");
      expect(Schema.decodeUnknownSync(CodexSiglumSchema)("alexandrinus")).toBe("alexandrinus");
      expect(Schema.decodeUnknownSync(CodexSiglumSchema)("vaticanus")).toBe("vaticanus");

      expect(() => Schema.decodeUnknownSync(CodexSiglumSchema)("ephraemi")).toThrow();
      expect(() => Schema.decodeUnknownSync(CodexSiglumSchema)("")).toThrow();
    });

    it("When: validating GeometricFormatSchema, Then: accepts 4x4, 5x5, 3x3x3, none", () => {
      expect(Schema.decodeUnknownSync(GeometricFormatSchema)("4x4")).toBe("4x4");
      expect(Schema.decodeUnknownSync(GeometricFormatSchema)("5x5")).toBe("5x5");
      expect(Schema.decodeUnknownSync(GeometricFormatSchema)("3x3x3")).toBe("3x3x3");
      expect(Schema.decodeUnknownSync(GeometricFormatSchema)("none")).toBe("none");

      expect(() => Schema.decodeUnknownSync(GeometricFormatSchema)("2x2")).toThrow();
    });

    it("When: validating CodexMetadataSchema, Then: succeeds on valid metadata record", () => {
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

    it("When: validating ManuscriptLineRecordSchema and CodexParsedLineSchema, Then: decodes records faithfully", () => {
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
    });

    it("When: validating GeometricCandidateLineSchema, Then: accepts valid candidate lines", () => {
      const cand: GeometricCandidateLine = {
        codexId: "alexandrinus",
        book: "REV",
        chapter: 1,
        verse: 1,
        columnNumber: 1,
        lineNumber: 1,
        rawDiplomaticText: "Α".repeat(16),
        uncialClean: "Α".repeat(16),
        characterCount: 16,
        geometryFormat: "4x4",
        hasMTAAnchor: false,
        greekIsopsephySum: 16
      };
      const decoded = Schema.decodeUnknownSync(GeometricCandidateLineSchema)(cand);
      expect(decoded.geometryFormat).toBe("4x4");
    });

    it("When: validating CodexVerseResultSchema, Then: validates aggregated verse results", () => {
      const verseRes: CodexVerseResult = {
        codexId: "vaticanus",
        book: "JHN",
        chapter: 1,
        verse: 1,
        lines: [],
        combinedUncial: "ΕΝΑΡΧΗ"
      };
      const decoded = Schema.decodeUnknownSync(CodexVerseResultSchema)(verseRes);
      expect(decoded.combinedUncial).toBe("ΕΝΑΡΧΗ");
    });

    it("When: validating CodexIngestionOptionsSchema & CodexQueryFilterSchema, Then: validates options structures", () => {
      const opts = { filterGeometricOnly: true, requireMTAAnchor: true };
      const decodedOpts = Schema.decodeUnknownSync(CodexIngestionOptionsSchema)(opts);
      expect(decodedOpts.filterGeometricOnly).toBe(true);

      const filter = { codexId: "vaticanus" as const, book: "JHN", chapter: 1, verse: 1 };
      const decodedFilter = Schema.decodeUnknownSync(CodexQueryFilterSchema)(filter);
      expect(decodedFilter.book).toBe("JHN");
    });
  });

  describe("Given: In-Memory Offline CodexQueryEngine", () => {
    let engine: CodexQueryEngine;

    beforeEach(() => {
      engine = new CodexQueryEngine();
      engine.loadDiplomaticText("vaticanus", [
        "JHN\t1\t1\t1\t1\tΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ",
        "JHN\t1\t1\t1\t2\tΚΑΙ Ο ΛΟΓΟΣ ΗΝ ΠΡΟΣ ΤΟΝ ΘΕΟΝ",
        "JHN\t1\t2\t1\t3\tΟΥΤΟΣ ΗΝ ΕΝ ΑΡΧΗ",
        "REV\t1\t1\t1\t1\t" + "Α".repeat(16),
        "REV\t1\t2\t1\t2\tΜΕΤΑ" + "Α".repeat(21)
      ]);
    });

    it("When: querying loaded lines, Then: returns total count and all records", () => {
      expect(engine.getLineCount()).toBe(5);
      expect(engine.getAllLines().length).toBe(5);
    });

    it("When: querying by book, chapter, and verse, Then: filters matching lines", () => {
      const jhnLines = engine.query({ book: "JHN" });
      expect(jhnLines.length).toBe(3);

      const v1Lines = engine.query({ book: "JHN", chapter: 1, verse: 1 });
      expect(v1Lines.length).toBe(2);
      expect(v1Lines[0]?.lineNumber).toBe(1);
      expect(v1Lines[1]?.lineNumber).toBe(2);
    });

    it("When: querying verse using getVerse(), Then: aggregates lines and combined uncial", () => {
      const res = engine.getVerse("vaticanus", "JHN", 1, 1);
      expect(res.codexId).toBe("vaticanus");
      expect(res.book).toBe("JHN");
      expect(res.chapter).toBe(1);
      expect(res.verse).toBe(1);
      expect(res.lines.length).toBe(2);
      expect(res.combinedUncial).toBe(
        res.lines.map((l) => l.uncialClean).join("")
      );
    });

    it("When: filtering geometric candidates, Then: extracts only 4x4, 5x5, 3x3x3 matrices", () => {
      const geom = engine.filterGeometric();
      expect(geom.length).toBe(2);
      expect(geom[0]?.geometryFormat).toBe("4x4");
      expect(geom[1]?.geometryFormat).toBe("5x5");

      const mtaOnly = engine.filterGeometric({ requireMTAAnchor: true });
      expect(mtaOnly.length).toBe(1);
      expect(mtaOnly[0]?.geometryFormat).toBe("5x5");
    });

    it("When: querying with limit and offset, Then: paginates correctly", () => {
      const p1 = engine.query({ limit: 2, offset: 0 });
      expect(p1.length).toBe(2);
      const p2 = engine.query({ limit: 2, offset: 2 });
      expect(p2.length).toBe(2);
      expect(p1[0]?.lineNumber).not.toBe(p2[0]?.lineNumber);
    });

    it("When: querying with ring residue filter, Then: isolates lines with target residue in Ring Z/22Z", () => {
      const allLines = engine.getAllLines();
      const firstResidue = allLines[0]?.ringResidue;
      expect(firstResidue).toBeDefined();

      if (firstResidue !== undefined) {
        const filtered = engine.query({ ringResidue: firstResidue });
        expect(filtered.length).toBeGreaterThanOrEqual(1);
        for (const line of filtered) {
          expect(line.ringResidue).toBe(firstResidue);
        }
      }
    });

    it("When: calling DevEx inspection methods, Then: generates toString, toJSON, and toDebugTable", () => {
      const str = engine.toString();
      expect(str).toContain("CodexQueryEngine");
      expect(str).toContain("Loaded Lines: 5");

      const json = engine.toJSON();
      expect(json.lineCount).toBe(5);

      const table = engine.toDebugTable();
      expect(table).toContain("METRIC");
      expect(table).toContain("VALUE");
    });

    it("When: obtaining census and summary, Then: calculates correct aggregates", () => {
      const census = engine.getCensus();
      expect(census.totalLines).toBe(5);
      expect(census.square16Lines).toBe(1);
      expect(census.square25Lines).toBe(1);

      const summary = engine.getSummary("vaticanus");
      expect(summary.totalProcessed).toBe(5);
      expect(summary.square16Count).toBe(1);
    });
  });

  describe("Given: SQLite Database Integration & Repository Operations", () => {
    let db: Database;

    beforeEach(() => {
      db = new Database(":memory:");
      initManuscriptsDatabase(db);
    });

    afterEach(() => {
      db.close();
    });

    it("When: initializing manuscripts database, Then: creates tables and indices", () => {
      const tables = db.query("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];
      const names = tables.map((t) => t.name);
      expect(names).toContain("manuscripts");
      expect(names).toContain("manuscript_lines");

      const indices = db.query("SELECT name FROM sqlite_master WHERE type='index'").all() as { name: string }[];
      const idxNames = indices.map((i) => i.name);
      expect(idxNames).toContain("idx_lines_ref");
      expect(idxNames).toContain("idx_lines_geom");
    });

    it("When: seeding metadata via seedManuscriptsMetadata, Then: populates 3 codices", () => {
      seedManuscriptsMetadata(db);

      const rows = db.query("SELECT * FROM manuscripts ORDER BY ga_siglum ASC").all() as {
        id: string;
        ga_siglum: string;
        name: string;
      }[];

      expect(rows.length).toBe(3);
      expect(rows[0]?.id).toBe("sinaiticus");
      expect(rows[1]?.id).toBe("alexandrinus");
      expect(rows[2]?.id).toBe("vaticanus");
    });

    it("When: converting line record to DB row via toDbLineRow, Then: returns typed row object", () => {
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
      expect(row.raw_text).toBe("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ");
      expect(row.uncial_clean).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ");
      expect(row.char_count).toBe(14);
      expect(row.is_square_16).toBe(0);
    });

    it("When: batch inserting lines via ingestCodexBatch, Then: persists lines in atomic transaction", () => {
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
          verse: 1,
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

      // Verify queryCodexVerseDb
      const verseResult = queryCodexVerseDb(db, "vaticanus", "JHN", 1, 1);
      expect(verseResult.codexId).toBe("vaticanus");
      expect(verseResult.book).toBe("JHN");
      expect(verseResult.lines.length).toBe(2);
      expect(verseResult.combinedUncial).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ" + "Α".repeat(16));
    });

    it("When: calling insertManuscriptLines adapter, Then: inserts line records cleanly", () => {
      seedManuscriptsMetadata(db);

      const lines: readonly ManuscriptLineRecord[] = [
        {
          codexId: "alexandrinus",
          book: "ROM",
          chapter: 1,
          verse: 1,
          columnNumber: 1,
          lineNumber: 1,
          rawDiplomaticText: "ΠΑΥΛΟΣ ΔΟΥΛΟΣ",
          uncialClean: "ΠΑΥΛΟΣΔΟΥΛΟΣ",
          characterCount: 12
        }
      ];

      insertManuscriptLines(db, lines);
      const res = queryCodexVerseDb(db, "alexandrinus", "ROM", 1, 1);
      expect(res.lines.length).toBe(1);
      expect(res.lines[0]?.book).toBe("ROM");
    });
  });
});
