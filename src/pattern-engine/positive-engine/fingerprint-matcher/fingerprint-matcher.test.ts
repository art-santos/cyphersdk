import { describe, expect, it } from "bun:test";
import type { GridData } from "../../../core/grid/grid.types.ts";
import type { DirectedWordPath } from "../eulerian-circuit-validator/eulerian-circuit-validator.types.ts";
import {
  generateCipherFingerprint,
  compareFingerprints,
  type CipherFingerprint,
  type FingerprintComparison,
} from "./index.ts";

describe("TB-116: Cipher Fingerprint Matcher Quad", () => {
  /**
   * Canonical 4x4 Decrypted Hebrew Atbash Matrix (Revelation 22:21).
   * Values correspond to Mispar Gadol gematria:
   * Row 0: [ ף:800, ז:7,   ת:400, נ:50  ] -> Sum: 1257
   * Row 1: [ ף:800, מ:40,  א:1,   ז:7   ] -> Sum:  848
   * Row 2: [ מ:40,  א:1,   פ:80,  ם:600 ] -> Sum:  721
   * Row 3: [ מ:40,  ר:200, נ:50,  ף:800 ] -> Sum: 1090
   * Grand Total: 3916
   * Four Corners: (0,0)=800 + (0,3)=50 + (3,0)=40 + (3,3)=800 = 1690
   * Anti-Diagonal: (0,3)=50 + (1,2)=1 + (2,1)=1 + (3,0)=40 = 92
   */
  const CANONICAL_MATRIX: GridData = Object.freeze([
    Object.freeze([800, 7, 400, 50]),
    Object.freeze([800, 40, 1, 7]),
    Object.freeze([40, 1, 80, 600]),
    Object.freeze([40, 200, 50, 800]),
  ]);

  /**
   * Verified closed Eulerian circuit forming a 4-segment perimeter loop.
   */
  const CANONICAL_PATHS: readonly DirectedWordPath[] = [
    { id: "ray-top", word: "ףזתנ", start: [0, 0], end: [0, 3] },
    { id: "ray-right", word: "נזםף", start: [0, 3], end: [3, 3] },
    { id: "ray-bottom", word: "ףנרמ", start: [3, 3], end: [3, 0] },
    { id: "ray-left", word: "ממףף", start: [3, 0], end: [0, 0] },
  ];

  /**
   * Perturbed matrix where corner values are altered.
   */
  const PERTURBED_MATRIX: GridData = Object.freeze([
    Object.freeze([700, 7, 400, 50]),
    Object.freeze([800, 40, 1, 7]),
    Object.freeze([40, 1, 80, 600]),
    Object.freeze([40, 200, 50, 800]),
  ]);

  // ---------------------------------------------------------------------------
  // Scenario 1: Canonical Fingerprint Generation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Canonical Fingerprint Generation", () => {
    it("produces a fingerprint with grand total 3916, corners 1690, and anti-diagonal 92", () => {
      const fingerprint: CipherFingerprint = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      expect(fingerprint.grandTotal).toBe(3916);
      expect(fingerprint.fourCornersSum).toBe(1690);
      expect(fingerprint.antiDiagonalTrace).toBe(92);
      expect(fingerprint.hasEulerianCircuit).toBe(true);
      expect(fingerprint.algebraicSignature).toBeString();
      expect(fingerprint.algebraicSignature.length).toBeGreaterThan(0);
      expect(fingerprint.geometricSignature).toBeString();
      expect(fingerprint.geometricSignature.length).toBeGreaterThan(0);
      expect(fingerprint.id).toBeString();
      expect(fingerprint.id.startsWith("fp_")).toBe(true);
      expect(fingerprint.timestamp).toBeNumber();
      expect(fingerprint.maxKeystoneDegree).toBeGreaterThanOrEqual(2);
      expect(fingerprint.symmetryBalanceScore).toBeGreaterThanOrEqual(0.0);
      expect(fingerprint.symmetryBalanceScore).toBeLessThanOrEqual(1.0);
    });

    it("generates deterministic signatures for identical inputs", () => {
      const fp1 = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });
      const fp2 = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      expect(fp1.algebraicSignature).toBe(fp2.algebraicSignature);
      expect(fp1.geometricSignature).toBe(fp2.geometricSignature);
      expect(fp1.id).toBe(fp2.id);
      expect(fp1.grandTotal).toBe(fp2.grandTotal);
      expect(fp1.fourCornersSum).toBe(fp2.fourCornersSum);
      expect(fp1.antiDiagonalTrace).toBe(fp2.antiDiagonalTrace);
    });

    it("handles matrix without paths gracefully", () => {
      const fp = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
      });

      expect(fp.grandTotal).toBe(3916);
      expect(fp.fourCornersSum).toBe(1690);
      expect(fp.antiDiagonalTrace).toBe(92);
      expect(fp.hasEulerianCircuit).toBe(false);
      expect(fp.maxKeystoneDegree).toBe(0);
      expect(fp.symmetryBalanceScore).toBeGreaterThanOrEqual(0.0);
      expect(fp.symmetryBalanceScore).toBeLessThanOrEqual(1.0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Self-Comparison Perfect Score
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Self-Comparison Perfect Score", () => {
    it("asserts overallScore === 1.0 and isAuthenticated === true when compared to itself", () => {
      const canonicalFp = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      const comparison: FingerprintComparison = compareFingerprints(
        canonicalFp,
        canonicalFp
      );

      expect(comparison.overallScore).toBe(1.0);
      expect(comparison.algebraicScore).toBe(1.0);
      expect(comparison.geometricScore).toBe(1.0);
      expect(comparison.topologicalScore).toBe(1.0);
      expect(comparison.isAuthenticated).toBe(true);
      expect(comparison.discrepancies).toEqual([]);
    });

    it("scores two independently generated fingerprints of identical inputs at 1.0", () => {
      const fpA = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });
      const fpB = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      const comparison = compareFingerprints(fpA, fpB);

      expect(comparison.overallScore).toBe(1.0);
      expect(comparison.isAuthenticated).toBe(true);
      expect(comparison.discrepancies).toHaveLength(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Discrepancy Detection
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Discrepancy Detection", () => {
    it("asserts overallScore < 1.0 and discrepancies contains descriptive differences for perturbed matrix", () => {
      const canonicalFp = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      const perturbedFp = generateCipherFingerprint({
        matrix: PERTURBED_MATRIX,
        paths: CANONICAL_PATHS,
      });

      const comparison: FingerprintComparison = compareFingerprints(
        perturbedFp,
        canonicalFp
      );

      expect(comparison.overallScore).toBeLessThan(1.0);
      expect(comparison.algebraicScore).toBeLessThan(1.0);
      expect(comparison.discrepancies.length).toBeGreaterThan(0);

      // Verify descriptive contents of discrepancies
      const discrepancyText = comparison.discrepancies.join(" ");
      expect(
        discrepancyText.includes("Four corners") ||
        discrepancyText.includes("Grand total") ||
        discrepancyText.includes("mismatch")
      ).toBe(true);
    });

    it("detects topological differences when Eulerian loop is broken", () => {
      const canonicalFp = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      // Open, broken path
      const openPaths: readonly DirectedWordPath[] = [
        { id: "ray-1", start: [0, 0], end: [0, 3] },
        { id: "ray-2", start: [0, 3], end: [3, 3] },
      ];

      const brokenFp = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: openPaths,
      });

      const comparison = compareFingerprints(brokenFp, canonicalFp);

      expect(comparison.topologicalScore).toBeLessThan(1.0);
      expect(comparison.discrepancies.some((d) => d.includes("Eulerian"))).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Custom Authentication Threshold
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Custom Authentication Threshold", () => {
    it("evaluates isAuthenticated === false at threshold 0.90 and true at threshold 0.80 for score 0.85", () => {
      const targetFp: CipherFingerprint = Object.freeze({
        id: "fp_canonical",
        timestamp: 1000,
        algebraicSignature: "alg_hash_1",
        geometricSignature: "geo_hash_1",
        grandTotal: 3916,
        fourCornersSum: 1690,
        antiDiagonalTrace: 92,
        maxKeystoneDegree: 2,
        hasEulerianCircuit: true,
        symmetryBalanceScore: 1.0,
      });

      // Candidate with algebraicScore = 1.0 (weight 0.40), geometricScore = 1.0 (weight 0.30),
      // and topologicalScore = 0.50 (weight 0.30) -> overallScore = 0.40 + 0.30 + 0.15 = 0.85
      const candidateFp: CipherFingerprint = Object.freeze({
        id: "fp_candidate_85",
        timestamp: 1000,
        algebraicSignature: "alg_hash_1",
        geometricSignature: "geo_hash_1",
        grandTotal: 3916,
        fourCornersSum: 1690,
        antiDiagonalTrace: 92,
        maxKeystoneDegree: 2,
        hasEulerianCircuit: false, // Eulerian status mismatch yields topological score 0.5
        symmetryBalanceScore: 1.0,
      });

      // When compared at default/0.90 threshold
      const comparisonStrict: FingerprintComparison = compareFingerprints(
        candidateFp,
        targetFp,
        0.90
      );

      expect(comparisonStrict.overallScore).toBe(0.85);
      expect(comparisonStrict.isAuthenticated).toBe(false);

      // When compared at 0.80 threshold
      const comparisonPermissive: FingerprintComparison = compareFingerprints(
        candidateFp,
        targetFp,
        0.80
      );

      expect(comparisonPermissive.overallScore).toBe(0.85);
      expect(comparisonPermissive.isAuthenticated).toBe(true);
    });

    it("defaults to threshold 0.90 when omitted", () => {
      const targetFp: CipherFingerprint = Object.freeze({
        id: "fp_target",
        timestamp: 1000,
        algebraicSignature: "alg_1",
        geometricSignature: "geo_1",
        grandTotal: 3916,
        fourCornersSum: 1690,
        antiDiagonalTrace: 92,
        maxKeystoneDegree: 2,
        hasEulerianCircuit: true,
        symmetryBalanceScore: 1.0,
      });

      const candidateFp: CipherFingerprint = Object.freeze({
        ...targetFp,
        id: "fp_candidate",
        hasEulerianCircuit: false,
      });

      const comparison = compareFingerprints(candidateFp, targetFp);
      expect(comparison.overallScore).toBe(0.85);
      expect(comparison.isAuthenticated).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Deep Immutability
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Deep Immutability", () => {
    it("asserts that generated fingerprint object is deep-frozen via Object.isFrozen", () => {
      const fingerprint = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      expect(Object.isFrozen(fingerprint)).toBe(true);

      // Mutating properties should throw in strict mode
      expect(() => {
        Object.assign(fingerprint, { grandTotal: 9999 });
      }).toThrow();
    });

    it("asserts that comparison result and discrepancies array are deep-frozen via Object.isFrozen", () => {
      const canonicalFp = generateCipherFingerprint({
        matrix: CANONICAL_MATRIX,
        paths: CANONICAL_PATHS,
      });

      const perturbedFp = generateCipherFingerprint({
        matrix: PERTURBED_MATRIX,
        paths: CANONICAL_PATHS,
      });

      const comparison = compareFingerprints(perturbedFp, canonicalFp);

      expect(Object.isFrozen(comparison)).toBe(true);
      expect(Object.isFrozen(comparison.discrepancies)).toBe(true);

      expect(() => {
        Object.assign(comparison, { overallScore: 0 });
      }).toThrow();

      expect(() => {
        (comparison.discrepancies as unknown as string[]).push("illegal");
      }).toThrow();
    });
  });
});
