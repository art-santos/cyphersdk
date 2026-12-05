/**
 * @file lexicon.spec.ts
 * @description Outside-In BDD Empirical Proofs for TB-161: Unified Semitic Consonantal
 * SQLite Schema (language IN ('hebrew', 'aramaic')).
 */

import { describe, expect, it } from "bun:test";
import { Database } from "bun:sqlite";
import { Schema } from "effect";
import {
  safeMod22,
  normalizeSemiticConsonants,
  calculateSemiticGematria,
  getConsonantOrdinal,
  getOrdinalConsonant,
  buildUnifiedSemiticQuery,
  getUnifiedSemiticSchemaDDL,
  createSemiticSummary,
  SEMITIC_CONSONANTS,
} from "./lexicon.service.ts";
import { createSemiticLexiconRepo } from "./lexicon.repo.ts";
import {
  SemiticConsonantalEntrySchema,
  SemiticQueryFilterSchema,
  ConsonantOrdinalSchema,
  RingZ22ZResidueSchema,
} from "./lexicon.schema.ts";
import type { SemiticConsonantalEntry, SemiticQueryFilter } from "./lexicon.models.ts";

describe("TB-161: Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic'))", () => {
  describe("Scenario 1: Ring Z/22Z Euclidean Modulo Invariant Proofs", () => {
    it("should reduce positive, zero, and negative values to non-negative residues in [0, 21]", () => {
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-21)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-5)).toBe(17);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-45)).toBe(21);
      expect(safeMod22(0)).toBe(0);
      for (let i = 0; i < 22; i++) expect(safeMod22(i)).toBe(i);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(43)).toBe(21);
      expect(safeMod22(44)).toBe(0);
    });

    it("should conserve additive and modular identity in Ring Z/22Z", () => {
      for (let a = -30; a <= 30; a++) {
        const resA = safeMod22(a);
        expect(resA).toBeGreaterThanOrEqual(0);
        expect(resA).toBeLessThan(22);
        expect(safeMod22(a + 22)).toBe(resA);
      }
    });
  });

  describe("Scenario 2: Semitic Consonants, Ordinals & Gematria", () => {
    it("should map 22 Semitic consonants to unique ordinals 0..21 in canonical order", () => {
      expect(SEMITIC_CONSONANTS.length).toBe(22);
      expect(SEMITIC_CONSONANTS[0]?.symbol).toBe("א");
      expect(SEMITIC_CONSONANTS[0]?.ordinal).toBe(0);
      expect(SEMITIC_CONSONANTS[21]?.symbol).toBe("ת");
      expect(SEMITIC_CONSONANTS[21]?.ordinal).toBe(21);

      expect(getConsonantOrdinal("א")).toBe(0);
      expect(getConsonantOrdinal("ב")).toBe(1);
      expect(getConsonantOrdinal("ת")).toBe(21);
      expect(getOrdinalConsonant(0)).toBe("א");
      expect(getOrdinalConsonant(21)).toBe("ת");
    });

    it("should normalize Sofit / final forms to primary consonantal ordinals", () => {
      expect(getConsonantOrdinal("ך")).toBe(10);
      expect(getConsonantOrdinal("כ")).toBe(10);
      expect(getConsonantOrdinal("ם")).toBe(12);
      expect(getConsonantOrdinal("מ")).toBe(12);
      expect(getConsonantOrdinal("ן")).toBe(13);
      expect(getConsonantOrdinal("נ")).toBe(13);
      expect(getConsonantOrdinal("ף")).toBe(16);
      expect(getConsonantOrdinal("פ")).toBe(16);
      expect(getConsonantOrdinal("ץ")).toBe(17);
      expect(getConsonantOrdinal("צ")).toBe(17);
    });

    it("should compute exact traditional gematria for Hebrew and Aramaic lemmas", () => {
      expect(calculateSemiticGematria("אור")).toBe(207);
      expect(calculateSemiticGematria("שלום")).toBe(376);
      expect(calculateSemiticGematria("שלם")).toBe(370);
      expect(calculateSemiticGematria("מלכא")).toBe(91);
      expect(calculateSemiticGematria("ברא")).toBe(203);
    });
  });

  describe("Scenario 3: Consonantal Normalization & Diacritic Stripping", () => {
    it("should strip Hebrew/Aramaic niqqud vowel points and cantillation marks", () => {
      expect(normalizeSemiticConsonants("בְּרֵאשִׁ֖ית")).toBe("בראשית");
      expect(normalizeSemiticConsonants("שְׁלָם")).toBe("שלם");
      expect(normalizeSemiticConsonants("מַלְכָּא")).toBe("מלכא");
    });

    it("should normalize final letters to standard base forms when option requested", () => {
      expect(normalizeSemiticConsonants("שלום", { normalizeSofit: true })).toBe("שלומ");
      expect(normalizeSemiticConsonants("שלום", { normalizeSofit: false })).toBe("שלום");
      expect(normalizeSemiticConsonants("ארץ", { normalizeSofit: false })).toBe("ארץ");
    });

    it("should handle empty or whitespace strings gracefully", () => {
      expect(normalizeSemiticConsonants("")).toBe("");
      expect(normalizeSemiticConsonants("   ")).toBe("");
      expect(normalizeSemiticConsonants("\t\n")).toBe("");
    });
  });

  describe("Scenario 4: SQLite Schema DDL & Unified Semitic View Integrity", () => {
    it("should export valid SQLite DDL defining the semitic entries table, indexes, and unified view", () => {
      const ddl = getUnifiedSemiticSchemaDDL();
      expect(ddl.tables.length).toBeGreaterThanOrEqual(1);
      expect(ddl.tables[0]).toContain("CREATE TABLE IF NOT EXISTS entries");
      expect(ddl.tables[0]).toContain("language TEXT NOT NULL");
      expect(ddl.tables[0]).toContain("lemma_normalized TEXT NOT NULL");
      expect(ddl.tables[0]).toContain("gematria_value INTEGER");
      expect(ddl.tables[0]).toContain("ring_ordinal INTEGER");

      const indexSql = ddl.indexes.join(";\n");
      expect(indexSql).toContain("idx_semitic_lang_normalized");
      expect(indexSql).toContain("idx_semitic_gematria");
      expect(indexSql).toContain("idx_semitic_ring_ordinal");

      expect(ddl.view).toContain("CREATE VIEW IF NOT EXISTS unified_semitic_entries");
      expect(ddl.view).toContain("language IN ('hebrew', 'aramaic')");
    });
  });

  describe("Scenario 5: SQL Query Generation with `language IN ('hebrew', 'aramaic')`", () => {
    it("should generate WHERE clause with `language IN ('hebrew', 'aramaic')` by default", () => {
      const { sql, params } = buildUnifiedSemiticQuery({});
      expect(sql).toContain("language IN ('hebrew', 'aramaic')");
      expect(params).toBeDefined();
    });

    it("should constrain to specific language when explicitly requested", () => {
      const hebrewQuery = buildUnifiedSemiticQuery({ language: "hebrew" });
      expect(hebrewQuery.sql).toContain("language = $language");
      expect(hebrewQuery.params.$language).toBe("hebrew");

      const aramaicQuery = buildUnifiedSemiticQuery({ language: "aramaic" });
      expect(aramaicQuery.sql).toContain("language = $language");
      expect(aramaicQuery.params.$language).toBe("aramaic");
    });

    it("should correctly parameterize exact lemma, startsWith, endsWith, and gematria filters", () => {
      const { sql, params } = buildUnifiedSemiticQuery({
        exactLemma: "שלם",
        startsWith: "ש",
        endsWith: "ם",
        gematria: 370,
        ringOrdinal: 20,
        limit: 50,
        offset: 10,
      });

      expect(sql).toContain("language IN ('hebrew', 'aramaic')");
      expect(sql).toContain("lemma_normalized = $exactLemma");
      expect(params.$exactLemma).toBe("שלם");
      expect(sql).toContain("lemma_normalized LIKE $startsWith");
      expect(params.$startsWith).toBe("ש%");
      expect(sql).toContain("lemma_normalized LIKE $endsWith");
      expect(params.$endsWith).toBe("%ם");
      expect(sql).toContain("gematria_value = $gematria");
      expect(params.$gematria).toBe(370);
      expect(sql).toContain("ring_ordinal = $ringOrdinal");
      expect(params.$ringOrdinal).toBe(20);
      expect(sql).toContain("LIMIT $limit OFFSET $offset");
      expect(params.$limit).toBe(50);
      expect(params.$offset).toBe(10);
    });
  });

  describe("Scenario 6: SQLite In-Memory Database Repository Operations", () => {
    it("should bootstrap schema, insert Hebrew and Aramaic entries, and query unified Semitic lemmas", () => {
      const db = new Database(":memory:");
      const repo = createSemiticLexiconRepo(db);
      repo.initializeSchema();

      const sampleEntries: readonly SemiticConsonantalEntry[] = [
        {
          id: 1, strongNumber: "H7965", language: "hebrew", source: "strongs",
          period: "biblical", authors: null, lemma: "שָׁלוֹם", lemmaNormalized: "שלום",
          definition: "peace, wholeness", root: "שלם", gematriaValue: 376, ringOrdinal: 20,
        },
        {
          id: 2, strongNumber: "H8001", language: "aramaic", source: "jastrow",
          period: "talmudic", authors: null, lemma: "שְׁלָם", lemmaNormalized: "שלם",
          definition: "peace in Aramaic", root: "שלם", gematriaValue: 370, ringOrdinal: 20,
        },
        {
          id: 3, strongNumber: "H4430", language: "aramaic", source: "jastrow",
          period: "talmudic", authors: null, lemma: "מַלְכָּא", lemmaNormalized: "מלכא",
          definition: "king", root: "מלך", gematriaValue: 91, ringOrdinal: 12,
        },
        {
          id: 4, strongNumber: "H1254", language: "hebrew", source: "strongs",
          period: "biblical", authors: null, lemma: "בָּרָא", lemmaNormalized: "ברא",
          definition: "to create", root: "ברא", gematriaValue: 203, ringOrdinal: 1,
        },
      ];

      expect(repo.insertBatch(sampleEntries)).toBe(4);

      // Insert non-Semitic entry (Greek) to ensure exclusion
      db.run(`
        INSERT INTO entries (id, strong_number, language, source, period, authors, lemma, lemma_normalized, definition)
        VALUES (5, 'G3056', 'greek', 'middle-liddell', 'classical', NULL, 'λόγος', 'λογος', 'word')
      `);

      const totalRaw = db.query("SELECT COUNT(*) as c FROM entries").get() as { c: number };
      expect(totalRaw.c).toBe(5);

      const semiticEntries = repo.querySemitic({});
      expect(semiticEntries.length).toBe(4);
      expect(semiticEntries.every((e) => e.language === "hebrew" || e.language === "aramaic")).toBe(true);
      expect(semiticEntries.some((e) => e.language === "hebrew")).toBe(true);
      expect(semiticEntries.some((e) => e.language === "aramaic")).toBe(true);

      expect(repo.countSemitic()).toBe(4);
      expect(repo.querySemitic({ contains: "ל" }).length).toBe(3);

      const shlamMatch = repo.findExact("שלם");
      expect(shlamMatch.length).toBe(1);
      expect(shlamMatch[0]?.language).toBe("aramaic");
      expect(shlamMatch[0]?.lemmaNormalized).toBe("שלם");

      const shinEntries = repo.querySemitic({ ringOrdinal: 20 });
      expect(shinEntries.length).toBe(2);
      const langs = shinEntries.map((e) => e.language);
      expect(langs).toContain("hebrew");
      expect(langs).toContain("aramaic");

      const gematria203 = repo.querySemitic({ gematria: 203 });
      expect(gematria203.length).toBe(1);
      expect(gematria203[0]?.lemmaNormalized).toBe("ברא");

      db.close();
    });
  });

  describe("Scenario 7: DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable())", () => {
    it("should format rich DevEx summaries across Hebrew and Aramaic query results", () => {
      const mockEntries: readonly SemiticConsonantalEntry[] = [
        {
          id: 1, strongNumber: "H7965", language: "hebrew", source: "strongs",
          lemma: "שָׁלוֹם", lemmaNormalized: "שלום", definition: "peace",
          gematriaValue: 376, ringOrdinal: 20,
        },
        {
          id: 2, strongNumber: "H8001", language: "aramaic", source: "jastrow",
          lemma: "שְׁלָם", lemmaNormalized: "שלם", definition: "peace in Aramaic",
          gematriaValue: 370, ringOrdinal: 20,
        },
      ];

      const summary = createSemiticSummary(mockEntries, { startsWith: "ש" });

      const text = summary.toString();
      expect(text).toContain("Unified Semitic Query Summary");
      expect(text).toContain("Total Matches: 2");
      expect(text).toContain("Hebrew: 1");
      expect(text).toContain("Aramaic: 1");

      const json = summary.toJSON();
      expect(json.totalMatches).toBe(2);
      expect(json.hebrewCount).toBe(1);
      expect(json.aramaicCount).toBe(1);
      expect(Array.isArray(json.entries)).toBe(true);

      const table = summary.toDebugTable();
      expect(table).toContain("┌");
      expect(table).toContain("שלום");
      expect(table).toContain("שלם");
      expect(table).toContain("hebrew");
      expect(table).toContain("aramaic");
    });
  });

  describe("Scenario 8: Effect Schema Boundary Validation", () => {
    it("should accept valid Semitic consonantal entries and reject invalid languages", () => {
      const validHebrew = {
        id: 1, language: "hebrew", source: "strongs",
        lemma: "שלום", lemmaNormalized: "שלום", definition: "peace",
        gematriaValue: 376, ringOrdinal: 20,
      };
      const validAramaic = {
        id: 2, language: "aramaic", source: "jastrow",
        lemma: "שלם", lemmaNormalized: "שלם", definition: "peace",
        gematriaValue: 370, ringOrdinal: 20,
      };

      expect(Schema.is(SemiticConsonantalEntrySchema)(validHebrew)).toBe(true);
      expect(Schema.is(SemiticConsonantalEntrySchema)(validAramaic)).toBe(true);

      const invalidGreek = {
        id: 3, language: "greek", source: "middle-liddell",
        lemma: "λογος", lemmaNormalized: "λογος", definition: "word",
      };
      expect(Schema.is(SemiticConsonantalEntrySchema)(invalidGreek)).toBe(false);
    });

    it("should validate query filters with optional fields", () => {
      const validFilter: SemiticQueryFilter = {
        language: "all",
        startsWith: "ש",
        gematria: 376,
        limit: 10,
      };
      expect(Schema.is(SemiticQueryFilterSchema)(validFilter)).toBe(true);

      const invalidFilter = { language: "latin" };
      expect(Schema.is(SemiticQueryFilterSchema)(invalidFilter)).toBe(false);
    });

    it("should enforce ConsonantOrdinalSchema and RingZ22ZResidueSchema in [0, 21]", () => {
      expect(Schema.is(ConsonantOrdinalSchema)(0)).toBe(true);
      expect(Schema.is(ConsonantOrdinalSchema)(21)).toBe(true);
      expect(Schema.is(ConsonantOrdinalSchema)(22)).toBe(false);
      expect(Schema.is(ConsonantOrdinalSchema)(-1)).toBe(false);

      expect(Schema.is(RingZ22ZResidueSchema)(0)).toBe(true);
      expect(Schema.is(RingZ22ZResidueSchema)(21)).toBe(true);
      expect(Schema.is(RingZ22ZResidueSchema)(22)).toBe(false);
    });
  });
});
