import { describe, it, expect } from "bun:test";
import { projectionSlice } from "./projection-slice.ts";
import type {
  Coordinate2D,
  ProjectionSliceParams,
  ProjectionSliceResult,
} from "./projection-slice.types.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { matrixVectorMultiply } from "../matrix-vector-multiply/matrix-vector-multiply.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";

/**
 * Pure helper to vectorize a 2D matrix into a 1D column vector vec(M) in row-major order:
 * vec(M)_{r * cols + c} = M[r][c]
 */
function vec(matrix: Matrix2D<number>): number[] {
  return matrix.flatMap(row => [...row]);
}

/**
 * Pure helper to construct the linear selection matrix S of dimension L x (rows * cols):
 * S_{i, k} = 1 if the i-th coordinate selects cell k = r_i * cols + c_i, else 0.
 * Satisfies the linear selection equation: v = S · vec(M).
 */
function buildSelectionMatrix(
  numRows: number,
  numCols: number,
  coordinates: readonly Coordinate2D[]
): Matrix2D<number> {
  const nCells = numRows * numCols;
  return coordinates.map(([r, c]) => {
    const row = new Array<number>(nCells).fill(0);
    row[r * numCols + c] = 1;
    return row;
  });
}

/**
 * Pure helper to calculate the bilinear form sum: 1^T · v.
 */
function onesDotVector(v: readonly number[]): number {
  return v.reduce((acc, val) => acc + val, 0);
}

describe("projectionSlice component (Linear Ray Selection Matrix Operator S · vec(M))", () => {
  /**
   * Canonical Hebrew Keystone Matrix H (Mispar Gadol values, Grand Total = 3916):
   * Row 0: [ 800,   7, 400,  50 ]  (ף, ז, ת, נ)
   * Row 1: [ 800,  40,   1,   7 ]  (ף, מ, א, ז)
   * Row 2: [  40,   1,  80, 600 ]  (מ, א, פ, ם)
   * Row 3: [  40, 200,  50, 800 ]  (מ, ר, נ, ף)
   */
  const H: Matrix2D<number> = [
    [800, 7, 400, 50],
    [800, 40, 1, 7],
    [40, 1, 80, 600],
    [40, 200, 50, 800],
  ];

  /**
   * Canonical Greek Plaintext Matrix G (Revelation 22:21 Line 2, Grand Total = 2459):
   * Row 0: [  40,   5, 300,   1 ]  (Μ, Ε, Τ, Α)
   * Row 1: [ 300, 800,  50,   1 ]  (Τ, Ω, Ν, Α)
   * Row 2: [   3,  10, 800,  50 ]  (Γ, Ι, Ω, Ν)
   * Row 3: [   1,  40,   8,  50 ]  (Α, Μ, Η, Ν)
   */
  const G: Matrix2D<number> = [
    [40, 5, 300, 1],
    [300, 800, 50, 1],
    [3, 10, 800, 50],
    [1, 40, 8, 50],
  ];

  describe("Linear Selection Matrix Equivalence: v = S · vec(M) and sum = 1^T · v", () => {
    it("extracts values identical to matrix-vector multiplication S · vec(M) for horizontal ray", () => {
      const coordinates: Coordinate2D[] = [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
      ];
      const S = buildSelectionMatrix(4, 4, coordinates);
      const vecM = vec(H);
      const expectedVector = matrixVectorMultiply({ matrix: S, vector: vecM });
      const expectedSum = onesDotVector(expectedVector);

      const result: ProjectionSliceResult = projectionSlice({ matrix: H, coordinates });

      expect(result.vector).toEqual(expectedVector);
      expect(result.sum).toBe(expectedSum);
      expect(result.coordinates).toEqual(coordinates);
    });

    it("extracts values identical to matrix-vector multiplication S · vec(M) for vertical ray", () => {
      const coordinates: Coordinate2D[] = [
        [0, 2],
        [1, 2],
        [2, 2],
        [3, 2],
      ];
      const S = buildSelectionMatrix(4, 4, coordinates);
      const vecM = vec(H);
      const expectedVector = matrixVectorMultiply({ matrix: S, vector: vecM });
      const expectedSum = onesDotVector(expectedVector);

      const result: ProjectionSliceResult = projectionSlice({ matrix: H, coordinates });

      expect(result.vector).toEqual(expectedVector);
      expect(result.sum).toBe(expectedSum);
      expect(result.coordinates).toEqual(coordinates);
    });

    it("extracts values identical to matrix-vector multiplication S · vec(M) for non-linear trajectory", () => {
      const coordinates: Coordinate2D[] = [
        [2, 2],
        [0, 2],
        [3, 1],
      ];
      const S = buildSelectionMatrix(4, 4, coordinates);
      const vecM = vec(H);
      const expectedVector = matrixVectorMultiply({ matrix: S, vector: vecM });
      const expectedSum = onesDotVector(expectedVector);

      const result: ProjectionSliceResult = projectionSlice({ matrix: H, coordinates });

      expect(result.vector).toEqual(expectedVector);
      expect(result.sum).toBe(expectedSum);
      expect(result.coordinates).toEqual(coordinates);
    });
  });

  describe("Canonical Keystone Grid Extractions (CANONICAL_KEYSTONE_NUMERICAL_GRID)", () => {
    it("extracts ray for 'Maran' (מרנ): [[3, 0], [3, 1], [3, 2]] -> vector [40, 200, 50], sum 290", () => {
      const coordinates: Coordinate2D[] = [
        [3, 0],
        [3, 1],
        [3, 2],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates,
      });

      expect(result.vector).toEqual([40, 200, 50]);
      expect(result.sum).toBe(290);
      expect(result.coordinates).toEqual(coordinates);
    });

    it("extracts Keystone point (Tav ת): [[0, 2]] -> vector [400], sum 400", () => {
      const coordinates: Coordinate2D[] = [[0, 2]];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates,
      });

      expect(result.vector).toEqual([400]);
      expect(result.sum).toBe(400);
      expect(result.coordinates).toEqual(coordinates);
    });

    it("extracts non-linear ray for 'Patar' (פתר): [[2, 2], [0, 2], [3, 1]] -> vector [80, 400, 200], sum 680", () => {
      const coordinates: Coordinate2D[] = [
        [2, 2],
        [0, 2],
        [3, 1],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates,
      });

      // (2,2) פ:80, (0,2) ת:400, (3,1) ר:200 => sum = 80 + 400 + 200 = 680
      expect(result.vector).toEqual([80, 400, 200]);
      expect(result.sum).toBe(680);
      expect(result.coordinates).toEqual(coordinates);
    });

    it("extracts Anti-Diagonal ray matching AntiTr(H) = 92 (Amen / Neum: נ-א-א-מ)", () => {
      const antiDiagonalCoords: Coordinate2D[] = [
        [0, 3],
        [1, 2],
        [2, 1],
        [3, 0],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates: antiDiagonalCoords,
      });

      // (0,3) נ:50 + (1,2) א:1 + (2,1) א:1 + (3,0) מ:40 = 92
      expect(result.vector).toEqual([50, 1, 1, 40]);
      expect(result.sum).toBe(92);
      expect(result.coordinates).toEqual(antiDiagonalCoords);
    });

    it("extracts Main Diagonal ray matching Tr(H) = 1720", () => {
      const mainDiagonalCoords: Coordinate2D[] = [
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates: mainDiagonalCoords,
      });

      // (0,0) 800 + (1,1) 40 + (2,2) 80 + (3,3) 800 = 1720
      expect(result.vector).toEqual([800, 40, 80, 800]);
      expect(result.sum).toBe(1720);
      expect(result.coordinates).toEqual(mainDiagonalCoords);
    });

    it("extracts 4-Corner elements ray matching Corner Sum Invariant = 1690", () => {
      const cornerCoords: Coordinate2D[] = [
        [0, 0],
        [0, 3],
        [3, 0],
        [3, 3],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates: cornerCoords,
      });

      // (0,0) 800 + (0,3) 50 + (3,0) 40 + (3,3) 800 = 1690
      expect(result.vector).toEqual([800, 50, 40, 800]);
      expect(result.sum).toBe(1690);
      expect(result.coordinates).toEqual(cornerCoords);
    });

    it("extracts Inner Sanctuary 2x2 core: [[1, 1], [1, 2], [2, 1], [2, 2]]", () => {
      const innerCoords: Coordinate2D[] = [
        [1, 1],
        [1, 2],
        [2, 1],
        [2, 2],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        coordinates: innerCoords,
      });

      // (1,1) 40 + (1,2) 1 + (2,1) 1 + (2,2) 80 = 122
      expect(result.vector).toEqual([40, 1, 1, 80]);
      expect(result.sum).toBe(122);
      expect(result.coordinates).toEqual(innerCoords);
    });
  });

  describe("Canonical Greek Plaintext Matrix G Extractions", () => {
    it("extracts 'META' ray from row 0: [[0, 0], [0, 1], [0, 2], [0, 3]] -> sum 346", () => {
      const metaCoords: Coordinate2D[] = [
        [0, 0],
        [0, 1],
        [0, 2],
        [0, 3],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: G,
        coordinates: metaCoords,
      });

      // Μ:40, Ε:5, Τ:300, Α:1 => 346
      expect(result.vector).toEqual([40, 5, 300, 1]);
      expect(result.sum).toBe(346);
      expect(result.coordinates).toEqual(metaCoords);
    });

    it("extracts 'AMHN' ray from row 3: [[3, 0], [3, 1], [3, 2], [3, 3]] -> sum 99", () => {
      const amhnCoords: Coordinate2D[] = [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: G,
        coordinates: amhnCoords,
      });

      // Α:1, Μ:40, Η:8, Ν:50 => 99
      expect(result.vector).toEqual([1, 40, 8, 50]);
      expect(result.sum).toBe(99);
      expect(result.coordinates).toEqual(amhnCoords);
    });

    it("extracts Greek Main Diagonal matching Tr(G) = 1690", () => {
      const greekDiagCoords: Coordinate2D[] = [
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: G,
        coordinates: greekDiagCoords,
      });

      // (0,0) 40 + (1,1) 800 + (2,2) 800 + (3,3) 50 = 1690
      expect(result.vector).toEqual([40, 800, 800, 50]);
      expect(result.sum).toBe(1690);
      expect(result.coordinates).toEqual(greekDiagCoords);
    });
  });

  describe("Empty Coordinates & Empty Matrix Boundary Cases", () => {
    it("returns { vector: [], sum: 0, coordinates: [] } when coordinates is empty on non-empty matrix", () => {
      const result: ProjectionSliceResult = projectionSlice({
        matrix: H,
        coordinates: [],
      });

      expect(result).toEqual({
        vector: [],
        sum: 0,
        coordinates: [],
      });
    });

    it("returns { vector: [], sum: 0, coordinates: [] } when coordinates is empty on empty matrix", () => {
      const result: ProjectionSliceResult = projectionSlice({
        matrix: [],
        coordinates: [],
      });

      expect(result).toEqual({
        vector: [],
        sum: 0,
        coordinates: [],
      });
    });

    it("throws descriptive Error when matrix is empty and coordinates is non-empty", () => {
      expect(() =>
        projectionSlice({
          matrix: [],
          coordinates: [[0, 0]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when matrix rows are empty and coordinates is non-empty", () => {
      expect(() =>
        projectionSlice({
          matrix: [[]],
          coordinates: [[0, 0]],
        })
      ).toThrow();
    });
  });

  describe("Coordinate Validation & Out-of-Bounds Protections", () => {
    it("throws descriptive Error when row is out of bounds (row >= numRows)", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[4, 0]],
        })
      ).toThrow();

      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[10, 2]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when col is out of bounds (col >= numCols)", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[0, 4]],
        })
      ).toThrow();

      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[2, 9]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when both row and col are out of bounds", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[5, 5]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when row is negative", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[-1, 0]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when col is negative", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[0, -1]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when both row and col are negative", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[-2, -3]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when coordinates contain non-integer numbers", () => {
      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[1.5, 2]],
        })
      ).toThrow();

      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[1, 2.8]],
        })
      ).toThrow();

      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[NaN, 0]],
        })
      ).toThrow();

      expect(() =>
        projectionSlice({
          matrix: H,
          coordinates: [[0, Infinity]],
        })
      ).toThrow();
    });

    it("throws descriptive Error when matrix has ragged row lengths and coordinate accesses missing column", () => {
      const raggedMatrix: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
      ];
      expect(() =>
        projectionSlice({
          matrix: raggedMatrix,
          coordinates: [[1, 2]],
        })
      ).toThrow();
    });
  });

  describe("Rectangular and ULMM Matrices", () => {
    it("extracts from 1x1 scalar matrix (ULMM character representation)", () => {
      const scalarM: Matrix2D<number> = [[777]];
      const result: ProjectionSliceResult = projectionSlice({
        matrix: scalarM,
        coordinates: [[0, 0]],
      });

      expect(result.vector).toEqual([777]);
      expect(result.sum).toBe(777);
      expect(result.coordinates).toEqual([[0, 0]]);
    });

    it("throws out-of-bounds on 1x1 matrix for [0, 1] or [1, 0]", () => {
      const scalarM: Matrix2D<number> = [[777]];
      expect(() =>
        projectionSlice({
          matrix: scalarM,
          coordinates: [[0, 1]],
        })
      ).toThrow();

      expect(() =>
        projectionSlice({
          matrix: scalarM,
          coordinates: [[1, 0]],
        })
      ).toThrow();
    });

    it("extracts from 1x4 row-vector matrix", () => {
      const rowM: Matrix2D<number> = [[10, 20, 30, 40]];
      const coords: Coordinate2D[] = [
        [0, 0],
        [0, 3],
        [0, 1],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: rowM,
        coordinates: coords,
      });

      expect(result.vector).toEqual([10, 40, 20]);
      expect(result.sum).toBe(70);
      expect(result.coordinates).toEqual(coords);
    });

    it("extracts from 4x1 column-vector matrix", () => {
      const colM: Matrix2D<number> = [[10], [20], [30], [40]];
      const coords: Coordinate2D[] = [
        [0, 0],
        [2, 0],
        [3, 0],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: colM,
        coordinates: coords,
      });

      expect(result.vector).toEqual([10, 30, 40]);
      expect(result.sum).toBe(80);
      expect(result.coordinates).toEqual(coords);
    });

    it("extracts from 2x3 rectangular matrix", () => {
      const rectM: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const coords: Coordinate2D[] = [
        [0, 2],
        [1, 0],
        [1, 2],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: rectM,
        coordinates: coords,
      });

      expect(result.vector).toEqual([3, 4, 6]);
      expect(result.sum).toBe(13);
      expect(result.coordinates).toEqual(coords);
    });
  });

  describe("Repetitive Trajectories & Arbitrary Length Sequences", () => {
    it("handles repeated coordinates (same cell sampled multiple times)", () => {
      const repeatedCoords: Coordinate2D[] = [
        [1, 1],
        [1, 1],
        [1, 1],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: H,
        coordinates: repeatedCoords,
      });

      // H[1][1] = 40 => [40, 40, 40], sum = 120
      expect(result.vector).toEqual([40, 40, 40]);
      expect(result.sum).toBe(120);
      expect(result.coordinates).toEqual(repeatedCoords);
    });

    it("handles closed loop trajectory returning to origin cell", () => {
      const loopCoords: Coordinate2D[] = [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ];

      const result: ProjectionSliceResult = projectionSlice({
        matrix: H,
        coordinates: loopCoords,
      });

      // (0,0):800, (0,1):7, (1,1):40, (1,0):800, (0,0):800 => 2447
      expect(result.vector).toEqual([800, 7, 40, 800, 800]);
      expect(result.sum).toBe(2447);
      expect(result.coordinates).toEqual(loopCoords);
    });

    it("extracts entire 16-element matrix trajectory summing to grand total 3916", () => {
      const allCoords: Coordinate2D[] = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          allCoords.push([r, c]);
        }
      }

      const result: ProjectionSliceResult = projectionSlice({
        matrix: H,
        coordinates: allCoords,
      });

      expect(result.vector.length).toBe(16);
      expect(result.sum).toBe(3916);
    });
  });

  describe("Immutability & Purity Guarantees", () => {
    it("does not mutate the input matrix", () => {
      const matrixCopy = H.map(row => [...row]);
      const coords: Coordinate2D[] = [
        [3, 0],
        [3, 1],
        [3, 2],
      ];

      projectionSlice({ matrix: H, coordinates: coords });

      expect(H).toEqual(matrixCopy);
    });

    it("operates safely on deeply frozen input matrix and coordinates", () => {
      const frozenMatrix: Matrix2D<number> = Object.freeze([
        Object.freeze([1, 2]),
        Object.freeze([3, 4]),
      ]);
      const frozenCoords: readonly Coordinate2D[] = Object.freeze([
        Object.freeze([0, 1] as const),
        Object.freeze([1, 0] as const),
      ]);

      const result = projectionSlice({
        matrix: frozenMatrix,
        coordinates: frozenCoords,
      });

      expect(result.vector).toEqual([2, 3]);
      expect(result.sum).toBe(5);
    });

    it("does not mutate input coordinates array", () => {
      const coords: Coordinate2D[] = [
        [1, 2],
        [3, 0],
      ];
      const coordsCopy = coords.map(c => [...c] as [number, number]);

      projectionSlice({ matrix: H, coordinates: coords });

      expect(coords).toEqual(coordsCopy);
    });

    it("returns fresh array references for vector and coordinates", () => {
      const coords: Coordinate2D[] = [
        [1, 2],
        [3, 0],
      ];

      const result = projectionSlice({ matrix: H, coordinates: coords });

      // Fresh vector reference: not identical to any row of matrix
      expect(result.vector).not.toBe(H[1] as unknown as number[]);
      expect(result.vector).not.toBe(H[3] as unknown as number[]);

      // Fresh coordinates reference: not identical to input array
      expect(result.coordinates).not.toBe(coords);
    });

    it("guarantees pure determinism: identical inputs produce identical outputs", () => {
      const coords: Coordinate2D[] = [
        [2, 2],
        [0, 2],
        [3, 1],
      ];

      const result1 = projectionSlice({ matrix: H, coordinates: coords });
      const result2 = projectionSlice({ matrix: H, coordinates: coords });

      expect(result1).toEqual(result2);
    });
  });
});
