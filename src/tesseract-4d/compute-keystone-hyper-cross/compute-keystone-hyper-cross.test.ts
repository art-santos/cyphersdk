import { describe, expect, it } from "bun:test";
import {
  computeKeystoneHyperCross,
  buildHypercubeAdjacencyMatrix,
} from "./compute-keystone-hyper-cross.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";
import { getTesseractEdges } from "../get-tesseract-edges/index.ts";
import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import { KEYSTONE_VALUE } from "../../keystone/index.ts";
import {
  KEYSTONE_HYPERCROSS_SUM,
  KEYSTONE_NEIGHBOR_SUM,
  KEYSTONE_VERTEX_INDEX,
  KEYSTONE_COORDS,
  KEYSTONE_NEIGHBOR_INDICES,
} from "./compute-keystone-hyper-cross.types.ts";

describe("computeKeystoneHyperCross component", () => {
  const vertices = getTesseractVertices();
  const edges = getTesseractEdges();

  describe("1. Keystone Tav (Index 2) Properties", () => {
    it("strictly locates Keystone Tav at index 2 with coordinate (0, 0, 1, 0)", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross).toBeDefined();
      expect(cross.keystoneIndex).toBe(KEYSTONE_VERTEX_INDEX);
      expect(cross.keystoneIndex).toBe(2);
      expect(cross.keystoneCoords).toEqual(KEYSTONE_COORDS);
      expect(cross.keystoneCoords).toEqual([0, 0, 1, 0]);
    });

    it("verifies Keystone Tav character 'ת' and value 400", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.keystoneChar).toBe("ת");
      expect(cross.keystoneValue).toBe(KEYSTONE_VALUE);
      expect(cross.keystoneValue).toBe(400);
    });
  });

  describe("2. Orthogonal 4-Neighbors in Q4", () => {
    it("has degree 4 with exactly 4 adjacent hypercube neighbors", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.degree).toBe(4);
      expect(cross.neighborIndices).toHaveLength(4);
      expect(cross.neighborChars).toHaveLength(4);
      expect(cross.neighborValues).toHaveLength(4);
    });

    it("identifies canonical neighbor indices [3, 0, 6, 10] matching chars ['נ', 'ף', 'א', 'פ']", () => {
      const cross = computeKeystoneHyperCross();
      const expectedIndices = [3, 0, 6, 10];
      const expectedChars = ["נ", "ף", "א", "פ"];

      expect(cross.neighborIndices).toEqual(expectedIndices);
      expect(cross.neighborChars).toEqual(expectedChars);
      expect(cross.neighborIndices).toEqual(KEYSTONE_NEIGHBOR_INDICES);
    });

    it("computes exact neighbor sum of 931 (50 + 800 + 1 + 80)", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.neighborValues).toEqual([50, 800, 1, 80]);
      expect(cross.neighborSum).toBe(KEYSTONE_NEIGHBOR_SUM);
      expect(cross.neighborSum).toBe(931);

      const sumFromValues = cross.neighborValues.reduce((a, b) => a + b, 0);
      expect(sumFromValues).toBe(931);
    });

    it("demonstrates Keystone acts as 4D bridge connecting 2 Outer Wall and 2 Inner Sanctuary cells", () => {
      const cross = computeKeystoneHyperCross();
      const innerIndices = new Set([5, 6, 9, 10]);

      let innerCount = 0;
      let outerCount = 0;
      for (const idx of cross.neighborIndices) {
        if (innerIndices.has(idx)) {
          innerCount++;
        } else {
          outerCount++;
        }
      }

      expect(innerCount).toBe(2); // indices 6 ('א'), 10 ('פ')
      expect(outerCount).toBe(2); // indices 3 ('נ'), 0 ('ף')
    });
  });

  describe("3. Hyper-Cross Invariants & 11^3 Cube", () => {
    it("verifies total hyper-cross sum is 1331 = 11^3", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.totalHyperCrossSum).toBe(KEYSTONE_HYPERCROSS_SUM);
      expect(cross.totalHyperCrossSum).toBe(1331);
      expect(cross.totalSum).toBe(KEYSTONE_HYPERCROSS_SUM);
      expect(cross.totalSum).toBe(1331);
      expect(cross.keystoneValue + cross.neighborSum).toBe(1331);
    });

    it("confirms 11^3 cubic invariant: isCubeOfEleven and isHyperCrossCube", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.isCubeOfEleven).toBe(true);
      expect(cross.isHyperCrossCube).toBe(true);
      expect(Math.round(Math.cbrt(cross.totalHyperCrossSum))).toBe(11);
      expect(Math.round(Math.cbrt(cross.totalSum))).toBe(11);
      expect(11 * 11 * 11).toBe(1331);
    });

    it("satisfies all 4 master invariants: isHyperCrossCube, keystoneValue, neighborSum, totalSum", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.isHyperCrossCube).toBe(true);
      expect(cross.keystoneValue).toBe(400);
      expect(cross.neighborSum).toBe(931);
      expect(cross.totalSum).toBe(1331);
    });
  });

  describe("4. Adjacency Vector Multiplication Proof: n = A_Q4 · e_2", () => {
    it("constructs the 16x16 adjacency matrix A_Q4 of the 4D hypercube", () => {
      const AQ4 = buildHypercubeAdjacencyMatrix();
      expect(AQ4).toHaveLength(16);
      for (let r = 0; r < 16; r++) {
        expect(AQ4[r]).toHaveLength(16);
        // Diagonal must be zero (no self-loops)
        expect(AQ4[r]![r]).toBe(0);
        // Degree of every vertex in Q4 is 4
        const degree = AQ4[r]!.reduce((sum, val) => sum + val, 0);
        expect(degree).toBe(4);
      }
      // Adjacency matrix is symmetric
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 16; c++) {
          expect(AQ4[r]![c]).toBe(AQ4[c]![r]!);
        }
      }
    });

    it("proves n = A_Q4 · e_2 extracts exactly the 4 orthogonal neighbors [0, 3, 6, 10]", () => {
      const AQ4 = buildHypercubeAdjacencyMatrix();

      // Standard basis vector e_2: 1 at index 2, 0 elsewhere
      const e2: number[] = Array.from({ length: 16 }, (_, i) => (i === 2 ? 1 : 0));

      // Compute n = A_Q4 · e_2 using matrix-vector multiplication
      const n = matrixVectorMultiply({
        matrix: AQ4,
        vector: e2,
        mode: "matrix-vector",
      });

      expect(n).toHaveLength(16);

      // Verify non-zero entries are indices 0, 3, 6, 10
      const neighborSet = new Set([0, 3, 6, 10]);
      for (let i = 0; i < 16; i++) {
        if (neighborSet.has(i)) {
          expect(n[i]).toBe(1);
        } else {
          expect(n[i]).toBe(0);
        }
      }

      // Sum of entries in n equals degree 4
      const sumN = n.reduce((a, b) => a + b, 0);
      expect(sumN).toBe(4);
    });

    it("proves v^T · n = 931 and v^T · (e_2 + n) = 1331 via matrix-vector multiplication", () => {
      const AQ4 = buildHypercubeAdjacencyMatrix();
      const e2: number[] = Array.from({ length: 16 }, (_, i) => (i === 2 ? 1 : 0));
      const n = matrixVectorMultiply({
        matrix: AQ4,
        vector: e2,
        mode: "matrix-vector",
      });

      // Vertex gematria value vector v
      const v: number[] = vertices.map((vertex) => vertex.value);

      // v^T · e_2 = keystone value 400
      const keystoneVal = matrixVectorMultiply({
        matrix: [v],
        vector: e2,
        mode: "matrix-vector",
      })[0];
      expect(keystoneVal).toBe(400);

      // v^T · n = neighbor sum 931
      const neighborVal = matrixVectorMultiply({
        matrix: [v],
        vector: n,
        mode: "matrix-vector",
      })[0];
      expect(neighborVal).toBe(931);

      // Hyper-cross selection vector h = e_2 + n
      const h = e2.map((val, idx) => val + (n[idx] ?? 0));
      const totalVal = matrixVectorMultiply({
        matrix: [v],
        vector: h,
        mode: "matrix-vector",
      })[0];
      expect(totalVal).toBe(1331);
    });
  });

  describe("5. Dual Signatures & Parameter Handling", () => {
    it("supports no-argument invocation: computeKeystoneHyperCross()", () => {
      const cross = computeKeystoneHyperCross();
      expect(cross.keystoneValue).toBe(400);
      expect(cross.neighborSum).toBe(931);
      expect(cross.totalSum).toBe(1331);
    });

    it("supports positional argument invocation: computeKeystoneHyperCross(vertices)", () => {
      const cross = computeKeystoneHyperCross(vertices);
      expect(cross.keystoneValue).toBe(400);
      expect(cross.neighborSum).toBe(931);
      expect(cross.totalSum).toBe(1331);
    });

    it("supports parameter object invocation: computeKeystoneHyperCross({ vertices })", () => {
      const cross = computeKeystoneHyperCross({ vertices });
      expect(cross.keystoneValue).toBe(400);
      expect(cross.neighborSum).toBe(931);
      expect(cross.totalSum).toBe(1331);
    });

    it("supports parameter object with edges: computeKeystoneHyperCross({ vertices, edges })", () => {
      const cross = computeKeystoneHyperCross({ vertices, edges });
      expect(cross.keystoneValue).toBe(400);
      expect(cross.neighborSum).toBe(931);
      expect(cross.totalSum).toBe(1331);
    });

    it("supports empty parameter object: computeKeystoneHyperCross({})", () => {
      const cross = computeKeystoneHyperCross({});
      expect(cross.keystoneValue).toBe(400);
      expect(cross.neighborSum).toBe(931);
      expect(cross.totalSum).toBe(1331);
    });
  });

  describe("6. Strict Purity, Immutability & Determinism", () => {
    it("returns deeply identical results across repeated calls", () => {
      const cross1 = computeKeystoneHyperCross();
      const cross2 = computeKeystoneHyperCross();
      expect(cross1).toEqual(cross2);
    });

    it("does not mutate input vertices array or vertex objects", () => {
      const vertsCopy = getTesseractVertices();
      const originalValues = vertsCopy.map((v) => v.value);
      computeKeystoneHyperCross(vertsCopy);
      const afterValues = vertsCopy.map((v) => v.value);
      expect(afterValues).toEqual(originalValues);
    });
  });
});
