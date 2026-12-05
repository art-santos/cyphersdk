import { describe, it, expect } from "bun:test";
import { formatCipherReport } from "./format-cipher-report.ts";
import type { CipherPipelineResult } from "./format-cipher-report.types.ts";

describe("formatCipherReport", () => {
  const mockResult: CipherPipelineResult = {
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

  it("should format complete Page 1 cipher report with Section A and Section B", () => {
    const report = formatCipherReport(mockResult);
    expect(report).toContain("GEOMETRIC MATRIX CIPHER REPORT: 4 & 3-LETTER WORDS (PAGE 1)");
    expect(report).toContain("1. GREEK SOURCE MATRIX (Input Text in 4x4 Grid):");
    expect(report).toContain("SECTION A: ALPHA-OMEGA ATBASH CIPHER (4 & 3-LETTER WORDS)");
    expect(report).toContain("2. GREEK ATBASH MATRIX (24-Letter Reciprocal Inversion):");
    expect(report).toContain("3. MIRRORED GREEK MATRIX (Horizontal Flip for LTR -> RTL Alignment):");
    expect(report).toContain("4. NUMERICAL ISOPSEPHY GRID (Atbash Values):");
    expect(report).toContain("5. FINAL HEBREW MISPAR GADOL MATRIX (With Atbash):");
    expect(report).toContain("SECTION B: DIRECT CONVERSION TO HEBREW (4 & 3-LETTER WORDS, WITHOUT ATBASH)");
    expect(report).toContain("6. DIRECT MIRRORED GREEK MATRIX (Horizontal Flip, Without Atbash):");
    expect(report).toContain("7. DIRECT NUMERICAL ISOPSEPHY GRID (Without Atbash):");
    expect(report).toContain("8. FINAL DIRECT HEBREW MISPAR GADOL MATRIX (Without Atbash):");
    expect(report).toContain("END OF PAGE 1 (4 & 3-LETTER WORDS REPORT)");
  });
});
