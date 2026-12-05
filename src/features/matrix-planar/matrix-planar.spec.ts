/**
 * @file matrix-planar.spec.ts
 * @description Outside-In BDD Behavioral Specification for Matrix Planar & Tensor Engine (TB-176).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe reduction invariants.
 * 2. Dimension geometry classification (Square2D, Cube3D, LatticeOdd).
 * 3. Uncial Greek normalization and square segment extraction.
 * 4. 2D planar matrix creation and Atbash reflection involution.
 * 5. Matrix to numerical grid valuation and invariant conservation.
 * 6. Matrix mirroring and permutation exchange (J_n reflection).
 * 7. Numerical grid to Hebrew Mispar Gadol matrix conversion.
 * 8. Formatted framed matrix representation.
 * 9. Foundational tensor linear algebra operators (multiplication, trace, antitrace, modular inverse, etc.).
 * 10. DevEx inspection primitives (.toString(), .toJSON(), .toDebugTable()).
 * 11. Effect schema validation boundaries.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  mod22,
  classifyDimensionGeometry,
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  greekCharToIsopsephy,
  mirrorMatrix,
  matrixToNumericalGrid,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  formatFramedMatrix,
  matrixMultiply,
  matrixVectorMultiply,
  bilinearSum,
  traceOperator,
  antitraceOperator,
  permutationExchange,
  projectionSlice,
  hadamardProduct,
  modularMatrixMultiply,
  modularMatrixInverse,
  createPlanarTensor,
  GREEK_24_ALPHABET,
  GREEK_ATBASH_MAP,
  GREEK_ISOPSEPHY_MAP,
  VALUE_TO_HEBREW_MISPAR_GADOL,
  HEBREW_MISPAR_GADOL_TO_VALUE,
} from "./matrix-planar.service.ts";
import {
  Coordinate2DSchema,
  Matrix2DSchema,
  ClassifyDimensionGeometryParamsSchema,
  MirrorMatrixAxisSchema,
  ModularMatrixMultiplyParamsSchema,
  ModularMatrixInverseParamsSchema,
} from "./matrix-planar.schema.ts";

describe("Feature: Matrix Planar & Tensor Engine (TB-176)", () => {
  // Canonical 4x4 Greek Uncial versicle matrix: Revelation 22:21 Line 2
  // "ΜΕΤΑ ΠΑΝΤΩΝ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ" -> 16 chars: "ΜΕΤΑΠΑΝΤΩΝΑΓΙΩΝΑ" (normalized)
  const canonical16Uncial = "ΜΕΤΑΠΑΝΤΩΝΑΓΙΩΝΑ";

  // Canonical 4x4 matrix representation
  const canonical4x4Greek: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["Μ", "Ε", "Τ", "Α"]),
    Object.freeze(["Π", "Α", "Ν", "Τ"]),
    Object.freeze(["Ω", "Ν", "Α", "Γ"]),
    Object.freeze(["Ι", "Ω", "Ν", "Α"]),
  ]);

  describe("Scenario 1: Ring Z/22Z Euclidean Safe Modulo Invariants", () => {
    it("Given: positive integers, When: mod22 is computed, Then: reduces into [0, 21]", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(44)).toBe(0);
    });

    it("Given: negative integers, When: mod22 is computed, Then: canonical non-negative residue in [0, 21] is returned", () => {
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
      expect(mod22(-44)).toBe(0);
      expect(mod22(-45)).toBe(21);
    });
  });

  describe("Scenario 2: Dimension Geometry Classification (ULMM)", () => {
    it("Given: square sequence length L = d^2, When: classified, Then: returns Square2D topology", () => {
      const res16 = classifyDimensionGeometry(16);
      expect(res16.type).toBe("Square2D");
      expect(res16.dimension).toBe(4);
      expect(res16.isSquare).toBe(true);
      expect(res16.isCube).toBe(false);

      const res9 = classifyDimensionGeometry({ length: 9 });
      expect(res9.type).toBe("Square2D");
      expect(res9.dimension).toBe(3);
    });

    it("Given: cube sequence length L = d^3, When: classified, Then: returns Cube3D topology", () => {
      const res27 = classifyDimensionGeometry(27);
      expect(res27.type).toBe("Cube3D");
      expect(res27.dimension).toBe(3);
      expect(res27.isCube).toBe(true);
      expect(res27.isSquare).toBe(false);

      const res8 = classifyDimensionGeometry(8);
      expect(res8.type).toBe("Cube3D");
      expect(res8.dimension).toBe(2);
    });

    it("Given: irregular or non-positive sequence length, When: classified, Then: returns LatticeOdd", () => {
      expect(classifyDimensionGeometry(0).type).toBe("LatticeOdd");
      expect(classifyDimensionGeometry(-5).type).toBe("LatticeOdd");
      expect(classifyDimensionGeometry(15).type).toBe("LatticeOdd");
      expect(classifyDimensionGeometry(3.14).type).toBe("LatticeOdd");
    });
  });

  describe("Scenario 3: Greek Uncial Normalization & Square Segment Extraction", () => {
    it("Given: accented Greek text with whitespace and lowercase characters, When: normalized, Then: yields uppercase uncial text without diacritics", () => {
      const raw = "μετὰ πάντων τῶν ἁγίων ἀμήν";
      const normalized = normalizeUncialGreek(raw);
      expect(normalized).toBe("ΜΕΤΑΠΑΝΤΩΝΤΩΝΑΓΙΩΝΑΜΗΝ");
    });

    it("Given: final sigma ς, When: normalized, Then: converts to uppercase Σ", () => {
      expect(normalizeUncialGreek("Ἰησοῦς")).toBe("ΙΗΣΟΥΣ");
    });

    it("Given: text length >= d^2, When: extractSquareSegment is invoked, Then: extracts exact d x d segment with invariants", () => {
      const text = "ΜΕΤΑΠΑΝΤΩΝΤΩΝΑΓΙΩΝΑΜΗΝ"; // 22 chars
      const seg = extractSquareSegment({ text, dimension: 4 });
      expect(seg.dimension).toBe(4);
      expect(seg.length).toBe(16);
      expect(seg.text).toBe("ΜΕΤΑΠΑΝΤΩΝΤΩΝΑΓΙ");
      expect(seg.isExactSquare).toBe(true);

      const exact = extractSquareSegment({ text: "ΜΕΤΑΠΑΝΤΩΝΑΓΙΩΝΑ", dimension: 4 });
      expect(exact.isExactSquare).toBe(true);
    });

    it("Given: sequence shorter than d^2, When: extractSquareSegment is invoked, Then: throws dimension mismatch error", () => {
      expect(() => extractSquareSegment({ text: "SHORT", dimension: 4 })).toThrow();
    });
  });

  describe("Scenario 4: 2D Planar Square Matrix Creation & Atbash Reflection", () => {
    it("Given: 16-character string, When: createSquareMatrix is called, Then: creates 4x4 matrix", () => {
      const matrix = createSquareMatrix({ sequence: canonical16Uncial, dimension: 4 });
      expect(matrix.length).toBe(4);
      expect(matrix[0]?.length).toBe(4);
      expect(matrix[0]?.[0]).toBe("Μ");
      expect(matrix[0]?.[1]).toBe("Ε");
      expect(matrix[0]?.[2]).toBe("Τ");
      expect(matrix[0]?.[3]).toBe("Α");
      expect(matrix[3]?.[3]).toBe("Α");
    });

    it("Given: Greek character, When: greekAtbashChar is applied, Then: reflects across 24-letter Greek alphabet", () => {
      expect(greekAtbashChar("Α")).toBe("Ω");
      expect(greekAtbashChar("Ω")).toBe("Α");
      expect(greekAtbashChar("Β")).toBe("Ψ");
      expect(greekAtbashChar("Ψ")).toBe("Β");
      expect(GREEK_24_ALPHABET.length).toBe(24);
      expect(GREEK_ATBASH_MAP["Α"]).toBe("Ω");
    });

    it("Given: 4x4 Greek matrix, When: applyGreekAtbashMatrix is applied twice, Then: involution identity is preserved", () => {
      const atbash1 = applyGreekAtbashMatrix(canonical4x4Greek);
      expect(atbash1[0]?.[0]).toBe(greekAtbashChar("Μ"));

      const atbash2 = applyGreekAtbashMatrix(atbash1);
      expect(atbash2).toEqual(canonical4x4Greek as unknown as string[][]);
    });
  });

  describe("Scenario 5: Matrix to Numerical Grid & Invariant Conservation", () => {
    it("Given: 4x4 Greek matrix, When: converted to numerical grid, Then: maps isopsephy values and preserves linear invariants", () => {
      const result = matrixToNumericalGrid({
        matrix: canonical4x4Greek,
        language: "greek",
      });

      expect(result.grid.length).toBe(4);
      expect(result.grid[0]?.length).toBe(4);
      expect(result.grid[0]?.[0]).toBe(GREEK_ISOPSEPHY_MAP["Μ"]); // 40
      expect(result.grid[0]?.[1]).toBe(GREEK_ISOPSEPHY_MAP["Ε"]); // 5
      expect(result.grid[0]?.[2]).toBe(GREEK_ISOPSEPHY_MAP["Τ"]); // 300
      expect(result.grid[0]?.[3]).toBe(GREEK_ISOPSEPHY_MAP["Α"]); // 1

      // Row sums check
      const expectedRow0 = 40 + 5 + 300 + 1; // 346
      expect(result.rowSums[0]).toBe(expectedRow0);

      // Total sum check equals sum of row sums
      const totalFromRows = result.rowSums.reduce((acc, v) => acc + v, 0);
      expect(result.totalSum).toBe(totalFromRows);

      // Main diagonal trace Tr(M)
      const expectedTr =
        result.grid[0]![0]! +
        result.grid[1]![1]! +
        result.grid[2]![2]! +
        result.grid[3]![3]!;
      expect(result.mainDiagonalSum).toBe(expectedTr);

      // Anti-diagonal trace AntiTr(M)
      const expectedAntiTr =
        result.grid[0]![3]! +
        result.grid[1]![2]! +
        result.grid[2]![1]! +
        result.grid[3]![0]!;
      expect(result.antiDiagonalSum).toBe(expectedAntiTr);
    });
  });

  describe("Scenario 6: Matrix Mirroring and Permutation Exchange", () => {
    const numMatrix = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];

    it("Given: matrix, When: mirrored horizontally (column reversal via M * J), Then: columns are reversed", () => {
      const hMirrored = mirrorMatrix({ matrix: numMatrix, axis: "horizontal" });
      expect(hMirrored).toEqual([
        [3, 2, 1],
        [6, 5, 4],
        [9, 8, 7],
      ]);
    });

    it("Given: matrix, When: mirrored vertically (row reversal via J * M), Then: rows are reversed", () => {
      const vMirrored = mirrorMatrix({ matrix: numMatrix, axis: "vertical" });
      expect(vMirrored).toEqual([
        [7, 8, 9],
        [4, 5, 6],
        [1, 2, 3],
      ]);
    });

    it("Given: matrix, When: mirrored both axes (180 rotation via J * M * J), Then: 180 centrosymmetric rotation is achieved", () => {
      const bMirrored = mirrorMatrix({ matrix: numMatrix, axis: "both" });
      expect(bMirrored).toEqual([
        [9, 8, 7],
        [6, 5, 4],
        [3, 2, 1],
      ]);
    });

    it("Given: matrix, When: dual mirrored along any axis, Then: satisfies self-inverse property", () => {
      const m1 = mirrorMatrix({ matrix: numMatrix, axis: "horizontal" });
      const m2 = mirrorMatrix({ matrix: m1, axis: "horizontal" });
      expect(m2).toEqual(numMatrix);
    });
  });

  describe("Scenario 7: Numerical Grid to Hebrew Mispar Gadol Matrix Conversion", () => {
    it("Given: numeric gematria value, When: valueToMisparGadolChar is evaluated, Then: returns corresponding Hebrew letter", () => {
      expect(valueToMisparGadolChar(1)).toBe("א");
      expect(valueToMisparGadolChar(20)).toBe("כ");
      expect(valueToMisparGadolChar(400)).toBe("ת");
      expect(VALUE_TO_HEBREW_MISPAR_GADOL[1]).toBe("א");
      expect(HEBREW_MISPAR_GADOL_TO_VALUE["א"]).toBe(1);
    });

    it("Given: 2D numerical grid, When: numericalGridToHebrewMatrix is invoked, Then: produces Hebrew letter matrix", () => {
      const grid = [
        [1, 2],
        [3, 4],
      ];
      const hebrewMatrix = numericalGridToHebrewMatrix({ numGrid: grid });
      expect(hebrewMatrix).toEqual([
        ["א", "ב"],
        ["ג", "ד"],
      ]);
    });
  });

  describe("Scenario 8: Formatted Framed Matrix Representation", () => {
    it("Given: matrix and numerical evaluation, When: formatFramedMatrix is called, Then: renders framed box with margins and sums", () => {
      const numGrid = matrixToNumericalGrid({
        matrix: canonical4x4Greek,
        language: "greek",
      });
      const formatted = formatFramedMatrix({
        matrix: canonical4x4Greek,
        numGrid,
        options: { title: "CANONICAL TEST 4x4" },
      });

      expect(typeof formatted).toBe("string");
      expect(formatted).toContain("CANONICAL TEST 4x4");
      expect(formatted).toContain("Main Diag (↘):");
      expect(formatted).toContain("Grand Total:");
    });
  });

  describe("Scenario 9: Matrix Tensor Engine Primitives", () => {
    const A = [
      [1, 2],
      [3, 4],
    ];
    const B = [
      [2, 0],
      [1, 2],
    ];

    it("Given: matrices A and B, When: matrixMultiply is called, Then: returns algebraic matrix product", () => {
      // [1*2 + 2*1, 1*0 + 2*2] = [4, 4]
      // [3*2 + 4*1, 3*0 + 4*2] = [10, 8]
      const C = matrixMultiply({ a: A, b: B });
      expect(C).toEqual([
        [4, 4],
        [10, 8],
      ]);
    });

    it("Given: matrix and vector, When: matrixVectorMultiply is called, Then: returns matrix-vector product", () => {
      const v = [1, 2];
      // [1*1 + 2*2, 3*1 + 4*2] = [5, 11]
      const res = matrixVectorMultiply({ matrix: A, vector: v });
      expect(res).toEqual([5, 11]);
    });

    it("Given: matrix, When: bilinearSum is called, Then: evaluates 1^T * M * 1", () => {
      const res = bilinearSum({ matrix: A });
      expect(res.total).toBe(1 + 2 + 3 + 4); // 10
      expect(res.rowSums).toEqual([3, 7]);
      expect(res.colSums).toEqual([4, 6]);
    });

    it("Given: matrix, When: traceOperator and antitraceOperator are called, Then: computes diagonal sums", () => {
      const tr = traceOperator({ matrix: A });
      expect(tr.trace).toBe(1 + 4); // 5
      expect(tr.diagonal).toEqual([1, 4]);

      const anti = antitraceOperator({ matrix: A });
      expect(anti.antitrace).toBe(2 + 3); // 5
      expect(anti.antidiagonal).toEqual([2, 3]);
    });

    it("Given: matrix and axis, When: permutationExchange is called, Then: applies permutation via exchange matrix", () => {
      const permH = permutationExchange({ matrix: A, axis: "horizontal" });
      expect(permH).toEqual([
        [2, 1],
        [4, 3],
      ]);
    });

    it("Given: matrix and coordinate trajectory, When: projectionSlice is called, Then: extracts ordered slice vector and sum", () => {
      const slice = projectionSlice({
        matrix: A,
        coordinates: [
          [0, 0],
          [1, 1],
        ],
      });
      expect(slice.vector).toEqual([1, 4]);
      expect(slice.sum).toBe(5);
    });

    it("Given: two identical dimension matrices, When: hadamardProduct is called, Then: returns element-wise product", () => {
      const H = hadamardProduct({ a: A, b: B });
      expect(H).toEqual([
        [2, 0],
        [3, 8],
      ]);
    });

    it("Given: two matrices and modulus, When: modularMatrixMultiply is called, Then: returns product mod m in [0, m-1]", () => {
      // Product was [[4, 4], [10, 8]] mod 7 -> [[4, 4], [3, 1]]
      const modProd = modularMatrixMultiply({ a: A, b: B, modulus: 7 });
      expect(modProd).toEqual([
        [4, 4],
        [3, 1],
      ]);
    });

    it("Given: invertible matrix mod m, When: modularMatrixInverse is called, Then: (M * M^-1) mod m === I", () => {
      const M = [
        [1, 2],
        [3, 5],
      ]; // det = 1*5 - 2*3 = -1 = 6 mod 7; gcd(6, 7) = 1 (coprime)
      const invResult = modularMatrixInverse({ matrix: M, modulus: 7 });
      expect(invResult.isInvertible).toBe(true);

      const identityCheck = modularMatrixMultiply({
        a: M,
        b: invResult.inverse,
        modulus: 7,
      });
      expect(identityCheck).toEqual([
        [1, 0],
        [0, 1],
      ]);
    });

    it("Given: singular matrix mod m, When: modularMatrixInverse is called, Then: throws non-invertible error", () => {
      const singular = [
        [2, 4],
        [1, 2],
      ]; // det = 0
      expect(() => modularMatrixInverse({ matrix: singular, modulus: 7 })).toThrow();
    });
  });

  describe("Scenario 10: DevEx Inspection Entity (PlanarTensor / createPlanarTensor)", () => {
    it("Given: 4x4 matrix, When: wrapped in PlanarTensor, Then: exposes metadata and DevEx inspection methods", () => {
      const tensor = createPlanarTensor([
        [100, 200],
        [300, 400],
      ]);

      expect(tensor.rows).toBe(2);
      expect(tensor.cols).toBe(2);
      expect(tensor.isSquare).toBe(true);
      expect(tensor.grandTotal).toBe(1000);
      expect(tensor.trace).toBe(500);
      expect(tensor.antitrace).toBe(500);
      expect(tensor.cornerSum).toBe(1000);

      // .toString()
      const str = tensor.toString();
      expect(typeof str).toBe("string");
      expect(str).toContain("PlanarTensor(2x2)");

      // .toJSON()
      const json = tensor.toJSON();
      expect(json).toEqual([
        [100, 200],
        [300, 400],
      ]);

      // .toDebugTable()
      const table = tensor.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("+");
      expect(table).toContain("ROWS");
      expect(table).toContain("COLS");
      expect(table).toContain("TOTAL");
      expect(table).toContain("TRACE");
    });
  });

  describe("Scenario 11: Effect Schema Boundary Validation", () => {
    it("Given: Coordinate2DSchema, When: decoding valid coordinates, Then: succeeds", () => {
      const valid = Schema.decodeUnknownSync(Coordinate2DSchema)([0, 3]);
      expect(valid).toEqual([0, 3]);
    });

    it("Given: Coordinate2DSchema, When: decoding negative coordinate, Then: fails validation", () => {
      expect(() => Schema.decodeUnknownSync(Coordinate2DSchema)([-1, 2])).toThrow();
    });

    it("Given: Matrix2DSchema, When: decoding numeric matrix, Then: succeeds", () => {
      const valid = Schema.decodeUnknownSync(Matrix2DSchema(Schema.Number))([
        [1, 2],
        [3, 4],
      ]);
      expect(valid).toEqual([
        [1, 2],
        [3, 4],
      ]);
    });

    it("Given: MirrorMatrixAxisSchema, When: decoding invalid axis string, Then: fails validation", () => {
      expect(() =>
        Schema.decodeUnknownSync(MirrorMatrixAxisSchema)("diagonal")
      ).toThrow();
    });

    it("Given: ModularMatrixMultiplyParamsSchema, When: modulus is <= 1, Then: fails validation", () => {
      expect(() =>
        Schema.decodeUnknownSync(ModularMatrixMultiplyParamsSchema)({
          a: [[1]],
          b: [[1]],
          modulus: 1,
        })
      ).toThrow();
    });
  });
});
