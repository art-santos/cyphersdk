import { describe, expect, it } from "bun:test";
import {
  verifyEulerianCircuit,
} from "./verify-eulerian-circuit.ts";
import {
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  EULERIAN_CIRCUIT_NODE_COUNT,
  FIBONACCI_19,
  FIBONACCI_DELTA_37,
  type EulerianCircuitNode,
  type EulerianCircuitResult,
  type VerifyEulerianCircuitParams,
} from "./verify-eulerian-circuit.types.ts";

describe("verify-eulerian-circuit", () => {
  const canonicalHebrewMatrix: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["ף", "ז", "ת", "נ"]),
    Object.freeze(["ף", "מ", "א", "ז"]),
    Object.freeze(["מ", "א", "פ", "ם"]),
    Object.freeze(["מ", "ר", "נ", "ף"]),
  ]);

  describe("Constants & Invariant Arithmetic", () => {
    it("should export correct constant values", () => {
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);
      expect(EULERIAN_CIRCUIT_NODE_COUNT).toBe(10);
      expect(FIBONACCI_19).toBe(4181);
      expect(FIBONACCI_DELTA_37).toBe(37);
    });

    it("should verify prime factorization of 4144 = 16 * 7 * 37", () => {
      expect(16 * 7 * 37).toBe(4144);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA % 16).toBe(0);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA % 7).toBe(0);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA % 37).toBe(0);
      expect(EULERIAN_CIRCUIT_TOTAL_GEMATRIA / (16 * 7)).toBe(37);
    });

    it("should verify exact connection to the 19th Fibonacci number: F_19 - 4144 = 37", () => {
      // F_19 = 4181
      expect(FIBONACCI_19 - EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(37);
      expect(4181 - 4144).toBe(FIBONACCI_DELTA_37);
      // F_19 = 113 * 37
      expect(113 * 37).toBe(4181);
      expect(FIBONACCI_19 % 37).toBe(0);
      expect(FIBONACCI_19 / 37).toBe(113);
    });
  });

  describe("Dual Invocations & Signatures", () => {
    it("should execute with no arguments (default signature)", () => {
      const result = verifyEulerianCircuit();
      expect(result).toBeDefined();
      expect(result.nodes.length).toBe(10);
      expect(result.totalGematria).toBe(4144);
      expect(result.isClosedLoop).toBe(true);
    });

    it("should execute with positional matrix argument", () => {
      const result = verifyEulerianCircuit(canonicalHebrewMatrix);
      expect(result).toBeDefined();
      expect(result.nodes.length).toBe(10);
      expect(result.totalGematria).toBe(4144);
      expect(result.isClosedLoop).toBe(true);
    });

    it("should execute with parameter object containing matrix", () => {
      const params: VerifyEulerianCircuitParams = {
        matrix: canonicalHebrewMatrix,
      };
      const result = verifyEulerianCircuit(params);
      expect(result).toBeDefined();
      expect(result.nodes.length).toBe(10);
      expect(result.totalGematria).toBe(4144);
      expect(result.isClosedLoop).toBe(true);
    });

    it("should execute with empty parameter object", () => {
      const result = verifyEulerianCircuit({});
      expect(result).toBeDefined();
      expect(result.nodes.length).toBe(10);
      expect(result.totalGematria).toBe(4144);
      expect(result.isClosedLoop).toBe(true);
    });

    it("should produce structurally identical results across all invocation styles", () => {
      const resDefault = verifyEulerianCircuit();
      const resPositional = verifyEulerianCircuit(canonicalHebrewMatrix);
      const resParams = verifyEulerianCircuit({ matrix: canonicalHebrewMatrix });
      const resEmptyObj = verifyEulerianCircuit({});

      expect(resDefault.totalGematria).toBe(resPositional.totalGematria);
      expect(resDefault.totalGematria).toBe(resParams.totalGematria);
      expect(resDefault.totalGematria).toBe(resEmptyObj.totalGematria);

      expect(resDefault.originCoord).toEqual(resPositional.originCoord);
      expect(resDefault.terminalCoord).toEqual(resParams.terminalCoord);

      expect(resDefault.nodes.map((n) => n.word)).toEqual(
        resPositional.nodes.map((n) => n.word)
      );
      expect(resDefault.nodes.map((n) => n.gematria)).toEqual(
        resParams.nodes.map((n) => n.gematria)
      );
    });
  });

  describe("Origin and Terminal Coordinate Closure", () => {
    it("should assert origin and terminal coordinates are strictly (0, 3)נ", () => {
      const result = verifyEulerianCircuit();
      expect(result.originCoord).toEqual({ row: 0, col: 3 });
      expect(result.terminalCoord).toEqual({ row: 0, col: 3 });
    });

    it("should assert Node 1 starts at (0, 3) and Node 10 ends at (0, 3)", () => {
      const result = verifyEulerianCircuit();
      const firstNode = result.nodes[0];
      const lastNode = result.nodes[9];

      expect(firstNode).toBeDefined();
      expect(lastNode).toBeDefined();

      if (!firstNode || !lastNode) return;
      expect(firstNode.startCoord).toEqual({ row: 0, col: 3 });
      expect(lastNode.endCoord).toEqual({ row: 0, col: 3 });
    });

    it("should assert circuit is closed upon itself (isClosedLoop === true)", () => {
      const result = verifyEulerianCircuit();
      expect(result.isClosedLoop).toBe(true);
    });
  });

  describe("Node Count & Gematria Values for All 10 Words", () => {
    it("should verify nodeCount is exactly 10", () => {
      const result = verifyEulerianCircuit();
      expect(result.nodes.length).toBe(10);
      expect(result.nodes.length).toBe(EULERIAN_CIRCUIT_NODE_COUNT);
    });

    it("should assert total gematria equals 4144", () => {
      const result = verifyEulerianCircuit();
      expect(result.totalGematria).toBe(4144);
      expect(result.totalGematria).toBe(EULERIAN_CIRCUIT_TOTAL_GEMATRIA);

      const sumOfNodes = result.nodes.reduce((acc, n) => acc + n.gematria, 0);
      expect(sumOfNodes).toBe(4144);
    });

    it("should verify all 10 words, gematria values, and steps", () => {
      const result = verifyEulerianCircuit();

      const expectedWords: readonly {
        readonly step: number;
        readonly word: string;
        readonly gematria: number;
        readonly transliteration: string;
        readonly translation: string;
        readonly geometryType: string;
      }[] = [
        {
          step: 1,
          word: "נאם",
          gematria: 92,
          transliteration: "Ne'um",
          translation: "Oracle of",
          geometryType: "Anti-Diagonal",
        },
        {
          step: 2,
          word: "מרנ",
          gematria: 290,
          transliteration: "Maran",
          translation: "Our Lord",
          geometryType: "Row 3 Straight",
        },
        {
          step: 3,
          word: "פתר",
          gematria: 680,
          transliteration: "Patar",
          translation: "Interprets",
          geometryType: "Scalene Triangle",
        },
        {
          step: 4,
          word: "רמז",
          gematria: 248,
          transliteration: "Remez",
          translation: "The Cipher",
          geometryType: "Col 1 Straight",
        },
        {
          step: 5,
          word: "רפא",
          gematria: 281,
          transliteration: "Rafa",
          translation: "He Heals",
          geometryType: "Knight's Leap Triangle",
        },
        {
          step: 6,
          word: "תרפא",
          gematria: 681,
          transliteration: "Tirpa",
          translation: "Healing",
          geometryType: "Serpent Base Ribbon",
        },
        {
          step: 7,
          word: "נתן",
          gematria: 500,
          transliteration: "Natan",
          translation: "He Gives",
          geometryType: "Keystone Triangle",
        },
        {
          step: 8,
          word: "מתת",
          gematria: 840,
          transliteration: "Mattat",
          translation: "The Gift",
          geometryType: "Upper Apex Loop",
        },
        {
          step: 9,
          word: "באמת",
          gematria: 441,
          transliteration: "b'Emet",
          translation: "In Truth",
          geometryType: "Chevron Triangle",
        },
        {
          step: 10,
          word: "אמן",
          gematria: 91,
          transliteration: "Amen",
          translation: "Truly / Amen",
          geometryType: "Triangle to Corner",
        },
      ];

      expect(result.nodes.length).toBe(expectedWords.length);

      for (let i = 0; i < expectedWords.length; i++) {
        const expected = expectedWords[i];
        const actual = result.nodes[i];
        expect(actual).toBeDefined();
        if (!expected || !actual) continue;

        expect(actual.step).toBe(expected.step);
        expect(actual.word).toBe(expected.word);
        expect(actual.gematria).toBe(expected.gematria);
        expect(actual.transliteration).toBe(expected.transliteration);
        expect(actual.translation).toBe(expected.translation);
        expect(actual.geometryType).toBe(expected.geometryType);
      }
    });

    it("should verify individual coordinate trajectories for each word", () => {
      const result = verifyEulerianCircuit();

      // Node 1: נאם
      expect(result.nodes[0]?.coordinates).toEqual([
        { row: 0, col: 3 },
        { row: 1, col: 2 },
        { row: 2, col: 1 },
        { row: 3, col: 0 },
      ]);

      // Node 2: מרנ
      expect(result.nodes[1]?.coordinates).toEqual([
        { row: 3, col: 0 },
        { row: 3, col: 1 },
        { row: 3, col: 2 },
      ]);

      // Node 3: פתר
      expect(result.nodes[2]?.coordinates).toEqual([
        { row: 2, col: 2 },
        { row: 0, col: 2 },
        { row: 3, col: 1 },
      ]);

      // Node 4: רמז
      expect(result.nodes[3]?.coordinates).toEqual([
        { row: 3, col: 1 },
        { row: 2, col: 1 },
        { row: 1, col: 1 },
        { row: 0, col: 1 },
      ]);

      // Node 5: רפא
      expect(result.nodes[4]?.coordinates).toEqual([
        { row: 3, col: 1 },
        { row: 1, col: 2 },
        { row: 2, col: 2 },
      ]);

      // Node 6: תרפא
      expect(result.nodes[5]?.coordinates).toEqual([
        { row: 0, col: 2 },
        { row: 3, col: 1 },
        { row: 2, col: 2 },
        { row: 2, col: 1 },
      ]);

      // Node 7: נתן
      expect(result.nodes[6]?.coordinates).toEqual([
        { row: 0, col: 3 },
        { row: 0, col: 2 },
        { row: 3, col: 2 },
      ]);

      // Node 8: מתת
      expect(result.nodes[7]?.coordinates).toEqual([
        { row: 1, col: 1 },
        { row: 0, col: 2 },
        { row: 0, col: 2 },
      ]);

      // Node 9: באמת
      expect(result.nodes[8]?.coordinates).toEqual([
        { row: 2, col: 1 },
        { row: 0, col: 2 },
        { row: 1, col: 1 },
      ]);

      // Node 10: אמן
      expect(result.nodes[9]?.coordinates).toEqual([
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 0, col: 3 },
      ]);
    });
  });

  describe("Chebyshev Contiguity & Transition Invariants", () => {
    it("should verify that every transition satisfies Chebyshev distance <= 1", () => {
      const result = verifyEulerianCircuit();
      expect(result.transitions).toBeDefined();
      if (!result.transitions) return;

      expect(result.transitions.length).toBe(9);

      for (const t of result.transitions) {
        expect(t.distance).toBeLessThanOrEqual(1);
        expect(t.distance >= 0).toBe(true);
        expect(Number.isInteger(t.distance)).toBe(true);

        if (t.distance === 0) {
          expect(t.handoffType).toBe("EXACT");
          expect(t.fromCoord).toEqual(t.toCoord);
        } else {
          expect(t.handoffType).toBe("ADJACENT");
          expect(t.fromCoord).not.toEqual(t.toCoord);
        }
      }
    });

    it("should assert maxTransitionDistance is exactly 1 (strictly contiguous or adjacent)", () => {
      const result = verifyEulerianCircuit();
      if (!result.transitions) return;

      const distances = result.transitions.map((t) => t.distance);
      const maxDistance = Math.max(...distances);
      expect(maxDistance).toBe(1);

      // Verify that every single transition distance is in the set {0, 1}
      for (const d of distances) {
        expect(d === 0 || d === 1).toBe(true);
      }
    });

    it("should verify specific transition handoffs", () => {
      const result = verifyEulerianCircuit();
      const transitions = result.transitions;
      expect(transitions).toBeDefined();
      if (!transitions) return;

      // Transition 1 -> 2: Node 1 end (3,0) to Node 2 start (3,0) -> distance 0 (EXACT)
      expect(transitions[0]).toEqual({
        fromStep: 1,
        toStep: 2,
        distance: 0,
        fromCoord: { row: 3, col: 0 },
        toCoord: { row: 3, col: 0 },
        handoffType: "EXACT",
      });

      // Transition 2 -> 3: Node 2 end (3,2) to Node 3 start (2,2) -> distance 1 (ADJACENT)
      expect(transitions[1]).toEqual({
        fromStep: 2,
        toStep: 3,
        distance: 1,
        fromCoord: { row: 3, col: 2 },
        toCoord: { row: 2, col: 2 },
        handoffType: "ADJACENT",
      });

      // Transition 3 -> 4: Node 3 end (3,1) to Node 4 start (3,1) -> distance 0 (EXACT)
      expect(transitions[2]).toEqual({
        fromStep: 3,
        toStep: 4,
        distance: 0,
        fromCoord: { row: 3, col: 1 },
        toCoord: { row: 3, col: 1 },
        handoffType: "EXACT",
      });

      // Transition 6 -> 7: Node 6 end (2,1) to Node 7 start (3,2) -> distance 1 (ADJACENT)
      expect(transitions[5]).toEqual({
        fromStep: 6,
        toStep: 7,
        distance: 1,
        fromCoord: { row: 2, col: 1 },
        toCoord: { row: 3, col: 2 },
        handoffType: "ADJACENT",
      });
    });
  });

  describe("Liturgical Hebrew & English Phrase Output", () => {
    it("should verify full canonical Hebrew liturgical phrase", () => {
      const result = verifyEulerianCircuit();
      expect(result.fullPhraseHebrew).toBeDefined();
      expect(result.fullPhraseHebrew).toContain("נְאֻם מָרָן");
      expect(result.fullPhraseHebrew).toContain("פָּתַר רֶמֶז וּמוֹפֵת");
      expect(result.fullPhraseHebrew).toContain("רָפָא תִרְפָּא");
      expect(result.fullPhraseHebrew).toContain("נָתַן מַתָּת בֶּאֱמֶת");
      expect(result.fullPhraseHebrew).toContain("אָמֵן!");
    });

    it("should verify full canonical English translation", () => {
      const result = verifyEulerianCircuit();
      expect(result.fullPhraseEnglish).toBeDefined();
      expect(result.fullPhraseEnglish).toMatch(/Oracle of Our Lord/i);
      expect(result.fullPhraseEnglish).toMatch(/interprets/i);
      expect(result.fullPhraseEnglish).toMatch(/heals with healing/i);
      expect(result.fullPhraseEnglish).toMatch(/gift in truth/i);
      expect(result.fullPhraseEnglish).toMatch(/Amen/i);
    });
  });

  describe("Purity & Immutability Standard", () => {
    it("should return a frozen result structure", () => {
      const result = verifyEulerianCircuit();
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.nodes)).toBe(true);
      expect(Object.isFrozen(result.originCoord)).toBe(true);
      expect(Object.isFrozen(result.terminalCoord)).toBe(true);
      if (result.transitions) {
        expect(Object.isFrozen(result.transitions)).toBe(true);
      }
    });

    it("should guarantee pure mathematical mapping: identical inputs yield identical outputs", () => {
      const res1 = verifyEulerianCircuit();
      const res2 = verifyEulerianCircuit();

      expect(res1.totalGematria).toBe(res2.totalGematria);
      expect(res1.isClosedLoop).toBe(res2.isClosedLoop);
      expect(res1.nodes.length).toBe(res2.nodes.length);
      expect(res1.nodes).toEqual(res2.nodes);
      expect(res1.transitions).toEqual(res2.transitions);
    });

    it("should not be affected by mutations on parameter objects", () => {
      const matrixClone = [
        ["ף", "ז", "ת", "נ"],
        ["ף", "מ", "א", "ז"],
        ["מ", "א", "פ", "ם"],
        ["מ", "ר", "נ", "ף"],
      ];
      const params = { matrix: matrixClone };
      const res1 = verifyEulerianCircuit(params);

      // Mutate external object
      matrixClone[0]![0] = "X";

      const res2 = verifyEulerianCircuit(params);
      expect(res1.totalGematria).toBe(res2.totalGematria);
      expect(res1.totalGematria).toBe(4144);
    });
  });
});
