import { describe, it, expect } from "bun:test";
import { hadamardProduct } from "./hadamard-product.ts";
import type {
  HadamardProductParams,
  HadamardProductResult,
} from "./hadamard-product.types.ts";
import type { Matrix2D } from "../matrix-multiply/matrix-multiply.types.ts";
import { CANONICAL_KEYSTONE_NUMERICAL_GRID } from "../../keystone/index.ts";
import { bilinearSum } from "../bilinear-sum/bilinear-sum.ts";

/**
 * Pure helper to compute the bilinear form sum: 1^T · M · 1
 * Contraction using bilinearSum component.
 */
function matrixTotalSum(matrix: Matrix2D<number>): number {
  return bilinearSum({ matrix }).total;
}

/**
 * Pure helper to add two matrices cell-by-cell: (A + B)_{i,j} = A_{i,j} + B_{i,j}.
 */
function matrixAdd(a: Matrix2D<number>, b: Matrix2D<number>): Matrix2D<number> {
  return a.map((row, r) => row.map((val, c) => val + (b[r]?.[c] ?? 0)));
}

/**
 * Pure helper to construct an r x c all-ones matrix J_{r x c}.
 */
function createOnesMatrix(rows: number, cols: number): Matrix2D<number> {
  return Array.from({ length: rows }, () => new Array<number>(cols).fill(1));
}

/**
 * Pure helper to construct an r x c zero matrix 0_{r x c}.
 */
function createZeroMatrix(rows: number, cols: number): Matrix2D<number> {
  return Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
}

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure helper to construct an n x n anti-diagonal exchange matrix J_n.
 */
function createExchangeMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r + c === n - 1 ? 1 : 0))
  );
}

describe("hadamardProduct component (Element-wise Matrix Multiplication A ⊙ B)", () => {
  /**
   * Canonical Hebrew Keystone Matrix H (Mispar Gadol values, Grand Total = 3916):
   * Row 0: [ 800,   7, 400,  50 ]  (ף, ז, ת, נ)
   * Row 1: [ 800,  40,   1,   7 ]  (ף, מ, א, ז)
   * Row 2: [  40,   1,  80, 600 ]  (מ, א, פ, ם)
   * Row 3: [  40, 200,  50, 800 ]  (מ, ר, נ, ף)
   */
  const H: Matrix2D<number> = CANONICAL_KEYSTONE_NUMERICAL_GRID;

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

  /**
   * Temple Outer Wall Projector: \Pi_wall
   * Outer 12 cells = 1, Inner sanctuary 4 cells (2x2 core) = 0.
   */
  const PI_WALL: Matrix2D<number> = [
    [1, 1, 1, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 1, 1, 1],
  ];

  /**
   * Temple Throne Projector: \Pi_throne
   * Outer 12 cells = 0, Inner sanctuary 4 cells (2x2 core) = 1.
   */
  const PI_THRONE: Matrix2D<number> = [
    [0, 0, 0, 0],
    [0, 1, 1, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
  ];

  // =========================================================================
  // 1. Element-wise Product Definition: (A ⊙ B)_{i,j} = A_{i,j} · B_{i,j}
  // =========================================================================
  describe("Element-wise Product Definition: (A ⊙ B)_{i,j} = A_{i,j} · B_{i,j}", () => {
    it("computes element-wise product on 2x2 matrices", () => {
      const a: Matrix2D<number> = [
        [2, 3],
        [4, 5],
      ];
      const b: Matrix2D<number> = [
        [10, 20],
        [30, 40],
      ];
      const expected: Matrix2D<number> = [
        [20, 60],
        [120, 200],
      ];

      const result: HadamardProductResult = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("computes element-wise product on 4x4 matrices with mixed positive, negative, and zero values", () => {
      const a: Matrix2D<number> = [
        [1, -2, 3, 0],
        [-4, 5, 0, -7],
        [8, 0, -10, 11],
        [0, -13, 14, -15],
      ];
      const b: Matrix2D<number> = [
        [-3, 4, 0, 9],
        [2, -6, 8, -1],
        [0, 5, -2, 3],
        [7, 0, -4, -2],
      ];
      const expected: Matrix2D<number> = [
        [-3, -8, 0, 0],
        [-8, -30, 0, 7],
        [0, 0, 20, 33],
        [0, 0, -56, 30],
      ];

      const result: HadamardProductResult = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("computes element-wise product on rectangular matrices (2x3)", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D<number> = [
        [7, 8, 9],
        [10, 11, 12],
      ];
      const expected: Matrix2D<number> = [
        [7, 16, 27],
        [40, 55, 72],
      ];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("computes element-wise product on rectangular matrices (3x2)", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];
      const b: Matrix2D<number> = [
        [6, 5],
        [4, 3],
        [2, 1],
      ];
      const expected: Matrix2D<number> = [
        [6, 10],
        [12, 12],
        [10, 6],
      ];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("computes element-wise product on 1x4 row vectors (ULMM word matrices)", () => {
      const a: Matrix2D<number> = [[40, 200, 50, 800]];
      const b: Matrix2D<number> = [[2, 3, 4, 5]];
      const expected: Matrix2D<number> = [[80, 600, 200, 4000]];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("computes element-wise product on 4x1 column vectors (ULMM word matrices)", () => {
      const a: Matrix2D<number> = [[40], [200], [50], [800]];
      const b: Matrix2D<number> = [[1], [2], [3], [4]];
      const expected: Matrix2D<number> = [[40], [400], [150], [3200]];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("computes element-wise product on 1x1 scalar matrices (ULMM character representation)", () => {
      const a: Matrix2D<number> = [[400]];
      const b: Matrix2D<number> = [[3]];
      const expected: Matrix2D<number> = [[1200]];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });

    it("handles large gematria scale values (e.g. 800 * 800 = 640000)", () => {
      const a: Matrix2D<number> = [
        [800, 600],
        [400, 800],
      ];
      const b: Matrix2D<number> = [
        [800, 600],
        [400, 800],
      ];
      const expected: Matrix2D<number> = [
        [640000, 360000],
        [160000, 640000],
      ];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual(expected);
    });
  });

  // =========================================================================
  // 2. Temple Projector Decomposition: \Pi_wall and \Pi_throne
  // =========================================================================
  describe("Temple Projectors: \\Pi_wall and \\Pi_throne", () => {
    it("satisfies idempotence for Temple Wall projector: \\Pi_wall ⊙ \\Pi_wall = \\Pi_wall", () => {
      const result = hadamardProduct({ a: PI_WALL, b: PI_WALL });
      expect(result).toEqual(PI_WALL);
    });

    it("satisfies idempotence for Temple Throne projector: \\Pi_throne ⊙ \\Pi_throne = \\Pi_throne", () => {
      const result = hadamardProduct({ a: PI_THRONE, b: PI_THRONE });
      expect(result).toEqual(PI_THRONE);
    });

    it("satisfies orthogonality (disjoint projectors): \\Pi_wall ⊙ \\Pi_throne = 0_{4 x 4}", () => {
      const zero4x4 = createZeroMatrix(4, 4);
      const resultWallThrone = hadamardProduct({ a: PI_WALL, b: PI_THRONE });
      const resultThroneWall = hadamardProduct({ a: PI_THRONE, b: PI_WALL });

      expect(resultWallThrone).toEqual(zero4x4);
      expect(resultThroneWall).toEqual(zero4x4);
    });

    it("satisfies completeness / partition of unity: H ⊙ (\\Pi_wall + \\Pi_throne) = H ⊙ J_{4 x 4} = H", () => {
      const J4 = createOnesMatrix(4, 4);
      const sumProjectors = matrixAdd(PI_WALL, PI_THRONE);
      expect(sumProjectors).toEqual(J4);

      const productWithSum = hadamardProduct({ a: H, b: sumProjectors });
      expect(productWithSum).toEqual(H);
    });

    describe("Temple Partition on Hebrew Keystone Grid H (CANONICAL_KEYSTONE_NUMERICAL_GRID)", () => {
      it("extracts outer 12 cells via H ⊙ \\Pi_wall and zeroes out inner 4 cells", () => {
        const wallMatrix = hadamardProduct({ a: H, b: PI_WALL });

        // Expected outer wall matrix: inner 4 cells (1,1), (1,2), (2,1), (2,2) are 0
        const expectedWall: Matrix2D<number> = [
          [800, 7, 400, 50],
          [800, 0, 0, 7],
          [40, 0, 0, 600],
          [40, 200, 50, 800],
        ];

        expect(wallMatrix).toEqual(expectedWall);
      });

      it("extracts inner 4 cells via H ⊙ \\Pi_throne and zeroes out outer 12 cells", () => {
        const throneMatrix = hadamardProduct({ a: H, b: PI_THRONE });

        // Expected inner throne matrix: outer 12 perimeter cells are 0
        const expectedThrone: Matrix2D<number> = [
          [0, 0, 0, 0],
          [0, 40, 1, 0],
          [0, 1, 80, 0],
          [0, 0, 0, 0],
        ];

        expect(throneMatrix).toEqual(expectedThrone);
      });

      it("computes exact bilinear grand total 3794 for Temple Wall: 1^T (H ⊙ \\Pi_wall) 1 = 3794", () => {
        const wallMatrix = hadamardProduct({ a: H, b: PI_WALL });
        const wallSum = matrixTotalSum(wallMatrix);

        expect(wallSum).toBe(3794);
      });

      it("computes exact bilinear grand total 122 for Temple Throne: 1^T (H ⊙ \\Pi_throne) 1 = 122", () => {
        const throneMatrix = hadamardProduct({ a: H, b: PI_THRONE });
        const throneSum = matrixTotalSum(throneMatrix);

        // Inner cells: H[1][1]=40 + H[1][2]=1 + H[2][1]=1 + H[2][2]=80 = 122
        expect(throneSum).toBe(122);
      });

      it("conserves exact invariant grand total sum: 3794 + 122 = 3916 = 1^T H 1", () => {
        const wallMatrix = hadamardProduct({ a: H, b: PI_WALL });
        const throneMatrix = hadamardProduct({ a: H, b: PI_THRONE });

        const wallSum = matrixTotalSum(wallMatrix);
        const throneSum = matrixTotalSum(throneMatrix);
        const totalSum = matrixTotalSum(H);

        expect(wallSum + throneSum).toBe(3916);
        expect(totalSum).toBe(3916);
        expect(wallSum + throneSum).toBe(totalSum);
      });

      it("reconstructs original matrix H identically from partitioned projectors: (H ⊙ \\Pi_wall) + (H ⊙ \\Pi_throne) = H", () => {
        const wallMatrix = hadamardProduct({ a: H, b: PI_WALL });
        const throneMatrix = hadamardProduct({ a: H, b: PI_THRONE });

        const reconstructed = matrixAdd(wallMatrix, throneMatrix);
        expect(reconstructed).toEqual(H);
      });
    });

    describe("Temple Partition on Greek Plaintext Matrix G", () => {
      it("partitions Greek matrix G into Wall (799) and Throne (1660) summing to 2459", () => {
        const wallG = hadamardProduct({ a: G, b: PI_WALL });
        const throneG = hadamardProduct({ a: G, b: PI_THRONE });

        const wallSum = matrixTotalSum(wallG);
        const throneSum = matrixTotalSum(throneG);
        const grandTotalG = matrixTotalSum(G);

        // Inner throne: G[1][1]=800 + G[1][2]=50 + G[2][1]=10 + G[2][2]=800 = 1660
        expect(throneSum).toBe(1660);
        // Outer wall: 2459 - 1660 = 799
        expect(wallSum).toBe(799);
        expect(wallSum + throneSum).toBe(2459);
        expect(grandTotalG).toBe(2459);

        // Reconstruct G
        const reconstructedG = matrixAdd(wallG, throneG);
        expect(reconstructedG).toEqual(G);
      });
    });
  });

  // =========================================================================
  // 3. Algebraic Properties: Commutativity, Identity, Zero Element, Associativity
  // =========================================================================
  describe("Algebraic Properties & Invariants", () => {
    it("satisfies commutativity: A ⊙ B = B ⊙ A for square matrices", () => {
      const a = H;
      const b = G;

      const ab = hadamardProduct({ a, b });
      const ba = hadamardProduct({ a: b, b: a });

      expect(ab).toEqual(ba);
    });

    it("satisfies commutativity: A ⊙ B = B ⊙ A for rectangular matrices", () => {
      const a: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const b: Matrix2D<number> = [
        [10, 20, 30],
        [40, 50, 60],
      ];

      const ab = hadamardProduct({ a, b });
      const ba = hadamardProduct({ a: b, b: a });

      expect(ab).toEqual(ba);
    });

    it("satisfies identity element property: A ⊙ J = A where J is the all-ones matrix", () => {
      // 4x4 matrix identity
      const J4 = createOnesMatrix(4, 4);
      const resultH = hadamardProduct({ a: H, b: J4 });
      const resultHReversed = hadamardProduct({ a: J4, b: H });
      expect(resultH).toEqual(H);
      expect(resultHReversed).toEqual(H);

      // 2x3 rectangular matrix identity
      const rectA: Matrix2D<number> = [
        [5, 12, 19],
        [23, 31, 42],
      ];
      const J2x3 = createOnesMatrix(2, 3);
      const resultRect = hadamardProduct({ a: rectA, b: J2x3 });
      expect(resultRect).toEqual(rectA);

      // 1x1 scalar identity
      const scalar: Matrix2D<number> = [[777]];
      const J1 = createOnesMatrix(1, 1);
      const resultScalar = hadamardProduct({ a: scalar, b: J1 });
      expect(resultScalar).toEqual(scalar);
    });

    it("satisfies zero element property: A ⊙ 0 = 0 where 0 is the all-zero matrix", () => {
      // 4x4 zero element
      const zero4x4 = createZeroMatrix(4, 4);
      const resultH = hadamardProduct({ a: H, b: zero4x4 });
      const resultHReversed = hadamardProduct({ a: zero4x4, b: H });
      expect(resultH).toEqual(zero4x4);
      expect(resultHReversed).toEqual(zero4x4);

      // 2x3 rectangular zero element
      const rectA: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      const zero2x3 = createZeroMatrix(2, 3);
      const resultRect = hadamardProduct({ a: rectA, b: zero2x3 });
      expect(resultRect).toEqual(zero2x3);
    });

    it("satisfies associativity: (A ⊙ B) ⊙ C = A ⊙ (B ⊙ C)", () => {
      const a: Matrix2D<number> = [
        [2, 3],
        [4, 5],
      ];
      const b: Matrix2D<number> = [
        [6, 7],
        [8, 9],
      ];
      const c: Matrix2D<number> = [
        [10, 11],
        [12, 13],
      ];

      const ab_c = hadamardProduct({ a: hadamardProduct({ a, b }), b: c });
      const a_bc = hadamardProduct({ a, b: hadamardProduct({ a: b, b: c }) });

      expect(ab_c).toEqual(a_bc);
      expect(ab_c).toEqual([
        [2 * 6 * 10, 3 * 7 * 11],
        [4 * 8 * 12, 5 * 9 * 13],
      ]);
    });

    it("satisfies distributivity over matrix addition: A ⊙ (B + C) = (A ⊙ B) + (A ⊙ C)", () => {
      const a: Matrix2D<number> = [
        [3, 5],
        [7, 9],
      ];
      const b: Matrix2D<number> = [
        [2, 4],
        [6, 8],
      ];
      const c: Matrix2D<number> = [
        [1, 3],
        [5, 7],
      ];

      const bPlusC = matrixAdd(b, c);
      const leftSide = hadamardProduct({ a, b: bPlusC });

      const aDotB = hadamardProduct({ a, b });
      const aDotC = hadamardProduct({ a, b: c });
      const rightSide = matrixAdd(aDotB, aDotC);

      expect(leftSide).toEqual(rightSide);
    });

    it("computes self-Hadamard product (element squaring): (A ⊙ A)_{i,j} = A_{i,j}^2", () => {
      const a: Matrix2D<number> = [
        [2, 3],
        [4, 5],
      ];
      const result = hadamardProduct({ a, b: a });
      expect(result).toEqual([
        [4, 9],
        [16, 25],
      ]);
    });

    it("extracts main diagonal via identity matrix I_4: 1^T (H ⊙ I_4) 1 = Tr(H) = 1720", () => {
      const I4 = createIdentityMatrix(4);
      const diagMatrix = hadamardProduct({ a: H, b: I4 });

      // Expected: only diagonal cells (0,0)=800, (1,1)=40, (2,2)=80, (3,3)=800 are preserved
      expect(diagMatrix).toEqual([
        [800, 0, 0, 0],
        [0, 40, 0, 0],
        [0, 0, 80, 0],
        [0, 0, 0, 800],
      ]);

      const diagSum = matrixTotalSum(diagMatrix);
      expect(diagSum).toBe(1720);
    });

    it("extracts anti-diagonal via exchange matrix J_4: 1^T (H ⊙ J_4) 1 = Tr(H · J_4) = 92", () => {
      const J4Exchange = createExchangeMatrix(4);
      const antiDiagMatrix = hadamardProduct({ a: H, b: J4Exchange });

      // Expected: only anti-diagonal cells (0,3)=50, (1,2)=1, (2,1)=1, (3,0)=40 are preserved
      expect(antiDiagMatrix).toEqual([
        [0, 0, 0, 50],
        [0, 0, 1, 0],
        [0, 1, 0, 0],
        [40, 0, 0, 0],
      ]);

      const antiDiagSum = matrixTotalSum(antiDiagMatrix);
      expect(antiDiagSum).toBe(92);
    });
  });

  // =========================================================================
  // 4. Dimension Mismatch Error Guards & Ragged Matrix Protections
  // =========================================================================
  describe("Dimension Mismatch Error Guards & Irregular Matrix Protections", () => {
    it("throws descriptive error when row counts differ (e.g. 2x2 vs 3x2)", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [1, 2],
        [3, 4],
        [5, 6],
      ];

      expect(() => hadamardProduct({ a, b })).toThrow(/dimension mismatch/i);
      expect(() => hadamardProduct({ a: b, b: a })).toThrow(/dimension mismatch/i);
    });

    it("throws descriptive error when column counts differ (e.g. 2x2 vs 2x3)", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => hadamardProduct({ a, b })).toThrow(/dimension mismatch/i);
      expect(() => hadamardProduct({ a: b, b: a })).toThrow(/dimension mismatch/i);
    });

    it("throws descriptive error when 4x4 matrix is multiplied by 3x4 matrix", () => {
      const a = H;
      const b: Matrix2D<number> = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
      ];

      expect(() => hadamardProduct({ a, b })).toThrow(/dimension mismatch/i);
    });

    it("throws descriptive error when 4x4 matrix is multiplied by 4x3 matrix", () => {
      const a = H;
      const b: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10, 11, 12],
      ];

      expect(() => hadamardProduct({ a, b })).toThrow(/dimension mismatch/i);
    });

    it("throws descriptive error when matrix A is ragged (unequal row lengths)", () => {
      const raggedA: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5],
      ];
      const regularB: Matrix2D<number> = [
        [1, 2, 3],
        [4, 5, 6],
      ];

      expect(() => hadamardProduct({ a: raggedA, b: regularB })).toThrow(/irregular|ragged|dimension/i);
    });

    it("throws descriptive error when matrix B is ragged (unequal row lengths)", () => {
      const regularA: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const raggedB: Matrix2D<number> = [
        [1, 2],
        [3],
      ];

      expect(() => hadamardProduct({ a: regularA, b: raggedB })).toThrow(/irregular|ragged|dimension/i);
    });

    it("throws descriptive error when matrix A has an empty row among non-empty rows", () => {
      const raggedA: Matrix2D<number> = [
        [1, 2],
        [],
      ];
      const regularB: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];

      expect(() => hadamardProduct({ a: raggedA, b: regularB })).toThrow(/irregular|ragged|dimension/i);
    });

    it("throws descriptive error when one matrix is empty [] and other is non-empty", () => {
      const empty: Matrix2D<number> = [];
      const nonEmpty: Matrix2D<number> = [[1, 2]];

      expect(() => hadamardProduct({ a: empty, b: nonEmpty })).toThrow(/dimension mismatch/i);
      expect(() => hadamardProduct({ a: nonEmpty, b: empty })).toThrow(/dimension mismatch/i);
    });

    it("throws descriptive error when one matrix has 0 columns [[]] and other has columns [[1]]", () => {
      const emptyCols: Matrix2D<number> = [[]];
      const nonEmptyCols: Matrix2D<number> = [[1]];

      expect(() => hadamardProduct({ a: emptyCols, b: nonEmptyCols })).toThrow(/dimension mismatch/i);
      expect(() => hadamardProduct({ a: nonEmptyCols, b: emptyCols })).toThrow(/dimension mismatch/i);
    });
  });

  // =========================================================================
  // 5. Empty Matrices Handling
  // =========================================================================
  describe("Empty Matrices Handling", () => {
    it("returns empty array [] when both matrices are empty []", () => {
      const a: Matrix2D<number> = [];
      const b: Matrix2D<number> = [];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual([]);
    });

    it("returns [[]] when both matrices have 0 columns [[]]", () => {
      const a: Matrix2D<number> = [[]];
      const b: Matrix2D<number> = [[]];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual([[]]);
    });

    it("returns [[], []] when both matrices have multiple 0-column rows", () => {
      const a: Matrix2D<number> = [[], []];
      const b: Matrix2D<number> = [[], []];

      const result = hadamardProduct({ a, b });
      expect(result).toEqual([[], []]);
    });
  });

  // =========================================================================
  // 6. Immutability, Purity & Memory Isolation Guarantees
  // =========================================================================
  describe("Immutability, Purity & Memory Isolation Guarantees", () => {
    it("does not mutate input matrix a", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      const aCopy = a.map(row => [...row]);

      hadamardProduct({ a, b });
      expect(a).toEqual(aCopy);
    });

    it("does not mutate input matrix b", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [5, 6],
        [7, 8],
      ];
      const bCopy = b.map(row => [...row]);

      hadamardProduct({ a, b });
      expect(b).toEqual(bCopy);
    });

    it("does not mutate canonical matrices H and G", () => {
      const hCopy = H.map(row => [...row]);
      const gCopy = G.map(row => [...row]);

      hadamardProduct({ a: H, b: PI_WALL });
      hadamardProduct({ a: G, b: PI_THRONE });

      expect(H).toEqual(hCopy);
      expect(G).toEqual(gCopy);
    });

    it("operates safely on deeply frozen input matrices", () => {
      const frozenA: Matrix2D<number> = Object.freeze([
        Object.freeze([10, 20]),
        Object.freeze([30, 40]),
      ]);
      const frozenB: Matrix2D<number> = Object.freeze([
        Object.freeze([2, 3]),
        Object.freeze([4, 5]),
      ]);

      const result = hadamardProduct({ a: frozenA, b: frozenB });
      expect(result).toEqual([
        [20, 60],
        [120, 200],
      ]);
    });

    it("returns completely fresh matrix references (no row reference sharing)", () => {
      const a: Matrix2D<number> = [
        [1, 2],
        [3, 4],
      ];
      const b: Matrix2D<number> = [
        [1, 1],
        [1, 1],
      ];

      const result = hadamardProduct({ a, b });

      expect(result).not.toBe(a as unknown as number[][]);
      expect(result).not.toBe(b as unknown as number[][]);
      expect(result[0]).not.toBe(a[0] as unknown as number[]);
      expect(result[1]).not.toBe(a[1] as unknown as number[]);
      expect(result[0]).not.toBe(b[0] as unknown as number[]);
      expect(result[1]).not.toBe(b[1] as unknown as number[]);
    });

    it("guarantees pure determinism: repeated calls with identical inputs produce identical results", () => {
      const result1 = hadamardProduct({ a: H, b: PI_WALL });
      const result2 = hadamardProduct({ a: H, b: PI_WALL });

      expect(result1).toEqual(result2);
    });
  });
});
