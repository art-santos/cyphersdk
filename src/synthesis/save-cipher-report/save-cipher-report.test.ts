import { describe, it, expect, afterAll } from "bun:test";
import { saveCipherReport } from "./save-cipher-report.ts";
import type { CipherPipelineResult } from "./save-cipher-report.types.ts";
import { unlink } from "node:fs/promises";

describe("saveCipherReport", () => {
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

  const testBasePath = "/tmp/opencode/unit_test_cipher.txt";
  const filesToCleanup: string[] = [
    testBasePath,
    "/tmp/opencode/unit_test_cipher_direct_words.txt",
    "/tmp/opencode/unit_test_cipher_alpha_omega_words.txt",
    "/tmp/opencode/unit_test_cipher_2letters.txt",
    "direct_words.txt",
    "alpha_omega_words.txt"
  ];

  afterAll(async () => {
    for (const f of filesToCleanup) {
      try {
        await unlink(f);
      } catch {
        // ignore if not present
      }
    }
  });

  it("should write 4 report files and return their paths", async () => {
    const saved = await saveCipherReport(mockResult, testBasePath);
    expect(saved.primaryPath).toBe(testBasePath);
    expect(saved.directWordsPath).toBe("/tmp/opencode/unit_test_cipher_direct_words.txt");
    expect(saved.alphaOmegaWordsPath).toBe("/tmp/opencode/unit_test_cipher_alpha_omega_words.txt");
    expect(saved.twoLetterPath).toBe("/tmp/opencode/unit_test_cipher_2letters.txt");

    const primaryContent = await Bun.file(saved.primaryPath).text();
    expect(primaryContent).toContain("GEOMETRIC MATRIX CIPHER REPORT");

    const directContent = await Bun.file(saved.directWordsPath).text();
    expect(directContent).toContain("WORDS EXTRACTED VIA DIRECT SEMITIC TRANSCRIPTION");

    const aoContent = await Bun.file(saved.alphaOmegaWordsPath).text();
    expect(aoContent).toContain("WORDS EXTRACTED VIA ALPHA-OMEGA RECIPROCAL CIPHER");

    const twoLetterContent = await Bun.file(saved.twoLetterPath).text();
    expect(twoLetterContent).toContain("GEOMETRIC MATRIX CIPHER: 2-LETTER WORDS REPORT");
  });
});
