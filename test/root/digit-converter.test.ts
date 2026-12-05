import { describe, it, expect } from "bun:test";
import { splitByZeroWords, formatReport, saveReport } from "../../index.ts";

describe("Digit-Wise Zero-Interval Converter", () => {
  describe("Rule: K Zeros = Strictly K Words", () => {
    it("should split 4 zeros into strictly 4 words", () => {
      const res = splitByZeroWords("3140150920780");
      expect(res.totalZeros).toBe(4);
      expect(res.totalWords).toBe(4);
      expect(res.words.length).toBe(4);
      expect(res.words.map(w => w.chunkIndex)).toEqual([1, 2, 3, 4]);
      expect(res.intervalVector).toEqual([3, 2, 2, 2]);
    });

    it("should split 10 zeros into strictly 10 words", () => {
      const tenZerosStr = "120340560780910230450670890120";
      const res = splitByZeroWords(tenZerosStr);
      expect(res.totalZeros).toBe(10);
      expect(res.totalWords).toBe(10);
      expect(res.words.length).toBe(10);
      expect(res.words.map(w => w.chunkIndex)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(res.intervalVector).toEqual([2, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
    });

    it("should handle single zero as 1 word", () => {
      const res = splitByZeroWords("123450");
      expect(res.totalZeros).toBe(1);
      expect(res.totalWords).toBe(1);
      expect(res.words[0]?.distance).toBe(5);
      expect(res.words[0]?.digits).toBe("12345");
    });

    it("should handle 0 zeros as 0 sealed words", () => {
      const res = splitByZeroWords("123456789");
      expect(res.totalZeros).toBe(0);
      expect(res.totalWords).toBe(0);
      expect(res.words.length).toBe(0);
    });
  });

  describe("Pi First 101 Digits (Real Cryptographic Stream)", () => {
    const PI_101 = "31415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679";

    it("should correctly partition the 8 zero intervals in the first 101 digits of Pi", () => {
      const res = splitByZeroWords(PI_101);
      expect(res.totalZeros).toBe(8);
      expect(res.totalWords).toBe(8);

      // The 8 intervals between zeros in Pi 101:
      // Chunk 1: 32 digits
      // Chunk 2: 17 digits
      // Chunk 3: 3 digits (582)
      // Chunk 4: 10 digits (9749445923)
      // Chunk 5: 5 digits (78164)
      // Chunk 6: 5 digits (62862)
      // Chunk 7: 7 digits (8998628)
      // Chunk 8: 11 digits (34825342117)
      expect(res.intervalVector).toEqual([32, 17, 3, 10, 5, 5, 7, 11]);

      // Trailing digits after the 8th zero (679)
      expect(res.trailingDigits).toBe("679");
    });

    it("should verify Word 1 has distance 32 (Heart / 32 Paths) and correct letters", () => {
      const res = splitByZeroWords(PI_101);
      const word1 = res.words[0]!;

      expect(word1.distance).toBe(32);
      expect(word1.digits).toBe("31415926535897932384626433832795");
      expect(word1.hebrew.word.startsWith("גאדא")).toBe(true);
      expect(word1.greek.word.startsWith("γαδα")).toBe(true);

      expect(word1.distanceGematria.value).toBe(32);
      expect(word1.distanceGematria.hebrewNumeral).toBe("ל״ב");
      expect(word1.distanceGematria.greekNumeral).toBe("λβʹ");
      expect(word1.distanceGematria.symbolicNote).toContain("32 Paths");
    });

    it("should verify Word 2 has distance 17 (Good) and Word 3 has distance 3", () => {
      const res = splitByZeroWords(PI_101);
      const word2 = res.words[1]!;
      expect(word2.distance).toBe(17);
      expect(word2.digits).toBe("28841971693993751");
      expect(word2.distanceGematria.value).toBe(17);

      const word3 = res.words[2]!;
      expect(word3.distance).toBe(3);
      expect(word3.digits).toBe("582");
      expect(word3.hebrew.word).toBe("החב");
      expect(word3.greek.word).toBe("εηβ");
      expect(word3.distanceGematria.hebrewNumeral).toBe("ג׳");
    });
  });

  describe("Boundary Words (Words that start and end with chunk letters)", () => {
    it("should return forward and reverse boundary words for 12 (aleph/bet & alpha/beta)", () => {
      const res = splitByZeroWords("120");
      expect(res.totalWords).toBe(1);
      const w = res.words[0]!;

      const hb = w.hebrew.boundaryWords;
      expect(hb).toBeDefined();
      expect(hb?.forward.pattern).toBe("א...ב");
      expect(hb?.forward.matches.length).toBeGreaterThan(0);
      // H1 (אָב - father) starts with א and ends with ב
      expect(hb?.forward.matches.some(m => m.strong_number === "H1")).toBe(true);

      expect(hb?.reverse.pattern).toBe("ב...א");
      expect(hb?.reverse.matches.length).toBeGreaterThan(0);
      // H908 (בָּדָא) starts with ב and ends with א
      expect(hb?.reverse.matches.some(m => m.strong_number === "H908")).toBe(true);

      const gb = w.greek.boundaryWords;
      expect(gb).toBeDefined();
      expect(gb?.forward.pattern).toBe("α...β");
      expect(gb?.reverse.pattern).toBe("β...α");
      expect(gb?.reverse.matches.length).toBeGreaterThan(0);
      // G932 (βασιλεία - kingdom) starts with β and ends with α
      expect(gb?.reverse.matches.some(m => m.strong_number === "G932")).toBe(true);
    });

    it("should return boundary words for 314 (first=3 [Gimel/Gamma], last=4 [Dalet/Delta])", () => {
      const res = splitByZeroWords("3140");
      expect(res.totalWords).toBe(1);
      const w = res.words[0]!;

      const hb = w.hebrew.boundaryWords;
      expect(hb).toBeDefined();
      expect(hb?.forward.pattern).toBe("ג...ד");
      // H1407 (גַּד - Gad) starts with ג and ends with ד
      expect(hb?.forward.matches.some(m => m.strong_number === "H1407")).toBe(true);

      expect(hb?.reverse.pattern).toBe("ד...ג");
      // H1709 (דָּג - fish) starts with ד and ends with ג
      expect(hb?.reverse.matches.some(m => m.strong_number === "H1709")).toBe(true);
    });

    it("should return boundary words for single digit 5 (He / Epsilon)", () => {
      const res = splitByZeroWords("50");
      expect(res.totalWords).toBe(1);
      const w = res.words[0]!;

      const hb = w.hebrew.boundaryWords;
      expect(hb).toBeDefined();
      expect(hb?.forward.pattern).toBe("ה...ה");
      // H1897 (הָגָה - to meditate) starts with ה and ends with ה
      expect(hb?.forward.matches.some(m => m.strong_number === "H1897")).toBe(true);
    });

    it("should return Aramaic and Latin boundary words for 12", () => {
      const res = splitByZeroWords("120");
      expect(res.totalWords).toBe(1);
      const w = res.words[0]!;

      const ab = w.aramaic.boundaryWords;
      expect(ab).toBeDefined();
      expect(ab?.forward.pattern).toBe("א...ב");
      expect(ab?.forward.matches.some(m => m.strong_number === "H2")).toBe(true);

      const lb = w.latin.boundaryWords;
      expect(lb).toBeDefined();
      expect(lb?.reverse.pattern).toBe("b...a");
      expect(lb?.reverse.matches.some(m => m.lemma === "bāca")).toBe(true);
    });
  });

  describe("Letter Mapping Accuracy", () => {
    it("should map 1 to 9 digits to exact Hebrew, Greek, and Latin unit letters", () => {
      const res = splitByZeroWords("1234567890");
      expect(res.totalWords).toBe(1);
      const w = res.words[0]!;

      expect(w.hebrew.word).toBe("אבגדהוזחט");
      expect(w.aramaic.word).toBe("אבגדהוזחט");
      expect(w.greek.word).toBe("αβγδεϝζηθ");
      expect(w.latin.word).toBe("abcdefghi");
    });

    it("should support Stigma for 6 in Greek when requested", () => {
      const res = splitByZeroWords("60", { useStigmaForSix: true });
      expect(res.words[0]?.greek.word).toBe("ϛ");
    });
  });

  describe("Sentence Reconstruction", () => {
    it("should assemble full Hebrew, Aramaic, Greek, and Latin sentences joined by spaces", () => {
      const res = splitByZeroWords("3140150920");
      expect(res.totalWords).toBe(3);
      expect(res.fullHebrewSentence).toBe("גאד אה טב");
      expect(res.fullAramaicSentence).toBe("גאד אה טב");
      expect(res.fullGreekSentence).toBe("γαδ αε θβ");
      expect(res.fullLatinSentence).toBe("cad ae ib");
    });
  });

  describe("Input Sanitization", () => {
    it("should strip formatting (decimals, commas, spaces, dashes)", () => {
      const res1 = splitByZeroWords("3.140, 150_ 920");
      expect(res1.totalWords).toBe(3);
      expect(res1.intervalVector).toEqual([3, 2, 2]);

      const res2 = splitByZeroWords(102030n);
      expect(res2.totalWords).toBe(3);
      expect(res2.intervalVector).toEqual([1, 1, 1]);
    });
  });

  describe("Report Generation & File Output", () => {
    it("should generate a complete unabridged report string with Hebrew, Aramaic, Greek, and Latin", () => {
      const res = splitByZeroWords("120");
      const report = formatReport(res);

      expect(report).toContain("DIGIT-WISE ZERO-INTERVAL CRYPTOGRAPHIC ANALYSIS REPORT");
      expect(report).toContain("Full Hebrew Sentence:  אב");
      expect(report).toContain("Full Aramaic Sentence: אב");
      expect(report).toContain("Full Greek Sentence:   αβ");
      expect(report).toContain("Full Latin Sentence:   ab");
      expect(report).toContain("--- HEBREW (Word: אב) ---");
      expect(report).toContain("--- ARAMAIC (Word: אב) ---");
      expect(report).toContain("--- GREEK (Word: αβ) ---");
      expect(report).toContain("--- LATIN (Word: ab) ---");
      expect(report).toContain("END OF REPORT");
    });

    it("should save report to disk", async () => {
      const res = splitByZeroWords("120");
      const testPath = "/tmp/test_report.txt";
      await saveReport(res, testPath);

      const file = Bun.file(testPath);
      expect(await file.exists()).toBe(true);
      const content = await file.text();
      expect(content).toContain("DIGIT-WISE ZERO-INTERVAL CRYPTOGRAPHIC ANALYSIS REPORT");
      expect(content).toContain("--- ARAMAIC");
      expect(content).toContain("--- LATIN");
    });
  });
});
