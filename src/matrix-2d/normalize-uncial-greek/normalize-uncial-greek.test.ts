/**
 * Universal Linguistic Matrix Model (ULMM) - Uncial Greek Normalization Test Suite
 *
 * Mathematical & Geometric Specifications:
 * - Normalization is an algebraic projection operator Π_Σ: Σ* -> ℳ_{1 × L}(Σ_24)
 * - Prepares raw textual sequences for isometric embedding into planar square matrices ℳ_{d × d}(Σ)
 *   and spatial tensor cubes ℳ_{d × d × d}(Σ).
 * - Canonical Versicle Invariants:
 *   * Line 2 (Keystone 4x4 versicle): "μετὰ τῶν ἁγίων· ἀμήν." -> "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" (16 uncials = 4²)
 *   * Line 1 (Cube of Grace 3x3x3): "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ" -> "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uncials = 3³)
 */

import { describe, it, expect } from "bun:test";
import { normalizeUncialGreek } from "./normalize-uncial-greek.ts";
import type {
  NormalizeUncialGreekInput,
  NormalizeUncialGreekParams,
  NormalizeUncialGreekResult,
} from "./normalize-uncial-greek.types.ts";

describe("normalizeUncialGreek component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct string scalar argument: normalizeUncialGreek(rawText)", () => {
      const result: NormalizeUncialGreekResult = normalizeUncialGreek("μετὰ τῶν ἁγίων· ἀμήν.");
      expect(result).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(typeof result).toBe("string");
      expect(result.length).toBe(16);
    });

    it("supports parameter object argument: normalizeUncialGreek({ rawText })", () => {
      const params: NormalizeUncialGreekParams = { rawText: "μετὰ τῶν ἁγίων· ἀμήν." };
      const result: NormalizeUncialGreekResult = normalizeUncialGreek(params);
      expect(result).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(typeof result).toBe("string");
      expect(result.length).toBe(16);
    });

    it("produces identical outputs between scalar and parameter object signatures", () => {
      const testCases = [
        "μετὰ τῶν ἁγίων· ἀμήν.",
        "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ",
        "σάρξ, ς, Ϛ, C, c",
        "123 ΑΒΓ! · 456",
      ];

      for (const text of testCases) {
        const direct = normalizeUncialGreek(text);
        const wrapped = normalizeUncialGreek({ rawText: text });
        expect(direct).toBe(wrapped);
      }
    });

    it("handles typed union input NormalizeUncialGreekInput seamlessly", () => {
      const stringInput: NormalizeUncialGreekInput = "Χριστός";
      const objectInput: NormalizeUncialGreekInput = { rawText: "Χριστός" };

      const resultString = normalizeUncialGreek(stringInput);
      const resultObject = normalizeUncialGreek(objectInput);

      expect(resultString).toBe("ΧΡΙΣΤΟΣ");
      expect(resultObject).toBe("ΧΡΙΣΤΟΣ");
      expect(resultString).toBe(resultObject);
    });
  });

  // ============================================================================
  // 2. CANONICAL VERSICLE INVARIANTS (REVELATION 22:21 & COLOPHON)
  // ============================================================================
  describe("Canonical Versicle Invariants (Revelation 22:21 & Colophon)", () => {
    it("normalizes Line 2 canonical: 'μετὰ τῶν ἁγίων· ἀμήν.' -> 'ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ' (16 letters, 4x4 Keystone)", () => {
      // Line 2 of Rev 22:21 embeds into the 4x4 Keystone Matrix M in M_{4x4}(Sigma)
      const input = "μετὰ τῶν ἁγίων· ἀμήν.";
      const result = normalizeUncialGreek(input);

      expect(result).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.length).toBe(16);

      // Verify exact 16 uncial scalar coordinates for 4x4 matrix indexing
      const expectedChars = [
        "Μ", "Ε", "Τ", "Α",
        "Τ", "Ω", "Ν", "Α",
        "Γ", "Ι", "Ω", "Ν",
        "Α", "Μ", "Η", "Ν",
      ];
      expect(result.split("")).toEqual(expectedChars);
    });

    it("normalizes Line 1 canonical: 'ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ' -> 'ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ' (27 letters, 3x3x3 Cube)", () => {
      // Line 1 of Rev 22:21 embeds into the 3x3x3 spatial tensor cube T in Sigma^{3x3x3}
      const input = "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ";
      const result = normalizeUncialGreek(input);

      expect(result).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(result.length).toBe(27);

      // Verify layer counts: 3 layers of 9 uncials each (total 27)
      const layer0 = result.slice(0, 9);
      const layer1 = result.slice(9, 18);
      const layer2 = result.slice(18, 27);

      expect(layer0).toBe("ΗΧΑΡΙΣΤΟΥ"); // Layer 0 (z=0, Top Sheet)
      expect(layer1).toBe("ΚΥΡΙΟΥΙΗΣ"); // Layer 1 (z=1, Middle Sheet)
      expect(layer2).toBe("ΟΥΧΡΙΣΤΟΥ"); // Layer 2 (z=2, Bottom Sheet)
    });
  });

  // ============================================================================
  // 3. DIACRITIC STRIPPING (ACCENTS, BREATHINGS, IOTA SUBSCRIPTS, DIAERESES)
  // ============================================================================
  describe("Diacritic Stripping (Accents, Breathings, Iota Subscripts)", () => {
    it("strips acute accents (oxia / tonos) across all vowels", () => {
      // ά, έ, ή, ί, ό, ύ, ώ -> Α, Ε, Η, Ι, Ο, Υ, Ω
      const acuteLower = "άέήίόύώ";
      expect(normalizeUncialGreek(acuteLower)).toBe("ΑΕΗΙΟΥΩ");

      const acuteUpper = "ΆΈΉΊΌΎΏ";
      expect(normalizeUncialGreek(acuteUpper)).toBe("ΑΕΗΙΟΥΩ");
    });

    it("strips grave accents (varia) across all vowels", () => {
      // ὰ, ὲ, ὴ, ὶ, ὸ, ὺ, ὼ -> Α, Ε, Η, Ι, Ο, Υ, Ω
      const graveLower = "ὰὲὴὶὸὺὼ";
      expect(normalizeUncialGreek(graveLower)).toBe("ΑΕΗΙΟΥΩ");

      const graveUpper = "ᾺῈῊῚῸῪῺ";
      expect(normalizeUncialGreek(graveUpper)).toBe("ΑΕΗΙΟΥΩ");
    });

    it("strips circumflex accents (perispomeni) across all vowels", () => {
      // ᾶ, ῆ, ῖ, ῦ, ῶ -> Α, Η, Ι, Υ, Ω
      const circumflex = "ᾶῆῖῦῶ";
      expect(normalizeUncialGreek(circumflex)).toBe("ΑΗΙΥΩ");
    });

    it("strips smooth breathings (psili) from initial vowels and rho", () => {
      // ἀ, ἐ, ἠ, ἰ, ὀ, ὐ, ὠ, ῤ -> Α, Ε, Η, Ι, Ο, Υ, Ω, Ρ
      const smooth = "ἀἐἠἰὀὐὠῤ";
      expect(normalizeUncialGreek(smooth)).toBe("ΑΕΗΙΟΥΩΡ");

      const smoothUpper = "ἈἘἨἸὈὨ";
      expect(normalizeUncialGreek(smoothUpper)).toBe("ΑΕΗΙΟΩ");
    });

    it("strips rough breathings (dasia) from initial vowels and rho", () => {
      // ἁ, ἑ, ἡ, ἱ, ὁ, ὑ, ὡ, ῥ -> Α, Ε, Η, Ι, Ο, Υ, Ω, Ρ
      const rough = "ἁἑἡἱὁὑὡῥ";
      expect(normalizeUncialGreek(rough)).toBe("ΑΕΗΙΟΥΩΡ");

      const roughUpper = "ἉἙἩἹὉὙὩῬ";
      expect(normalizeUncialGreek(roughUpper)).toBe("ΑΕΗΙΟΥΩΡ");
    });

    it("strips combined breathings and accents (oxia/varia/perispomeni with psili/dasia)", () => {
      // ἄ, ἅ, ἂ, ἃ, ἆ, ἇ
      expect(normalizeUncialGreek("ἄἅἂἃἆἇ")).toBe("ΑΑΑΑΑΑ");
      // ἔ, ἕ, ἒ, ἓ
      expect(normalizeUncialGreek("ἔἕἒἓ")).toBe("ΕΕΕΕ");
      // ἤ, ἥ, ἢ, ἣ, ἦ, ἧ
      expect(normalizeUncialGreek("ἤἥἢἣἦἧ")).toBe("ΗΗΗΗΗΗ");
      // ἴ, ἵ, ἲ, ἳ, ἶ, ἷ
      expect(normalizeUncialGreek("ἴἵἲἳἶἷ")).toBe("ΙΙΙΙΙΙ");
      // ὄ, ὅ, ὂ, ὃ
      expect(normalizeUncialGreek("ὄὅὂὃ")).toBe("ΟΟΟΟ");
      // ὔ, ὕ, ὒ, ὓ, ὖ, ὗ
      expect(normalizeUncialGreek("ὔὕὒὓὖὗ")).toBe("ΥΥΥΥΥΥ");
      // ὤ, ὥ, ὢ, ὣ, ὦ, ὧ
      expect(normalizeUncialGreek("ὤὥὢὣὦὧ")).toBe("ΩΩΩΩΩΩ");
    });

    it("strips diaeresis (dialytika) and combining dialytika with accents", () => {
      // ϊ, ϋ, ΐ, ῢ, ῗ, ῧ -> Ι, Υ, Ι, Υ, Ι, Υ
      expect(normalizeUncialGreek("ϊϋΐῢ")).toBe("ΙΥΙΥ");
      expect(normalizeUncialGreek("ΪΫ")).toBe("ΙΥ");
    });

    it("strips iota subscripts (ypogegrammeni) and isolated combining iota subscript (U+0345)", () => {
      // ᾳ, ῃ, ῳ -> Α, Η, Ω (iota subscript must NOT be retained as an additional uncial 'Ι')
      expect(normalizeUncialGreek("ᾳῃῳ")).toBe("ΑΗΩ");
      expect(normalizeUncialGreek("ᾴῄῴ")).toBe("ΑΗΩ");
      expect(normalizeUncialGreek("ᾷῇῷ")).toBe("ΑΗΩ");

      // Isolated combining iota subscript U+0345
      const textWithIsolatedSubscript = "Α\u0345Β\u0345";
      expect(normalizeUncialGreek(textWithIsolatedSubscript)).toBe("ΑΒ");
    });

    it("handles precomposed and Unicode NFD decomposed diacritic sequences identically", () => {
      // NFC precomposed vs NFD decomposed
      const nfc = "μετὰ τῶν ἁγίων· ἀμήν.";
      const nfd = nfc.normalize("NFD");
      expect(nfc).not.toBe(nfd); // Under the hood codepoints differ
      expect(normalizeUncialGreek(nfc)).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(normalizeUncialGreek(nfd)).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });

    it("strips Unicode combining marks block U+0300 through U+036F", () => {
      // Explicitly construct string with various combining characters
      const withCombiningMarks = "Α\u0300Β\u0301Γ\u0302Δ\u0303Ε\u0304Ζ\u0308Η\u0313Θ\u0314Ι\u0342";
      expect(normalizeUncialGreek(withCombiningMarks)).toBe("ΑΒΓΔΕΖΗΘΙ");
    });
  });

  // ============================================================================
  // 4. SIGMA NORMALIZATION (ς, Ϛ, C, c -> Σ)
  // ============================================================================
  describe("Sigma Normalization (ς, Ϛ, C, c, σ -> Σ)", () => {
    it("normalizes final sigma 'ς' (U+03C2) to capital uncial Sigma 'Σ'", () => {
      expect(normalizeUncialGreek("λόγος")).toBe("ΛΟΓΟΣ");
      expect(normalizeUncialGreek("ἅγιος ἅγιος ἅγιος")).toBe("ΑΓΙΟΣΑΓΙΟΣΑΓΙΟΣ");
      expect(normalizeUncialGreek("ς")).toBe("Σ");
    });

    it("normalizes lowercase medial sigma 'σ' (U+03C3) to capital uncial Sigma 'Σ'", () => {
      expect(normalizeUncialGreek("σοφία")).toBe("ΣΟΦΙΑ");
      expect(normalizeUncialGreek("πίστις")).toBe("ΠΙΣΤΙΣ");
    });

    it("normalizes capital Sigma 'Σ' (U+03A3) to itself", () => {
      expect(normalizeUncialGreek("ΣΟΦΙΑ")).toBe("ΣΟΦΙΑ");
      expect(normalizeUncialGreek("Σ")).toBe("Σ");
    });

    it("normalizes Greek lunate sigma symbol 'ϲ' (U+03F2) to capital uncial Sigma 'Σ'", () => {
      // Lunate sigma is widely used in Codex Sinaiticus, Vaticanus, and Alexandrinus
      expect(normalizeUncialGreek("ΙΗϹΟΥϹ")).toBe("ΙΗΣΟΥΣ");
      expect(normalizeUncialGreek("ΧΡΙϹΤΟϹ")).toBe("ΧΡΙΣΤΟΣ");
      expect(normalizeUncialGreek("ϲ")).toBe("Σ");
    });

    it("normalizes Greek stigma / archaic lunate variant 'Ϛ' (U+03DA) to capital uncial Sigma 'Σ'", () => {
      expect(normalizeUncialGreek("Ϛ")).toBe("Σ");
      expect(normalizeUncialGreek("ΙΗϚΟΥϚ")).toBe("ΙΗΣΟΥΣ");
    });

    it("normalizes Latin lunate lookalikes 'C' (U+0043) and 'c' (U+0063) to capital uncial Sigma 'Σ'", () => {
      // Manuscript transcriptions frequently substitute Latin C/c for Greek lunate sigma
      expect(normalizeUncialGreek("ΙΗCΟΥC")).toBe("ΙΗΣΟΥΣ");
      expect(normalizeUncialGreek("ΧΡΙCΤΟC")).toBe("ΧΡΙΣΤΟΣ");
      expect(normalizeUncialGreek("C")).toBe("Σ");
      expect(normalizeUncialGreek("c")).toBe("Σ");
    });

    it("normalizes complex strings with all sigma variants interleaved", () => {
      const allSigmas = "σ ς ϲ Ϛ C c Σ";
      expect(normalizeUncialGreek(allSigmas)).toBe("ΣΣΣΣΣΣΣ");
      expect(normalizeUncialGreek("σάρξ, ς, Ϛ, C, c")).toBe("ΣΑΡΞΣΣΣΣ");
    });
  });

  // ============================================================================
  // 5. NOISE, PUNCTUATION, WHITESPACE, AND NUMBER STRIPPING
  // ============================================================================
  describe("Noise, Punctuation, Whitespace, and Number Stripping", () => {
    it("strips modern and Greek punctuation marks", () => {
      // Periods, commas, semicolons, question marks, colons, ano teleia, dashes, quotes
      const punctuated = "λόγος, φῶς. ζωή; ἀλήθεια: εἰρήνη· δόξα—χάρις! «νίκη» (τέλος) [ἀμήν]";
      const normalized = normalizeUncialGreek(punctuated);
      expect(normalized).toBe("ΛΟΓΟΣΦΩΣΖΩΗΑΛΗΘΕΙΑΕΙΡΗΝΗΔΟΞΑΧΑΡΙΣΝΙΚΗΤΕΛΟΣΑΜΗΝ");
    });

    it("strips Greek ano teleia (·, U+0387) and Greek question mark (; U+037E)", () => {
      expect(normalizeUncialGreek("ἁγίων·")).toBe("ΑΓΙΩΝ");
      expect(normalizeUncialGreek("τίς;")).toBe("ΤΙΣ");
    });

    it("strips all whitespace characters (spaces, tabs, newlines, carriage returns, NBSP)", () => {
      const whitespaceText = "  \t \n μετὰ \r\n τῶν \u00A0 ἁγίων \t ἀμήν. \n ";
      expect(normalizeUncialGreek(whitespaceText)).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });

    it("strips Arabic digits and verse citations", () => {
      const withNumbers = "22:21 μετὰ 12 τῶν 34 ἁγίων 56· ἀμήν 789.";
      expect(normalizeUncialGreek(withNumbers)).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");

      const verseHeader = "ΕΠΙΦΑΝΕΙΑ 22:21 - ΚΕΦΑΛΑΙΟΝ 1";
      expect(normalizeUncialGreek(verseHeader)).toBe("ΕΠΙΦΑΝΕΙΑΚΕΦΑΛΑΙΟΝ");
    });

    it("strips Latin alphabet noise (excluding lunate C/c)", () => {
      // Latin letters should be completely eliminated
      const mixedGreekLatin = "Codex Sinaiticus μετὰ τῶν ἁγίων· ἀμήν. Rev 22:21";
      // Note: 'C' in 'Codex' maps to 'Σ', remaining Latin letters are stripped
      // Codex -> Σ, Sinaiticus -> Σ + C(=Σ) -> ΣΣ
      // Let's test with strictly non-C Latin:
      const nonCLatin = "Alexandrinus μετὰ τῶν ἁγίων· ἀμήν.";
      expect(normalizeUncialGreek(nonCLatin)).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });

    it("strips brackets, braces, asterisks, editorial symbols, and musical notations", () => {
      const editorial = "⟦μετὰ⟧ [τῶν] {ἁγίων} *ἀμήν* †‡§";
      expect(normalizeUncialGreek(editorial)).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });
  });

  // ============================================================================
  // 6. UNIVERSAL LINGUISTIC MATRIX MODEL (ULMM) ALPHABET WHITELIST
  // ============================================================================
  describe("ULMM Alphabet Whitelist & Mathematical Matrix Model Invariants", () => {
    const CANONICAL_24_UNCIALS = [
      "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ",
      "Ι", "Κ", "Λ", "Μ", "Ν", "Ξ", "Ο", "Π",
      "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω",
    ];

    it("maps the entire lowercase Greek alphabet (24 letters) to canonical uncials in Σ_24", () => {
      const lowercaseAlphabet = "αβγδεζηθικλμνξοπρστυφχψω";
      const result = normalizeUncialGreek(lowercaseAlphabet);

      expect(result).toBe("ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ");
      expect(result.length).toBe(24);
      expect(result.split("")).toEqual(CANONICAL_24_UNCIALS);
    });

    it("guarantees every character in the output belongs strictly to Σ_24", () => {
      const testInputs = [
        "μετὰ τῶν ἁγίων· ἀμήν.",
        "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ",
        "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.",
      ];

      for (const text of testInputs) {
        const normalized = normalizeUncialGreek(text);
        for (const char of normalized) {
          expect(CANONICAL_24_UNCIALS).toContain(char);
          const code = char.charCodeAt(0);
          expect(code >= 0x0391 && code <= 0x03a9).toBe(true);
        }
      }
    });

    it("preserves scalar matrix dimension property: length of uncial output equals rank of row vector w in ℳ_{1 × L}(Σ)", () => {
      const line2 = normalizeUncialGreek("μετὰ τῶν ἁγίων· ἀμήν.");
      // For Line 2, L = 16 = 4^2: isometric to 4x4 matrix
      expect(line2.length).toBe(16);
      expect(Math.sqrt(line2.length)).toBe(4);

      const line1 = normalizeUncialGreek("ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ");
      // For Line 1, L = 27 = 3^3: isometric to 3x3x3 tensor cube
      expect(line1.length).toBe(27);
      expect(Math.cbrt(line1.length)).toBe(3);
    });
  });

  // ============================================================================
  // 7. BOUNDARY & EDGE CASES
  // ============================================================================
  describe("Boundary & Edge Cases", () => {
    it("returns an empty string when given an empty string", () => {
      expect(normalizeUncialGreek("")).toBe("");
      expect(normalizeUncialGreek({ rawText: "" })).toBe("");
    });

    it("returns an empty string when given whitespace-only string", () => {
      expect(normalizeUncialGreek("   \t  \n  \r  ")).toBe("");
      expect(normalizeUncialGreek({ rawText: "   " })).toBe("");
    });

    it("returns an empty string when given punctuation and symbols only", () => {
      expect(normalizeUncialGreek(".,;:!?-—·()[]{}«»")).toBe("");
    });

    it("returns an empty string when given Arabic digits only", () => {
      expect(normalizeUncialGreek("1234567890")).toBe("");
    });

    it("returns an empty string when given Latin text without 'C' or 'c'", () => {
      expect(normalizeUncialGreek("HELLO WORLD")).toBe("");
    });

    it("returns identical string when text is already pure uppercase uncial scriptio continua", () => {
      const pureUncial = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ";
      expect(normalizeUncialGreek(pureUncial)).toBe(pureUncial);
    });

    it("handles single-character Greek uncials correctly", () => {
      expect(normalizeUncialGreek("α")).toBe("Α");
      expect(normalizeUncialGreek("ᾠ")).toBe("Ω");
      expect(normalizeUncialGreek("ς")).toBe("Σ");
      expect(normalizeUncialGreek("ϲ")).toBe("Σ");
      expect(normalizeUncialGreek("Ϛ")).toBe("Σ");
      expect(normalizeUncialGreek("C")).toBe("Σ");
      expect(normalizeUncialGreek("c")).toBe("Σ");
    });
  });

  // ============================================================================
  // 8. IMMUTABILITY, PURITY & DETERMINISM
  // ============================================================================
  describe("Immutability, Purity & Determinism", () => {
    it("never mutates frozen parameter objects", () => {
      const frozenParams: NormalizeUncialGreekParams = Object.freeze({
        rawText: "μετὰ τῶν ἁγίων· ἀμήν.",
      });

      const result = normalizeUncialGreek(frozenParams);
      expect(result).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(frozenParams.rawText).toBe("μετὰ τῶν ἁγίων· ἀμήν.");
      expect(Object.isFrozen(frozenParams)).toBe(true);
    });

    it("is purely deterministic: repeated executions return identical results", () => {
      const input = "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ";
      const call1 = normalizeUncialGreek(input);
      const call2 = normalizeUncialGreek(input);
      const call3 = normalizeUncialGreek({ rawText: input });

      expect(call1).toBe(call2);
      expect(call2).toBe(call3);
      expect(call1).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
    });

    it("has zero side-effects on original variable values", () => {
      const originalText = "μετὰ τῶν ἁγίων· ἀμήν.";
      const copy = originalText.slice();
      normalizeUncialGreek(originalText);

      expect(originalText).toBe(copy);
      expect(originalText).toBe("μετὰ τῶν ἁγίων· ἀμήν.");
    });
  });
});
