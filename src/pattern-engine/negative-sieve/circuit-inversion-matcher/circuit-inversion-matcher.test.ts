import { describe, expect, it } from "bun:test";
import {
  findCircuitInversionPairs,
  safeMod,
  safeMod22,
} from "./circuit-inversion-matcher.ts";
import type {
  InversionMatcherOptions,
  InversionPair,
} from "./circuit-inversion-matcher.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";

describe("CircuitInversionMatcher (TB-108 / Step 43 Negative Selection Sieve)", () => {
  // Sample test lemma cards on a 4x4 grid:
  // Path A: top row ray [0,0] -> [0,1] -> [0,2]
  const cardTopForward: LemmaCard = {
    id: "ray-top-fwd",
    word: "אמת",
    coordinates: [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    gematria: 441,
    tier: 1,
  };

  // Centrally inverted path B (180° reflection of A):
  // Forward sequence: (3, 3) -> (3, 2) -> (3, 1)
  const cardBottomForward: LemmaCard = {
    id: "ray-bottom-fwd",
    word: "שקר",
    coordinates: [
      [3, 3],
      [3, 2],
      [3, 1],
    ],
    gematria: 600,
    tier: 1,
  };

  // Centrally inverted path B in reverse tracing direction:
  // (3, 1) -> (3, 2) -> (3, 3)
  const cardBottomReverse: LemmaCard = {
    id: "ray-bottom-rev",
    word: "שקר-הפוך",
    coordinates: [
      [3, 1],
      [3, 2],
      [3, 3],
    ],
    gematria: 441, // exact gematria match with cardTopForward
    tier: 1,
  };

  // Card with congruent gematria mod 22:
  // 441 - 419 = 22 => (22 % 22 === 0)
  const cardBottomMod22: LemmaCard = {
    id: "ray-bottom-mod22",
    word: "ברית",
    coordinates: [
      [3, 3],
      [3, 2],
      [3, 1],
    ],
    gematria: 419,
    tier: 1,
  };

  // Translated path (shifted 1 row down, NOT 180° inversion):
  // [1, 0] -> [1, 1] -> [1, 2]
  const cardTranslated: LemmaCard = {
    id: "ray-translated",
    word: "הבל",
    coordinates: [
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    gematria: 37,
    tier: 1,
  };

  // Main diagonal ray: [0, 0] -> [1, 1] -> [2, 2]
  const cardDiagonalMain: LemmaCard = {
    id: "ray-diag-main",
    word: "ברא",
    coordinates: [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    gematria: 203,
    tier: 1,
  };

  // Inverted diagonal ray: [3, 3] -> [2, 2] -> [1, 1]
  const cardDiagonalInverted: LemmaCard = {
    id: "ray-diag-inv",
    word: "ארב",
    coordinates: [
      [3, 3],
      [2, 2],
      [1, 1],
    ],
    gematria: 203,
    tier: 1,
  };

  const defaultOptions: InversionMatcherOptions = {
    gridDimensions: [4, 4],
  };

  describe("Scenario 1: Direct Central Inversion Pair Identification", () => {
    it("should identify a 180° central inversion pair with forward coordinate reflection", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomForward];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toHaveLength(1);
      const pair = pairs[0]!;
      expect(pair.primaryCard.id).toBe("ray-top-fwd");
      expect(pair.invertedCard.id).toBe("ray-bottom-fwd");
      expect(pair.sumDelta).toBe(Math.abs(441 - 600)); // 159
      expect(pair.isExactSumMatch).toBe(false);
    });

    it("should identify a 180° central inversion pair with reversed coordinate tracing direction", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomReverse];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toHaveLength(1);
      const pair = pairs[0]!;
      expect(pair.primaryCard.id).toBe("ray-top-fwd");
      expect(pair.invertedCard.id).toBe("ray-bottom-rev");
      expect(pair.isExactSumMatch).toBe(true);
      expect(pair.sumDelta).toBe(0);
    });

    it("should identify diagonal inversion ray pairs across central symmetry point", () => {
      const cards: readonly LemmaCard[] = [cardDiagonalMain, cardDiagonalInverted];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toHaveLength(1);
      const pair = pairs[0]!;
      expect(pair.primaryCard.id).toBe("ray-diag-main");
      expect(pair.invertedCard.id).toBe("ray-diag-inv");
      expect(pair.isExactSumMatch).toBe(true);
      expect(pair.sumDelta).toBe(0);
    });
  });

  describe("Scenario 2: Non-Inversion Rejection", () => {
    it("should reject pairs that are translations rather than 180° central inversions", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardTranslated];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toBeEmpty();
    });

    it("should reject cards with mismatched coordinate lengths", () => {
      const cardShort: LemmaCard = {
        id: "short-card",
        word: "אל",
        coordinates: [
          [0, 0],
          [0, 1],
        ],
        gematria: 31,
      };
      const cards: readonly LemmaCard[] = [cardTopForward, cardShort];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toBeEmpty();
    });

    it("should return empty array when given empty cards array or single card", () => {
      expect(findCircuitInversionPairs([], defaultOptions)).toBeEmpty();
      expect(findCircuitInversionPairs([cardTopForward], defaultOptions)).toBeEmpty();
    });

    it("should not pair a card with itself", () => {
      // Symmetrical center segment [1, 1] -> [2, 2] centrally inverts to [2, 2] -> [1, 1]
      const selfCentricCard: LemmaCard = {
        id: "self-centric",
        word: "מרכז",
        coordinates: [
          [1, 1],
          [2, 2],
        ],
        gematria: 267,
      };
      const pairs = findCircuitInversionPairs([selfCentricCard], defaultOptions);
      expect(pairs).toBeEmpty();
    });
  });

  describe("Scenario 3: Exact vs Modulo Gematria Matching", () => {
    it("should assert isExactSumMatch === true and sumDelta === 0 for identical gematria", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomReverse];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toHaveLength(1);
      const pair = pairs[0]!;
      expect(pair.isExactSumMatch).toBe(true);
      expect(pair.sumDelta).toBe(0);
    });

    it("should assert isModuloMatch === true when delta is divisible by matchGematriaModulo (22)", () => {
      const options: InversionMatcherOptions = {
        gridDimensions: [4, 4],
        matchGematriaModulo: 22,
      };
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomMod22];
      const pairs = findCircuitInversionPairs(cards, options);

      expect(pairs).toHaveLength(1);
      const pair = pairs[0]!;
      expect(pair.sumDelta).toBe(22); // |441 - 419| = 22
      expect(pair.isExactSumMatch).toBe(false);
      expect(pair.isModuloMatch).toBe(true);
    });

    it("should assert isModuloMatch === false when delta is not congruent modulo matchGematriaModulo", () => {
      const options: InversionMatcherOptions = {
        gridDimensions: [4, 4],
        matchGematriaModulo: 22,
      };
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomForward];
      const pairs = findCircuitInversionPairs(cards, options);

      expect(pairs).toHaveLength(1);
      const pair = pairs[0]!;
      expect(pair.sumDelta).toBe(159);
      expect(159 % 22).not.toBe(0);
      expect(pair.isModuloMatch).toBe(false);
      expect(pair.isExactSumMatch).toBe(false);
    });

    it("should support arbitrary moduli via matchGematriaModulo", () => {
      // 441 - 420 = 21, which is congruent to 0 mod 7
      const cardMod7: LemmaCard = {
        id: "card-mod7",
        word: "שבע",
        coordinates: [
          [3, 3],
          [3, 2],
          [3, 1],
        ],
        gematria: 420,
      };
      const options: InversionMatcherOptions = {
        gridDimensions: [4, 4],
        matchGematriaModulo: 7,
      };
      const pairs = findCircuitInversionPairs([cardTopForward, cardMod7], options);

      expect(pairs).toHaveLength(1);
      expect(pairs[0]!.sumDelta).toBe(21);
      expect(pairs[0]!.isModuloMatch).toBe(true);
    });

    it("should set isModuloMatch to false if matchGematriaModulo is undefined", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomMod22];
      const pairs = findCircuitInversionPairs(cards, { gridDimensions: [4, 4] });

      expect(pairs).toHaveLength(1);
      expect(pairs[0]!.isModuloMatch).toBe(false);
    });
  });

  describe("Scenario 4: requireExactGematria Filter", () => {
    it("should filter out inversion pairs that do not have exact gematria equality", () => {
      const cards: readonly LemmaCard[] = [
        cardTopForward,
        cardBottomForward, // delta 159 != 0
        cardBottomMod22,   // delta 22 != 0
        cardBottomReverse, // delta 0 === 0
      ];

      const options: InversionMatcherOptions = {
        gridDimensions: [4, 4],
        requireExactGematria: true,
      };

      const pairs = findCircuitInversionPairs(cards, options);

      // Only cardTopForward <-> cardBottomReverse has exact sum match
      expect(pairs).toHaveLength(1);
      expect(pairs[0]!.primaryCard.id).toBe("ray-top-fwd");
      expect(pairs[0]!.invertedCard.id).toBe("ray-bottom-rev");
      expect(pairs[0]!.isExactSumMatch).toBe(true);
    });

    it("should retain non-exact pairs when requireExactGematria is false or omitted", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomForward];
      const pairs = findCircuitInversionPairs(cards, {
        gridDimensions: [4, 4],
        requireExactGematria: false,
      });

      expect(pairs).toHaveLength(1);
      expect(pairs[0]!.isExactSumMatch).toBe(false);
    });
  });

  describe("Scenario 5: Deep Immutability", () => {
    it("should return a deeply frozen array and deeply frozen InversionPair records", () => {
      const cards: readonly LemmaCard[] = [cardTopForward, cardBottomForward];
      const pairs = findCircuitInversionPairs(cards, defaultOptions);

      expect(pairs).toHaveLength(1);
      expect(Object.isFrozen(pairs)).toBe(true);

      const pair = pairs[0]!;
      expect(Object.isFrozen(pair)).toBe(true);
      expect(Object.isFrozen(pair.primaryCard)).toBe(true);
      expect(Object.isFrozen(pair.invertedCard)).toBe(true);

      // Mutating pair throws in strict mode
      expect(() => {
        (pair as unknown as { sumDelta: number }).sumDelta = 999;
      }).toThrow();

      // Mutating array throws in strict mode
      expect(() => {
        (pairs as unknown as InversionPair[]).push(pair);
      }).toThrow();
    });
  });

  describe("Scenario 6: Edge Cases & Mathematical Invariants", () => {
    it("should support rectangular grid dimensions", () => {
      // 3 rows x 5 cols grid: (r', c') = (3 - 1 - r, 5 - 1 - c) = (2 - r, 4 - c)
      // Path: [0, 0] -> [0, 1]
      // Inversion: (2, 4) -> (2, 3)
      const rectTop: LemmaCard = {
        id: "rect-top",
        word: "קצה",
        coordinates: [
          [0, 0],
          [0, 1],
        ],
        gematria: 195,
      };
      const rectBottom: LemmaCard = {
        id: "rect-bottom",
        word: "הפך",
        coordinates: [
          [2, 4],
          [2, 3],
        ],
        gematria: 105,
      };

      const pairs = findCircuitInversionPairs([rectTop, rectBottom], {
        gridDimensions: [3, 5],
      });

      expect(pairs).toHaveLength(1);
      expect(pairs[0]!.primaryCard.id).toBe("rect-top");
      expect(pairs[0]!.invertedCard.id).toBe("rect-bottom");
    });

    it("should return empty array for invalid grid dimensions", () => {
      const pairs = findCircuitInversionPairs([cardTopForward, cardBottomForward], {
        gridDimensions: [0, 4],
      });
      expect(pairs).toBeEmpty();
      expect(Object.isFrozen(pairs)).toBe(true);
    });

    it("should accurately compute canonical positive residue in Z/22Z via safeMod22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
    });

    it("should accurately compute canonical residues via safeMod", () => {
      expect(safeMod(15, 5)).toBe(0);
      expect(safeMod(7, 4)).toBe(3);
      expect(safeMod(-1, 7)).toBe(6);
      expect(safeMod(-8, 7)).toBe(6);
      expect(safeMod(5, 0)).toBe(0);
      expect(safeMod(5, -1)).toBe(0);
    });
  });
});
