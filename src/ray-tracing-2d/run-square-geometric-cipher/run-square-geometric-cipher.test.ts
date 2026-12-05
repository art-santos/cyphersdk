import { describe, it, expect } from "bun:test";
import { runSquareGeometricCipher } from "./run-square-geometric-cipher.ts";

describe("runSquareGeometricCipher", () => {
  const rawInput = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ";

  it("executes the complete pipeline on raw Greek text for both Atbash and Direct branches", () => {
    const result = runSquareGeometricCipher(rawInput, { includeTriangles: false });

    expect(result.cleanedUncial).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    expect(result.dimension).toBe(4);
    expect(result.sourceMatrix[0]).toEqual(["Μ", "Ε", "Τ", "Α"]);
    expect(result.sourceMatrix[1]).toEqual(["Τ", "Ω", "Ν", "Α"]);
    expect(result.sourceMatrix[2]).toEqual(["Γ", "Ι", "Ω", "Ν"]);
    expect(result.sourceMatrix[3]).toEqual(["Α", "Μ", "Η", "Ν"]);

    // Atbash branch verification
    expect(result.atbashGreekMatrix[0]).toEqual(["Ν", "Υ", "Ζ", "Ω"]);
    expect(result.mirroredGreekMatrix[0]).toEqual(["Ω", "Ζ", "Υ", "Ν"]);
    expect(result.hebrewMatrix[0]).toEqual(["ף", "ז", "ת", "נ"]);
    expect(result.hebrewMatrix[1]).toEqual(["ף", "מ", "א", "ז"]);
    expect(result.hebrewMatrix[2]).toEqual(["מ", "א", "פ", "ם"]);
    expect(result.hebrewMatrix[3]).toEqual(["מ", "ר", "נ", "ף"]);
    expect(result.numericalGrid.totalSum).toBe(3916);
    expect(result.rays.length).toBeGreaterThanOrEqual(36);
    expect(result.wordPaths.some(w => w.word === "ראמז")).toBe(true);

    // Direct branch (without Atbash) verification
    expect(result.directMirroredGreekMatrix[0]).toEqual(["Α", "Τ", "Ε", "Μ"]);
    expect(result.directMirroredGreekMatrix[1]).toEqual(["Α", "Ν", "Ω", "Τ"]);
    expect(result.directMirroredGreekMatrix[2]).toEqual(["Ν", "Ω", "Ι", "Γ"]);
    expect(result.directMirroredGreekMatrix[3]).toEqual(["Ν", "Η", "Μ", "Α"]);

    expect(result.directNumericalGrid.grid).toEqual([
      [1, 300, 5, 40],
      [1, 50, 800, 300],
      [50, 800, 10, 3],
      [50, 8, 40, 1]
    ]);
    expect(result.directNumericalGrid.rowSums).toEqual([346, 1151, 863, 99]);
    expect(result.directNumericalGrid.colSums).toEqual([102, 1158, 855, 344]);
    expect(result.directNumericalGrid.mainDiagonalSum).toBe(62);
    expect(result.directNumericalGrid.antiDiagonalSum).toBe(1690);
    expect(result.directNumericalGrid.totalSum).toBe(2459);

    expect(result.directHebrewMatrix[0]).toEqual(["א", "ש", "ה", "מ"]);
  });

  it("supports parameter object invocation", () => {
    const result = runSquareGeometricCipher({
      rawText: rawInput,
      options: { includeTriangles: false }
    });
    expect(result.cleanedUncial).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    expect(result.dimension).toBe(4);
  });
});
