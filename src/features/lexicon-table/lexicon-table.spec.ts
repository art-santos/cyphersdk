/**
 * @file lexicon-table.spec.ts
 * @description Outside-In BDD Empirical Proofs for TB-164: Non-Hebrew Speaker
 * Permutation Table Component (ABC ➔ CBA ➔ CAB).
 *
 * Mathematical Invariants:
 * - Euclidean Ring Z/22Z: safeMod22(n) = ((n % 22) + 22) % 22 in [0, 21].
 * - Multi-Permutation Anagram Conservation: sum of letter gematria and mod22 residues
 *   is strictly invariant across all permutations of the same multiset.
 * - Direction Classification: Direct (ABC), Hebrew Reverse (CBA), Anagrams (CAB, BCA, etc.).
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  safeMod22,
  getConsonantDetails,
  transliterateLetters,
  pronounceLetters,
  calculateWordGematria,
  generatePermutationTable,
  classifyReadingDirection,
  getOrderLabel,
  BUILTIN_SEMITIC_LEXICON,
} from "./lexicon-table.service.ts";
import {
  CoordinateTupleSchema,
  ReadingDirectionSchema,
  PermutationTableInputSchema,
  PermutationTableConfigSchema,
} from "./lexicon-table.schema.ts";
import type {
  PermutationTableSummary,
  PermutationTableRow,
  ReadingDirection,
} from "./lexicon-table.models.ts";

describe("TB-164: Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB)", () => {
  describe("Scenario 1: Ring Z/22Z Euclidean Modulo & Invariant Conservation", () => {
    it("Given arbitrary integers When safeMod22 is invoked Then reduces values to [0, 21]", () => {
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(44)).toBe(0);
    });

    it("Given any permuted letter sequence When calculating word gematria Then total sum and mod22 are conserved", () => {
      const original = ["ש", "ל", "ם"];
      const perm1 = ["ם", "ל", "ש"];
      const perm2 = ["ש", "ם", "ל"];
      const origGem = calculateWordGematria(original);
      const perm1Gem = calculateWordGematria(perm1);
      const perm2Gem = calculateWordGematria(perm2);

      expect(origGem).toBe(perm1Gem);
      expect(origGem).toBe(perm2Gem);
      expect(safeMod22(origGem)).toBe(safeMod22(perm1Gem));
      expect(safeMod22(origGem)).toBe(safeMod22(perm2Gem));
    });
  });

  describe("Scenario 2: Canonical Reading Orders (ABC ➔ CBA ➔ CAB)", () => {
    it("Given 3 letters When generating table Then labels ABC as direct, CBA as hebrew_reverse, and CAB as anagram", () => {
      const result = generatePermutationTable({
        letters: ["ש", "ל", "ם"],
      });

      expect(result.totalPermutations).toBe(6);
      expect(result.rows.length).toBe(6);

      const directRow = result.rows.find((r) => r.orderLabel === "ABC");
      expect(directRow).toBeDefined();
      expect(directRow?.direction).toBe("direct");
      expect(directRow?.word).toBe("שלם");

      const revRow = result.rows.find((r) => r.orderLabel === "CBA");
      expect(revRow).toBeDefined();
      expect(revRow?.direction).toBe("hebrew_reverse");
      expect(revRow?.word).toBe("םלש");

      const cabRow = result.rows.find((r) => r.orderLabel === "CAB");
      expect(cabRow).toBeDefined();
      expect(cabRow?.direction).toBe("anagram");
      expect(cabRow?.word).toBe("םשל");

      expect(result.directRow?.word).toBe("שלם");
      expect(result.reverseRow?.word).toBe("םלש");
      expect(result.anagramRows.length).toBe(4);
    });

    it("Given index permutations When classifyReadingDirection is called Then returns correct Direction", () => {
      expect(classifyReadingDirection([0, 1, 2])).toBe("direct");
      expect(classifyReadingDirection([2, 1, 0])).toBe("hebrew_reverse");
      expect(classifyReadingDirection([2, 0, 1])).toBe("anagram");
      expect(classifyReadingDirection([1, 2, 0])).toBe("anagram");
    });

    it("Given numeric index permutations When getOrderLabel is called Then formats alphabetic labels", () => {
      expect(getOrderLabel([0, 1, 2])).toBe("ABC");
      expect(getOrderLabel([2, 1, 0])).toBe("CBA");
      expect(getOrderLabel([2, 0, 1])).toBe("CAB");
      expect(getOrderLabel([1, 0, 2])).toBe("BAC");
    });

    it("Given multiset input with duplicate letters When permuting Then prunes duplicate permutations", () => {
      // 3 items with duplicate: 3! / 2! = 3 unique permutations
      const result = generatePermutationTable({
        letters: ["מ", "מ", "ר"],
      });
      expect(result.totalPermutations).toBe(3);
      const uniqueWords = new Set(result.rows.map((r) => r.word));
      expect(uniqueWords.size).toBe(3);
    });
  });

  describe("Scenario 3: Non-Hebrew Speaker Phonetic Pronunciation & Transliteration", () => {
    it("Given Semitic consonants When querying details Then provides English names, ordinals, and transliterations", () => {
      const alef = getConsonantDetails("א");
      expect(alef.name).toBe("Alef");
      expect(alef.ordinal).toBe(0);
      expect(alef.gematria).toBe(1);
      expect(alef.transliteration).toBe("A");

      const shin = getConsonantDetails("ש");
      expect(shin.name).toBe("Shin");
      expect(shin.ordinal).toBe(20);
      expect(shin.gematria).toBe(300);
      expect(shin.transliteration).toBe("Sh");

      const finalMem = getConsonantDetails("ם");
      expect(finalMem.isSofit).toBe(true);
      expect(finalMem.ordinal).toBe(12);
      expect(finalMem.gematria).toBe(40);
    });

    it("Given sequence of consonants When transliterating and pronouncing Then returns readable Latin representation", () => {
      const translit = transliterateLetters(["ש", "ל", "ם"]);
      expect(translit).toBe("Sh-L-M");

      const pronunciation = pronounceLetters(["ש", "ל", "ם"]);
      expect(pronunciation.length).toBeGreaterThan(0);
    });
  });

  describe("Scenario 4: Coordinate Path Mapping & Grid Coupling", () => {
    it("Given matrix coordinates alongside letters When permuting Then maps coordinates with permuted letters", () => {
      const coordinates: readonly (readonly [number, number])[] = [
        [0, 0],
        [0, 1],
        [0, 2],
      ];
      const result = generatePermutationTable({
        letters: ["ש", "ל", "ם"],
        coordinates,
      });

      const direct = result.directRow;
      expect(direct).toBeDefined();
      expect(direct?.coordinates).toEqual([[0, 0], [0, 1], [0, 2]]);

      const rev = result.reverseRow;
      expect(rev).toBeDefined();
      expect(rev?.coordinates).toEqual([[0, 2], [0, 1], [0, 0]]);

      const cab = result.rows.find((r) => r.orderLabel === "CAB");
      expect(cab).toBeDefined();
      // CAB order means indices [2, 0, 1]
      expect(cab?.coordinates).toEqual([[0, 2], [0, 0], [0, 1]]);
    });
  });

  describe("Scenario 5: Lexical Cross-Referencing & Era Source Classification", () => {
    it("Given known Semitic roots When generating table Then flags valid words and attaches definitions", () => {
      const result = generatePermutationTable({
        letters: ["ש", "ל", "ם"],
      });

      const shalomRow = result.rows.find((r) => r.word === "שלם");
      expect(shalomRow).toBeDefined();
      expect(shalomRow?.isValidWord).toBe(true);
      expect(shalomRow?.definition).toContain("peace");
      expect(shalomRow?.era).toBeDefined();
      expect(result.validWordCount).toBeGreaterThanOrEqual(1);
    });

    it("Given custom lexicon lookup function When provided Then attaches custom lexical definitions", () => {
      const customResult = generatePermutationTable(
        { letters: ["ב", "ר", "א"] },
        {
          lexiconLookup: (word) => {
            if (word === "ברא") {
              return {
                lemma: "ברא",
                lemmaNormalized: "ברא",
                transliteration: "Bara",
                pronunciation: "ba-RA",
                definition: "to create, shape, form",
                language: "hebrew",
                source: "strongs",
                period: "biblical",
                strongNumber: "H1254",
              };
            }
            return null;
          },
        }
      );

      const baraRow = customResult.rows.find((r) => r.word === "ברא");
      expect(baraRow?.isValidWord).toBe(true);
      expect(baraRow?.definition).toBe("to create, shape, form");
      expect(baraRow?.matchedEntry?.strongNumber).toBe("H1254");
    });

    it("Given filterValidOnly option When set to true Then returns only rows matching valid ancient words", () => {
      const result = generatePermutationTable(
        { letters: ["ש", "ל", "ם"] },
        { filterValidOnly: true }
      );

      expect(result.rows.length).toBeGreaterThanOrEqual(1);
      for (const row of result.rows) {
        expect(row.isValidWord).toBe(true);
      }
    });
  });

  describe("Scenario 6: Effect Schema Validation & Boundary Guards", () => {
    it("Given valid coordinate tuple When validated by CoordinateTupleSchema Then succeeds", () => {
      const validCoord = [1, 3];
      const parsed = Schema.decodeUnknownSync(CoordinateTupleSchema)(validCoord);
      expect(parsed).toEqual([1, 3]);
    });

    it("Given negative coordinate When validated by CoordinateTupleSchema Then throws validation error", () => {
      const invalidCoord = [-1, 2];
      expect(() =>
        Schema.decodeUnknownSync(CoordinateTupleSchema)(invalidCoord)
      ).toThrow();
    });

    it("Given valid ReadingDirection When decoded Then matches literal", () => {
      expect(Schema.decodeUnknownSync(ReadingDirectionSchema)("direct")).toBe("direct");
      expect(Schema.decodeUnknownSync(ReadingDirectionSchema)("hebrew_reverse")).toBe("hebrew_reverse");
      expect(Schema.decodeUnknownSync(ReadingDirectionSchema)("anagram")).toBe("anagram");
      expect(() =>
        Schema.decodeUnknownSync(ReadingDirectionSchema)("invalid_dir")
      ).toThrow();
    });

    it("Given input with string or letter array When validated by PermutationTableInputSchema Then succeeds", () => {
      const decode = Schema.decodeUnknownSync(PermutationTableInputSchema);
      expect(decode("שלם")).toEqual({ letters: ["ש", "ל", "ם"] });
      expect(decode(["ש", "ל", "ם"])).toEqual({ letters: ["ש", "ל", "ם"] });
      expect(
        decode({
          letters: ["ש", "ל", "ם"],
          coordinates: [[0, 0], [0, 1], [0, 2]],
        })
      ).toEqual({
        letters: ["ש", "ל", "ם"],
        coordinates: [[0, 0], [0, 1], [0, 2]],
      });
    });
  });

  describe("Scenario 7: DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given generated summary When calling toString Then outputs human-readable summary", () => {
      const summary = generatePermutationTable({
        letters: ["ש", "ל", "ם"],
      });
      const str = summary.toString();
      expect(str).toContain("Non-Hebrew Permutation Table");
      expect(str).toContain("Total Permutations: 6");
      expect(str).toContain("שלם");
    });

    it("Given generated summary When calling toJSON Then returns serializable data", () => {
      const summary = generatePermutationTable({
        letters: ["ש", "ל", "ם"],
      });
      const json = summary.toJSON();
      expect(json.totalPermutations).toBe(6);
      expect(Array.isArray(json.rows)).toBe(true);
      expect(json.inputWord).toBe("שלם");
    });

    it("Given generated summary When calling toDebugTable Then renders formatted ASCII table with columns", () => {
      const summary = generatePermutationTable({
        letters: ["ש", "ל", "ם"],
        coordinates: [[0, 0], [0, 1], [0, 2]],
      });
      const table = summary.toDebugTable();
      expect(table).toContain("| # | Order | Dir");
      expect(table).toContain("שלם");
      expect(table).toContain("Sh-L-M");
      expect(table).toContain("(0,0)");
    });
  });

  describe("Scenario 8: Limits, Sofit Normalization & Boundary Cases", () => {
    it("Given limit option When set Then truncates returned permutations to limit", () => {
      const result = generatePermutationTable(
        { letters: ["ש", "ל", "ם"] },
        { limit: 2 }
      );
      expect(result.rows.length).toBe(2);
    });

    it("Given normalizeSofit option When true Then replaces final forms with medial forms", () => {
      const result = generatePermutationTable(
        { letters: ["ש", "ל", "ם"] },
        { normalizeSofit: true }
      );
      const direct = result.directRow;
      expect(direct?.normalizedWord).toBe("שלמ");
    });

    it("Given single letter When permuting Then returns exactly 1 permutation", () => {
      const result = generatePermutationTable({ letters: ["א"] });
      expect(result.totalPermutations).toBe(1);
      expect(result.rows[0]?.orderLabel).toBe("A");
      expect(result.rows[0]?.direction).toBe("direct");
    });

    it("Given empty input When permuting Then returns empty summary", () => {
      const result = generatePermutationTable({ letters: [] });
      expect(result.totalPermutations).toBe(0);
      expect(result.rows.length).toBe(0);
    });
  });
});
