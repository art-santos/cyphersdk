/**
 * @file phrases.spec.ts
 * @description Outside-In BDD Behavioral Specification for Phrases & Continuous Eulerian Circuit Graph Migration (TB-181).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe reduction invariants and constant valuations.
 * 2. Chebyshev coordinate distance metric (L_infinity norm) and contiguity predicates.
 * 3. Master 10-node closed Eulerian circuit graph verification and prime factorization coupling (4144 = 16 * 7 * 37, F_19 - 4144 = 37).
 * 4. 4 continuous unbroken Hamiltonian serpent sentences across the 4x4 matrix.
 * 5. Canonical catalog of 46 contiguous 2-word chained phrases with physical coordinate handoffs.
 * 6. Dynamic contiguous chaining search engine with Chebyshev distance bounds and intersection constraints.
 * 7. Canonical phrases document formatting and file export workflows.
 * 8. DevEx system inspection primitives (.toString(), .toJSON(), .toDebugTable()).
 * 9. Effect boundary validation schemas for coordinates, circuits, transitions, and phrases.
 * 10. Robustness against negative modulo bounds, zero cases, and invariant conservation.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import type {
  MatrixCoordinate,
  MatrixCoordinateInput,
  EulerianCircuitNode,
  EulerianCircuitResult,
  EulerianTransition,
  HamiltonianSentence,
  HamiltonianSentencesResult,
  CanonicalCatalogPair,
  ContiguousChain,
  WordPathLike,
} from "./phrases.models.ts";
import {
  mod22,
  calculateCoordinateDistance,
  isContiguous,
  normalizeCoordinate,
  verifyEulerianCircuit,
  generateHamiltonianSentences,
  getCanonical46ChainedPhrases,
  computeCanonical46GematriaSum,
  findContiguousChains,
  formatPhrasesDocument,
  exportPhrasesDocument,
  createPhrasesEulerianSystem,
  PhrasesEulerianSystem,
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  EULERIAN_CIRCUIT_NODE_COUNT,
  FIBONACCI_19,
  FIBONACCI_DELTA_37,
  CANONICAL_PHRASES_HEBREW_MATRIX,
  HAMILTONIAN_REVERSE_ROW_LETTERS,
  HAMILTONIAN_REVERSE_COL_LETTERS,
  HAMILTONIAN_FORWARD_COL_LETTERS,
  HAMILTONIAN_CENTRAL_CORE_LETTERS,
  HAMILTONIAN_REVERSE_ROW_HEBREW,
  HAMILTONIAN_REVERSE_COL_HEBREW,
  HAMILTONIAN_FORWARD_COL_HEBREW,
  HAMILTONIAN_CENTRAL_CORE_HEBREW,
  REVERSE_ROW_COORDINATES,
  REVERSE_COL_COORDINATES,
  FORWARD_COL_COORDINATES,
  CENTRAL_CORE_COORDINATES,
  CANONICAL_46_CHAINED_PHRASES_COUNT,
  CANONICAL_46_CHAINED_PHRASES,
  CANONICAL_PHRASES_DOCUMENT_TEMPLATE,
  DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS,
} from "./phrases.service.ts";
import {
  MatrixCoordinateSchema,
  CoordinateTupleSchema,
  MatrixCoordinateAltSchema,
  MatrixCoordinateInputSchema,
  EulerianCircuitNodeSchema,
  EulerianTransitionSchema,
  EulerianCircuitResultSchema,
  HamiltonianConstituentWordSchema,
  HamiltonianSentenceSchema,
  HamiltonianSentencesResultSchema,
  CanonicalCatalogPairSchema,
  ContiguousTransitionSchema,
  ContiguousChainSchema,
  ContiguousChainOptionsSchema,
  WordPathLikeSchema,
} from "./phrases.schema.ts";

describe("TB-181: Phrases & Continuous Eulerian Circuit Graph Migration", () => {
  const canonicalHebrewMatrix: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["ף", "ז", "ת", "נ"]),
    Object.freeze(["ף", "מ", "א", "ז"]),
    Object.freeze(["מ", "א", "פ", "ם"]),
    Object.freeze(["מ", "ר", "נ", "ף"]),
  ]);

  describe("Scenario 1: Ring Z/22Z Euclidean Safe Reduction & Constants", () => {
    it("Given: integer values, When: mod22 applied, Then: safely reduces into [0, 21] across negative and large bounds", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
      expect(mod22(-44)).toBe(0);
      expect(mod22(4144)).toBe(((4144 % 22) + 22) % 22);
      expect(mod22(4144)).toBe(8);
      expect(mod22(3916)).toBe(0); // 3916 = 178 * 22
    });

    it("Given: canonical Eulerian and Fibonacci constants, When: inspected, Then: exhibits exact mathematical properties", () => {
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);
      expect(EULERIAN_CIRCUIT_NODE_COUNT).toBe(10);
      expect(FIBONACCI_19).toBe(4181);
      expect(FIBONACCI_DELTA_37).toBe(37);

      // Prime factorization of 4144: 16 * 7 * 37
      expect(16 * 7 * 37).toBe(4144);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA % 16).toBe(0);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA % 7).toBe(0);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA % 37).toBe(0);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA / (16 * 7)).toBe(37);

      // Fibonacci delta: F_19 - 4144 = 37
      expect(FIBONACCI_19 - EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(37);
      expect(FIBONACCI_19 % 37).toBe(0);
      expect(FIBONACCI_19 / 37).toBe(113);
    });

    it("Given: canonical catalog counts, When: checked, Then: equals 46 phrases", () => {
      expect(CANONICAL_46_CHAINED_PHRASES_COUNT).toBe(46);
      expect(CANONICAL_46_CHAINED_PHRASES.length).toBe(46);
    });
  });

  describe("Scenario 2: Chebyshev Coordinate Distance Metric (L_infinity) & Contiguity Predicates", () => {
    it("Given: various coordinate pairs, When: calculateCoordinateDistance evaluated, Then: calculates max(|r1-r2|, |c1-c2|)", () => {
      const c1: MatrixCoordinate = { row: 0, col: 0 };
      const c2: MatrixCoordinate = { row: 0, col: 0 };
      expect(calculateCoordinateDistance(c1, c2)).toBe(0);

      // Orthogonal neighbors
      expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 0, col: 1 })).toBe(1);
      expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 1, col: 0 })).toBe(1);

      // Diagonal neighbors
      expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 1, col: 1 })).toBe(1);
      expect(calculateCoordinateDistance({ row: 2, col: 2 }, { row: 3, col: 1 })).toBe(1);

      // Further distances
      expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 3, col: 3 })).toBe(3);
      expect(calculateCoordinateDistance({ row: 0, col: 3 }, { row: 3, col: 0 })).toBe(3);
      expect(calculateCoordinateDistance({ row: 1, col: 3 }, { row: 3, col: 1 })).toBe(2);
    });

    it("Given: parameter object signatures, When: calculateCoordinateDistance invoked with { c1, c2 }, Then: returns identical distance", () => {
      const d1 = calculateCoordinateDistance({ row: 0, col: 3 }, { row: 3, col: 0 });
      const d2 = calculateCoordinateDistance({
        c1: { row: 0, col: 3 },
        c2: { row: 3, col: 0 },
      });
      expect(d1).toBe(d2);
      expect(d2).toBe(3);
    });

    it("Given: tuple and alt coordinate formats, When: normalizeCoordinate called, Then: returns canonical { row, col }", () => {
      expect(normalizeCoordinate({ row: 1, col: 2 })).toEqual({ row: 1, col: 2 });
      expect(normalizeCoordinate({ r: 2, c: 3 })).toEqual({ row: 2, col: 3 });
      expect(normalizeCoordinate([3, 1])).toEqual({ row: 3, col: 1 });
    });

    it("Given: coordinate pairs, When: isContiguous tested with default and custom bounds, Then: asserts correctly", () => {
      // Direct adjacency (d <= 1)
      expect(isContiguous({ row: 0, col: 0 }, { row: 0, col: 0 })).toBe(true);
      expect(isContiguous({ row: 0, col: 0 }, { row: 1, col: 1 })).toBe(true);
      expect(isContiguous({ row: 0, col: 0 }, { row: 0, col: 2 })).toBe(false);

      // Custom maxDistance
      expect(isContiguous({ row: 0, col: 0 }, { row: 0, col: 2 }, 2)).toBe(true);
      expect(isContiguous({ row: 0, col: 0 }, { row: 3, col: 3 }, 2)).toBe(false);
    });

    it("Given: metric axioms, When: tested for identity, symmetry, and triangle inequality, Then: all hold strictly", () => {
      const a: MatrixCoordinate = { row: 0, col: 1 };
      const b: MatrixCoordinate = { row: 2, col: 3 };
      const c: MatrixCoordinate = { row: 3, col: 0 };

      // Identity
      expect(calculateCoordinateDistance(a, a)).toBe(0);
      // Symmetry
      expect(calculateCoordinateDistance(a, b)).toBe(calculateCoordinateDistance(b, a));
      // Triangle inequality: d(a, c) <= d(a, b) + d(b, c)
      const dAC = calculateCoordinateDistance(a, c);
      const dAB = calculateCoordinateDistance(a, b);
      const dBC = calculateCoordinateDistance(b, c);
      expect(dAC).toBeLessThanOrEqual(dAB + dBC);
    });
  });

  describe("Scenario 3: Master 10-Node Eulerian Closed-Loop Circuit (verifyEulerianCircuit)", () => {
    it("Given: canonical Hebrew matrix or default input, When: verifyEulerianCircuit invoked, Then: validates 10-node structure", () => {
      const result = verifyEulerianCircuit();
      expect(result.nodes.length).toBe(10);
      expect(result.totalGematria).toBe(4144);
      expect(result.isClosedLoop).toBe(true);
      expect(result.originCoord).toEqual({ row: 0, col: 3 });
      expect(result.terminalCoord).toEqual({ row: 0, col: 3 });
      expect(result.fullPhraseHebrew).toBeDefined();
      expect(result.fullPhraseEnglish).toBeDefined();
    });

    it("Given: invocation variations, When: positional, object params, or empty object passed, Then: all yield identical invariant results", () => {
      const res1 = verifyEulerianCircuit();
      const res2 = verifyEulerianCircuit(canonicalHebrewMatrix);
      const res3 = verifyEulerianCircuit({ matrix: canonicalHebrewMatrix });
      const res4 = verifyEulerianCircuit({});

      expect(res1.totalGematria).toBe(res2.totalGematria);
      expect(res2.totalGematria).toBe(res3.totalGematria);
      expect(res3.totalGematria).toBe(res4.totalGematria);
      expect(res1.nodes.map((n) => n.word)).toEqual(res2.nodes.map((n) => n.word));
    });

    it("Given: 10 canonical circuit nodes, When: inspecting word details, Then: matches canonical biblical Hebrew lexicon", () => {
      const result = verifyEulerianCircuit();
      const expectedWords = [
        { step: 1, word: "נאם", gematria: 92 },
        { step: 2, word: "מרנ", gematria: 290 },
        { step: 3, word: "פתר", gematria: 680 },
        { step: 4, word: "רמז", gematria: 248 },
        { step: 5, word: "רפא", gematria: 281 },
        { step: 6, word: "תרפא", gematria: 681 },
        { step: 7, word: "נתן", gematria: 500 },
        { step: 8, word: "מתת", gematria: 840 },
        { step: 9, word: "באמת", gematria: 441 },
        { step: 10, word: "אמן", gematria: 91 },
      ];

      for (let i = 0; i < 10; i++) {
        const node = result.nodes[i];
        const expected = expectedWords[i];
        expect(node).toBeDefined();
        expect(expected).toBeDefined();
        if (node && expected) {
          expect(node.step).toBe(expected.step);
          expect(node.word).toBe(expected.word);
          expect(node.gematria).toBe(expected.gematria);
          expect(node.coordinates.length).toBeGreaterThanOrEqual(3);
        }
      }

      // Sum of individual node gematrias must equal 4144
      const sum = result.nodes.reduce((acc, n) => acc + n.gematria, 0);
      expect(sum).toBe(4144);
    });

    it("Given: node transitions in the circuit, When: verifying handoffs, Then: all transitions satisfy Chebyshev distance <= 1", () => {
      const result = verifyEulerianCircuit();
      expect(result.transitions).toBeDefined();
      expect(result.transitions?.length).toBe(9);

      for (const t of result.transitions ?? []) {
        expect(t.distance).toBeLessThanOrEqual(1);
        expect(t.handoffType === "EXACT" || t.handoffType === "ADJACENT").toBe(true);
        if (t.distance === 0) {
          expect(t.handoffType).toBe("EXACT");
        } else {
          expect(t.handoffType).toBe("ADJACENT");
        }
      }
    });

    it("Given: terminal node, When: evaluating return to origin (0, 3), Then: closing distance is 0", () => {
      const result = verifyEulerianCircuit();
      const lastNode = result.nodes[9];
      expect(lastNode).toBeDefined();
      if (lastNode) {
        const endCoord = lastNode.endCoord ?? lastNode.coordinates[lastNode.coordinates.length - 1];
        expect(endCoord).toEqual({ row: 0, col: 3 });
        expect(calculateCoordinateDistance(endCoord!, result.originCoord)).toBe(0);
      }
    });
  });

  describe("Scenario 4: Continuous Hamiltonian Serpent Sentences (generateHamiltonianSentences)", () => {
    it("Given: matrix input, When: generateHamiltonianSentences invoked, Then: generates 4 canonical ribbons", () => {
      const result = generateHamiltonianSentences();
      expect(result.reverseRow).toBeDefined();
      expect(result.reverseCol).toBeDefined();
      expect(result.forwardCol).toBeDefined();
      expect(result.centralCore).toBeDefined();
    });

    it("Given: reverseRow serpent, When: inspected, Then: has 16 cells and matches canonical letter sequence", () => {
      const result = generateHamiltonianSentences();
      const { reverseRow } = result;
      expect(reverseRow.id).toBe("reverseRow");
      expect(reverseRow.coordinates.length).toBe(16);
      expect(reverseRow.letters).toBe(HAMILTONIAN_REVERSE_ROW_LETTERS);
      expect(reverseRow.letters).toBe("מרנףםפאמףמאזנתזף");
      expect(reverseRow.constituentWords?.length).toBe(4);
      expect(reverseRow.hebrewSentence).toBe("מָרָן מֵאָז בְּפֻם נָתַז [דָּם]");

      // Contiguity check along the 16 steps
      for (let i = 0; i < reverseRow.coordinates.length - 1; i++) {
        const c1 = reverseRow.coordinates[i];
        const c2 = reverseRow.coordinates[i + 1];
        expect(calculateCoordinateDistance(c1!, c2!)).toBeLessThanOrEqual(1);
      }
    });

    it("Given: reverseCol serpent, When: inspected, Then: has 16 cells and matches canonical letter sequence", () => {
      const result = generateHamiltonianSentences();
      const { reverseCol } = result;
      expect(reverseCol.id).toBe("reverseCol");
      expect(reverseCol.coordinates.length).toBe(16);
      expect(reverseCol.letters).toBe(HAMILTONIAN_REVERSE_COL_LETTERS);
      expect(reverseCol.letters).toBe("נזםףנפאתזמארממףף");
      expect(reverseCol.constituentWords?.length).toBe(4);

      for (let i = 0; i < reverseCol.coordinates.length - 1; i++) {
        const c1 = reverseCol.coordinates[i];
        const c2 = reverseCol.coordinates[i + 1];
        expect(calculateCoordinateDistance(c1!, c2!)).toBeLessThanOrEqual(1);
      }
    });

    it("Given: forwardCol serpent, When: inspected, Then: has 16 cells and matches canonical letter sequence", () => {
      const result = generateHamiltonianSentences();
      const { forwardCol } = result;
      expect(forwardCol.id).toBe("forwardCol");
      expect(forwardCol.coordinates.length).toBe(16);
      expect(forwardCol.letters).toBe(HAMILTONIAN_FORWARD_COL_LETTERS);
      expect(forwardCol.letters).toBe("ףףממראמזתאפנףםזנ");
      expect(forwardCol.constituentWords?.length).toBe(4);

      for (let i = 0; i < forwardCol.coordinates.length - 1; i++) {
        const c1 = forwardCol.coordinates[i];
        const c2 = forwardCol.coordinates[i + 1];
        expect(calculateCoordinateDistance(c1!, c2!)).toBeLessThanOrEqual(1);
      }
    });

    it("Given: centralCore serpent, When: inspected, Then: has 8 cells and matches canonical central ribbon", () => {
      const result = generateHamiltonianSentences();
      const { centralCore } = result;
      expect(centralCore.id).toBe("centralCore");
      expect(centralCore.coordinates.length).toBe(8);
      expect(centralCore.letters).toBe(HAMILTONIAN_CENTRAL_CORE_LETTERS);
      expect(centralCore.letters).toBe("זמארנפאת");
      expect(centralCore.constituentWords?.length).toBe(3);

      for (let i = 0; i < centralCore.coordinates.length - 1; i++) {
        const c1 = centralCore.coordinates[i];
        const c2 = centralCore.coordinates[i + 1];
        expect(calculateCoordinateDistance(c1!, c2!)).toBeLessThanOrEqual(1);
      }
    });

    it("Given: parameter object invocation, When: passed to generateHamiltonianSentences({ matrix }), Then: produces identical result", () => {
      const res1 = generateHamiltonianSentences(canonicalHebrewMatrix);
      const res2 = generateHamiltonianSentences({ matrix: canonicalHebrewMatrix });
      expect(res1.reverseRow.letters).toBe(res2.reverseRow.letters);
      expect(res1.reverseCol.letters).toBe(res2.reverseCol.letters);
      expect(res1.forwardCol.letters).toBe(res2.forwardCol.letters);
      expect(res1.centralCore.letters).toBe(res2.centralCore.letters);
    });
  });

  describe("Scenario 5: Canonical 46 Chained Phrases Catalog", () => {
    it("Given: the catalog of 46 chained phrases, When: retrieved, Then: contains exactly 46 pairs", () => {
      const phrases = getCanonical46ChainedPhrases();
      expect(phrases.length).toBe(46);
    });

    it("Given: filtering parameters, When: filtered by constituent word, Then: returns only phrases containing that word", () => {
      const maranPhrases = getCanonical46ChainedPhrases({ filterByWord: "מרנ" });
      expect(maranPhrases.length).toBeGreaterThan(0);
      for (const p of maranPhrases) {
        expect(p.word1 === "מרנ" || p.word2 === "מרנ").toBe(true);
      }

      const neumPhrases = getCanonical46ChainedPhrases({ filterByWord: "נאם" });
      expect(neumPhrases.length).toBeGreaterThan(0);
      for (const p of neumPhrases) {
        expect(p.word1 === "נאם" || p.word2 === "נאם").toBe(true);
      }
    });

    it("Given: filtering parameters, When: filtered by link coordinate, Then: returns only phrases linking at that cell", () => {
      const at30 = getCanonical46ChainedPhrases({
        filterByCoordinate: { row: 3, col: 0 },
      });
      expect(at30.length).toBeGreaterThan(0);
      for (const p of at30) {
        expect(p.linkCoordinate).toEqual({ row: 3, col: 0 });
      }

      const at03 = getCanonical46ChainedPhrases({
        filterByCoordinate: { row: 0, col: 3 },
      });
      expect(at03.length).toBeGreaterThan(0);
      for (const p of at03) {
        expect(p.linkCoordinate).toEqual({ row: 0, col: 3 });
      }
    });

    it("Given: computeCanonical46GematriaSum, When: executed, Then: calculates sum across all 46 phrases", () => {
      const sum = computeCanonical46GematriaSum();
      expect(sum).toBeGreaterThan(0);
      const expectedSum = CANONICAL_46_CHAINED_PHRASES.reduce((acc, p) => acc + p.gematria, 0);
      expect(sum).toBe(expectedSum);
    });
  });

  describe("Scenario 6: Dynamic Contiguous Chaining Engine (findContiguousChains)", () => {
    it("Given: a set of contiguous word paths, When: findContiguousChains executes, Then: constructs valid multi-word chains", () => {
      const samplePaths: readonly WordPathLike[] = [
        {
          word: "נאם",
          coordinates: [
            { row: 0, col: 3 },
            { row: 1, col: 2 },
            { row: 2, col: 1 },
            { row: 3, col: 0 },
          ],
          gematria: 92,
        },
        {
          word: "מרנ",
          coordinates: [
            { row: 3, col: 0 },
            { row: 3, col: 1 },
            { row: 3, col: 2 },
          ],
          gematria: 290,
        },
        {
          word: "מאז",
          coordinates: [
            { row: 1, col: 1 },
            { row: 1, col: 2 },
            { row: 1, col: 3 },
          ],
          gematria: 48,
        },
      ];

      const chains = findContiguousChains(samplePaths, {
        minChainLength: 2,
        maxChainLength: 2,
      });

      expect(chains.length).toBeGreaterThanOrEqual(1);
      const chain = chains.find((c) => c.words[0] === "נאם" && c.words[1] === "מרנ");
      expect(chain).toBeDefined();
      if (chain) {
        expect(chain.words).toEqual(["נאם", "מרנ"]);
        expect(chain.totalGematria).toBe(92 + 290);
        expect(chain.transitions.length).toBe(1);
        expect(chain.transitions[0]?.distance).toBe(0); // Exact handoff at (3,0)
      }
    });

    it("Given: parameter object form, When: findContiguousChains({ wordPaths, options }), Then: behaves identically", () => {
      const samplePaths: readonly WordPathLike[] = [
        {
          word: "נאם",
          coordinates: [
            { row: 0, col: 3 },
            { row: 3, col: 0 },
          ],
          gematriaSum: 92,
        },
        {
          word: "מרנ",
          coordinates: [
            { row: 3, col: 0 },
            { row: 3, col: 2 },
          ],
          gematriaSum: 290,
        },
      ];

      const res1 = findContiguousChains(samplePaths);
      const res2 = findContiguousChains({ wordPaths: samplePaths });
      expect(res1.length).toBe(res2.length);
      expect(res1[0]?.words).toEqual(res2[0]?.words);
    });

    it("Given: mustIntersect coordinate option, When: applied, Then: returns only chains containing that coordinate", () => {
      const samplePaths: readonly WordPathLike[] = [
        {
          word: "נאם",
          coordinates: [
            { row: 0, col: 3 },
            { row: 3, col: 0 },
          ],
          gematria: 92,
        },
        {
          word: "מרנ",
          coordinates: [
            { row: 3, col: 0 },
            { row: 3, col: 2 },
          ],
          gematria: 290,
        },
      ];

      const chainsWith = findContiguousChains(samplePaths, {
        mustIntersect: { row: 3, col: 0 },
      });
      expect(chainsWith.length).toBe(1);

      const chainsWithout = findContiguousChains(samplePaths, {
        mustIntersect: { row: 0, col: 0 },
      });
      expect(chainsWithout.length).toBe(0);
    });
  });

  describe("Scenario 7: Phrases Document Formatter & Exporter", () => {
    it("Given: formatPhrasesDocument, When: called, Then: returns canonical document containing Eulerian circuit and Hamiltonian text", () => {
      const doc = formatPhrasesDocument();
      expect(doc).toContain("CANONICAL PHRASES & CONTINUOUS ORACLES OF THE CIPHER MATRIX");
      expect(doc).toContain("4144");
      expect(doc).toContain("נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת");
      expect(doc).toContain("The Oracle of Our Lord");
      expect(doc).toContain("מרנףםפאמףמאזנתזף");
      expect(doc).toContain("נזםףנפאתזמארממףף");
    });

    it("Given: exportPhrasesDocument with custom memory-safe paths, When: executed, Then: returns paths written", () => {
      const testPath = "/tmp/tb-181-test-phrases.txt";
      const pathsWritten = exportPhrasesDocument([testPath]);
      expect(pathsWritten).toEqual([testPath]);

      // Parameter object form
      const pathsWrittenObj = exportPhrasesDocument({
        targetPaths: [testPath],
        content: "Custom phrases test content",
      });
      expect(pathsWrittenObj).toEqual([testPath]);
    });
  });

  describe("Scenario 8: DevEx System Inspection Primitives (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given: createPhrasesEulerianSystem factory, When: instantiated, Then: provides rich DevEx inspection tools", () => {
      const system = createPhrasesEulerianSystem();
      expect(system).toBeInstanceOf(PhrasesEulerianSystem);

      // .toString()
      const str = system.toString();
      expect(str).toContain("PhrasesEulerianSystem");
      expect(str).toContain("nodes=10");
      expect(str).toContain("gematria=4144");
      expect(str).toContain("closed=true");

      // .toJSON()
      const json = system.toJSON();
      expect(json.circuit).toBeDefined();
      expect(json.circuit.nodes.length).toBe(10);
      expect(json.circuit.totalGematria).toBe(4144);
      expect(json.hamiltonian).toBeDefined();
      expect(json.hamiltonian.reverseRow.letters).toBe(HAMILTONIAN_REVERSE_ROW_LETTERS);
      expect(json.canonical46Count).toBe(46);
      expect(json.canonical46GematriaSum).toBeGreaterThan(0);
      expect(json.residueZ22).toBe(8);

      // .toDebugTable()
      const table = system.toDebugTable();
      expect(table).toContain("+----------------------------------------------------------------+");
      expect(table).toContain("PHRASES & CONTINUOUS EULERIAN CIRCUIT SUBSYSTEM");
      expect(table).toContain("EULERIAN_TOTAL_GEMATRIA");
      expect(table).toContain("4144");
      expect(table).toContain("RING_Z22_RESIDUE");
      expect(table).toContain("8");
      expect(table).toContain("HAMILTONIAN_REVERSE_ROW");
      expect(table).toContain("CANONICAL_46_PHRASES_COUNT");
      expect(table).toContain("46");
    });
  });

  describe("Scenario 9: Effect Boundary Validation Schemas", () => {
    it("Given: valid matrix coordinate, When: decoded via MatrixCoordinateSchema, Then: succeeds", () => {
      const valid = { row: 0, col: 3 };
      const decoded = Schema.decodeUnknownSync(MatrixCoordinateSchema)(valid);
      expect(decoded.row).toBe(0);
      expect(decoded.col).toBe(3);
    });

    it("Given: flexible coordinate inputs, When: decoded via MatrixCoordinateInputSchema, Then: validates objects and tuples", () => {
      const obj = Schema.decodeUnknownSync(MatrixCoordinateInputSchema)({ row: 1, col: 2 });
      expect(obj).toEqual({ row: 1, col: 2 });

      const alt = Schema.decodeUnknownSync(MatrixCoordinateInputSchema)({ r: 2, c: 3 });
      expect(alt).toEqual({ r: 2, c: 3 });

      const tuple = Schema.decodeUnknownSync(MatrixCoordinateInputSchema)([3, 0]);
      expect(tuple).toEqual([3, 0]);
    });

    it("Given: EulerianCircuitNode data, When: decoded via EulerianCircuitNodeSchema, Then: validates structure", () => {
      const node = {
        step: 1,
        word: "נאם",
        hebrewText: "נְאֻם",
        transliteration: "Ne'um",
        translation: "Oracle of",
        gematria: 92,
        coordinates: [{ row: 0, col: 3 }, { row: 3, col: 0 }],
      };
      const decoded = Schema.decodeUnknownSync(EulerianCircuitNodeSchema)(node);
      expect(decoded.step).toBe(1);
      expect(decoded.word).toBe("נאם");
      expect(decoded.gematria).toBe(92);
    });

    it("Given: CanonicalCatalogPair data, When: decoded via CanonicalCatalogPairSchema, Then: succeeds", () => {
      const pair = CANONICAL_46_CHAINED_PHRASES[0];
      expect(pair).toBeDefined();
      if (pair) {
        const decoded = Schema.decodeUnknownSync(CanonicalCatalogPairSchema)(pair);
        expect(decoded.word1).toBe("נאם");
        expect(decoded.word2).toBe("מרנ");
        expect(decoded.gematria).toBe(382);
      }
    });
  });

  describe("Scenario 10: Edge Cases, Invariant Conservation & Mathematical Couplings", () => {
    it("Given: empty matrix array or invalid shapes, When: safe fallback applied, Then: gracefully handles without crash", () => {
      const emptyMatrixResult = verifyEulerianCircuit([]);
      expect(emptyMatrixResult.totalGematria).toBe(4144);
      expect(emptyMatrixResult.isClosedLoop).toBe(true);

      const emptyHamiltonian = generateHamiltonianSentences([]);
      expect(emptyHamiltonian.reverseRow.letters).toBe(HAMILTONIAN_REVERSE_ROW_LETTERS);
    });

    it("Given: Grand Invariant 3916 and Eulerian Loop 4144, When: comparing residues in Ring Z/22Z, Then: exhibits exact residue conservation", () => {
      // 3916 = 22 * 178 + 0 => 0 mod 22
      expect(mod22(3916)).toBe(0);

      // 4144 = 22 * 188 + 8 => 8 mod 22
      expect(mod22(4144)).toBe(8);

      // Corner Coupling: 1690 = 22 * 76 + 18 => 18 mod 22
      expect(mod22(1690)).toBe(18);

      // Trace: 1720 = 22 * 78 + 4 => 4 mod 22
      expect(mod22(1720)).toBe(4);

      // AntiTr: 92 = 22 * 4 + 4 => 4 mod 22
      expect(mod22(92)).toBe(4);
      expect(mod22(1720)).toBe(mod22(92)); // Symmetrical trace residue coupling!
    });
  });
});
