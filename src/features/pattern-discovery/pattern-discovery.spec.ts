/**
 * @file pattern-discovery.spec.ts
 * @description Outside-In BDD Behavioral Specification for Pattern Discovery & Negative Elimination Sieve Migration (TB-182).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe reduction invariants: mod22(n) in [0, 21] across negative, zero, and positive bounds.
 * 2. Negative Elimination Sieve state machine: candidate partitioning (S vs T), idempotent loading, forensic trash dumping, and restoration.
 * 3. Topological Keystone Junction detection: nodal degree D(r, c) >= minDegree, sorted descending.
 * 4. Circuit Inversion matching: 180° central point reflection (r' = R - 1 - r, c' = C - 1 - c), exact gematria and modulo congruence.
 * 5. Reusable Working Pattern Template synthesis: serializable coordinate paths and keystone hubs.
 * 6. Core Algebraic Invariants: Grand Total 3916, Four Corners 1690, Main Diagonal Trace 1720, Anti-Diagonal Trace 92, determinant mod 22.
 * 7. Number-Theoretic Harmonies: 44 * F_11 = T_88 = 3916, F_19 - 4144 = 37, prime factorizations.
 * 8. Polygon Symmetry detection and normalized symmetry balance score in [0.0, 1.0].
 * 9. Continuous closed Eulerian circuit graph validation (10 nodes, total gematria 4144, Chebyshev distance <= 1).
 * 10. Unified Cipher Fingerprint synthesis and multi-vector authenticity certification (GOLD tier, composite score >= 0.95).
 * 11. DevEx inspection primitives: .toString(), .toJSON(), .toDebugTable() via PatternDiscoverySystem.
 * 12. Boundary validation via strict Effect schemas.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  safeMod22,
  EliminationSieve,
  detectKeystoneJunctions,
  findCircuitInversionPairs,
  buildWorkingPatternTemplate,
  computeMatrixDeterminant,
  analyzeAlgebraicInvariants,
  analyzeNumberTheoreticHarmonies,
  detectPolygonSymmetries,
  validateEulerianCircuitGraph,
  generateCipherFingerprint,
  createPatternDiscoverySystem,
  PatternDiscoverySystem,
  CANONICAL_GRAND_TOTAL,
  CANONICAL_FOUR_CORNERS,
  CANONICAL_MAIN_DIAGONAL,
  CANONICAL_ANTI_DIAGONAL,
  FIBONACCI_11,
  FIBONACCI_19,
  TRIANGULAR_88,
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  PRIME_DELTA_37,
  CANONICAL_CIPHER_MATRIX_VALUES,
} from "./pattern-discovery.service.ts";
import type {
  LemmaCard,
  TrashDumpRequest,
  PatternTemplatePath,
} from "./pattern-discovery.models.ts";
import {
  LemmaCardSchema,
  TrashDumpRequestSchema,
  KeystoneJunctionSchema,
  InversionPairSchema,
  PatternTemplatePathSchema,
  WorkingPatternTemplateSchema,
  AlgebraicInvariantsReportSchema,
  NumberTheoreticHarmoniesReportSchema,
  CipherFingerprintSchema,
} from "./pattern-discovery.schema.ts";

describe("Feature: Pattern Discovery & Negative Elimination Sieve Migration (TB-182)", () => {
  describe("Scenario 1: Ring Z/22Z Euclidean Safe Modulo Invariants", () => {
    it("Given: positive integers, When: safeMod22 is computed, Then: returns residue in [0, 21]", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(3916)).toBe(0);
    });

    it("Given: negative integers, When: safeMod22 is computed, Then: performs Euclidean wraparound into [0, 21]", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-2)).toBe(20);
      expect(safeMod22(-21)).toBe(1);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-100)).toBe(10);
    });

    it("Given: arbitrary integers, When: tested against modulo bounds, Then: strictly satisfies 0 <= r < 22", () => {
      for (let n = -100; n <= 100; n++) {
        const r = safeMod22(n);
        expect(r).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThan(22);
        expect(Number.isInteger(r)).toBe(true);
      }
    });
  });

  describe("Scenario 2: Negative Elimination Sieve State Machine & Idempotence", () => {
    const cardA: LemmaCard = {
      id: "card-01",
      word: "ברא",
      coordinates: [[0, 0], [0, 1], [0, 2]],
      gematria: 203,
      tier: 1,
    };
    const cardB: LemmaCard = {
      id: "card-02",
      word: "אמת",
      coordinates: [[1, 0], [1, 1], [1, 2]],
      gematria: 441,
      tier: 1,
    };
    const cardC: LemmaCard = {
      id: "card-03",
      word: "שלום",
      coordinates: [[2, 0], [2, 1], [2, 2], [2, 3]],
      gematria: 376,
      tier: 2,
    };

    it("Given: initial candidate cards, When: sieve is instantiated, Then: initializes with all cards surviving", () => {
      const sieve = new EliminationSieve([cardA, cardB, cardC]);
      expect(sieve.survivingCount).toBe(3);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(3);
      expect(sieve.hasSurviving("card-01")).toBe(true);
      expect(sieve.hasSurviving("card-02")).toBe(true);
      expect(sieve.hasSurviving("card-03")).toBe(true);
      expect(sieve.hasSurviving("non-existent")).toBe(false);
    });

    it("Given: empty initialization, When: cards loaded dynamically, Then: updates surviving count idempotently", () => {
      const sieve = new EliminationSieve();
      expect(sieve.survivingCount).toBe(0);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(0);

      sieve.loadCandidates([cardA]);
      expect(sieve.survivingCount).toBe(1);
      expect(sieve.totalLoadedCount).toBe(1);

      // Reloading same card updates without inflating count
      sieve.loadCandidates([{ ...cardA, gematria: 203 }]);
      expect(sieve.survivingCount).toBe(1);
      expect(sieve.totalLoadedCount).toBe(1);

      sieve.loadCandidates([cardB, cardC]);
      expect(sieve.survivingCount).toBe(3);
      expect(sieve.totalLoadedCount).toBe(3);
    });

    it("Given: active cards, When: dumpTrash is executed, Then: partitions card to trash with forensic audit trail", () => {
      const sieve = new EliminationSieve([cardA, cardB, cardC]);
      const dumpReq: TrashDumpRequest = {
        id: "card-02",
        reason: "Failed gematria invariant constraint",
      };

      sieve.dumpTrash([dumpReq]);
      expect(sieve.survivingCount).toBe(2);
      expect(sieve.trashCount).toBe(1);
      expect(sieve.hasSurviving("card-02")).toBe(false);
      expect(sieve.hasSurviving("card-01")).toBe(true);

      const trash = sieve.getTrashDump();
      expect(trash.length).toBe(1);
      expect(trash[0]!.card.id).toBe("card-02");
      expect(trash[0]!.reason).toBe("Failed gematria invariant constraint");
      expect(trash[0]!.timestamp).toBeGreaterThan(0);
    });

    it("Given: cards in trash, When: restored, Then: promotes back to surviving partition", () => {
      const sieve = new EliminationSieve([cardA, cardB, cardC]);
      sieve.dumpTrash([{ id: "card-01", reason: "speculative" }, { id: "card-03", reason: "noise" }]);
      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(2);

      sieve.restore(["card-01"]);
      expect(sieve.survivingCount).toBe(2);
      expect(sieve.trashCount).toBe(1);
      expect(sieve.hasSurviving("card-01")).toBe(true);
      expect(sieve.hasSurviving("card-03")).toBe(false);
    });

    it("Given: unknown IDs in dump or restore, When: executed, Then: operates safely without throwing", () => {
      const sieve = new EliminationSieve([cardA]);
      expect(() => sieve.dumpTrash([{ id: "unknown-99", reason: "none" }])).not.toThrow();
      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(0);

      expect(() => sieve.restore(["unknown-88"])).not.toThrow();
      expect(sieve.survivingCount).toBe(1);
    });

    it("Given: query snapshots, When: inspected, Then: returns deeply frozen immutable structures", () => {
      const sieve = new EliminationSieve([cardA]);
      const surviving = sieve.getSurvivingCards();
      expect(Object.isFrozen(surviving)).toBe(true);
      expect(Object.isFrozen(surviving[0])).toBe(true);
    });
  });

  describe("Scenario 3: Topological Keystone Junction Detection", () => {
    const card1: LemmaCard = {
      id: "c1",
      word: "א",
      coordinates: [[1, 1], [0, 0]],
      gematria: 1,
    };
    const card2: LemmaCard = {
      id: "c2",
      word: "ב",
      coordinates: [[1, 1], [2, 2]],
      gematria: 2,
    };
    const card3: LemmaCard = {
      id: "c3",
      word: "ג",
      coordinates: [[1, 1], [3, 3]],
      gematria: 3,
    };
    const card4: LemmaCard = {
      id: "c4",
      word: "ד",
      coordinates: [[0, 0], [0, 1]],
      gematria: 4,
    };

    it("Given: intersecting candidate paths, When: detectKeystoneJunctions runs, Then: identifies hubs where degree >= minDegree", () => {
      const junctions = detectKeystoneJunctions([card1, card2, card3, card4], { minDegree: 3 });
      expect(junctions.length).toBe(1);
      expect(junctions[0]!.coordinate).toEqual([1, 1]);
      expect(junctions[0]!.degree).toBe(3);
      expect(junctions[0]!.intersectingCardIds).toContain("c1");
      expect(junctions[0]!.intersectingCardIds).toContain("c2");
      expect(junctions[0]!.intersectingCardIds).toContain("c3");
    });

    it("Given: default options, When: evaluated, Then: applies default minDegree = 3", () => {
      const junctions = detectKeystoneJunctions([card1, card2, card3, card4]);
      expect(junctions.length).toBe(1);
      expect(junctions[0]!.degree).toBe(3);
    });

    it("Given: minDegree = 2, When: evaluated, Then: includes cell (0, 0) intersecting card1 and card4", () => {
      const junctions = detectKeystoneJunctions([card1, card2, card3, card4], { minDegree: 2 });
      expect(junctions.length).toBe(2);
      expect(junctions[0]!.degree).toBe(3); // [1, 1]
      expect(junctions[1]!.degree).toBe(2); // [0, 0]
      expect(junctions[1]!.coordinate).toEqual([0, 0]);
    });

    it("Given: empty cards, When: evaluated, Then: returns empty array", () => {
      const junctions = detectKeystoneJunctions([]);
      expect(junctions).toEqual([]);
    });
  });

  describe("Scenario 4: Circuit Inversion Matcher & Central Symmetry", () => {
    // 4x4 matrix dimensions: r' = 3 - r, c' = 3 - c
    const cardTop: LemmaCard = {
      id: "top-ray",
      word: "ברא",
      coordinates: [[0, 0], [0, 1]],
      gematria: 203,
    };
    const cardBottom: LemmaCard = {
      id: "bottom-ray",
      word: "שבת",
      coordinates: [[3, 3], [3, 2]],
      gematria: 702,
    };
    const cardBottomReversed: LemmaCard = {
      id: "bottom-rev",
      word: "תבש",
      coordinates: [[3, 2], [3, 3]],
      gematria: 702,
    };
    const cardExactMatch: LemmaCard = {
      id: "exact-partner",
      word: "ארב",
      coordinates: [[3, 3], [3, 2]],
      gematria: 203,
    };

    it("Given: cards related by 180° central point reflection, When: findCircuitInversionPairs runs, Then: pairs them correctly", () => {
      const pairs = findCircuitInversionPairs([cardTop, cardBottom], {
        gridDimensions: [4, 4],
        modulus: 22,
      });

      expect(pairs.length).toBe(1);
      expect(pairs[0]!.primaryCard.id).toBe("top-ray");
      expect(pairs[0]!.invertedCard.id).toBe("bottom-ray");
      expect(pairs[0]!.sumDelta).toBe(Math.abs(203 - 702));
      expect(pairs[0]!.isExactSumMatch).toBe(false);
      // 702 - 203 = 499. 499 % 22 = 15 !== 0
      expect(pairs[0]!.isModuloMatch).toBe(false);
    });

    it("Given: reversed coordinate sequence, When: evaluated, Then: detects inversion regardless of direction", () => {
      const pairs = findCircuitInversionPairs([cardTop, cardBottomReversed], {
        gridDimensions: [4, 4],
      });
      expect(pairs.length).toBe(1);
      expect(pairs[0]!.invertedCard.id).toBe("bottom-rev");
    });

    it("Given: cards with identical gematria, When: paired, Then: flags isExactSumMatch as true", () => {
      const pairs = findCircuitInversionPairs([cardTop, cardExactMatch], {
        gridDimensions: [4, 4],
        modulus: 22,
      });
      expect(pairs.length).toBe(1);
      expect(pairs[0]!.isExactSumMatch).toBe(true);
      expect(pairs[0]!.isModuloMatch).toBe(true);
      expect(pairs[0]!.sumDelta).toBe(0);
    });
  });

  describe("Scenario 5: Reusable Working Pattern Template Synthesis", () => {
    const card1: LemmaCard = {
      id: "c1",
      word: "אמת",
      coordinates: [[0, 0], [0, 1]],
      gematria: 441,
    };
    const card2: LemmaCard = {
      id: "c2",
      word: "אור",
      coordinates: [[0, 0], [1, 0]],
      gematria: 207,
    };

    it("Given: candidate cards and keystones, When: buildWorkingPatternTemplate is invoked, Then: outputs structured JSON template", () => {
      const template = buildWorkingPatternTemplate(
        "template-alpha",
        [4, 4],
        [card1, card2],
        { minDegree: 2 }
      );

      expect(template.id).toBe("template-alpha");
      expect(template.dimensions).toEqual([4, 4]);
      expect(template.totalPathCount).toBe(2);
      expect(template.paths.length).toBe(2);
      expect(template.paths[0]!.id).toBe("c1");
      expect(template.paths[0]!.expectedGematria).toBe(441);
      expect(template.keystones).toEqual([[0, 0]]);
      expect(Object.isFrozen(template)).toBe(true);
    });
  });

  describe("Scenario 6: Core Algebraic Invariants & Conservation Laws", () => {
    it("Given: canonical 4x4 matrix values, When: analyzeAlgebraicInvariants is computed, Then: verifies all canonical constants", () => {
      const report = analyzeAlgebraicInvariants(CANONICAL_CIPHER_MATRIX_VALUES);

      expect(report.grandTotal).toBe(CANONICAL_GRAND_TOTAL);
      expect(report.grandTotal).toBe(3916);
      expect(report.isGrandTotalPreserved).toBe(true);

      expect(report.fourCornersSum).toBe(CANONICAL_FOUR_CORNERS);
      expect(report.fourCornersSum).toBe(1690);
      expect(report.isCornersCoupled).toBe(true);

      expect(report.antiDiagonalTrace).toBe(CANONICAL_ANTI_DIAGONAL);
      expect(report.antiDiagonalTrace).toBe(92);
      expect(report.isAntiDiagonalCoupled).toBe(true);

      expect(report.mainDiagonalTrace).toBe(CANONICAL_MAIN_DIAGONAL);
      expect(report.mainDiagonalTrace).toBe(1720);

      // Concentric temple partition: outer perimeter (12 cells) + inner throne (4 cells) = 3916
      expect(report.outerWallSum + report.innerThroneSum).toBe(3916);
      expect(report.outerWallSum).toBe(3794);
      expect(report.innerThroneSum).toBe(122);

      // Determinant computation and modular reduction
      expect(report.modularDeterminantZ22).toBeGreaterThanOrEqual(0);
      expect(report.modularDeterminantZ22).toBeLessThan(22);
      expect(report.isPoleRotatedCongruent).toBe(true);
    });

    it("Given: arbitrary square matrix, When: computeMatrixDeterminant is calculated, Then: yields exact determinant", () => {
      const m2x2 = [
        [1, 2],
        [3, 4],
      ];
      expect(computeMatrixDeterminant(m2x2)).toBe(-2);

      const m3x3 = [
        [1, 2, 3],
        [0, 4, 5],
        [1, 0, 6],
      ];
      // 1*(24) - 2*(-5) + 3*(-4) = 24 + 10 - 12 = 22
      expect(computeMatrixDeterminant(m3x3)).toBe(22);
    });

    it("Given: non-congruent perturbed matrix, When: analyzed, Then: flags invariants as unpreserved", () => {
      const perturbed = CANONICAL_CIPHER_MATRIX_VALUES.map((row) => [...row]);
      perturbed[0]![0] = 999;
      const report = analyzeAlgebraicInvariants(perturbed);
      expect(report.isGrandTotalPreserved).toBe(false);
      expect(report.isCornersCoupled).toBe(false);
    });
  });

  describe("Scenario 7: Number-Theoretic Harmonies & Harmonic Invariants", () => {
    it("Given: canonical matrix, When: analyzeNumberTheoreticHarmonies is evaluated, Then: confirms Fibonacci and triangular proofs", () => {
      const harmonies = analyzeNumberTheoreticHarmonies(CANONICAL_CIPHER_MATRIX_VALUES);

      expect(harmonies.grandTotal).toBe(3916);
      expect(harmonies.fibonacci11).toBe(FIBONACCI_11);
      expect(harmonies.fibonacci11).toBe(89);
      expect(harmonies.factor44xF11).toBe(44 * 89);
      expect(harmonies.factor44xF11).toBe(3916);
      expect(harmonies.triangular88).toBe(TRIANGULAR_88);
      expect(harmonies.triangular88).toBe((88 * 89) / 2);

      expect(harmonies.fibonacci19).toBe(FIBONACCI_19);
      expect(harmonies.fibonacci19).toBe(4181);
      expect(harmonies.eulerianCircuitGematria).toBe(EULERIAN_CIRCUIT_TOTAL_GEMATRIA);
      expect(harmonies.eulerianCircuitGematria).toBe(4144);
      expect(harmonies.primeDifference37).toBe(PRIME_DELTA_37);
      expect(harmonies.primeDifference37).toBe(37);

      expect(harmonies.primeFactors).toEqual([2, 2, 11, 89]);
      expect(harmonies.residueZ22).toBe(0);
    });
  });

  describe("Scenario 8: Polygon Symmetry Detector & Symmetry Balance Score", () => {
    it("Given: matrix values and geometric paths, When: detectPolygonSymmetries runs, Then: yields symmetry report with balance score", () => {
      const report = detectPolygonSymmetries(CANONICAL_CIPHER_MATRIX_VALUES);
      expect(report.symmetries.length).toBeGreaterThan(0);
      expect(report.symmetryBalanceScore).toBeGreaterThanOrEqual(0.0);
      expect(report.symmetryBalanceScore).toBeLessThanOrEqual(1.0);

      const types = report.symmetries.map((s) => s.type);
      expect(types).toContain("central-inversion");
    });
  });

  describe("Scenario 9: Continuous Closed Eulerian Circuit Graph Validation", () => {
    const mockEulerianPaths: readonly PatternTemplatePath[] = [
      { id: "node-01", coordinates: [[0, 0], [0, 1]], expectedGematria: 400 },
      { id: "node-02", coordinates: [[0, 1], [1, 2]], expectedGematria: 300 },
      { id: "node-03", coordinates: [[1, 2], [2, 2]], expectedGematria: 500 },
      { id: "node-04", coordinates: [[2, 2], [3, 3]], expectedGematria: 444 },
      { id: "node-05", coordinates: [[3, 3], [3, 2]], expectedGematria: 200 },
      { id: "node-06", coordinates: [[3, 2], [2, 1]], expectedGematria: 600 },
      { id: "node-07", coordinates: [[2, 1], [1, 0]], expectedGematria: 700 },
      { id: "node-08", coordinates: [[1, 0], [1, 1]], expectedGematria: 500 },
      { id: "node-09", coordinates: [[1, 1], [0, 1]], expectedGematria: 300 },
      { id: "node-10", coordinates: [[0, 1], [0, 0]], expectedGematria: 200 },
    ];

    it("Given: 10 closed-loop paths, When: validateEulerianCircuitGraph evaluates, Then: verifies closed loop and Chebyshev continuity", () => {
      const result = validateEulerianCircuitGraph(mockEulerianPaths);
      expect(result.nodeCount).toBe(10);
      expect(result.isClosedLoop).toBe(true);
      expect(result.origin).toEqual([0, 0]);
      expect(result.terminal).toEqual([0, 0]);
      expect(result.isChebyshevContinuous).toBe(true);
      expect(result.maxStepDistance).toBeLessThanOrEqual(1);
    });

    it("Given: disjoint paths, When: evaluated, Then: flags closed loop as false", () => {
      const brokenPaths: readonly PatternTemplatePath[] = [
        { id: "p1", coordinates: [[0, 0], [0, 1]] },
        { id: "p2", coordinates: [[3, 3], [3, 2]] },
      ];
      const result = validateEulerianCircuitGraph(brokenPaths);
      expect(result.isClosedLoop).toBe(false);
    });
  });

  describe("Scenario 10: Unified Cipher Fingerprint & Authenticity Certification", () => {
    it("Given: canonical matrix, When: generateCipherFingerprint is computed, Then: certifies matrix with GOLD tier", () => {
      const fp = generateCipherFingerprint({
        matrix: CANONICAL_CIPHER_MATRIX_VALUES,
      });

      expect(fp.id).toMatch(/^fp_[a-f0-9]+$/);
      expect(fp.algebraicSignature.length).toBe(64);
      expect(fp.geometricSignature.length).toBe(64);
      expect(fp.grandTotal).toBe(3916);
      expect(fp.fourCornersSum).toBe(1690);
      expect(fp.antiDiagonalTrace).toBe(92);
      expect(fp.compositeScore).toBeGreaterThanOrEqual(0.95);
      expect(fp.isAuthentic).toBe(true);
      expect(fp.confidenceTier).toBe("GOLD");
    });

    it("Given: distorted matrix, When: fingerprinted, Then: downgrades confidence tier", () => {
      const distorted = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];
      const fp = generateCipherFingerprint({ matrix: distorted });
      expect(fp.isAuthentic).toBe(false);
      expect(fp.confidenceTier).toBe("REJECTED");
      expect(fp.compositeScore).toBeLessThan(0.6);
    });
  });

  describe("Scenario 11: DevEx Inspection Primitives & Factory Methods", () => {
    it("Given: default factory instantiation, When: inspection methods called, Then: returns informative outputs", () => {
      const system: PatternDiscoverySystem = createPatternDiscoverySystem({
        matrix: CANONICAL_CIPHER_MATRIX_VALUES,
      });

      // toString()
      const str = system.toString();
      expect(str).toContain("PatternDiscoverySystem");
      expect(str).toContain("3916");
      expect(str).toContain("1690");

      // toJSON()
      const json = system.toJSON();
      expect(json.sieveSurvivingCount).toBeGreaterThanOrEqual(0);
      expect(json.algebraicInvariants.grandTotal).toBe(3916);
      expect(json.fingerprint.confidenceTier).toBe("GOLD");

      // toDebugTable()
      const table = system.toDebugTable();
      expect(table).toContain("Grand Total");
      expect(table).toContain("3916");
    });

    it("Given: custom candidate cards, When: loaded into system, Then: sieve reflects card counts", () => {
      const card: LemmaCard = {
        id: "c-test",
        word: "אמת",
        coordinates: [[0, 0], [0, 1]],
        gematria: 441,
      };
      const system = createPatternDiscoverySystem({
        matrix: CANONICAL_CIPHER_MATRIX_VALUES,
        cards: [card],
      });
      expect(system.sieve.survivingCount).toBe(1);
    });
  });

  describe("Scenario 12: Boundary Schema Validation with Effect", () => {
    it("Given: valid LemmaCard data, When: decoded via LemmaCardSchema, Then: succeeds", () => {
      const valid = {
        id: "c-01",
        word: "ברא",
        coordinates: [[0, 0], [0, 1]],
        gematria: 203,
        tier: 1,
      };
      const decoded = Schema.decodeUnknownSync(LemmaCardSchema)(valid);
      expect(decoded.id).toBe("c-01");
      expect(decoded.word).toBe("ברא");
      expect(decoded.gematria).toBe(203);
    });

    it("Given: invalid LemmaCard, When: decoded via LemmaCardSchema, Then: throws ParseError", () => {
      const invalid = {
        id: "c-01",
        word: 123, // should be string
      };
      expect(() => Schema.decodeUnknownSync(LemmaCardSchema)(invalid)).toThrow();
    });

    it("Given: valid TrashDumpRequest, When: decoded via TrashDumpRequestSchema, Then: succeeds", () => {
      const valid = { id: "c-01", reason: "noise" };
      const decoded = Schema.decodeUnknownSync(TrashDumpRequestSchema)(valid);
      expect(decoded.id).toBe("c-01");
      expect(decoded.reason).toBe("noise");
    });

    it("Given: valid KeystoneJunction, When: decoded via KeystoneJunctionSchema, Then: succeeds", () => {
      const valid = {
        coordinate: [1, 2],
        degree: 3,
        intersectingCardIds: ["c1", "c2", "c3"],
      };
      const decoded = Schema.decodeUnknownSync(KeystoneJunctionSchema)(valid);
      expect(decoded.degree).toBe(3);
    });

    it("Given: valid InversionPair, When: decoded via InversionPairSchema, Then: succeeds", () => {
      const valid = {
        primaryCard: { id: "c1", word: "א", coordinates: [[0, 0]], gematria: 1 },
        invertedCard: { id: "c2", word: "ב", coordinates: [[3, 3]], gematria: 2 },
        isExactSumMatch: false,
        isModuloMatch: false,
        sumDelta: 1,
      };
      const decoded = Schema.decodeUnknownSync(InversionPairSchema)(valid);
      expect(decoded.sumDelta).toBe(1);
    });

    it("Given: valid WorkingPatternTemplate, When: decoded via WorkingPatternTemplateSchema, Then: succeeds", () => {
      const valid = {
        id: "tpl-1",
        dimensions: [4, 4],
        paths: [{ id: "p1", coordinates: [[0, 0], [0, 1]], expectedGematria: 50 }],
        keystones: [[0, 0]],
        totalPathCount: 1,
      };
      const decoded = Schema.decodeUnknownSync(WorkingPatternTemplateSchema)(valid);
      expect(decoded.totalPathCount).toBe(1);
    });
  });
});
