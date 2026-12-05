import { describe, it, expect } from "bun:test";
import { formatDynamicSynthesis } from "./format-dynamic-synthesis.ts";
import type { CipherPipelineResult, ExtractedWordPath } from "../../ray-tracing-2d/index.ts";

describe("formatDynamicSynthesis", () => {
  const rev22Result: CipherPipelineResult = {
    sourceRaw: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ",
    cleanedUncial: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ",
    dimension: 4,
    sourceMatrix: [["Μ", "Ε", "Τ", "Α"], ["Τ", "Ω", "Ν", "Α"], ["Γ", "Ι", "Ω", "Ν"], ["Α", "Μ", "Η", "Ν"]],
    sourceNumericalGrid: { grid: [[40, 5, 300, 1], [300, 800, 50, 1], [3, 10, 800, 50], [1, 40, 8, 50]], rowSums: [346, 1151, 863, 99], colSums: [344, 855, 1158, 102], mainDiagonalSum: 898, antiDiagonalSum: 314, totalSum: 2459 },
    greekRays: [],
    greekWordPaths: [],
    atbashGreekMatrix: [["Ν", "Η", "Μ", "Α"], ["Μ", "Ω", "Τ", "Α"], ["Τ", "Ι", "Ω", "Τ"], ["Α", "Ν", "Ε", "Τ"]],
    mirroredGreekMatrix: [["Α", "Μ", "Η", "Ν"], ["Α", "Τ", "Ω", "Μ"], ["Τ", "Ω", "Ι", "Τ"], ["Τ", "Ε", "Ν", "Α"]],
    numericalGrid: { grid: [[1, 40, 8, 50], [1, 300, 800, 40], [300, 800, 10, 300], [300, 5, 50, 1]], rowSums: [99, 1141, 1410, 356], colSums: [602, 1145, 868, 391], mainDiagonalSum: 1112, antiDiagonalSum: 901, totalSum: 3006 },
    hebrewMatrix: [["א", "מ", "ח", "נ"], ["א", "ש", "ת", "מ"], ["ש", "ת", "י", "ש"], ["ש", "ה", "נ", "א"]],
    rays: [],
    wordPaths: [],
    directMirroredGreekMatrix: [["Α", "Τ", "Ε", "Μ"], ["Α", "Ν", "Ω", "Τ"], ["Ν", "Ω", "Ι", "Γ"], ["Ν", "Η", "Μ", "Α"]],
    directNumericalGrid: { grid: [[1, 300, 5, 40], [1, 50, 800, 300], [50, 800, 10, 3], [50, 8, 40, 1]], rowSums: [346, 1151, 863, 99], colSums: [102, 1158, 855, 344], mainDiagonalSum: 862, antiDiagonalSum: 350, totalSum: 2459 },
    directHebrewMatrix: [["א", "ש", "ה", "מ"], ["א", "נ", "ת", "ש"], ["נ", "ת", "י", "ג"], ["נ", "ח", "מ", "א"]],
    directRays: [],
    directWordPaths: []
  };

  it("should return canonical 27 synthesis for Revelation 22:21 exemplar", () => {
    const report = formatDynamicSynthesis(rev22Result);
    expect(report).toContain("CANONICAL 27-WORD CRYPTOGRAPHIC SYNTHESIS");
    expect(report).toContain("PART 1: THE 11 GREEK WORDS");
    expect(report).toContain("PART 2: THE 12 HEBREW DIRECTIONAL WORDS");
    expect(report).toContain("PART 3: THE 4 HEBREW SERPENT RIBBON WORDS");
    expect(report).toContain("PART 4: THE HEBREW TRIANGLE WORDS");
  });

  it("should dynamically synthesize parts for non-exemplar arbitrary input", () => {
    const customResult: CipherPipelineResult = {
      ...rev22Result,
      sourceRaw: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ",
      cleanedUncial: "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣ",
      wordPaths: [
        {
          word: "שם",
          orthographicWord: "שם",
          length: 2,
          rayId: "RAY_1",
          rayName: "Row 0 LTR",
          direction: "HORIZONTAL_LTR",
          algorithmType: "STRAIGHT_RAY",
          coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }],
          values: [300, 40],
          gematriaSum: 340,
          numericalSequence: "ש:300 + ם:40 = 340",
          hebrewMatches: [{ strongNumber: "H8034", lemma: "שֵׁם", definition: "name", language: "hebrew", source: "strongs" }],
          aramaicMatches: [],
          hasDictionaryMatch: true
        }
      ],
      greekWordPaths: [
        {
          word: "ΛΟΓΟΣ",
          orthographicWord: "ΛΟΓΟΣ",
          length: 5,
          rayId: "G_RAY",
          rayName: "Col 0 TTB",
          direction: "VERTICAL_TTB",
          algorithmType: "STRAIGHT_RAY",
          coordinates: [{ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 }],
          values: [30, 70, 3, 70, 200],
          gematriaSum: 373,
          numericalSequence: "Λ:30 + Ο:70 + Γ:3 + Ο:70 + Σ:200 = 373",
          hebrewMatches: [],
          aramaicMatches: [],
          greekMatches: [{ strongNumber: "G3056", lemma: "λόγος", definition: "word, speech", language: "greek", source: "strongs" }],
          hasDictionaryMatch: true
        }
      ]
    };

    const report = formatDynamicSynthesis(customResult);
    expect(report).toContain('DYNAMIC CRYPTOGRAPHIC SYNTHESIS: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ"');
    expect(report).toContain("PART 1: THE 1 GREEK WORDS");
    expect(report).toContain("ΛΟΓΟΣ");
    expect(report).toContain("PART 2: THE 1 HEBREW DIRECTIONAL WORDS");
    expect(report).toContain("שם");
    expect(report).toContain("PART 3: THE 0 HEBREW SERPENT RIBBON WORDS");
    expect(report).toContain("PART 4: THE 0 HEBREW TRIANGLE WORDS");
  });

  it("should respect maxWordsPerPart option", () => {
    const manyPaths: ExtractedWordPath[] = Array.from({ length: 10 }, (_, i) => ({
      word: `אב${i}`,
      orthographicWord: `אב${i}`,
      length: 3,
      rayId: `RAY_${i}`,
      rayName: `Row ${i}`,
      direction: "HORIZONTAL_LTR",
      algorithmType: "STRAIGHT_RAY",
      coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
      values: [1, 2, i],
      gematriaSum: 3 + i,
      numericalSequence: `א:1 + ב:2 + ${i}`,
      hebrewMatches: [{ strongNumber: `H${i}`, lemma: `lemma${i}`, definition: `def${i}`, language: "hebrew", source: "strongs" }],
      aramaicMatches: [],
      hasDictionaryMatch: true
    }));

    const result: CipherPipelineResult = {
      ...rev22Result,
      sourceRaw: "CUSTOM",
      cleanedUncial: "CUSTOM",
      wordPaths: manyPaths
    };

    const report = formatDynamicSynthesis(result, { maxWordsPerPart: 3 });
    expect(report).toContain("PART 2: THE 3 HEBREW DIRECTIONAL WORDS");
  });
});
