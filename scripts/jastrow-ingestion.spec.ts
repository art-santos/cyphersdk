import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { Schema } from "effect";
import {
  safeMod22,
  getHebrewLetterOrdinal,
  isSecondHalfLetter,
  isSecondHalfLemma,
  cleanJastrowDefinition,
  parseJastrowLine,
  parseJastrowLines,
  partitionJastrowEntries,
  createJastrowSummary,
  toDatabaseEntry,
  ingestJastrowBatch,
  FIRST_HALF_LETTERS,
  SECOND_HALF_LETTERS,
  HEBREW_ALPHABET_22
} from "./jastrow-ingestion.service.ts";
import {
  JastrowRawEntrySchema,
  JastrowParsedEntrySchema,
  JastrowOptionsSchema
} from "./jastrow-ingestion.schema.ts";
import type {
  JastrowRawEntry,
  JastrowParsedEntry,
  JastrowIngestionSummary
} from "./jastrow-ingestion.models.ts";

describe("TB-160: Jastrow Part 2 Ingestion & Second-Half Alphabet Population (Nun to Tav)", () => {
  describe("Given: Ring Z/22Z Alphabet Invariants and Second-Half Partitioning", () => {
    it("When: testing Hebrew alphabet consonant ordering, Then: divides into 13 first-half and 9 second-half letters", () => {
      expect(HEBREW_ALPHABET_22.length).toBe(22);
      expect(FIRST_HALF_LETTERS.length).toBe(13);
      expect(SECOND_HALF_LETTERS.length).toBe(9);
      expect([...FIRST_HALF_LETTERS, ...SECOND_HALF_LETTERS]).toEqual([...HEBREW_ALPHABET_22]);
    });

    it("When: querying ordinals for first-half letters (Alef to Mem), Then: assigns residues 0 to 12 and isSecondHalfLetter is false", () => {
      FIRST_HALF_LETTERS.forEach((ch, idx) => {
        const ord = getHebrewLetterOrdinal(ch);
        expect(ord).toBe(idx);
        expect(isSecondHalfLetter(ch)).toBe(false);
      });
    });

    it("When: querying ordinals for second-half letters (Nun to Tav), Then: assigns residues 13 to 21 and isSecondHalfLetter is true", () => {
      SECOND_HALF_LETTERS.forEach((ch, idx) => {
        const ord = getHebrewLetterOrdinal(ch);
        expect(ord).toBe(13 + idx);
        expect(isSecondHalfLetter(ch)).toBe(true);
      });
    });

    it("When: querying final letters (sofit forms), Then: correctly maps to canonical consonant and preserves partition", () => {
      // Final Kaf -> Kaf (10, first half)
      expect(getHebrewLetterOrdinal("ך")).toBe(10);
      expect(isSecondHalfLetter("ך")).toBe(false);

      // Final Mem -> Mem (12, first half)
      expect(getHebrewLetterOrdinal("ם")).toBe(12);
      expect(isSecondHalfLetter("ם")).toBe(false);

      // Final Nun -> Nun (13, second half)
      expect(getHebrewLetterOrdinal("ן")).toBe(13);
      expect(isSecondHalfLetter("ן")).toBe(true);

      // Final Pe -> Pe (16, second half)
      expect(getHebrewLetterOrdinal("ף")).toBe(16);
      expect(isSecondHalfLetter("ף")).toBe(true);

      // Final Tsadi -> Tsadi (17, second half)
      expect(getHebrewLetterOrdinal("ץ")).toBe(17);
      expect(isSecondHalfLetter("ץ")).toBe(true);
    });

    it("When: testing negative modulo bounds, zero cases, and Euclidean ring reductions, Then: preserves Ring Z/22Z invariants", () => {
      // Zero cases
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(44)).toBe(0);

      // Positive reductions
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(23)).toBe(1);

      // Negative reductions (Euclidean)
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-2)).toBe(20);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-43)).toBe(1);

      // Alphabet ring sum invariant: sum(0..21) = 231; 231 % 22 = 11
      const sumOrdinals = HEBREW_ALPHABET_22.reduce((acc, ch) => acc + getHebrewLetterOrdinal(ch), 0);
      expect(sumOrdinals).toBe(231);
      expect(safeMod22(sumOrdinals)).toBe(11);
    });

    it("When: inspecting lemma starting letters via isSecondHalfLemma, Then: identifies Nun to Tav roots", () => {
      // Nun to Tav examples (Second half)
      expect(isSecondHalfLemma("נַעַר")).toBe(true);
      expect(isSecondHalfLemma("סוּס")).toBe(true);
      expect(isSecondHalfLemma("עוֹלָם")).toBe(true);
      expect(isSecondHalfLemma("פָּנִים")).toBe(true);
      expect(isSecondHalfLemma("צֶדֶק")).toBe(true);
      expect(isSecondHalfLemma("קוֹל")).toBe(true);
      expect(isSecondHalfLemma("רֹאשׁ")).toBe(true);
      expect(isSecondHalfLemma("שָׁלוֹם")).toBe(true);
      expect(isSecondHalfLemma("תּוֹרָה")).toBe(true);

      // Alef to Mem examples (First half)
      expect(isSecondHalfLemma("אָב")).toBe(false);
      expect(isSecondHalfLemma("בַּיִת")).toBe(false);
      expect(isSecondHalfLemma("גָּמָל")).toBe(false);
      expect(isSecondHalfLemma("מֶלֶךְ")).toBe(false);

      // Empty or non-Hebrew
      expect(isSecondHalfLemma("")).toBe(false);
      expect(isSecondHalfLemma("abc")).toBe(false);
    });
  });

  describe("Given: Raw Jastrow JSON Line Parsing and HTML Sanitization", () => {
    it("When: cleaning HTML tags and whitespace in definitions, Then: returns clean textual definitions", () => {
      const rawHtml = "<i>m.</i> <b>1)</b> a boy, youth. <i>Pl.</i> <a href='#'>נְעָרִים</a>.";
      const cleaned = cleanJastrowDefinition(rawHtml);
      expect(cleaned).toBe("m. 1) a boy, youth. Pl. נְעָרִים.");
      expect(cleaned).not.toContain("<i>");
      expect(cleaned).not.toContain("<a");

      const senseArray = [{ d: "first sense" }, { d: "second sense" }];
      expect(cleanJastrowDefinition(senseArray)).toBe("first sense; second sense");
      expect(cleanJastrowDefinition(undefined)).toBe("");
    });

    it("When: parsing a valid Jastrow Part 2 JSONL line (Nun entry), Then: extracts parsed entry with full metadata", () => {
      const nunLine = JSON.stringify({
        id: "24501",
        hw: "נַעַר",
        c: {
          s: [{ d: "boy, youth, servant" }]
        }
      });

      const parsed = parseJastrowLine(nunLine);
      expect(parsed).not.toBeNull();
      if (!parsed) return;

      expect(parsed.id).toBe("24501");
      expect(parsed.hw).toBe("נַעַר");
      expect(parsed.lemma).toBe("נער");
      expect(parsed.definition).toBe("boy, youth, servant");
      // נ = 50, ע = 70, ר = 200 => 320
      expect(parsed.gematria).toBe(320);
      expect(parsed.ringOrdinal).toBe(safeMod22(320)); // 320 % 22 = 12
      expect(parsed.isSecondHalf).toBe(true);
      expect(parsed.initialConsonant).toBe("נ");
      expect(parsed.initialOrdinal).toBe(13);
    });

    it("When: parsing a valid Jastrow Part 2 JSONL line (Tav entry), Then: extracts parsed entry with Tav metadata", () => {
      const tavLine = JSON.stringify({
        id: "31890",
        hw: "תּוֹרָה",
        c: {
          s: [{ d: "law, instruction, doctrine" }]
        }
      });

      const parsed = parseJastrowLine(tavLine);
      expect(parsed).not.toBeNull();
      if (!parsed) return;

      expect(parsed.id).toBe("31890");
      expect(parsed.lemma).toBe("תורה");
      // ת = 400, ו = 6, ר = 200, ה = 5 => 611
      expect(parsed.gematria).toBe(611);
      expect(parsed.ringOrdinal).toBe(safeMod22(611)); // 611 % 22 = 17
      expect(parsed.isSecondHalf).toBe(true);
      expect(parsed.initialConsonant).toBe("ת");
      expect(parsed.initialOrdinal).toBe(21);
    });

    it("When: encountering invalid JSON or empty lines, Then: safely returns null without throwing", () => {
      expect(parseJastrowLine("")).toBeNull();
      expect(parseJastrowLine("   ")).toBeNull();
      expect(parseJastrowLine("invalid json { [")).toBeNull();
      expect(parseJastrowLine(JSON.stringify({ noHw: true }))).toBeNull();
      expect(parseJastrowLine(JSON.stringify({ hw: "" }))).toBeNull();
    });

    it("When: parsing multiple lines via parseJastrowLines, Then: parses valid entries and ignores blank lines", () => {
      const content = [
        JSON.stringify({ id: "1", hw: "אָב", c: { s: [{ d: "father" }] } }),
        "",
        JSON.stringify({ id: "2", hw: "סוּס", c: { s: [{ d: "horse" }] } }),
        "   ",
        JSON.stringify({ id: "3", hw: "תָּמָר", c: { s: [{ d: "palm tree" }] } })
      ].join("\n");

      const entries = parseJastrowLines(content);
      expect(entries.length).toBe(3);
      expect(entries[0]?.lemma).toBe("אב");
      expect(entries[0]?.isSecondHalf).toBe(false);
      expect(entries[1]?.lemma).toBe("סוס");
      expect(entries[1]?.isSecondHalf).toBe(true);
      expect(entries[2]?.lemma).toBe("תמר");
      expect(entries[2]?.isSecondHalf).toBe(true);
    });
  });

  describe("Given: Effect Schema Validation Propositions", () => {
    it("When: validating raw Jastrow object through JastrowRawEntrySchema, Then: succeeds for valid and fails for invalid", () => {
      const valid = {
        id: "100",
        hw: "נֵר",
        c: { s: [{ d: "lamp, candle" }] }
      };
      const decoded = Schema.decodeUnknownSync(JastrowRawEntrySchema)(valid);
      expect(decoded.id).toBe("100");
      expect(decoded.hw).toBe("נֵר");

      const invalid = { id: 123 }; // missing hw
      expect(() => Schema.decodeUnknownSync(JastrowRawEntrySchema)(invalid)).toThrow();
    });

    it("When: validating parsed entry through JastrowParsedEntrySchema, Then: validates typed structure", () => {
      const parsed: JastrowParsedEntry = {
        id: "24501",
        hw: "נַעַר",
        lemma: "נער",
        definition: "boy, youth",
        gematria: 320,
        ringOrdinal: 12,
        isSecondHalf: true,
        initialConsonant: "נ",
        initialOrdinal: 13
      };

      const decoded = Schema.decodeUnknownSync(JastrowParsedEntrySchema)(parsed);
      expect(decoded.lemma).toBe("נער");
      expect(decoded.isSecondHalf).toBe(true);
      expect(decoded.initialOrdinal).toBe(13);
    });

    it("When: validating options schema through JastrowOptionsSchema, Then: applies optional defaults", () => {
      const opts = { deduplicate: true, partitionSecondHalf: true };
      const decoded = Schema.decodeUnknownSync(JastrowOptionsSchema)(opts);
      expect(decoded.deduplicate).toBe(true);
      expect(decoded.partitionSecondHalf).toBe(true);
    });
  });

  describe("Given: Partitioning and Ingestion Aggregation", () => {
    const sampleEntries: readonly JastrowParsedEntry[] = [
      {
        id: "1",
        hw: "אָב",
        lemma: "אב",
        definition: "father",
        gematria: 3,
        ringOrdinal: 3,
        isSecondHalf: false,
        initialConsonant: "א",
        initialOrdinal: 0
      },
      {
        id: "2",
        hw: "מֶלֶךְ",
        lemma: "מלך",
        definition: "king",
        gematria: 90,
        ringOrdinal: 2,
        isSecondHalf: false,
        initialConsonant: "מ",
        initialOrdinal: 12
      },
      {
        id: "3",
        hw: "נֵר",
        lemma: "נר",
        definition: "candle",
        gematria: 250,
        ringOrdinal: 8,
        isSecondHalf: true,
        initialConsonant: "נ",
        initialOrdinal: 13
      },
      {
        id: "4",
        hw: "שָׁלוֹם",
        lemma: "שלום",
        definition: "peace",
        gematria: 376,
        ringOrdinal: 2,
        isSecondHalf: true,
        initialConsonant: "ש",
        initialOrdinal: 20
      },
      {
        id: "5",
        hw: "תּוֹרָה",
        lemma: "תורה",
        definition: "law",
        gematria: 611,
        ringOrdinal: 17,
        isSecondHalf: true,
        initialConsonant: "ת",
        initialOrdinal: 21
      }
    ];

    it("When: partitioning mixed entries via partitionJastrowEntries, Then: correctly segments Part 1 and Part 2", () => {
      const partitioned = partitionJastrowEntries(sampleEntries);
      expect(partitioned.totalCount).toBe(5);
      expect(partitioned.part1Count).toBe(2);
      expect(partitioned.part2Count).toBe(3);

      expect(partitioned.part1FirstHalf.map((e) => e.initialConsonant)).toEqual(["א", "מ"]);
      expect(partitioned.part2SecondHalf.map((e) => e.initialConsonant)).toEqual(["נ", "ש", "ת"]);
    });

    it("When: generating DevEx inspection summary via createJastrowSummary, Then: provides toString, toJSON, and toDebugTable", () => {
      const summary: JastrowIngestionSummary = createJastrowSummary(sampleEntries);

      expect(summary.totalProcessed).toBe(5);
      expect(summary.part1Count).toBe(2);
      expect(summary.part2Count).toBe(3);

      // .toString()
      const str = summary.toString();
      expect(str).toContain("JASTROW INGESTION SUMMARY");
      expect(str).toContain("Total Processed: 5");
      expect(str).toContain("Part 2 (Nun to Tav): 3");

      // .toJSON()
      const json = summary.toJSON();
      expect(json.totalProcessed).toBe(5);
      expect(json.part2Count).toBe(3);
      expect(json.letterDistribution).toBeDefined();

      // .toDebugTable()
      const table = summary.toDebugTable();
      expect(table).toContain("LETTER");
      expect(table).toContain("COUNT");
      expect(table).toContain("ORDINAL");
      expect(table).toContain("PART");
    });
  });

  describe("Given: Database Mapping and Batch Ingestion (Pure & Deterministic)", () => {
    let db: Database;

    beforeEach(() => {
      db = new Database(":memory:");
      db.run(`
        CREATE TABLE entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          strong_number TEXT,
          language TEXT NOT NULL,
          source TEXT NOT NULL,
          period TEXT,
          authors TEXT,
          lemma TEXT NOT NULL,
          lemma_normalized TEXT NOT NULL,
          transliteration TEXT,
          transliteration_normalized TEXT,
          pronunciation TEXT,
          part_of_speech TEXT,
          definition TEXT NOT NULL,
          kjv_translations TEXT,
          root TEXT,
          gematria_value INTEGER
        );
      `);
    });

    afterEach(() => {
      db.close();
    });

    it("When: transforming parsed entry to database row via toDatabaseEntry, Then: formats valid SQLite row", () => {
      const parsed: JastrowParsedEntry = {
        id: "24501",
        hw: "נַעַר",
        lemma: "נער",
        definition: "boy, youth",
        gematria: 320,
        ringOrdinal: 12,
        isSecondHalf: true,
        initialConsonant: "נ",
        initialOrdinal: 13
      };

      const row = toDatabaseEntry(parsed, 2);
      expect(row.strong_number).toBe("JAS2_24501");
      expect(row.language).toBe("aramaic");
      expect(row.source).toBe("jastrow");
      expect(row.lemma).toBe("נַעַר");
      expect(row.lemma_normalized).toBe("נער");
      expect(row.definition).toBe("boy, youth");
      expect(row.gematria_value).toBe(320);
    });

    it("When: inserting batch of Part 2 entries via ingestJastrowBatch, Then: persists all rows to SQLite", () => {
      const entries: readonly JastrowParsedEntry[] = [
        {
          id: "24501",
          hw: "נַעַר",
          lemma: "נער",
          definition: "boy, youth",
          gematria: 320,
          ringOrdinal: 12,
          isSecondHalf: true,
          initialConsonant: "נ",
          initialOrdinal: 13
        },
        {
          id: "31890",
          hw: "תּוֹרָה",
          lemma: "תורה",
          definition: "law, instruction",
          gematria: 611,
          ringOrdinal: 17,
          isSecondHalf: true,
          initialConsonant: "ת",
          initialOrdinal: 21
        }
      ];

      const inserted = ingestJastrowBatch(db, entries, 2);
      expect(inserted).toBe(2);

      const rows = db.query("SELECT * FROM entries WHERE source = 'jastrow'").all() as {
        strong_number: string;
        lemma_normalized: string;
        gematria_value: number;
      }[];

      expect(rows.length).toBe(2);
      expect(rows[0]?.strong_number).toBe("JAS2_24501");
      expect(rows[0]?.lemma_normalized).toBe("נער");
      expect(rows[0]?.gematria_value).toBe(320);

      expect(rows[1]?.strong_number).toBe("JAS2_31890");
      expect(rows[1]?.lemma_normalized).toBe("תורה");
      expect(rows[1]?.gematria_value).toBe(611);
    });

    it("When: empty entry array provided to ingestJastrowBatch, Then: returns 0 without inserting rows", () => {
      const inserted = ingestJastrowBatch(db, [], 2);
      expect(inserted).toBe(0);

      const count = (db.query("SELECT COUNT(*) as c FROM entries").get() as { c: number }).c;
      expect(count).toBe(0);
    });
  });
});
