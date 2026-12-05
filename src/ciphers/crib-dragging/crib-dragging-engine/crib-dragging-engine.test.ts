import { describe, it, expect } from "bun:test";
import {
  CribDraggingEngine,
  dragCrib,
  safeMod,
  safeMod22,
  STANDARD_HEBREW_ALPHABET_22,
  SOFIT_TO_BASE_MAP,
} from "./crib-dragging-engine.ts";
import type {
  CipherModel,
  CribDragOptions,
  CribDragWindowResult,
  CribDraggingEngineInterface,
} from "./crib-dragging-engine.types.ts";

describe("TB-26: Sliding Window Differential Key Extractor (CribDraggingEngine)", () => {
  // Scenario 1: Construction Overloads & Boundary Safety
  describe("Scenario 1: Construction Overloads & Boundary Safety", () => {
    it("should compute exact implied key vectors across offsets [0, L - k] for string inputs", () => {
      // Ciphertext: full 22-letter canonical Hebrew alphabet
      const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";
      const crib = "אמת"; // letters 0, 12, 21; length k = 3
      const results = dragCrib(ciphertext, crib, { modulus: 22 });

      // L = 22, k = 3 => offsets 0..19 => 20 windows
      expect(results.length).toBe(20);

      // Check first offset j = 0
      const win0 = results[0]!;
      expect(win0.offset).toBe(0);
      expect(win0.windowCiphertext).toEqual([0, 1, 2]);
      expect(win0.cribValues).toEqual([0, 12, 21]);
      // Implied key: c - p mod 22 => (0-0)=0, (1-12)=-11=11, (2-21)=-19=3
      expect(win0.impliedKey).toEqual([0, 11, 3]);

      // Check last offset j = 19
      const win19 = results[19]!;
      expect(win19.offset).toBe(19);
      expect(win19.windowCiphertext).toEqual([19, 20, 21]);
      expect(win19.cribValues).toEqual([0, 12, 21]);
      // (19-0)=19, (20-12)=8, (21-21)=0
      expect(win19.impliedKey).toEqual([19, 8, 0]);
    });

    it("should compute exact implied key vectors for numerical token vectors", () => {
      const ciphertext = [0, 1, 2, 3, 4];
      const crib = [0, 1];
      const engine = new CribDraggingEngine(ciphertext, { modulus: 22 });
      const results = engine.drag(crib);

      expect(results.length).toBe(4);
      expect(results[0]!.impliedKey).toEqual([0, 0]);
      expect(results[1]!.impliedKey).toEqual([1, 1]);
      expect(results[2]!.impliedKey).toEqual([2, 2]);
      expect(results[3]!.impliedKey).toEqual([3, 3]);
    });

    it("should gracefully return an empty array [] when crib is longer than ciphertext (k > L)", () => {
      const ciphertext = "אבג"; // L = 3
      const crib = "אבגדה"; // k = 5
      const results = dragCrib(ciphertext, crib, { modulus: 22 });
      expect(results).toEqual([]);
      expect(results.length).toBe(0);
    });

    it("should gracefully return an empty array [] when ciphertext or crib is empty", () => {
      expect(dragCrib("", "אמת")).toEqual([]);
      expect(dragCrib("אבגדה", "")).toEqual([]);
      expect(dragCrib([], [1, 2])).toEqual([]);
      expect(dragCrib([1, 2], [])).toEqual([]);
    });

    it("should correctly handle Hebrew final letter (sofit) normalization", () => {
      // ם is sofit for מ (index 12), ץ is sofit for צ (index 17)
      const ciphertext = "אבג";
      const crib = "םץ"; // should resolve to [12, 17]
      const results = dragCrib(ciphertext, crib, { modulus: 22 });
      expect(results.length).toBe(2);
      expect(results[0]!.cribValues).toEqual([12, 17]);
    });
  });

  // Scenario 2: Modular Inversion Models
  describe("Scenario 2: Modular Inversion Models", () => {
    const ciphertext = [10, 15, 5];
    const crib = [3, 8, 12];
    const modulus = 22;

    it("should invert keystream via additive model: k = (c - p) mod m", () => {
      const results = dragCrib(ciphertext, crib, { modulus, model: "additive" });
      expect(results.length).toBe(1);
      const win = results[0]!;
      // (10 - 3) mod 22 = 7
      // (15 - 8) mod 22 = 7
      // (5 - 12) mod 22 = -7 = 15
      expect(win.impliedKey).toEqual([7, 7, 15]);
    });

    it("should invert keystream via Beaufort model: k = (c + p) mod m", () => {
      const results = dragCrib(ciphertext, crib, { modulus, model: "beaufort" });
      expect(results.length).toBe(1);
      const win = results[0]!;
      // (10 + 3) mod 22 = 13
      // (15 + 8) mod 22 = 23 mod 22 = 1
      // (5 + 12) mod 22 = 17
      expect(win.impliedKey).toEqual([13, 1, 17]);
    });

    it("should invert keystream via Variant Beaufort model: k = (p - c) mod m", () => {
      const results = dragCrib(ciphertext, crib, { modulus, model: "variant-beaufort" });
      expect(results.length).toBe(1);
      const win = results[0]!;
      // (3 - 10) mod 22 = -7 = 15
      // (8 - 15) mod 22 = -7 = 15
      // (12 - 5) mod 22 = 7
      expect(win.impliedKey).toEqual([15, 15, 7]);
    });
  });

  // Scenario 3: Turing Banburismus Crash Invariants
  describe("Scenario 3: Turing Banburismus Crash Invariants", () => {
    it("should flag hasContradiction = true when allowSelfEncryption === false and c_i === p_i", () => {
      const ciphertext = [0, 5, 10];
      const crib = [0, 7, 12]; // index 0 matches ciphertext index 0 (0 === 0)
      const results = dragCrib(ciphertext, crib, {
        modulus: 22,
        allowSelfEncryption: false,
      });

      expect(results.length).toBe(1);
      const win = results[0]!;
      expect(win.hasContradiction).toBe(true);
      expect(win.contradictionReason).toBeDefined();
      expect(win.contradictionReason).toContain("Self-encryption");
    });

    it("should permit self-encryption when allowSelfEncryption === true and yield key = 0", () => {
      const ciphertext = [4, 5, 6];
      const crib = [4, 10, 20]; // index 0 matches ciphertext index 0 (4 === 4)
      const results = dragCrib(ciphertext, crib, {
        modulus: 22,
        allowSelfEncryption: true,
      });

      expect(results.length).toBe(1);
      const win = results[0]!;
      expect(win.hasContradiction).toBe(false);
      expect(win.contradictionReason).toBeUndefined();
      expect(win.impliedKey[0]).toBe(0);
    });

    it("should identify self-encryption collision at intermediate alignment positions", () => {
      const ciphertext = [1, 2, 3, 4];
      const crib = [9, 2]; // matches at relative offset 1
      const engine = new CribDraggingEngine(ciphertext, {
        modulus: 22,
        allowSelfEncryption: false,
      });
      const results = engine.drag(crib);

      expect(results.length).toBe(3);
      // Offset 0: window [1, 2], crib [9, 2] -> index 1 collides (2 === 2)
      expect(results[0]!.hasContradiction).toBe(true);
      // Offset 1: window [2, 3], crib [9, 2] -> no collision
      expect(results[1]!.hasContradiction).toBe(false);
      // Offset 2: window [3, 4], crib [9, 2] -> no collision
      expect(results[2]!.hasContradiction).toBe(false);
    });
  });

  // Scenario 4: Fluent API & Offset Lookups
  describe("Scenario 4: Fluent API & Offset Lookups", () => {
    const ciphertext = "אבגדהוזחט"; // L = 10
    const crib = "אבג"; // k = 3
    const engine = new CribDraggingEngine(ciphertext, { modulus: 22 });

    it("should return the exact window result at a valid offset via atOffset", () => {
      const win2 = engine.atOffset(2, crib);
      expect(win2).toBeDefined();
      expect(win2!.offset).toBe(2);
      expect(win2!.windowCiphertext).toEqual([2, 3, 4]);
      expect(win2!.cribValues).toEqual([0, 1, 2]);
    });

    it("should return undefined for out-of-bounds offsets", () => {
      expect(engine.atOffset(-1, crib)).toBeUndefined();
      expect(engine.atOffset(8, crib)).toBeUndefined(); // max valid is 10 - 3 = 7
      expect(engine.atOffset(100, crib)).toBeUndefined();
    });

    it("should return undefined when crib is longer than ciphertext", () => {
      expect(engine.atOffset(0, "אבגדהוזחטיכל")).toBeUndefined();
    });
  });

  // Scenario 5: Native Iterable Ergonomics
  describe("Scenario 5: Native Iterable Ergonomics", () => {
    it("should iterate sequentially over all sliding window placements via engine.iterate", () => {
      const ciphertext = [1, 2, 3, 4, 5];
      const crib = [1, 2];
      const engine = new CribDraggingEngine(ciphertext, { modulus: 22 });

      const collected: CribDragWindowResult[] = [];
      for (const win of engine.iterate(crib)) {
        collected.push(win);
      }

      expect(collected.length).toBe(4);
      expect(collected.map((w) => w.offset)).toEqual([0, 1, 2, 3]);
      expect(collected[0]!.windowCiphertext).toEqual([1, 2]);
      expect(collected[3]!.windowCiphertext).toEqual([4, 5]);
    });

    it("should support spread and Array.from on engine.iterate", () => {
      const engine = new CribDraggingEngine([10, 20, 30], { modulus: 22 });
      const iterated = [...engine.iterate([10])];
      expect(iterated.length).toBe(3);
      expect(iterated[1]!.offset).toBe(1);
    });
  });

  // Scenario 6: Safe Ring Modulo Invariant
  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should ensure all implied key values wrap safely into [0, m - 1]", () => {
      // Test extreme differences producing negative residues
      const ciphertext = [0];
      const crib = [21];
      const results = dragCrib(ciphertext, crib, { modulus: 22, model: "additive" });
      // 0 - 21 = -21 => (-21 mod 22 + 22) mod 22 = 1
      expect(results[0]!.impliedKey).toEqual([1]);
      expect(results[0]!.impliedKey[0]).toBeGreaterThanOrEqual(0);
      expect(results[0]!.impliedKey[0]).toBeLessThan(22);
    });

    it("should verify safeMod and safeMod22 mathematical invariants", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);

      expect(safeMod(-1, 26)).toBe(25);
      expect(safeMod(27, 26)).toBe(1);
      expect(safeMod(0, 26)).toBe(0);
      expect(safeMod(15, 0)).toBe(0);
      expect(safeMod(15, -10)).toBe(0);
    });
  });

  // Scenario 7: Deep Immutability
  describe("Scenario 7: Deep Immutability", () => {
    it("should deeply freeze all returned result objects, vectors, and lists", () => {
      const results = dragCrib([1, 2, 3], [1, 2], { modulus: 22 });
      expect(Object.isFrozen(results)).toBe(true);

      const win = results[0]!;
      expect(Object.isFrozen(win)).toBe(true);
      expect(Object.isFrozen(win.impliedKey)).toBe(true);
      expect(Object.isFrozen(win.windowCiphertext)).toBe(true);
      expect(Object.isFrozen(win.cribValues)).toBe(true);

      // Mutating frozen array throws in strict mode
      expect(() => {
        Object.defineProperty(win.impliedKey, 0, { value: 999 });
      }).toThrow();
    });
  });

  // Scenario 8: Diagnostic Inspection & Formatters
  describe("Scenario 8: Diagnostic Inspection & Formatters", () => {
    const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";
    const engine = new CribDraggingEngine(ciphertext, { modulus: 22 });

    it("should return expected format from toString()", () => {
      expect(engine.toString()).toBe("CribDraggingEngine(L=22, modulus=22)");
    });

    it("should produce an aligned multi-line ASCII table from toDebugTable()", () => {
      const table = engine.toDebugTable("אמת");
      expect(typeof table).toBe("string");
      expect(table).toContain("Crib Dragging Alignment Table");
      expect(table).toContain("Offset");
      expect(table).toContain("Window");
      expect(table).toContain("Implied Key");
      expect(table).toContain("Crash");
    });

    it("should serialize window results correctly via toJSON()", () => {
      const json = engine.toJSON("אמת");
      expect(Array.isArray(json)).toBe(true);
      expect(json.length).toBe(20);
      expect(json[0]).toHaveProperty("offset", 0);
      expect(json[0]).toHaveProperty("impliedKey");
      expect(json[0]).toHaveProperty("hasContradiction");
      expect(json[0]).toHaveProperty("windowCiphertext");
      expect(json[0]).toHaveProperty("cribValues");
    });

    it("should expose correct ciphertextLength and modulus getters", () => {
      expect(engine.ciphertextLength).toBe(22);
      expect(engine.modulus).toBe(22);
    });
  });
});
