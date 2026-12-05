import { describe, it, expect } from "bun:test";
import {
  expandMiluyRecursive,
  recursiveMiluyIfs,
} from "./recursive-miluy-ifs.ts";
import { UnmappedNumberError } from "../../../domain/errors/index.ts";
import type {
  RecursiveMiluyNode,
  RecursiveMiluyResult,
} from "./recursive-miluy-ifs.types.ts";

describe("TB-140: Recursive Miluy d'Miluy IFS Engine Quad (Step 38c)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Depth 0 returns identical original vector
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Depth 0 returns identical original vector", () => {
    it("should return identity vector and string for single letter at depth 0", () => {
      const result: RecursiveMiluyResult = expandMiluyRecursive("א", { depth: 0 });

      expect(result.depth).toBe(0);
      expect(result.originalInput).toEqual([0]);
      expect(result.vector).toEqual([0]);
      expect(result.text).toBe("א");
      expect(result.rootNodes.length).toBe(1);

      const root = result.rootNodes[0];
      expect(root).toBeDefined();
      if (!root) throw new Error("Expected root node");

      expect(root.char).toBe(0);
      expect(root.glyph).toBe("א");
      expect(root.depth).toBe(0);
      expect(root.children).toEqual([]);
      expect(result.vector.length).toBe(1);
    });

    it("should return identity vector and text for multiple letter ordinals at depth 0", () => {
      const result = expandMiluyRecursive([0, 1, 2], { depth: 0 });

      expect(result.depth).toBe(0);
      expect(result.originalInput).toEqual([0, 1, 2]);
      expect(result.vector).toEqual([0, 1, 2]);
      expect(result.text).toBe("אבג");
      expect(result.rootNodes.length).toBe(3);

      const [r0, r1, r2] = result.rootNodes;
      expect(r0).toBeDefined();
      expect(r1).toBeDefined();
      expect(r2).toBeDefined();
      if (!r0 || !r1 || !r2) throw new Error("Expected root nodes");

      expect(r0.children).toEqual([]);
      expect(r1.children).toEqual([]);
      expect(r2.children).toEqual([]);
    });

    it("should preserve empty input at depth 0", () => {
      const result = expandMiluyRecursive("", { depth: 0 });

      expect(result.depth).toBe(0);
      expect(result.originalInput).toEqual([]);
      expect(result.vector).toEqual([]);
      expect(result.text).toBe("");
      expect(result.rootNodes).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Depth 1 expands 1 letter into 3 letters (3^1)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Depth 1 expands 1 letter into 3 letters (3^1)", () => {
    it("should expand letter Aleph into 3-letter triad [0, 11, 16] at depth 1", () => {
      const result: RecursiveMiluyResult = expandMiluyRecursive("א", { depth: 1 });

      expect(result.depth).toBe(1);
      expect(result.originalInput).toEqual([0]);
      expect(result.vector).toEqual([0, 11, 16]);
      expect(result.text).toBe("אלפ");
      expect(result.vector.length).toBe(3);
      expect(result.rootNodes.length).toBe(1);

      const root = result.rootNodes[0];
      expect(root).toBeDefined();
      if (!root) throw new Error("Expected root node");
      expect(root.children.length).toBe(3);
    });

    it("should default to depth 1 when options are omitted", () => {
      const result = expandMiluyRecursive("א");

      expect(result.depth).toBe(1);
      expect(result.vector).toEqual([0, 11, 16]);
      expect(result.text).toBe("אלפ");
      expect(result.vector.length).toBe(3);
    });

    it("should provide recursiveMiluyIfs functional alias matching expandMiluyRecursive", () => {
      const result = recursiveMiluyIfs("א", { depth: 1 });

      expect(result.depth).toBe(1);
      expect(result.vector).toEqual([0, 11, 16]);
      expect(result.text).toBe("אלפ");
      expect(result.vector.length).toBe(3);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Depth 2 expands 1 letter into 9 letters (3^2)
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Depth 2 expands 1 letter into 9 letters (3^2)", () => {
    it("should expand Aleph to 9 letters with text 'אלפלמדפאה' at depth 2", () => {
      const result: RecursiveMiluyResult = expandMiluyRecursive("א", { depth: 2 });

      expect(result.depth).toBe(2);
      expect(result.originalInput).toEqual([0]);
      expect(result.vector.length).toBe(9);
      expect(result.vector).toEqual([0, 11, 16, 11, 12, 3, 16, 0, 4]);
      expect(result.text).toBe("אלפלמדפאה");
    });

    it("should expand Bet to 9 letters at depth 2", () => {
      // ב -> בית [1, 9, 21]
      // 1 (ב) -> בית [1, 9, 21]
      // 9 (י) -> יוד [9, 5, 3]
      // 21 (ת) -> תיו [21, 9, 5]
      const result = expandMiluyRecursive("ב", { depth: 2 });

      expect(result.depth).toBe(2);
      expect(result.vector.length).toBe(9);
      expect(result.vector).toEqual([1, 9, 21, 9, 5, 3, 21, 9, 5]);
      expect(result.text).toBe("ביתיודתיו");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Depth 3 expands 1 letter into 27 letters (3^3 = 3x3x3 Cube volume)
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Depth 3 expands 1 letter into 27 letters (3^3)", () => {
    it("should expand Aleph to 27 letters (cube volume) at depth 3", () => {
      const result: RecursiveMiluyResult = expandMiluyRecursive("א", { depth: 3 });

      expect(result.depth).toBe(3);
      expect(result.originalInput).toEqual([0]);
      expect(result.vector.length).toBe(27);
      expect(result.text.length).toBe(27);

      // Verify prefix matches expansion of first child (0 -> אלף -> אלפלמדפאה)
      expect(result.vector.slice(0, 9)).toEqual([0, 11, 16, 11, 12, 3, 16, 0, 4]);
      expect(result.text.slice(0, 9)).toBe("אלפלמדפאה");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Multi-letter input string 'אב' at depth 1 yields 6 letters (2 x 3)
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Multi-letter input string 'אב' at depth 1 yields 6 letters (2 x 3)", () => {
    it("should expand 'אב' to 6 letters with text 'אלפבית' at depth 1", () => {
      const result: RecursiveMiluyResult = expandMiluyRecursive("אב", { depth: 1 });

      expect(result.depth).toBe(1);
      expect(result.originalInput).toEqual([0, 1]);
      expect(result.vector.length).toBe(6);
      expect(result.vector).toEqual([0, 11, 16, 1, 9, 21]);
      expect(result.text).toBe("אלפבית");
      expect(result.rootNodes.length).toBe(2);
    });

    it("should expand 'אב' to 18 letters (2 x 3^2) at depth 2", () => {
      const result = expandMiluyRecursive("אב", { depth: 2 });

      expect(result.depth).toBe(2);
      expect(result.originalInput).toEqual([0, 1]);
      expect(result.vector.length).toBe(18);
      expect(result.text).toBe("אלפלמדפאהביתיודתיו");
      expect(result.rootNodes.length).toBe(2);
    });

    it("should expand numerical vector input [0, 1] identically to string 'אב'", () => {
      const fromVector = expandMiluyRecursive([0, 1], { depth: 1 });
      const fromString = expandMiluyRecursive("אב", { depth: 1 });

      expect(fromVector.vector).toEqual(fromString.vector);
      expect(fromVector.text).toEqual(fromString.text);
      expect(fromVector.originalInput).toEqual(fromString.originalInput);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Negative depth or depth > 4 throws RangeError
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Negative depth or depth > 4 throws RangeError", () => {
    it("should throw RangeError for negative depth (-1)", () => {
      expect(() => {
        expandMiluyRecursive("א", { depth: -1 });
      }).toThrow(RangeError);
    });

    it("should throw RangeError for negative depth (-5)", () => {
      expect(() => {
        expandMiluyRecursive("א", { depth: -5 });
      }).toThrow(RangeError);
    });

    it("should throw RangeError for depth exceeding maximum of 4 (depth: 5)", () => {
      expect(() => {
        expandMiluyRecursive("א", { depth: 5 });
      }).toThrow(RangeError);
    });

    it("should throw RangeError for excessive depth (depth: 10)", () => {
      expect(() => {
        expandMiluyRecursive("א", { depth: 10 });
      }).toThrow(RangeError);
    });

    it("should throw RangeError for non-integer depth", () => {
      expect(() => {
        expandMiluyRecursive("א", { depth: 1.5 });
      }).toThrow(RangeError);

      expect(() => {
        expandMiluyRecursive("א", { depth: Number.NaN });
      }).toThrow(RangeError);
    });

    it("should throw UnmappedNumberError for unmapped characters in input string", () => {
      expect(() => {
        expandMiluyRecursive("אXב", { depth: 1 });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError for non-finite numbers in vector input", () => {
      expect(() => {
        expandMiluyRecursive([0, Number.NaN], { depth: 1 });
      }).toThrow(UnmappedNumberError);

      expect(() => {
        expandMiluyRecursive([0, 1.5], { depth: 1 });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError for invalid input types", () => {
      expect(() => {
        expandMiluyRecursive({} as unknown as string, { depth: 1 });
      }).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Tree structure records parent-child node lineages
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Tree structure records parent-child node lineages", () => {
    it("should record parent-child lineages with correct depths and glyphs at depth 2", () => {
      const result = expandMiluyRecursive("א", { depth: 2 });

      expect(result.rootNodes.length).toBe(1);
      const root = result.rootNodes[0];
      expect(root).toBeDefined();
      if (!root) throw new Error("Expected root node");

      expect(root.char).toBe(0);
      expect(root.glyph).toBe("א");
      expect(root.depth).toBe(0);
      expect(root.children.length).toBe(3);

      // Depth 1 children: [0 (א), 11 (ל), 16 (פ)]
      const [c0, c1, c2] = root.children;
      expect(c0).toBeDefined();
      expect(c1).toBeDefined();
      expect(c2).toBeDefined();
      if (!c0 || !c1 || !c2) throw new Error("Expected 3 children");

      expect(c0.char).toBe(0);
      expect(c0.glyph).toBe("א");
      expect(c0.depth).toBe(1);
      expect(c0.children.length).toBe(3);

      expect(c1.char).toBe(11);
      expect(c1.glyph).toBe("ל");
      expect(c1.depth).toBe(1);
      expect(c1.children.length).toBe(3);

      expect(c2.char).toBe(16);
      expect(c2.glyph).toBe("פ");
      expect(c2.depth).toBe(1);
      expect(c2.children.length).toBe(3);

      // Depth 2 leaves for c0 (0 -> 0, 11, 16)
      expect(c0.children.map((n) => n.char)).toEqual([0, 11, 16]);
      expect(c0.children.every((n) => n.depth === 2)).toBe(true);
      expect(c0.children.every((n) => n.children.length === 0)).toBe(true);

      // Depth 2 leaves for c1 (11 -> 11, 12, 3)
      expect(c1.children.map((n) => n.char)).toEqual([11, 12, 3]);
      expect(c1.children.every((n) => n.depth === 2)).toBe(true);

      // Depth 2 leaves for c2 (16 -> 16, 0, 4)
      expect(c2.children.map((n) => n.char)).toEqual([16, 0, 4]);
      expect(c2.children.every((n) => n.depth === 2)).toBe(true);
    });

    it("should enforce deep freezing across all tree nodes and child arrays", () => {
      const result = expandMiluyRecursive("א", { depth: 2 });
      const root = result.rootNodes[0];
      expect(root).toBeDefined();
      if (!root) throw new Error("Expected root node");

      const c0 = root.children[0];
      expect(c0).toBeDefined();
      if (!c0) throw new Error("Expected child node");

      expect(Object.isFrozen(result.rootNodes)).toBe(true);
      expect(Object.isFrozen(root)).toBe(true);
      expect(Object.isFrozen(root.children)).toBe(true);
      expect(Object.isFrozen(c0)).toBe(true);
      expect(Object.isFrozen(c0.children)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection formatters toString() and toJSON()", () => {
    it("should format toString() matching Canonical DevEx format", () => {
      const result = expandMiluyRecursive("א", { depth: 2 });
      expect(result.toString()).toBe("RecursiveMiluyResult(depth=2, length=9)");

      const resultDepth0 = expandMiluyRecursive("א", { depth: 0 });
      expect(resultDepth0.toString()).toBe("RecursiveMiluyResult(depth=0, length=1)");

      const resultMulti = expandMiluyRecursive("אב", { depth: 1 });
      expect(resultMulti.toString()).toBe("RecursiveMiluyResult(depth=1, length=6)");
    });

    it("should format toJSON() into serializable representation", () => {
      const result = expandMiluyRecursive("א", { depth: 1 });
      const json = result.toJSON();

      expect(json.depth).toBe(1);
      expect(json.originalInput).toEqual([0]);
      expect(json.vector).toEqual([0, 11, 16]);
      expect(json.text).toBe("אלפ");
      expect(Array.isArray(json.rootNodes)).toBe(true);

      // Verify serialization roundtrip
      const jsonString = JSON.stringify(result);
      const parsed = JSON.parse(jsonString) as Record<string, unknown>;

      expect(parsed.depth).toBe(1);
      expect(parsed.text).toBe("אלפ");
      expect(parsed.vector).toEqual([0, 11, 16]);
    });

    it("should deeply freeze the returned RecursiveMiluyResult instance", () => {
      const result = expandMiluyRecursive("א", { depth: 1 });

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.originalInput)).toBe(true);
      expect(Object.isFrozen(result.vector)).toBe(true);
      expect(Object.isFrozen(result.rootNodes)).toBe(true);
    });
  });
});
