import { describe, expect, it } from "bun:test";
import { getTesseractEdges } from "./get-tesseract-edges.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import {
  TESSERACT_VERTEX_COUNT,
  TESSERACT_EDGE_COUNT,
  TESSERACT_FACE_COUNT,
  TESSERACT_CELL_COUNT,
  TESSERACT_EULER_POINCARE,
} from "./get-tesseract-edges.types.ts";

/**
 * Calculates bitwise Hamming distance between two integers.
 */
function bitHammingDistance(a: number, b: number): number {
  let diff = a ^ b;
  let count = 0;
  while (diff > 0) {
    count += diff & 1;
    diff >>= 1;
  }
  return count;
}

describe("getTesseractEdges component", () => {
  describe("1. Hypercube Edge Count & Topology", () => {
    it("returns exactly 32 edges", () => {
      const edges = getTesseractEdges();
      expect(edges).toBeDefined();
      expect(edges).toHaveLength(TESSERACT_EDGE_COUNT);
      expect(edges.length).toBe(32);
    });

    it("verifies Euler-Poincaré invariant chi = V - E + F - C = 0", () => {
      const V = TESSERACT_VERTEX_COUNT;
      const E = TESSERACT_EDGE_COUNT;
      const F = TESSERACT_FACE_COUNT;
      const C = TESSERACT_CELL_COUNT;
      const chi = V - E + F - C;
      expect(chi).toBe(TESSERACT_EULER_POINCARE);
      expect(chi).toBe(0);
    });

    it("ensures all edges have u < v and valid vertex indices 0 <= u < v < 16", () => {
      const edges = getTesseractEdges();
      for (const edge of edges) {
        expect(edge.u).toBeGreaterThanOrEqual(0);
        expect(edge.u).toBeLessThan(16);
        expect(edge.v).toBeGreaterThanOrEqual(0);
        expect(edge.v).toBeLessThan(16);
        expect(edge.u).toBeLessThan(edge.v);
      }
    });

    it("ensures all 32 edges are distinct (no duplicate edges)", () => {
      const edges = getTesseractEdges();
      const edgeSet = new Set<string>();
      for (const edge of edges) {
        const key = `${edge.u}-${edge.v}`;
        expect(edgeSet.has(key)).toBe(false);
        edgeSet.add(key);
      }
      expect(edgeSet.size).toBe(32);
    });
  });

  describe("2. Hamming Distance = 1 & Dimension Distribution", () => {
    it("every edge connects vertices with Hamming distance = 1", () => {
      const edges = getTesseractEdges();
      for (const edge of edges) {
        const hDist = bitHammingDistance(edge.u, edge.v);
        expect(hDist).toBe(1);
        expect(edge.hammingDistance).toBe(1);
        expect(edge.weight).toBe(1);
      }
    });

    it("distributes exactly 8 edges along each of the 4 hypercube dimensions (W, Z, Y, X)", () => {
      const edges = getTesseractEdges();
      const axisCounts: Record<string, number> = { W: 0, Z: 0, Y: 0, X: 0 };
      const axisIndexCounts = [0, 0, 0, 0];

      for (const edge of edges) {
        const diff = edge.u ^ edge.v;
        const bitIndex = Math.log2(diff);
        expect(Number.isInteger(bitIndex)).toBe(true);
        axisIndexCounts[bitIndex]!++;

        if (edge.axisName) {
          axisCounts[edge.axisName] = (axisCounts[edge.axisName] ?? 0) + 1;
        }
      }

      expect(axisIndexCounts[0]).toBe(8); // W (dimension 0)
      expect(axisIndexCounts[1]).toBe(8); // Z (dimension 1)
      expect(axisIndexCounts[2]).toBe(8); // Y (dimension 2)
      expect(axisIndexCounts[3]).toBe(8); // X (dimension 3)

      expect(axisCounts["W"]).toBe(8);
      expect(axisCounts["Z"]).toBe(8);
      expect(axisCounts["Y"]).toBe(8);
      expect(axisCounts["X"]).toBe(8);
    });
  });

  describe("3. 4-Regularity & Handshaking Lemma Invariant", () => {
    it("satisfies 4-regularity: every vertex has degree = 4", () => {
      const edges = getTesseractEdges();
      const degreeCount = new Array<number>(16).fill(0);

      for (const edge of edges) {
        degreeCount[edge.u]!++;
        degreeCount[edge.v]!++;
      }

      for (let i = 0; i < 16; i++) {
        expect(degreeCount[i]).toBe(4);
      }
    });

    it("satisfies the Handshaking Lemma via Matrix Bilinear Sum: 1^T · A · 1 = 64 = 2 * 32", () => {
      const edges = getTesseractEdges();
      const adj: number[][] = Array.from({ length: 16 }, () => new Array<number>(16).fill(0));

      for (const edge of edges) {
        adj[edge.u]![edge.v] = 1;
        adj[edge.v]![edge.u] = 1;
      }

      const { total } = bilinearSum({ matrix: adj });
      expect(total).toBe(64);
      expect(total / 2).toBe(32);
    });
  });

  describe("4. Dual Signatures Support", () => {
    it("produces identical results across no-arg, vertices array, and param object", () => {
      const vertices = getTesseractVertices();

      const fromNoArg = getTesseractEdges();
      const fromArray = getTesseractEdges(vertices);
      const fromObject = getTesseractEdges({ vertices });
      const fromEmptyObj = getTesseractEdges({});

      expect(fromNoArg).toEqual(fromArray);
      expect(fromNoArg).toEqual(fromObject);
      expect(fromNoArg).toEqual(fromEmptyObj);
    });
  });

  describe("5. Immutability & Determinism", () => {
    it("does not mutate input vertices", () => {
      const vertices = getTesseractVertices();
      const clone = vertices.map((v) => ({ ...v }));
      getTesseractEdges(vertices);
      expect(vertices).toEqual(clone);
    });

    it("is strictly deterministic: multiple calls yield identical results in fresh arrays", () => {
      const run1 = getTesseractEdges();
      const run2 = getTesseractEdges();
      expect(run1).toEqual(run2);
      expect(run1).not.toBe(run2);
    });
  });
});
