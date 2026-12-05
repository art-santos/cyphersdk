import { describe, expect, it } from "bun:test";
import {
  HEBREW_SPEECH_ORGAN_MAP,
  phoneticSoundex,
  safeModuloRing22,
  soundexDistance,
} from "./index.ts";
import type {
  HebrewOrganMap,
  PhoneticSoundexFn,
  SoundexDistanceFn,
  SpeechOrganCode,
} from "./index.ts";

describe("TB-101: Hebrew Phonetic Soundex Quad", () => {
  describe("Scenario 1: Base Case & Empty Input", () => {
    it("should return '0000' for an empty string", () => {
      // Given an empty string ""
      const input = "";
      // When phoneticSoundex is evaluated
      const code = phoneticSoundex(input);
      // Then assert it returns "0000"
      expect(code).toBe("0000");
    });

    it("should return 'G000' for a single guttural Alef character 'א'", () => {
      // Given a single character "א"
      const input = "א";
      // When evaluated
      const code = phoneticSoundex(input);
      // Then assert it returns "G000"
      expect(code).toBe("G000");
    });

    it("should return '0000' for whitespace-only or non-Hebrew strings", () => {
      expect(phoneticSoundex("   ")).toBe("0000");
      expect(phoneticSoundex("12345")).toBe("0000");
      expect(phoneticSoundex("!@#$%")).toBe("0000");
    });
  });

  describe("Scenario 2: Anatomical Speech Organ Grouping", () => {
    it("should encode all guttural characters ('א', 'ה', 'ח', 'ע') to organ code 'G'", () => {
      const gutturals: readonly string[] = ["א", "ה", "ח", "ע"];
      for (const char of gutturals) {
        expect(HEBREW_SPEECH_ORGAN_MAP[char]).toBe("G");
        expect(phoneticSoundex(char)).toBe("G000");
      }
    });

    it("should encode all palatal characters ('ג', 'י', 'כ', 'ק') to organ code 'P'", () => {
      const palatals: readonly string[] = ["ג", "י", "כ", "ק"];
      for (const char of palatals) {
        expect(HEBREW_SPEECH_ORGAN_MAP[char]).toBe("P");
        expect(phoneticSoundex(char)).toBe("P000");
      }
    });

    it("should encode all lingual characters ('ד', 'ט', 'ל', 'נ', 'ת') to organ code 'L'", () => {
      const linguals: readonly string[] = ["ד", "ט", "ל", "נ", "ת"];
      for (const char of linguals) {
        expect(HEBREW_SPEECH_ORGAN_MAP[char]).toBe("L");
        expect(phoneticSoundex(char)).toBe("L000");
      }
    });

    it("should encode all dental characters ('ז', 'ס', 'צ', 'ר', 'ש') to organ code 'D'", () => {
      const dentals: readonly string[] = ["ז", "ס", "צ", "ר", "ש"];
      for (const char of dentals) {
        expect(HEBREW_SPEECH_ORGAN_MAP[char]).toBe("D");
        expect(phoneticSoundex(char)).toBe("D000");
      }
    });

    it("should encode all labial characters ('ב', 'ו', 'מ', 'פ') to organ code 'B'", () => {
      const labials: readonly string[] = ["ב", "ו", "מ", "פ"];
      for (const char of labials) {
        expect(HEBREW_SPEECH_ORGAN_MAP[char]).toBe("B");
        expect(phoneticSoundex(char)).toBe("B000");
      }
    });
  });

  describe("Scenario 3: Sofit Character Invariance", () => {
    it("should generate identical phonetic soundex codes for regular and sofit letter pairs", () => {
      const pairs: readonly (readonly [string, string, SpeechOrganCode])[] = [
        ["כ", "ך", "P"],
        ["מ", "ם", "B"],
        ["נ", "ן", "L"],
        ["פ", "ף", "B"],
        ["צ", "ץ", "D"],
      ];

      for (const [standard, sofit, expectedOrgan] of pairs) {
        expect(HEBREW_SPEECH_ORGAN_MAP[standard]).toBe(expectedOrgan);
        expect(HEBREW_SPEECH_ORGAN_MAP[sofit]).toBe(expectedOrgan);
        expect(phoneticSoundex(standard)).toBe(phoneticSoundex(sofit));
      }
    });

    it("should yield identical soundex codes for words with standard vs final sofit letters", () => {
      // Regular Mem vs Final Mem
      expect(phoneticSoundex("מים")).toBe(phoneticSoundex("מימ"));
      // Regular Kaf vs Final Kaf
      expect(phoneticSoundex("דרך")).toBe(phoneticSoundex("דרכ"));
      // Regular Tsadi vs Final Tsadi
      expect(phoneticSoundex("ארץ")).toBe(phoneticSoundex("ארצ"));
      // Regular Nun vs Final Nun
      expect(phoneticSoundex("לבן")).toBe(phoneticSoundex("לבנ"));
      // Regular Pe vs Final Pe
      expect(phoneticSoundex("כסף")).toBe(phoneticSoundex("כספ"));
    });
  });

  describe("Scenario 4: Adjacent Duplicate Deduplication", () => {
    it("should collapse consecutive letters sharing the same biological speech organ", () => {
      // Dalet (L) + Tet (L) -> Both lingual, collapsed into single L
      expect(phoneticSoundex("דט")).toBe("L000");
      // Alef (G) + Het (G) -> Both guttural, collapsed into single G
      expect(phoneticSoundex("אח")).toBe("G000");
      // Shin (D) + Shin (D) -> Consecutive duplicate dental
      expect(phoneticSoundex("שש")).toBe("D000");
      // Bet (B) + Pe (B) + Mem (B) -> Consecutive duplicate labials collapsed into single B
      expect(phoneticSoundex("בפמ")).toBe("B000");
    });

    it("should not collapse non-adjacent identical speech organs separated by another organ", () => {
      // Dalet (L) + Bet (B) + Dalet (L) -> L, B, L are not consecutive duplicates
      expect(phoneticSoundex("דבד")).toBe("LBL0");
      // Shin (D) + Alef (G) + Samekh (D) -> D, G, D
      expect(phoneticSoundex("שאס")).toBe("DGD0");
    });

    it("should correctly handle words where trailing characters collapse", () => {
      // 'ש' (D), 'ל' (L), 'ו' (B), 'ם' (B -> collapsed with Vav) -> "DLB0"
      expect(phoneticSoundex("שלום")).toBe("DLB0");
      // 'ש' (D), 'ל' (L), 'ו' (B), 'ו' (B -> collapsed) -> "DLB0"
      expect(phoneticSoundex("שלוו")).toBe("DLB0");
    });
  });

  describe("Scenario 5: Length Formatting & Distance", () => {
    it("should strictly return 4-character codes padded with '0' or truncated to 4", () => {
      const testCases: readonly string[] = [
        "",
        "א",
        "חי",
        "שלום",
        "בראשית", // Bet(B), Resh(D), Alef(G), Shin(D), Yod(P), Tav(L) -> BDGDPL -> truncated to "BDGD"
        "והארץ",
        "תהו ובהו",
      ];

      for (const word of testCases) {
        const code = phoneticSoundex(word);
        expect(code.length).toBe(4);
        expect(code).toMatch(/^[GPLDB0]{4}$/);
      }

      // Explicit truncation check: "בראשית" -> B, D, G, D, P, L -> "BDGD"
      expect(phoneticSoundex("בראשית")).toBe("BDGD");
    });

    it("should assert distance is 0 for phonetically equivalent words", () => {
      expect(soundexDistance("שלום", "שלוו")).toBe(0);
      expect(soundexDistance("מים", "מימ")).toBe(0);
      expect(soundexDistance("שפר", "ספר")).toBe(0); // Shin/Samekh dental homophones
      expect(soundexDistance("קרא", "כרה")).toBe(0); // Qof/Kaf palatal + Resh dental + Alef/He guttural
    });

    it("should calculate positive Hamming distance between phonetically divergent words", () => {
      // "שלום" -> "DLB0", "בראשית" -> "BDGD"
      // Position 0: D vs B (diff)
      // Position 1: L vs D (diff)
      // Position 2: B vs G (diff)
      // Position 3: 0 vs D (diff)
      // All 4 positions differ -> distance 4
      const dist = soundexDistance("שלום", "בראשית");
      expect(dist).toBe(4);

      // "שלום" (DLB0) vs "שלו" (DLB0)
      expect(soundexDistance("שלום", "שלו")).toBe(0);

      // Compare single letter difference
      // "א" -> "G000", "ג" -> "P000" -> distance 1
      expect(soundexDistance("א", "ג")).toBe(1);
    });

    it("should satisfy metric properties: identity and symmetry", () => {
      const words: readonly string[] = ["שלום", "אמת", "חסד", "תורה", "בראשית"];
      for (const w1 of words) {
        // Identity: d(w, w) === 0
        expect(soundexDistance(w1, w1)).toBe(0);
        for (const w2 of words) {
          // Symmetry: d(w1, w2) === d(w2, w1)
          expect(soundexDistance(w1, w2)).toBe(soundexDistance(w2, w1));
          // Non-negativity and upper bound
          const d = soundexDistance(w1, w2);
          expect(d).toBeGreaterThanOrEqual(0);
          expect(d).toBeLessThanOrEqual(4);
        }
      }
    });
  });

  describe("Scenario 6: Modulo Ring Z/22Z Arithmetic Verification", () => {
    it("should compute safe non-negative residues in Ring Z/22Z", () => {
      // Direct formula: ((n % 22) + 22) % 22
      expect(safeModuloRing22(0)).toBe(0);
      expect(safeModuloRing22(21)).toBe(21);
      expect(safeModuloRing22(22)).toBe(0);
      expect(safeModuloRing22(44)).toBe(0);
      expect(safeModuloRing22(-1)).toBe(21);
      expect(safeModuloRing22(-2)).toBe(20);
      expect(safeModuloRing22(-22)).toBe(0);
      expect(safeModuloRing22(-23)).toBe(21);
    });
  });

  describe("Scenario 7: Niqqud Strip & Defensive Invariance", () => {
    it("should strip Hebrew vowel points (niqqud) and cantillation marks", () => {
      // "שָׁלוֹם" with shin dot, qamats, holam -> should equal "שלום"
      const withNiqqud = "שָׁלוֹם";
      expect(phoneticSoundex(withNiqqud)).toBe("DLB0");
      expect(phoneticSoundex(withNiqqud)).toBe(phoneticSoundex("שלום"));
    });

    it("should gracefully handle raw soundex codes in soundexDistance", () => {
      expect(soundexDistance("G000", "G000")).toBe(0);
      expect(soundexDistance("G000", "P000")).toBe(1);
      expect(soundexDistance("GPLD", "GPLB")).toBe(1);
      expect(soundexDistance("GPLD", "0000")).toBe(4);
    });
  });

  describe("Scenario 8: Pure Functional Type Conformance", () => {
    it("should adhere strictly to PhoneticSoundexFn and SoundexDistanceFn type signatures", () => {
      const soundexFn: PhoneticSoundexFn = phoneticSoundex;
      const distanceFn: SoundexDistanceFn = soundexDistance;
      const organMap: HebrewOrganMap = HEBREW_SPEECH_ORGAN_MAP;

      expect(typeof soundexFn).toBe("function");
      expect(typeof distanceFn).toBe("function");
      expect(typeof organMap).toBe("object");
      expect(Object.isFrozen(organMap)).toBe(true);

      const code = soundexFn("חיים");
      expect(typeof code).toBe("string");
      expect(code.length).toBe(4);

      const dist = distanceFn("חיים", "חי");
      expect(typeof dist).toBe("number");
    });
  });
});
