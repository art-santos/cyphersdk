import { describe, expect, it } from "bun:test";
import { calculateDual16MatrixCoupling } from "./calculate-dual-16-matrix-coupling.ts";
import {
  DUAL_16_MATRIX_COUPLING_INVARIANT,
  LINE2_CANONICAL_INVARIANT,
  COLOPHON_HEBREW_INVARIANT,
  COLOPHON_PLAINTEXT_ISOPSEPHY,
  FIBONACCI_20,
  FIBONACCI_20_DELTA,
  GOLDEN_RATIO_DENOMINATOR,
  GOLDEN_RATIO_CONVERGENCE,
} from "./calculate-dual-16-matrix-coupling.types.ts";

describe("calculateDual16MatrixCoupling", () => {
  it("should normalize Colophon text 'ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.' to 16 uppercase uncial Greek characters", () => {
    const coupling = calculateDual16MatrixCoupling();

    expect(coupling).toBeDefined();
    const rawColophon = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";
    const normalized = rawColophon.replace(/[^Α-Ωα-ω]/g, "");
    expect(normalized.length).toBe(16);
    expect(coupling.colophonText.replace(/[^Α-Ωα-ω]/g, "").length).toBe(16);
  });

  it("should calculate Greek plaintext isopsephy sum 2459", () => {
    const coupling = calculateDual16MatrixCoupling();

    expect(coupling.colophonPlaintextIsopsephy).toBe(COLOPHON_PLAINTEXT_ISOPSEPHY);
  });

  it("should construct 4x4 Colophon Hebrew Atbash matrix with total sum 2801", () => {
    const coupling = calculateDual16MatrixCoupling();

    expect(coupling.colophonHebrewMatrixSum).toBe(COLOPHON_HEBREW_INVARIANT);
    expect(coupling.colophonHebrewMatrix.length).toBe(4);
    for (const row of coupling.colophonHebrewMatrix) {
      expect(row.length).toBe(4);
    }
  });

  it("should assert Dual 16-Matrix Coupling Invariant equation: 3916 + 2801 = 6717", () => {
    const coupling = calculateDual16MatrixCoupling();

    expect(coupling.line2MatrixSum).toBe(LINE2_CANONICAL_INVARIANT);
    expect(coupling.colophonHebrewMatrixSum).toBe(COLOPHON_HEBREW_INVARIANT);
    expect(coupling.combinedCouplingInvariant).toBe(DUAL_16_MATRIX_COUPLING_INVARIANT);
    expect(coupling.line2MatrixSum + coupling.colophonHebrewMatrixSum).toBe(DUAL_16_MATRIX_COUPLING_INVARIANT);
    expect(coupling.isCouplingConserved).toBe(true);
  });

  it("should verify Fibonacci 20 connection: F_20 - 6717 = 6765 - 6717 = 48", () => {
    const coupling = calculateDual16MatrixCoupling();

    expect(FIBONACCI_20).toBe(6765);
    expect(FIBONACCI_20 - coupling.combinedCouplingInvariant).toBe(FIBONACCI_20_DELTA);
    expect(coupling.fibonacciDelta).toBe(48);
  });

  it("should verify Golden ratio convergence: 6717 / 4144 = 1.620898...", () => {
    const coupling = calculateDual16MatrixCoupling();

    const ratio = coupling.combinedCouplingInvariant / GOLDEN_RATIO_DENOMINATOR;
    expect(ratio).toBeCloseTo(GOLDEN_RATIO_CONVERGENCE, 6);
    expect(ratio.toFixed(6)).toBe("1.620898");
    expect(coupling.goldenRatioRatio).toBeCloseTo(GOLDEN_RATIO_CONVERGENCE, 6);
  });

  it("should detect primary Messianic root Pesach (148) in Colophon Hebrew matrix", () => {
    const coupling = calculateDual16MatrixCoupling();

    const pesach = coupling.detectedMessianicRoots.find(
      (r) => r.root.includes("פסח") || (r.transliteration && r.transliteration.toLowerCase().includes("pesach"))
    );
    expect(pesach).toBeDefined();
    expect(pesach!.gematria).toBe(148);
  });

  it("should detect primary Messianic root Chakam (68) in Colophon Hebrew matrix", () => {
    const coupling = calculateDual16MatrixCoupling();

    const chakam = coupling.detectedMessianicRoots.find(
      (r) => r.root.includes("חכם") || (r.transliteration && r.transliteration.toLowerCase().includes("chakam"))
    );
    expect(chakam).toBeDefined();
    expect(chakam!.gematria).toBe(68);
  });

  it("should detect secondary Messianic roots Hafak (85), Kesef (880), and Abah (9)", () => {
    const coupling = calculateDual16MatrixCoupling();

    const hafak = coupling.detectedMessianicRoots.find(
      (r) => r.transliteration?.toLowerCase().includes("hafak") || r.root.includes("הפך")
    );
    expect(hafak).toBeDefined();
    expect(hafak!.gematria).toBe(85);

    const kesef = coupling.detectedMessianicRoots.find(
      (r) => r.transliteration?.toLowerCase().includes("kesef") || r.root.includes("כסף")
    );
    expect(kesef).toBeDefined();
    expect(kesef!.gematria).toBe(880);

    const abah = coupling.detectedMessianicRoots.find(
      (r) => r.transliteration?.toLowerCase().includes("abah") || r.root.includes("אבה")
    );
    expect(abah).toBeDefined();
    expect(abah!.gematria).toBe(9);
  });

  it("should support custom Line 2 and Colophon text parameters", () => {
    const custom = calculateDual16MatrixCoupling("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.", "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");

    expect(custom).toBeDefined();
    expect(custom.combinedCouplingInvariant).toBe(6717);
    expect(custom.isCouplingConserved).toBe(true);
  });

  it("should support parameter object invocation signature", () => {
    const custom = calculateDual16MatrixCoupling({
      line2Text: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.",
      colophonText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.",
    });

    expect(custom).toBeDefined();
    expect(custom.combinedCouplingInvariant).toBe(6717);
  });
});
