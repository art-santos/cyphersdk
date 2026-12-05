import { describe, it, expect, beforeAll } from "bun:test";
import {
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter
} from "../../dictionary.ts";
import { normalizeHebrew, normalizeGreek } from "../../scripts/download-dicts.ts";

describe("Normalization Helpers", () => {
  it("should strip Hebrew nikkud and cantillation", () => {
    expect(normalizeHebrew("אָב")).toBe("אב");
    expect(normalizeHebrew("שָׁלוֹם")).toBe("שלום");
    expect(normalizeHebrew("בְּרֵאשִׁ֖ית")).toBe("בראשית");
  });

  it("should strip Greek accents and normalize final sigma", () => {
    expect(normalizeGreek("λόγος")).toBe("λογοσ");
    expect(normalizeGreek("λόγος")).toBe("λογοσ");
    expect(normalizeGreek("ἀγάπη")).toBe("αγαπη");
    expect(normalizeGreek("Ἀαρών")).toBe("ααρων");
  });
});

describe("Letter Name Resolution", () => {
  it("should resolve Greek letter names", () => {
    const alpha = resolveLetter("alpha");
    expect(alpha?.language).toBe("greek");
    expect(alpha?.symbols).toEqual(["α"]);

    const omega = resolveLetter("omega");
    expect(omega?.language).toBe("greek");
    expect(omega?.symbols).toEqual(["ω"]);

    const sigma = resolveLetter("sigma");
    expect(sigma?.language).toBe("greek");
    expect(sigma?.symbols).toEqual(["σ"]);
  });

  it("should resolve Hebrew letter names with final forms", () => {
    const aleph = resolveLetter("aleph");
    expect(aleph?.language).toBe("hebrew");
    expect(aleph?.symbols).toEqual(["א"]);

    const mem = resolveLetter("mem");
    expect(mem?.language).toBe("hebrew");
    expect(mem?.symbols).toContain("ם");
    expect(mem?.symbols).toContain("מ");

    const nun = resolveLetter("nun");
    expect(nun?.language).toBe("hebrew");
    expect(nun?.symbols).toContain("ן");
    expect(nun?.symbols).toContain("נ");
  });

  it("should resolve direct characters", () => {
    expect(resolveLetter("α")?.language).toBe("greek");
    expect(resolveLetter("ω")?.language).toBe("greek");
    expect(resolveLetter("א")?.language).toBe("hebrew");
    expect(resolveLetter("ת")?.language).toBe("hebrew");
  });

  it("should return null for invalid inputs", () => {
    expect(resolveLetter("xyz123")).toBeNull();
  });
});

describe("Lexicon Database Queries", () => {
  let lex: Lexicon;

  beforeAll(() => {
    lex = getLexicon();
  });

  describe("findByStrong", () => {
    it("should find Hebrew H1 (father)", () => {
      const entry = lex.findByStrong("H1");
      expect(entry).not.toBeNull();
      expect(entry?.strong_number).toBe("H1");
      expect(entry?.language).toBe("hebrew");
      expect(entry?.lemma).toContain("אָב");
      expect(entry?.definition.toLowerCase()).toContain("father");
      expect(entry?.gematria_value).toBe(3);
    });

    it("should find Greek G3056 (logos)", () => {
      const entry = lex.findByStrong("G3056");
      expect(entry).not.toBeNull();
      expect(entry?.strong_number).toBe("G3056");
      expect(entry?.language).toBe("greek");
      expect(entry?.lemma_normalized).toBe("λογοσ");
      expect(entry?.transliteration).toContain("lógos");
      expect(entry?.gematria_value).toBe(373);
    });

    it("should handle case-insensitivity (g3056)", () => {
      const entry = lex.findByStrong("g3056");
      expect(entry).not.toBeNull();
      expect(entry?.strong_number).toBe("G3056");
    });

    it("should return null for non-existent Strong number", () => {
      expect(lex.findByStrong("H99999")).toBeNull();
    });
  });

  describe("lookupWord", () => {
    it("should find Hebrew word with pointed text", () => {
      const results = lex.lookupWord("אָב", "hebrew");
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.strong_number === "H1")).toBe(true);
    });

    it("should find Hebrew word with unpointed text", () => {
      const results = lex.lookupWord("אב", "hebrew");
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.strong_number === "H1")).toBe(true);
    });

    it("should find Greek word with accents", () => {
      const results = lex.lookupWord("λόγος", "greek");
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.strong_number === "G3056")).toBe(true);
    });

    it("should find Greek word without accents", () => {
      const results = lex.lookupWord("λογος", "greek");
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.strong_number === "G3056")).toBe(true);
    });

    it("should find Greek word by transliteration", () => {
      const results = lex.lookupWord("logos");
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.strong_number === "G3056")).toBe(true);
    });

    it("should find Classical Greek words from Middle Liddell (Homer through 1st Century AD)", () => {
      const anax = lex.lookupWord("ἄναξ", "greek");
      expect(anax.length).toBeGreaterThan(0);
      expect(anax[0]?.source).toBe("middle-liddell");
      expect(anax[0]?.authors).toContain("Hom.");
      expect(anax[0]?.gematria_value).toBe(112);
      expect(anax[0]?.definition.toLowerCase()).toContain("lord");

      const arete = lex.lookupWord("ἀρετή", "greek");
      expect(arete.length).toBeGreaterThan(1);
      expect(arete.some(w => w.source === "middle-liddell")).toBe(true);
      expect(arete.some(w => w.source === "strongs")).toBe(true);
    });

    it("should support era filtering (classical vs biblical)", () => {
      const classicalOnly = lex.lookupWord("ἀρετή", "greek", { era: "classical" });
      expect(classicalOnly.every(w => w.source === "middle-liddell")).toBe(true);

      const biblicalOnly = lex.lookupWord("ἀρετή", "greek", { era: "biblical" });
      expect(biblicalOnly.every(w => w.source === "strongs")).toBe(true);
    });
  });

  describe("searchMeaning", () => {
    it("should search definitions for English keyword 'father'", () => {
      const results = lex.searchMeaning("father");
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.definition.toLowerCase().includes("father"))).toBe(true);
    });

    it("should filter search by language", () => {
      const greekResults = lex.searchMeaning("love", { language: "greek" });
      expect(greekResults.length).toBeGreaterThan(0);
      expect(greekResults.every(r => r.language === "greek")).toBe(true);

      const hebrewResults = lex.searchMeaning("covenant", { language: "hebrew" });
      expect(hebrewResults.length).toBeGreaterThan(0);
      expect(hebrewResults.every(r => r.language === "hebrew")).toBe(true);
    });

    it("should respect limit and offset options", () => {
      const limit5 = lex.searchMeaning("peace", { limit: 5 });
      expect(limit5.length).toBeLessThanOrEqual(5);
    });
  });

  describe("findWordsByValue (Gematria correlation)", () => {
    it("should find Hebrew words matching gematria value 3", () => {
      const words = lex.findWordsByValue(3, "hebrew");
      expect(words.length).toBeGreaterThan(0);
      expect(words.some(w => w.strong_number === "H1")).toBe(true);
    });

    it("should find Greek words matching isopsephy value 373", () => {
      const words = lex.findWordsByValue(373, "greek");
      expect(words.length).toBeGreaterThan(0);
      expect(words.some(w => w.strong_number === "G3056")).toBe(true);
    });
  });

  describe("Letter Searches (searchByLetters)", () => {
    it("should find Greek words that start with alpha and end with omega", () => {
      const words = lex.searchByLetters({
        startsWith: "alpha",
        endsWith: "omega"
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.every(w => w.language === "greek")).toBe(true);
      expect(words.every(w => w.lemma_normalized.startsWith("α") && w.lemma_normalized.endsWith("ω"))).toBe(true);
      // G25 agapaō (to love) starts with alpha and ends with omega
      expect(words.some(w => w.strong_number === "G25")).toBe(true);
      // G71 agō (to lead) starts with alpha and ends with omega
      expect(words.some(w => w.strong_number === "G71")).toBe(true);
    });

    it("should find Greek words using direct ancient symbols 'α' and 'ω'", () => {
      const words = lex.searchByLetters({
        startsWith: "α",
        endsWith: "ω"
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.every(w => w.language === "greek")).toBe(true);
      expect(words.some(w => w.strong_number === "G25")).toBe(true);
    });

    it("should find Hebrew words that start with aleph and end with mem (RTL reading order)", () => {
      const words = lex.searchByLetters({
        startsWith: "aleph",
        endsWith: "mem"
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.every(w => w.language === "hebrew")).toBe(true);
      // H120 Adam (אָדָם) starts with aleph (right) and ends with final mem (left)
      expect(words.some(w => w.strong_number === "H120")).toBe(true);
      // H430 Elohim (אֱלֹהִים) starts with aleph and ends with final mem
      expect(words.some(w => w.strong_number === "H430")).toBe(true);
    });

    it("should support explicit rightLetter (start) and leftLetter (end) for Hebrew", () => {
      const words = lex.searchByLetters({
        rightLetter: "א",
        leftLetter: "ם",
        language: "hebrew"
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.some(w => w.strong_number === "H120")).toBe(true);
    });

    it("should support contains for multiple letters", () => {
      const words = lex.searchByLetters({
        contains: ["lambda", "theta"],
        language: "greek"
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.every(w => w.lemma_normalized.includes("λ") && w.lemma_normalized.includes("θ"))).toBe(true);
    });

    it("should support wildcard patterns like 'α*ω'", () => {
      const words = lex.searchByLetters({
        pattern: "α*ω"
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.some(w => w.strong_number === "G25")).toBe(true);
    });

    it("should support word length constraints", () => {
      const words = lex.searchByLetters({
        startsWith: "alpha",
        endsWith: "omega",
        length: 3
      });
      expect(words.length).toBeGreaterThan(0);
      expect(words.every(w => w.lemma_normalized.length === 3)).toBe(true);
      expect(words.some(w => w.strong_number === "G71")).toBe(true); // ἄγω -> αγω (length 3)
    });
  });

  describe("autoLookup", () => {
    it("should resolve Strong's number input", () => {
      const res = lex.autoLookup("H1");
      expect(res.length).toBe(1);
      expect(res[0]?.strong_number).toBe("H1");
    });

    it("should resolve Hebrew input", () => {
      const res = lex.autoLookup("אב");
      expect(res.length).toBeGreaterThan(0);
      expect(res[0]?.language).toBe("hebrew");
    });

    it("should resolve Greek input", () => {
      const res = lex.autoLookup("λογος");
      expect(res.length).toBeGreaterThan(0);
      expect(res[0]?.language).toBe("greek");
    });

    it("should resolve numeric value input", () => {
      const res = lex.autoLookup("373");
      expect(res.length).toBeGreaterThan(0);
      expect(res.some(r => r.strong_number === "G3056")).toBe(true);
    });

    it("should resolve natural language: 'starts with alpha and ends with omega'", () => {
      const res = lex.autoLookup("starts with alpha and ends with omega");
      expect(res.length).toBeGreaterThan(0);
      expect(res.every(w => w.language === "greek")).toBe(true);
      expect(res.some(w => w.strong_number === "G25")).toBe(true);
    });

    it("should resolve natural language: 'starts with aleph and ends with mem'", () => {
      const res = lex.autoLookup("starts with aleph and ends with mem");
      expect(res.length).toBeGreaterThan(0);
      expect(res.every(w => w.language === "hebrew")).toBe(true);
      expect(res.some(w => w.strong_number === "H120")).toBe(true);
    });

    it("should resolve wildcard query: 'α*ω'", () => {
      const res = lex.autoLookup("α*ω");
      expect(res.length).toBeGreaterThan(0);
      expect(res.some(w => w.strong_number === "G25")).toBe(true);
    });

    it("should resolve English keyword query", () => {
      const res = lex.autoLookup("righteousness");
      expect(res.length).toBeGreaterThan(0);
    });
  });

  describe("Latin Dictionary (Lewis Elementary Latin)", () => {
    it("should look up classical Latin words", () => {
      const amor = lex.lookupWord("amor", "latin");
      expect(amor.length).toBeGreaterThan(0);
      expect(amor[0]?.language).toBe("latin");
      expect(amor[0]?.source).toBe("lewis");
      expect(amor[0]?.definition.toLowerCase()).toContain("love");
      expect(amor[0]?.gematria_value).toBe(161);

      const deus = lex.lookupWord("deus", "latin");
      expect(deus.length).toBeGreaterThan(0);
      expect(deus[0]?.definition.toLowerCase()).toContain("god");
      expect(deus[0]?.gematria_value).toBe(299);

      const pax = lex.lookupWord("pax", "latin");
      expect(pax.length).toBeGreaterThan(0);
      expect(pax[0]?.definition.toLowerCase()).toContain("peace");
    });

    it("should handle macrons in Latin lookups (e.g. vēritās)", () => {
      const veritas = lex.lookupWord("veritas", "latin");
      expect(veritas.length).toBeGreaterThan(0);
      expect(veritas[0]?.lemma).toContain("vēritās");
      expect(veritas[0]?.definition.toLowerCase()).toContain("truth");
    });
  });

  describe("Aramaic Dictionary (Strong's Biblical & Jastrow Talmudic)", () => {
    it("should find Biblical Aramaic words (e.g. Shlam H8001, Ab H2)", () => {
      const shlam = lex.findByStrong("H8001");
      expect(shlam).not.toBeNull();
      expect(shlam?.language).toBe("aramaic");
      expect(shlam?.definition).toContain("(Aramaic)");
      expect(shlam?.definition.toLowerCase()).toContain("prosperity");

      const ab = lex.findByStrong("H2");
      expect(ab?.language).toBe("aramaic");
      expect(ab?.definition).toContain("(Aramaic)");
    });

    it("should find Talmudic/Targumic Aramaic words from Jastrow", () => {
      const entry = lex.findByStrong("JAS_A00020");
      expect(entry).not.toBeNull();
      expect(entry?.language).toBe("aramaic");
      expect(entry?.source).toBe("jastrow");
      expect(entry?.lemma).toBe("אִבָּא");
    });
  });

  describe("Multi-Language Cross-Search", () => {
    it("should find 'peace' across Greek, Latin, Hebrew, and Aramaic", () => {
      const latinPeace = lex.searchMeaning("peace", { language: "latin" });
      expect(latinPeace.some(w => w.lemma_normalized === "pax")).toBe(true);

      const aramaicPeace = lex.searchMeaning("peace", { language: "aramaic" });
      expect(aramaicPeace.some(w => w.strong_number === "H8001")).toBe(true);

      const hebrewPeace = lex.searchMeaning("peace", { language: "hebrew" });
      expect(hebrewPeace.length).toBeGreaterThan(0);

      const greekPeace = lex.searchMeaning("peace", { language: "greek" });
      expect(greekPeace.length).toBeGreaterThan(0);
    });
  });

  describe("Standalone Helper Functions", () => {
    it("should export helper functions that work seamlessly", () => {
      expect(findByStrong("H1")?.strong_number).toBe("H1");
      expect(lookupWord("אב").length).toBeGreaterThan(0);
      expect(lookupWord("amor", "latin").length).toBeGreaterThan(0);
      expect(searchMeaning("grace").length).toBeGreaterThan(0);
      expect(findWordsByValue(3, "hebrew").length).toBeGreaterThan(0);
      expect(searchByLetters({ startsWith: "alpha", endsWith: "omega" }).length).toBeGreaterThan(0);
    });
  });
});
