import { describe, expect, it } from "bun:test";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import { pairwiseCombinations231 } from "./pairwise-combinations-231.ts";
import type { GatePair } from "./pairwise-combinations-231.types.ts";

describe("TB-98: pairwiseCombinations231 (231 Gates / Rla She'arim)", () => {
  describe("Scenario 1: Exact 231 Count Assertion", () => {
    it("returns an array of exactly 231 gate pairs by default", () => {
      const gates = pairwiseCombinations231();

      // Binomial coefficient: C(22, 2) = (22 * 21) / 2 = 231
      expect(gates).toBeDefined();
      expect(gates.length).toBe(231);
    });

    it("matches the canonical first pair { א, ב }", () => {
      const gates = pairwiseCombinations231();
      const first = gates[0];

      expect(first).toBeDefined();
      expect(first?.first).toBe("א");
      expect(first?.second).toBe("ב");
      expect(first?.firstOrdinal).toBe(1);
      expect(first?.secondOrdinal).toBe(2);
      expect(first?.sum).toBe(3);
      expect(first?.distance).toBe(1);
    });

    it("matches the canonical last pair { ש, ת }", () => {
      const gates = pairwiseCombinations231();
      const last = gates[gates.length - 1];

      expect(last).toBeDefined();
      expect(last?.first).toBe("ש");
      expect(last?.second).toBe("ת");
      expect(last?.firstOrdinal).toBe(21);
      expect(last?.secondOrdinal).toBe(22);
      expect(last?.sum).toBe(43);
      expect(last?.distance).toBe(1);
    });

    it("produces exactly 21 gate pairs originating from Aleph (א)", () => {
      const gates = pairwiseCombinations231();
      const alephGates = gates.filter((g) => g.first === "א");

      // C(21, 1) = 21 pairs connecting Aleph to each remaining letter
      expect(alephGates.length).toBe(21);
      expect(alephGates[0]?.second).toBe("ב");
      expect(alephGates[20]?.second).toBe("ת");
    });
  });

  describe("Scenario 2: Uniqueness & Non-Reflexivity", () => {
    it("contains no self-pairs (non-reflexive: first !== second)", () => {
      const gates = pairwiseCombinations231();

      for (const gate of gates) {
        expect(gate.first).not.toBe(gate.second);
        expect(gate.firstOrdinal).not.toBe(gate.secondOrdinal);
      }
    });

    it("contains no symmetric duplicates (unordered uniqueness)", () => {
      const gates = pairwiseCombinations231();
      const seen = new Set<string>();

      for (const gate of gates) {
        const canonicalKey = `${gate.firstOrdinal}-${gate.secondOrdinal}`;
        const reverseKey = `${gate.secondOrdinal}-${gate.firstOrdinal}`;

        expect(seen.has(canonicalKey)).toBe(false);
        expect(seen.has(reverseKey)).toBe(false);

        seen.add(canonicalKey);
      }

      expect(seen.size).toBe(231);
    });

    it("ensures every pair is strictly ordered by ascending ordinals (firstOrdinal < secondOrdinal)", () => {
      const gates = pairwiseCombinations231();

      for (const gate of gates) {
        expect(gate.firstOrdinal).toBeLessThan(gate.secondOrdinal);
      }
    });
  });

  describe("Scenario 3: Mathematical Metadata & Invariants", () => {
    it("validates all ordinals are within the canonical Hebrew alphabet range [1, 22]", () => {
      const gates = pairwiseCombinations231();

      for (const gate of gates) {
        expect(gate.firstOrdinal).toBeGreaterThanOrEqual(1);
        expect(gate.firstOrdinal).toBeLessThanOrEqual(21);
        expect(gate.secondOrdinal).toBeGreaterThanOrEqual(2);
        expect(gate.secondOrdinal).toBeLessThanOrEqual(22);
      }
    });

    it("verifies the linear sum property: sum === firstOrdinal + secondOrdinal", () => {
      const gates = pairwiseCombinations231();

      for (const gate of gates) {
        expect(gate.sum).toBe(gate.firstOrdinal + gate.secondOrdinal);
      }
    });

    it("verifies the circular chord distance formula d(a, b) = min(|a - b|, 22 - |a - b|)", () => {
      const gates = pairwiseCombinations231();

      for (const gate of gates) {
        const linearDiff = Math.abs(gate.firstOrdinal - gate.secondOrdinal);
        const expectedDistance = Math.min(linearDiff, 22 - linearDiff);

        expect(gate.distance).toBe(expectedDistance);
        expect(gate.distance).toBeGreaterThanOrEqual(1);
        expect(gate.distance).toBeLessThanOrEqual(11);
      }
    });

    it("verifies circular chord distance distribution over the 22-cycle", () => {
      const gates = pairwiseCombinations231();
      const distanceCounts = new Map<number, number>();

      for (const gate of gates) {
        const count = distanceCounts.get(gate.distance) ?? 0;
        distanceCounts.set(gate.distance, count + 1);
      }

      // For a 22-cycle:
      // Chords of distance 1..10 each occur 22 times (22 * 10 = 220)
      // Diameter chords of distance 11 occur 11 times (antipodal pairs)
      // Total = 220 + 11 = 231
      for (let d = 1; d <= 10; d++) {
        expect(distanceCounts.get(d)).toBe(22);
      }
      expect(distanceCounts.get(11)).toBe(11);
    });
  });

  describe("Scenario 4: Options Support", () => {
    it("returns numeric ordinals when { format: 'numeric' } is specified", () => {
      const gates = pairwiseCombinations231({ format: "numeric" });

      expect(gates.length).toBe(231);
      for (const gate of gates) {
        expect(typeof gate.first).toBe("number");
        expect(typeof gate.second).toBe("number");
        expect(gate.first).toBe(gate.firstOrdinal);
        expect(gate.second).toBe(gate.secondOrdinal);
      }

      const first = gates[0];
      expect(first?.first).toBe(1);
      expect(first?.second).toBe(2);
    });

    it("returns character glyphs when { format: 'glyphs' } is explicitly specified", () => {
      const glyphGates = pairwiseCombinations231({ format: "glyphs" });
      const defaultGates = pairwiseCombinations231();

      expect(glyphGates.length).toBe(231);
      expect(glyphGates).toEqual(defaultGates);
      expect(typeof glyphGates[0]?.first).toBe("string");
    });

    it("generates 231 pairs from a custom 22-element alphabet", () => {
      const customAlphabet: readonly string[] = [
        "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
        "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V"
      ];

      const gates = pairwiseCombinations231({ alphabet: customAlphabet });

      expect(gates.length).toBe(231);
      expect(gates[0]?.first).toBe("A");
      expect(gates[0]?.second).toBe("B");
      expect(gates[0]?.firstOrdinal).toBe(1);
      expect(gates[0]?.secondOrdinal).toBe(2);

      const last = gates[gates.length - 1];
      expect(last?.first).toBe("U");
      expect(last?.second).toBe("V");
      expect(last?.firstOrdinal).toBe(21);
      expect(last?.secondOrdinal).toBe(22);
    });

    it("throws MatrixDimensionError when custom alphabet has fewer than 22 elements", () => {
      const shortAlphabet = ["A", "B", "C"];

      expect(() => {
        pairwiseCombinations231({ alphabet: shortAlphabet });
      }).toThrow(MatrixDimensionError);
    });

    it("throws MatrixDimensionError when custom alphabet has more than 22 elements", () => {
      const longAlphabet = [
        "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
        "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W"
      ];

      expect(() => {
        pairwiseCombinations231({ alphabet: longAlphabet });
      }).toThrow(MatrixDimensionError);
    });

    it("throws MatrixDimensionError when custom alphabet is empty", () => {
      expect(() => {
        pairwiseCombinations231({ alphabet: [] });
      }).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 5: Deep Immutability", () => {
    it("freezes the outer array and all individual GatePair objects", () => {
      const gates = pairwiseCombinations231();

      expect(Object.isFrozen(gates)).toBe(true);

      for (const gate of gates) {
        expect(Object.isFrozen(gate)).toBe(true);
      }
    });

    it("prevents mutations to the returned array", () => {
      const gates = pairwiseCombinations231();

      expect(() => {
        // Attempt mutation on frozen array
        (gates as unknown as GatePair<string>[]).push({
          first: "א",
          second: "ב",
          firstOrdinal: 1,
          secondOrdinal: 2,
          sum: 3,
          distance: 1,
        });
      }).toThrow();
    });

    it("prevents mutations to individual GatePair properties", () => {
      const gates = pairwiseCombinations231();
      const first = gates[0]!;

      expect(() => {
        // Attempt property mutation on frozen object
        (first as unknown as Record<string, unknown>)["sum"] = 999;
      }).toThrow();
    });
  });
});
