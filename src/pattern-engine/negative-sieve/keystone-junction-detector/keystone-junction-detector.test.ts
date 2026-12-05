import { describe, expect, it } from "bun:test";
import {
  detectKeystoneJunctions,
  safeMod22,
} from "./keystone-junction-detector.ts";
import type {
  KeystoneJunction,
  KeystoneOptions,
} from "./keystone-junction-detector.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";

describe("KeystoneJunctionDetector (TB-107 / Step 43 Negative Selection Sieve)", () => {
  const cardA: LemmaCard = {
    id: "card-A",
    word: "אור",
    coordinates: [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    gematria: 207,
    tier: 1,
  };

  const cardB: LemmaCard = {
    id: "card-B",
    word: "אש",
    coordinates: [
      [0, 2],
      [1, 1],
      [2, 0],
    ],
    gematria: 301,
    tier: 1,
  };

  const cardC: LemmaCard = {
    id: "card-C",
    word: "מים",
    coordinates: [
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    gematria: 90,
    tier: 1,
  };

  const cardD: LemmaCard = {
    id: "card-D",
    word: "רוח",
    coordinates: [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
    ],
    gematria: 214,
    tier: 1,
  };

  const cardDisjoint1: LemmaCard = {
    id: "disjoint-1",
    word: "יום",
    coordinates: [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    gematria: 56,
    tier: 1,
  };

  const cardDisjoint2: LemmaCard = {
    id: "disjoint-2",
    word: "לילה",
    coordinates: [
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    gematria: 75,
    tier: 1,
  };

  describe("Scenario 1: Zero / Below-Threshold Case", () => {
    it("should return empty array when cards intersect below default minDegree (degree < 3)", () => {
      // disjoint-1 and disjoint-2 intersect only at [0, 2] (degree 2)
      const cards: readonly LemmaCard[] = [cardDisjoint1, cardDisjoint2];
      const junctions = detectKeystoneJunctions(cards);

      expect(junctions).toBeEmpty();
      expect(junctions).toEqual([]);
      expect(Object.isFrozen(junctions)).toBe(true);
    });

    it("should return empty array when given an empty input array", () => {
      const junctions = detectKeystoneJunctions([]);
      expect(junctions).toBeEmpty();
      expect(Object.isFrozen(junctions)).toBe(true);
    });

    it("should return empty array when cards have no intersections at all", () => {
      const singleCard: LemmaCard = {
        id: "single-1",
        word: "אב",
        coordinates: [[0, 0], [0, 1]],
        gematria: 3,
        tier: 1,
      };
      const junctions = detectKeystoneJunctions([singleCard]);
      expect(junctions).toBeEmpty();
      expect(Object.isFrozen(junctions)).toBe(true);
    });
  });

  describe("Scenario 2: Standard Degree 3 Keystone Detection", () => {
    it("should detect a single keystone junction where 3 cards intersect at [1, 1]", () => {
      const cards: readonly LemmaCard[] = [cardA, cardB, cardC];
      const junctions = detectKeystoneJunctions(cards);

      expect(junctions).toHaveLength(1);
      const keystone = junctions[0]!;
      expect(keystone.coordinate).toEqual([1, 1]);
      expect(keystone.degree).toBe(3);
      expect(keystone.intersectingCardIds).toContain("card-A");
      expect(keystone.intersectingCardIds).toContain("card-B");
      expect(keystone.intersectingCardIds).toContain("card-C");
      expect(keystone.intersectingCardIds).toHaveLength(3);
    });
  });

  describe("Scenario 3: Custom minDegree Threshold", () => {
    it("should include degree 2 intersections when minDegree is set to 2", () => {
      const cards: readonly LemmaCard[] = [cardDisjoint1, cardDisjoint2];
      const options: KeystoneOptions = { minDegree: 2 };
      const junctions = detectKeystoneJunctions(cards, options);

      expect(junctions).toHaveLength(1);
      const junction = junctions[0]!;
      expect(junction.coordinate).toEqual([0, 2]);
      expect(junction.degree).toBe(2);
      expect(junction.intersectingCardIds).toEqual(["disjoint-1", "disjoint-2"]);
    });

    it("should exclude degree 3 intersections when minDegree is increased to 4", () => {
      const cards: readonly LemmaCard[] = [cardA, cardB, cardC];
      const options: KeystoneOptions = { minDegree: 4 };
      const junctions = detectKeystoneJunctions(cards, options);

      expect(junctions).toBeEmpty();
    });

    it("should detect degree 4 keystone when minDegree is set to 4 and 4 cards intersect", () => {
      const cards: readonly LemmaCard[] = [cardA, cardB, cardC, cardD];
      const options: KeystoneOptions = { minDegree: 4 };
      const junctions = detectKeystoneJunctions(cards, options);

      expect(junctions).toHaveLength(1);
      const keystone = junctions[0]!;
      expect(keystone.coordinate).toEqual([1, 1]);
      expect(keystone.degree).toBe(4);
      expect(keystone.intersectingCardIds).toHaveLength(4);
      expect(keystone.intersectingCardIds).toContain("card-A");
      expect(keystone.intersectingCardIds).toContain("card-B");
      expect(keystone.intersectingCardIds).toContain("card-C");
      expect(keystone.intersectingCardIds).toContain("card-D");
    });
  });

  describe("Scenario 4: Multiple Junctions Ranking", () => {
    it("should sort detected junctions in descending order of intersection degree", () => {
      // Hub at [1, 1] has 4 cards (cardA, cardB, cardC, cardD) -> degree 4
      // Hub at [0, 2] has 2 cards (cardB, cardDisjoint1) -> degree 2
      // Let's create an extra hub at [2, 2] with 3 cards: cardA, cardDisjoint2, and extraCard
      const extraCard: LemmaCard = {
        id: "extra-1",
        word: "שמיים",
        coordinates: [[2, 2], [2, 3]],
        gematria: 390,
        tier: 2,
      };

      // CardA visits [2, 2], cardDisjoint2 visits [2, 2], extraCard visits [2, 2] -> degree 3 at [2, 2]
      const cards: readonly LemmaCard[] = [
        cardA,
        cardB,
        cardC,
        cardD,
        cardDisjoint1,
        cardDisjoint2,
        extraCard,
      ];

      const junctions = detectKeystoneJunctions(cards, { minDegree: 3 });

      // [1, 1] has degree 4 (cardA, cardB, cardC, cardD)
      // [0, 2] has degree 3 (cardB, cardDisjoint1, cardDisjoint2)
      // [2, 2] has degree 3 (cardA, cardDisjoint2, extraCard)
      expect(junctions.length).toBeGreaterThanOrEqual(3);
      expect(junctions[0]!.coordinate).toEqual([1, 1]);
      expect(junctions[0]!.degree).toBe(4);
      expect(junctions[1]!.coordinate).toEqual([0, 2]);
      expect(junctions[1]!.degree).toBe(3);
      expect(junctions[2]!.coordinate).toEqual([2, 2]);
      expect(junctions[2]!.degree).toBe(3);

      // Verify strict descending sort
      for (let i = 0; i < junctions.length - 1; i++) {
        expect(junctions[i]!.degree).toBeGreaterThanOrEqual(junctions[i + 1]!.degree);
      }
    });

    it("should sort ties deterministically by coordinate [row, col] ascending", () => {
      // Create two separate junctions with identical degree 3:
      // Junction 1 at [0, 1]
      // Junction 2 at [2, 3]
      const t1: LemmaCard = { id: "t1", word: "a", coordinates: [[0, 1]], gematria: 1, tier: 1 };
      const t2: LemmaCard = { id: "t2", word: "b", coordinates: [[0, 1]], gematria: 2, tier: 1 };
      const t3: LemmaCard = { id: "t3", word: "c", coordinates: [[0, 1]], gematria: 3, tier: 1 };

      const u1: LemmaCard = { id: "u1", word: "d", coordinates: [[2, 3]], gematria: 4, tier: 1 };
      const u2: LemmaCard = { id: "u2", word: "e", coordinates: [[2, 3]], gematria: 5, tier: 1 };
      const u3: LemmaCard = { id: "u3", word: "f", coordinates: [[2, 3]], gematria: 6, tier: 1 };

      // Pass u cards before t cards to ensure order is not purely insertion order
      const junctions = detectKeystoneJunctions([u1, u2, u3, t1, t2, t3], { minDegree: 3 });

      expect(junctions).toHaveLength(2);
      expect(junctions[0]!.coordinate).toEqual([0, 1]);
      expect(junctions[0]!.degree).toBe(3);
      expect(junctions[1]!.coordinate).toEqual([2, 3]);
      expect(junctions[1]!.degree).toBe(3);
    });
  });

  describe("Scenario 5: Deep Immutability", () => {
    it("should return a deeply frozen array and deeply frozen keystone junctions", () => {
      const cards: readonly LemmaCard[] = [cardA, cardB, cardC];
      const junctions = detectKeystoneJunctions(cards);

      expect(junctions).toHaveLength(1);
      expect(Object.isFrozen(junctions)).toBe(true);

      const keystone = junctions[0]!;
      expect(Object.isFrozen(keystone)).toBe(true);
      expect(Object.isFrozen(keystone.coordinate)).toBe(true);
      expect(Object.isFrozen(keystone.intersectingCardIds)).toBe(true);

      // Mutating array throws in strict mode
      expect(() => {
        (junctions as unknown as KeystoneJunction[]).push({
          coordinate: [0, 0],
          degree: 1,
          intersectingCardIds: [],
        });
      }).toThrow();

      // Mutating junction throws in strict mode
      expect(() => {
        (keystone as unknown as { degree: number }).degree = 999;
      }).toThrow();

      // Mutating intersectingCardIds throws
      expect(() => {
        (keystone.intersectingCardIds as unknown as string[]).push("illegal");
      }).toThrow();
    });
  });

  describe("Edge Cases & Invariants", () => {
    it("should not double-count degree if a single card visits the same coordinate multiple times", () => {
      const loopingCard: LemmaCard = {
        id: "loop-1",
        word: "חוג",
        coordinates: [
          [1, 1],
          [1, 2],
          [1, 1],
        ],
        gematria: 21,
        tier: 2,
      };

      const otherCard: LemmaCard = {
        id: "other-1",
        word: "אל",
        coordinates: [[1, 1], [0, 1]],
        gematria: 31,
        tier: 1,
      };

      // Two cards visit [1, 1]; even though loop-1 has two entries at [1, 1], degree must be 2
      const junctions = detectKeystoneJunctions([loopingCard, otherCard], { minDegree: 2 });
      expect(junctions).toHaveLength(1);
      expect(junctions[0]!.coordinate).toEqual([1, 1]);
      expect(junctions[0]!.degree).toBe(2);
      expect(junctions[0]!.intersectingCardIds).toEqual(["loop-1", "other-1"]);
    });

    it("should correctly compute canonical positive residues in Z/22Z via safeMod22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
    });
  });
});
