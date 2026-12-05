import { describe, it, expect } from "bun:test";
import {
  expandLetterToTriad,
  canonicalMiluyTriadExpander,
  CANONICAL_MILUY_TRIADS,
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_GEMATRIA_VALUES,
} from "./canonical-miluy-triad.ts";
import { UnmappedNumberError } from "../../../domain/errors/index.ts";
import type {
  MiluyTriadRecord,
  MiluyTriadTuple,
} from "./canonical-miluy-triad.types.ts";

describe("TB-138: Canonical Miluy Triad Expander Quad (Step 38a)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Expand 0 (א) -> [0, 11, 16] (אלף)
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Expand 0 (א) -> [0, 11, 16] (אלף)", () => {
    it("should expand letter ordinal 0 to canonical triad [0, 11, 16] (אלף)", () => {
      const record: MiluyTriadRecord = expandLetterToTriad(0);

      expect(record.sourceChar).toBe(0);
      expect(record.sourceGlyph).toBe("א");
      expect(record.vector).toEqual([0, 11, 16]);
      expect(record.text).toBe("אלף");
      expect(record.gematria).toBe(111);
    });

    it("should provide canonicalMiluyTriadExpander functional alias matching expandLetterToTriad", () => {
      const record = canonicalMiluyTriadExpander(0);

      expect(record.sourceChar).toBe(0);
      expect(record.sourceGlyph).toBe("א");
      expect(record.vector).toEqual([0, 11, 16]);
      expect(record.text).toBe("אלף");
      expect(record.gematria).toBe(111);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Expand 1 (ב) -> [1, 9, 21] (בית)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Expand 1 (ב) -> [1, 9, 21] (בית)", () => {
    it("should expand letter ordinal 1 to canonical triad [1, 9, 21] (בית)", () => {
      const record: MiluyTriadRecord = expandLetterToTriad(1);

      expect(record.sourceChar).toBe(1);
      expect(record.sourceGlyph).toBe("ב");
      expect(record.vector).toEqual([1, 9, 21]);
      expect(record.text).toBe("בית");
      expect(record.gematria).toBe(412);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Expand all 22 letters producing exactly 3-element tuples
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Expand all 22 letters producing exactly 3-element tuples", () => {
    it("should produce valid 3-element tuples and positive residue ordinals for all 22 letters", () => {
      expect(STANDARD_HEBREW_ALPHABET_22.length).toBe(22);

      for (let i = 0; i < 22; i++) {
        const record = expandLetterToTriad(i);

        expect(record.sourceChar).toBe(i);
        expect(record.sourceGlyph).toBe(STANDARD_HEBREW_ALPHABET_22[i] ?? "");
        expect(record.vector.length).toBe(3);
        expect(record.text.length).toBe(3);

        const [t0, t1, t2] = record.vector;
        expect(t0).toBeGreaterThanOrEqual(0);
        expect(t0).toBeLessThan(22);
        expect(t1).toBeGreaterThanOrEqual(0);
        expect(t1).toBeLessThan(22);
        expect(t2).toBeGreaterThanOrEqual(0);
        expect(t2).toBeLessThan(22);

        const sofitMap: Record<number, string> = {
          10: "ך",
          12: "ם",
          13: "ן",
          16: "ף",
          17: "ץ",
        };
        const expectedText = `${STANDARD_HEBREW_ALPHABET_22[t0] ?? ""}${STANDARD_HEBREW_ALPHABET_22[t1] ?? ""}${sofitMap[t2] ?? STANDARD_HEBREW_ALPHABET_22[t2] ?? ""}`;
        expect(record.text).toBe(expectedText);

        const expectedGematria =
          (STANDARD_GEMATRIA_VALUES[t0] ?? 0) +
          (STANDARD_GEMATRIA_VALUES[t1] ?? 0) +
          (STANDARD_GEMATRIA_VALUES[t2] ?? 0);
        expect(record.gematria).toBe(expectedGematria);

        expect(record.vector).toEqual(CANONICAL_MILUY_TRIADS[i] ?? [0, 0, 0]);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: String glyph input ("א") equivalent to ordinal 0
  // ---------------------------------------------------------------------------
  describe("Scenario 4: String glyph input ('א') equivalent to ordinal 0", () => {
    it("should produce equivalent results for string glyph and integer inputs", () => {
      const alephStr = expandLetterToTriad("א");
      const alephNum = expandLetterToTriad(0);

      expect(alephStr.sourceChar).toBe(alephNum.sourceChar);
      expect(alephStr.sourceGlyph).toBe(alephNum.sourceGlyph);
      expect(alephStr.vector).toEqual(alephNum.vector);
      expect(alephStr.text).toBe(alephNum.text);
      expect(alephStr.gematria).toBe(alephNum.gematria);

      const betStr = expandLetterToTriad("ב");
      const betNum = expandLetterToTriad(1);
      expect(betStr.vector).toEqual(betNum.vector);
      expect(betStr.text).toBe(betNum.text);
    });

    it("should consolidate sofit final letters to base ordinal representations", () => {
      const finalMem = expandLetterToTriad("ם");
      const baseMem = expandLetterToTriad(12);
      expect(finalMem.sourceChar).toBe(12);
      expect(finalMem.vector).toEqual(baseMem.vector);
      expect(finalMem.text).toBe("מים");

      const finalPe = expandLetterToTriad("ף");
      const basePe = expandLetterToTriad(16);
      expect(finalPe.sourceChar).toBe(16);
      expect(finalPe.vector).toEqual(basePe.vector);
      expect(finalPe.text).toBe("פאה");

      const finalKaf = expandLetterToTriad("ך");
      expect(finalKaf.sourceChar).toBe(10);
      expect(finalKaf.text).toBe("כוף");

      const finalNun = expandLetterToTriad("ן");
      expect(finalNun.sourceChar).toBe(13);
      expect(finalNun.text).toBe("נון");

      const finalTsadi = expandLetterToTriad("ץ");
      expect(finalTsadi.sourceChar).toBe(17);
      expect(finalTsadi.text).toBe("צדי");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Safe negative modulo normalization: -1 normalizes to 21 (ת -> [21, 9, 5])
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Safe negative modulo normalization", () => {
    it("should normalize -1 to 21 (ת -> [21, 9, 5])", () => {
      const record = expandLetterToTriad(-1);

      expect(record.sourceChar).toBe(21);
      expect(record.sourceGlyph).toBe("ת");
      expect(record.vector).toEqual([21, 9, 5]);
      expect(record.text).toBe("תיו");
      expect(record.gematria).toBe(416);
    });

    it("should normalize multiple cyclic rounds correctly in Ring Z/22Z", () => {
      expect(expandLetterToTriad(22).sourceChar).toBe(0);
      expect(expandLetterToTriad(23).sourceChar).toBe(1);
      expect(expandLetterToTriad(-22).sourceChar).toBe(0);
      expect(expandLetterToTriad(-23).sourceChar).toBe(21);
      expect(expandLetterToTriad(43).sourceChar).toBe(21);
      expect(expandLetterToTriad(44).sourceChar).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Out-of-alphabet characters throw domain error
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Out-of-alphabet characters throw domain error", () => {
    it("should throw UnmappedNumberError for Latin characters and symbols", () => {
      expect(() => expandLetterToTriad("A")).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad("z")).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad("9")).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad("!")).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError for multi-character strings", () => {
      expect(() => expandLetterToTriad("אב")).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad("")).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError for non-finite or non-integer numbers", () => {
      expect(() => expandLetterToTriad(NaN)).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad(Infinity)).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad(-Infinity)).toThrow(UnmappedNumberError);
      expect(() => expandLetterToTriad(1.5)).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Deep immutability and Object.isFrozen on returned tuples
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Deep immutability and Object.isFrozen on returned tuples", () => {
    it("should return frozen record and frozen vector tuple", () => {
      const record = expandLetterToTriad(0);

      expect(Object.isFrozen(record)).toBe(true);
      expect(Object.isFrozen(record.vector)).toBe(true);
    });

    it("should prevent modification of properties in strict mode", () => {
      const record = expandLetterToTriad(0);

      expect(() => {
        const mutableRecord = record as unknown as Record<string, unknown>;
        mutableRecord["sourceChar"] = 99;
      }).toThrow();

      expect(() => {
        const mutableVector = record.vector as unknown as number[];
        mutableVector[0] = 99;
      }).toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx formatters toString() and toJSON()", () => {
    it("should format readable inspection string via toString()", () => {
      const aleph = expandLetterToTriad(0);
      expect(aleph.toString()).toBe("MiluyTriad(א -> אלף [0, 11, 16])");

      const bet = expandLetterToTriad(1);
      expect(bet.toString()).toBe("MiluyTriad(ב -> בית [1, 9, 21])");
    });

    it("should format plain serializable record via toJSON() and JSON.stringify()", () => {
      const record = expandLetterToTriad(0);
      const json = record.toJSON();

      expect(json).toEqual({
        sourceChar: 0,
        sourceGlyph: "א",
        vector: [0, 11, 16],
        text: "אלף",
        gematria: 111,
      });

      const serialized = JSON.stringify(record);
      const parsed = JSON.parse(serialized);
      expect(parsed).toEqual({
        sourceChar: 0,
        sourceGlyph: "א",
        vector: [0, 11, 16],
        text: "אלף",
        gematria: 111,
      });
    });

    it("should support customTable and custom alphabet in options", () => {
      const customTable: Readonly<Record<number, MiluyTriadTuple>> = Object.freeze({
        0: Object.freeze([1, 2, 3] as const),
      });

      const customAlphabet = Object.freeze([
        "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
        "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V",
      ]);

      const record = expandLetterToTriad(0, {
        customTable,
        alphabet: customAlphabet,
      });

      expect(record.sourceChar).toBe(0);
      expect(record.sourceGlyph).toBe("A");
      expect(record.vector).toEqual([1, 2, 3]);
      expect(record.text).toBe("BCD");
    });
  });
});
