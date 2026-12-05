import { describe, expect, it } from "bun:test";
import {
  EliminationSieve,
  safeMod22,
} from "./elimination-sieve.ts";
import type {
  LemmaCard,
  TrashDumpRequest,
  TrashItem,
} from "./elimination-sieve.types.ts";

describe("EliminationSieve (TB-106 / Step 43 Negative Selection Sieve)", () => {
  const card1: LemmaCard = {
    id: "card-01",
    word: "ברא",
    coordinates: [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    gematria: 203,
    tier: 1,
  };

  const card2: LemmaCard = {
    id: "card-02",
    word: "מרנ",
    coordinates: [
      [3, 0],
      [3, 1],
      [3, 2],
    ],
    gematria: 290,
    tier: 1,
  };

  const card3: LemmaCard = {
    id: "card-03",
    word: "שדגכ",
    coordinates: [
      [1, 0],
      [1, 1],
      [1, 2],
      [1, 3],
    ],
    gematria: 337,
    tier: 4,
  };

  describe("Scenario 1: Candidate Loading", () => {
    it("should instantiate with initial cards and initialize counts accurately", () => {
      const initialCards: readonly LemmaCard[] = [card1, card2, card3];
      const sieve = new EliminationSieve(initialCards);

      expect(sieve.survivingCount).toBe(3);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(3);

      expect(sieve.hasSurviving("card-01")).toBe(true);
      expect(sieve.hasSurviving("card-02")).toBe(true);
      expect(sieve.hasSurviving("card-03")).toBe(true);
      expect(sieve.hasSurviving("non-existent")).toBe(false);
    });

    it("should instantiate empty when no initial cards are provided", () => {
      const sieve = new EliminationSieve();

      expect(sieve.survivingCount).toBe(0);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(0);
      expect(sieve.getSurvivingCards()).toHaveLength(0);
      expect(sieve.getTrashDump()).toHaveLength(0);
    });

    it("should load additional candidates incrementally via loadCandidates", () => {
      const sieve = new EliminationSieve([card1]);
      expect(sieve.survivingCount).toBe(1);

      sieve.loadCandidates([card2, card3]);
      expect(sieve.survivingCount).toBe(3);
      expect(sieve.totalLoadedCount).toBe(3);
      expect(sieve.hasSurviving("card-02")).toBe(true);
      expect(sieve.hasSurviving("card-03")).toBe(true);
    });
  });

  describe("Scenario 2: Dumping Trash", () => {
    it("should move surviving candidate to trash and record audit reason and timestamp", () => {
      const sieve = new EliminationSieve([card1, card2, card3]);
      const beforeTimestamp = Date.now();

      const dumpRequests: readonly TrashDumpRequest[] = [
        { id: "card-03", reason: "Low confidence noise candidate" },
      ];

      sieve.dumpTrash(dumpRequests);

      expect(sieve.survivingCount).toBe(2);
      expect(sieve.trashCount).toBe(1);
      expect(sieve.totalLoadedCount).toBe(3);

      expect(sieve.hasSurviving("card-03")).toBe(false);
      expect(sieve.hasSurviving("card-01")).toBe(true);
      expect(sieve.hasSurviving("card-02")).toBe(true);

      const trashDump = sieve.getTrashDump();
      expect(trashDump).toHaveLength(1);

      const item = trashDump[0]!;
      expect(item.card.id).toBe("card-03");
      expect(item.card.word).toBe("שדגכ");
      expect(item.reason).toBe("Low confidence noise candidate");
      expect(item.timestamp).toBeGreaterThanOrEqual(beforeTimestamp);
      expect(item.timestamp).toBeLessThanOrEqual(Date.now());
    });

    it("should handle dumping multiple cards in a single operation", () => {
      const sieve = new EliminationSieve([card1, card2, card3]);
      sieve.dumpTrash([
        { id: "card-01", reason: "Orthographic duplicate" },
        { id: "card-03", reason: "ELS skip false positive" },
      ]);

      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(2);
      expect(sieve.hasSurviving("card-02")).toBe(true);
      expect(sieve.hasSurviving("card-01")).toBe(false);
      expect(sieve.hasSurviving("card-03")).toBe(false);

      const surviving = sieve.getSurvivingCards();
      expect(surviving).toHaveLength(1);
      expect(surviving[0]!.id).toBe("card-02");
    });
  });

  describe("Scenario 3: Restoring Discarded Cards", () => {
    it("should move card back from trash to surviving partition and decrement trashCount", () => {
      const sieve = new EliminationSieve([card1, card2, card3]);
      sieve.dumpTrash([{ id: "card-02", reason: "Accidental discard" }]);

      expect(sieve.survivingCount).toBe(2);
      expect(sieve.trashCount).toBe(1);
      expect(sieve.hasSurviving("card-02")).toBe(false);

      sieve.restore(["card-02"]);

      expect(sieve.survivingCount).toBe(3);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(3);
      expect(sieve.hasSurviving("card-02")).toBe(true);

      const trashDump = sieve.getTrashDump();
      expect(trashDump).toHaveLength(0);

      const surviving = sieve.getSurvivingCards();
      const restoredCard = surviving.find((c) => c.id === "card-02");
      expect(restoredCard).toBeDefined();
      expect(restoredCard?.word).toBe("מרנ");
      expect(restoredCard?.gematria).toBe(290);
    });

    it("should restore multiple cards simultaneously", () => {
      const sieve = new EliminationSieve([card1, card2, card3]);
      sieve.dumpTrash([
        { id: "card-01", reason: "Triage reason A" },
        { id: "card-02", reason: "Triage reason B" },
      ]);

      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(2);

      sieve.restore(["card-01", "card-02"]);

      expect(sieve.survivingCount).toBe(3);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.hasSurviving("card-01")).toBe(true);
      expect(sieve.hasSurviving("card-02")).toBe(true);
    });
  });

  describe("Scenario 4: Unknown ID Handling", () => {
    it("should safely and idempotently handle dumping unknown non-existent IDs without throwing", () => {
      const sieve = new EliminationSieve([card1]);

      expect(() => {
        sieve.dumpTrash([
          { id: "ghost-id-999", reason: "Non-existent candidate" },
          { id: "ghost-id-888", reason: "Another imaginary card" },
        ]);
      }).not.toThrow();

      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(1);
      expect(sieve.hasSurviving("card-01")).toBe(true);
    });

    it("should safely and idempotently handle restoring unknown IDs without throwing", () => {
      const sieve = new EliminationSieve([card1]);

      expect(() => {
        sieve.restore(["non-existent-id-01", "non-existent-id-02"]);
      }).not.toThrow();

      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(0);
    });

    it("should safely handle dumping a card that is already in trash", () => {
      const sieve = new EliminationSieve([card1]);
      sieve.dumpTrash([{ id: "card-01", reason: "First dump" }]);
      expect(sieve.trashCount).toBe(1);

      // Second dump of same card
      expect(() => {
        sieve.dumpTrash([{ id: "card-01", reason: "Duplicate dump attempt" }]);
      }).not.toThrow();

      expect(sieve.trashCount).toBe(1);
      expect(sieve.survivingCount).toBe(0);
    });

    it("should safely handle restoring a card that is already surviving", () => {
      const sieve = new EliminationSieve([card1]);
      expect(sieve.survivingCount).toBe(1);

      expect(() => {
        sieve.restore(["card-01"]);
      }).not.toThrow();

      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(0);
    });
  });

  describe("Scenario 5: Deep Immutability", () => {
    it("should return deeply frozen collections from getSurvivingCards and getTrashDump", () => {
      const sieve = new EliminationSieve([card1, card2]);
      sieve.dumpTrash([{ id: "card-02", reason: "Discarded for immutability test" }]);

      const surviving = sieve.getSurvivingCards();
      const trashDump = sieve.getTrashDump();

      // Outer arrays must be frozen
      expect(Object.isFrozen(surviving)).toBe(true);
      expect(Object.isFrozen(trashDump)).toBe(true);

      // Elements within surviving must be frozen
      const survivingCard = surviving[0]!;
      expect(Object.isFrozen(survivingCard)).toBe(true);
      expect(Object.isFrozen(survivingCard.coordinates)).toBe(true);
      expect(Object.isFrozen(survivingCard.coordinates[0])).toBe(true);

      // Elements within trash must be frozen
      const trashItem = trashDump[0]!;
      expect(Object.isFrozen(trashItem)).toBe(true);
      expect(Object.isFrozen(trashItem.card)).toBe(true);
      expect(Object.isFrozen(trashItem.card.coordinates)).toBe(true);

      // Mutation attempts must fail in strict mode
      expect(() => {
        (surviving as unknown as LemmaCard[]).push(card3);
      }).toThrow();

      expect(() => {
        (trashDump as unknown as TrashItem[]).push({ card: card3, reason: "Hacked", timestamp: 123 });
      }).toThrow();
    });
  });

  describe("Scenario 6: Fluent Method Chaining & DevEx", () => {
    it("should support fluent chaining across load, dump, and restore calls", () => {
      const sieve = new EliminationSieve();

      const result = sieve
        .loadCandidates([card1, card2])
        .dumpTrash([{ id: "card-01", reason: "Chained dump" }])
        .loadCandidates([card3])
        .restore(["card-01"]);

      expect(result).toBe(sieve);
      expect(sieve.survivingCount).toBe(3);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.totalLoadedCount).toBe(3);
    });
  });

  describe("Scenario 7: Idempotent Identifier Updates", () => {
    it("should update existing candidate card data without duplicating count", () => {
      const sieve = new EliminationSieve([card1]);
      expect(sieve.survivingCount).toBe(1);

      const updatedCard1: LemmaCard = {
        id: "card-01",
        word: "ברא-updated",
        coordinates: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
        gematria: 203,
        tier: 2,
      };

      sieve.loadCandidates([updatedCard1]);

      expect(sieve.survivingCount).toBe(1);
      expect(sieve.totalLoadedCount).toBe(1);

      const current = sieve.getSurvivingCards()[0]!;
      expect(current.word).toBe("ברא-updated");
      expect(current.tier).toBe(2);
    });

    it("should promote card from trash to surviving if re-loaded via loadCandidates", () => {
      const sieve = new EliminationSieve([card1]);
      sieve.dumpTrash([{ id: "card-01", reason: "Temporary discard" }]);
      expect(sieve.trashCount).toBe(1);
      expect(sieve.survivingCount).toBe(0);

      sieve.loadCandidates([card1]);
      expect(sieve.survivingCount).toBe(1);
      expect(sieve.trashCount).toBe(0);
      expect(sieve.hasSurviving("card-01")).toBe(true);
    });
  });

  describe("Scenario 8: Ring Arithmetic Helper safeMod22", () => {
    it("should compute safe positive residues for all integer ranges in Z/22Z", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(440)).toBe(0);
    });
  });
});
