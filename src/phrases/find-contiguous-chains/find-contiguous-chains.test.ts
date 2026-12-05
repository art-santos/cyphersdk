import { describe, it, expect } from "bun:test";
import { findContiguousChains } from "./find-contiguous-chains.ts";
import type { WordPathLike } from "./find-contiguous-chains.types.ts";

describe("findContiguousChains", () => {
  const wordNeum: WordPathLike = Object.freeze({
    word: "נאם",
    orthographicWord: "נאם",
    coordinates: Object.freeze([
      { row: 0, col: 3 },
      { row: 1, col: 2 },
      { row: 2, col: 1 },
      { row: 3, col: 0 },
    ]),
    gematriaSum: 92,
    direction: "DIAGONAL_UP_LEFT",
  });

  const wordMaran: WordPathLike = Object.freeze({
    word: "מרנ",
    orthographicWord: "מרנ",
    coordinates: Object.freeze([
      { row: 3, col: 0 },
      { row: 3, col: 1 },
      { row: 3, col: 2 },
    ]),
    gematriaSum: 290,
    direction: "HORIZONTAL_RIGHT",
  });

  const wordPatar: WordPathLike = Object.freeze({
    word: "פתר",
    orthographicWord: "פתר",
    coordinates: Object.freeze([
      { row: 2, col: 2 },
      { row: 0, col: 2 },
      { row: 3, col: 1 },
    ]),
    gematriaSum: 680,
    direction: "TRIANGLE_CLOCKWISE",
  });

  const wordDisconnected: WordPathLike = Object.freeze({
    word: "פרק",
    orthographicWord: "פרק",
    coordinates: Object.freeze([
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 2, col: 0 },
    ]),
    gematriaSum: 380,
    direction: "VERTICAL_DOWN",
  });

  it("should chain 2 words with exact shared coordinate (distance = 0)", () => {
    const chains = findContiguousChains([wordNeum, wordMaran], {
      maxChainLength: 2,
      maxDistance: 1,
    });

    expect(chains.length).toBeGreaterThanOrEqual(1);
    const chain = chains.find((c) => c.words[0] === "נאם" && c.words[1] === "מרנ");
    expect(chain).toBeDefined();
    if (!chain) return;
    expect(chain.totalGematria).toBe(92 + 290);
    expect(chain.transitions.length).toBe(1);
    expect(chain.transitions[0]!.distance).toBe(0);
    expect(chain.transitions[0]!.fromCoord).toEqual({ row: 3, col: 0 });
    expect(chain.transitions[0]!.toCoord).toEqual({ row: 3, col: 0 });
  });

  it("should chain 2 words with adjacent neighbor coordinates (distance = 1)", () => {
    const chains = findContiguousChains([wordMaran, wordPatar], {
      maxChainLength: 2,
      maxDistance: 1,
    });

    expect(chains.length).toBeGreaterThanOrEqual(1);
    const chain = chains.find((c) => c.words[0] === "מרנ" && c.words[1] === "פתר");
    expect(chain).toBeDefined();
    if (!chain) return;
    expect(chain.totalGematria).toBe(290 + 680);
    expect(chain.transitions[0]!.distance).toBe(1);
    expect(chain.transitions[0]!.fromCoord).toEqual({ row: 3, col: 2 });
    expect(chain.transitions[0]!.toCoord).toEqual({ row: 2, col: 2 });
  });

  it("should reject word pairs with Chebyshev distance > 1", () => {
    const chains = findContiguousChains([wordNeum, wordDisconnected], {
      maxChainLength: 2,
      maxDistance: 1,
    });
    const invalid = chains.find((c) => c.words[0] === "נאם" && c.words[1] === "פרק");
    expect(invalid).toBeUndefined();
  });

  it("should chain 3 words with transitive contiguous handoffs (distance <= 1)", () => {
    const chains = findContiguousChains([wordNeum, wordMaran, wordPatar], {
      maxChainLength: 3,
      maxDistance: 1,
    });

    const triad = chains.find(
      (c) =>
        c.words.length === 3 &&
        c.words[0] === "נאם" &&
        c.words[1] === "מרנ" &&
        c.words[2] === "פתר"
    );
    expect(triad).toBeDefined();
    if (!triad) return;
    expect(triad.totalGematria).toBe(92 + 290 + 680);
    expect(triad.transitions.length).toBe(2);
    expect(triad.transitions[0]!.distance).toBe(0);
    expect(triad.transitions[1]!.distance).toBe(1);
  });

  it("should return empty array for empty or single-word input", () => {
    expect(findContiguousChains([])).toEqual([]);
    expect(findContiguousChains([wordNeum])).toEqual([]);
  });

  it("should respect maxDistance: 0 allowing only exact shared coordinates", () => {
    const strictChains = findContiguousChains([wordMaran, wordPatar], {
      maxChainLength: 2,
      maxDistance: 0,
    });
    expect(strictChains.length).toBe(0);

    const exactChains = findContiguousChains([wordNeum, wordMaran], {
      maxChainLength: 2,
      maxDistance: 0,
    });
    expect(exactChains.length).toBeGreaterThanOrEqual(1);
  });

  it("should filter by mustIntersect coordinate", () => {
    const chains = findContiguousChains([wordNeum, wordMaran], {
      maxChainLength: 2,
      maxDistance: 1,
      mustIntersect: { row: 0, col: 3 },
    });

    expect(chains.length).toBeGreaterThanOrEqual(1);
    for (const chain of chains) {
      const hasOrigin = chain.path.some((c) => c.row === 0 && c.col === 3);
      expect(hasOrigin).toBe(true);
    }
  });

  it("should filter by allowedOrientations", () => {
    const chains = findContiguousChains([wordNeum, wordMaran], {
      maxChainLength: 2,
      allowedOrientations: ["DIAGONAL_UP_LEFT"],
    });
    // Since only 1 word matches the allowed orientation, chain length >= 2 cannot form
    expect(chains.length).toBe(0);
  });

  it("should support parameter object invocation form", () => {
    const chains = findContiguousChains({
      wordPaths: [wordNeum, wordMaran],
      options: { maxChainLength: 2, maxDistance: 1 },
    });
    expect(chains.length).toBeGreaterThanOrEqual(1);
  });

  it("should compute gematria from Hebrew characters when gematriaSum is omitted", () => {
    const mockWordA: WordPathLike = {
      word: "אב",
      coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }],
    };
    const mockWordB: WordPathLike = {
      word: "גד",
      coordinates: [{ row: 0, col: 1 }, { row: 0, col: 2 }],
    };
    const chains = findContiguousChains([mockWordA, mockWordB], {
      maxChainLength: 2,
      maxDistance: 0,
    });
    expect(chains.length).toBe(1);
    // א (1) + ב (2) = 3; ג (3) + ד (4) = 7; total = 10
    expect(chains[0]!.totalGematria).toBe(10);
  });

  it("should return deeply frozen, immutable chains and transitions", () => {
    const chains = findContiguousChains([wordNeum, wordMaran], {
      maxChainLength: 2,
    });
    expect(Object.isFrozen(chains)).toBe(true);
    if (chains[0]) {
      expect(Object.isFrozen(chains[0])).toBe(true);
      expect(Object.isFrozen(chains[0].words)).toBe(true);
      expect(Object.isFrozen(chains[0].path)).toBe(true);
      expect(Object.isFrozen(chains[0].transitions)).toBe(true);
      expect(Object.isFrozen(chains[0].transitions[0])).toBe(true);
    }
  });
});
