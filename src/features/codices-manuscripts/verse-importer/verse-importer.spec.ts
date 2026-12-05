/**
 * @file verse-importer.spec.ts
 * @description Empirical Proofs: Outside-In BDD Behavioral Specification for the
 * Verse and Versicle Importer Sub-Function.
 */

import { describe, it, expect } from "bun:test";
import { Schema } from "effect";
import {
  importVerse,
  importVersicle,
  normalizeBookCode,
  parseVerseReference,
} from "./verse-importer.service.ts";
import {
  ImportedVerseSchema,
  ImportVerseOptionsSchema,
} from "./verse-importer.schema.ts";

describe("Verse & Versicle Importer Sub-Function BDD Suite", () => {
  describe("Scenario 1: Codex Sinaiticus Revelation 22:21 Line 2 (The 4x4 Keystone Matrix)", () => {
    it("Given: book 'REV', chapter 22, verse 21, line 2, When: imported, Then: returns 16-character 4x4 matrix uncial", () => {
      const result = importVerse("REV", 22, 21, 2);

      expect(result.codexId).toBe("sinaiticus");
      expect(result.book).toBe("REV");
      expect(result.chapter).toBe(22);
      expect(result.verse).toBe(21);
      expect(result.requestedLine).toBe(2);
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.characterCount).toBe(16);
      expect(result.isSquare16).toBe(true);
      expect(result.isCube27).toBe(false);
      expect(result.geometricFormat).toBe("4x4");
      expect(result.lineCount).toBe(2);
      expect(result.selectedLine).toBeDefined();
      expect(result.selectedLine?.lineNumber).toBe(3290);
    });
  });

  describe("Scenario 2: Codex Sinaiticus Revelation 22:21 Line 1 (The 3x3x3 Cube of Grace)", () => {
    it("Given: book 'REV', chapter 22, verse 21, line 1, When: imported, Then: returns 27-character 3x3x3 cube uncial", () => {
      const result = importVerse("REV", 22, 21, 1);

      expect(result.codexId).toBe("sinaiticus");
      expect(result.book).toBe("REV");
      expect(result.chapter).toBe(22);
      expect(result.verse).toBe(21);
      expect(result.requestedLine).toBe(1);
      expect(result.text).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(result.characterCount).toBe(27);
      expect(result.isSquare16).toBe(false);
      expect(result.isCube27).toBe(true);
      expect(result.geometricFormat).toBe("3x3x3");
      expect(result.selectedLine?.lineNumber).toBe(3289);
    });
  });

  describe("Scenario 3: Full Versicle Import (All Lines Combined)", () => {
    it("Given: book 'REV', chapter 22, verse 21 with NO line specified, When: imported, Then: returns combined uncial across both lines", () => {
      const result = importVerse("REV", 22, 21);

      expect(result.requestedLine).toBeUndefined();
      expect(result.selectedLine).toBeUndefined();
      expect(result.lineCount).toBe(2);
      expect(result.combinedUncial).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.text).toBe(result.combinedUncial);
      expect(result.characterCount).toBe(43);
      expect(result.lines.length).toBe(2);
    });
  });

  describe("Scenario 4: Flexible Invocation Ergonomics", () => {
    it("When: passing parameter record with line, Then: resolves identically", () => {
      const result = importVerse({
        book: "Revelation",
        chapter: 22,
        verse: 21,
        line: 2,
        codexId: "sinaiticus",
      });

      expect(result.book).toBe("REV");
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.isSquare16).toBe(true);
    });

    it("When: passing composite versicle string '22:21', Then: parses chapter and verse", () => {
      const result = importVerse("REV", "22:21", 2);

      expect(result.chapter).toBe(22);
      expect(result.verse).toBe(21);
      expect(result.requestedLine).toBe(2);
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });

    it("When: passing single reference string 'REV 22:21', Then: parses reference and line", () => {
      const result = importVerse("REV 22:21", 1);

      expect(result.book).toBe("REV");
      expect(result.chapter).toBe(22);
      expect(result.verse).toBe(21);
      expect(result.requestedLine).toBe(1);
      expect(result.text).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
    });

    it("When: using importVersicle alias, Then: functions identically", () => {
      const result = importVersicle("REV", 22, 21, 2);
      expect(result.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.isSquare16).toBe(true);
    });
  });

  describe("Scenario 5: Book Normalization & Reference Parsing", () => {
    it("When: normalizing various book representations, Then: maps to canonical 3-letter codes", () => {
      expect(normalizeBookCode("Revelation")).toBe("REV");
      expect(normalizeBookCode("rev")).toBe("REV");
      expect(normalizeBookCode("John")).toBe("JHN");
      expect(normalizeBookCode("Romans")).toBe("ROM");
      expect(normalizeBookCode("Matthew")).toBe("MAT");
    });

    it("When: parsing reference strings, Then: extracts components with defaults", () => {
      const ref = parseVerseReference("JHN 1:1");
      expect(ref.book).toBe("JHN");
      expect(ref.chapter).toBe(1);
      expect(ref.verse).toBe(1);
      expect(ref.codexId).toBe("sinaiticus");
    });
  });

  describe("Scenario 6: Other Canonical Sinaiticus Matrix Lines", () => {
    it("When: importing Revelation 1:19 line 2 (line 136), Then: extracts 16-character matrix starting with META", () => {
      const result = importVerse("REV", 1, 19, 2);
      expect(result.text).toBe("ΜΕΤΑΤΑΥΤΑΤΟΜΥΣΤΗ");
      expect(result.characterCount).toBe(16);
      expect(result.isSquare16).toBe(true);
    });

    it("When: importing Revelation 4:1 line 1 (line 518), Then: extracts 16-character matrix starting with META", () => {
      const result = importVerse("REV", 4, 1, 1);
      expect(result.text).toBe("ΜΕΤΑΤΑΥΤΑΙΔΟΝΚΑΙ");
      expect(result.characterCount).toBe(16);
      expect(result.isSquare16).toBe(true);
    });

    it("When: importing Revelation 21:3 line 1 (line 2960), Then: extracts 16-character matrix starting with META", () => {
      const result = importVerse("REV", 21, 3, 1);
      expect(result.text).toBe("ΜΕΤΑΥΤΩΝΚΑΙΑΥΤΟΙ");
      expect(result.characterCount).toBe(16);
      expect(result.isSquare16).toBe(true);
    });

    it("When: importing John 1:1 from Codex Vaticanus, Then: extracts Vaticanus line", () => {
      const result = importVerse({
        book: "JHN",
        chapter: 1,
        verse: 1,
        codexId: "vaticanus",
      });
      expect(result.codexId).toBe("vaticanus");
      expect(result.book).toBe("JHN");
      expect(result.text).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ");
    });
  });

  describe("Scenario 7: Error Boundary & Out-of-Range Handling", () => {
    it("When: requesting line 5 for a verse with only 2 lines, Then: throws RangeError", () => {
      expect(() => importVerse("REV", 22, 21, 5)).toThrow(RangeError);
    });

    it("When: requesting line 0, Then: throws RangeError", () => {
      expect(() => importVerse("REV", 22, 21, 0)).toThrow(RangeError);
    });

    it("When: requesting unknown verse, Then: throws descriptive Error", () => {
      expect(() => importVerse("REV", 99, 99)).toThrow(Error);
    });
  });

  describe("Scenario 8: Effect Schema Validation & DevEx Protocol", () => {
    it("When: validating output against ImportedVerseSchema, Then: decodes cleanly", () => {
      const result = importVerse("REV", 22, 21, 2);
      const json = result.toJSON();

      const decoded = Schema.decodeUnknownSync(ImportedVerseSchema)(json);
      expect(decoded.book).toBe("REV");
      expect(decoded.characterCount).toBe(16);
      expect(decoded.isSquare16).toBe(true);
    });

    it("When: calling toString(), Then: formats descriptive diagnostic line", () => {
      const result = importVerse("REV", 22, 21, 2);
      const str = result.toString();

      expect(str).toContain("SINAITICUS");
      expect(str).toContain("REV 22:21 Line 2");
      expect(str).toContain("[4x4]");
      expect(str).toContain("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });
  });
});
