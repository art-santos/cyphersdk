import { describe, it, expect } from "bun:test";
import { classifyDimensionGeometry } from "./classify-dimension-geometry.ts";
import type {
  DimensionGeometryType,
  DimensionGeometryInfo,
  ClassifyDimensionGeometryParams,
  ClassifyDimensionGeometryInput,
  ClassifyDimensionGeometryResult,
} from "./classify-dimension-geometry.types.ts";

describe("classifyDimensionGeometry component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & CALLING CONVENTIONS
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct length scalar argument: classifyDimensionGeometry(length)", () => {
      const result: ClassifyDimensionGeometryResult = classifyDimensionGeometry(16);
      expect(result).toBeDefined();
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(4);
      expect(result.length).toBe(16);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);
    });

    it("supports parameter object argument: classifyDimensionGeometry({ length })", () => {
      const params: ClassifyDimensionGeometryParams = { length: 16 };
      const result: ClassifyDimensionGeometryResult = classifyDimensionGeometry(params);
      expect(result).toBeDefined();
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(4);
      expect(result.length).toBe(16);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);
    });

    it("produces identical results between scalar and parameter object signatures for Square2D", () => {
      const direct = classifyDimensionGeometry(16);
      const wrapped = classifyDimensionGeometry({ length: 16 });
      expect(direct).toEqual(wrapped);
    });

    it("produces identical results between scalar and parameter object signatures for Cube3D", () => {
      const direct = classifyDimensionGeometry(27);
      const wrapped = classifyDimensionGeometry({ length: 27 });
      expect(direct).toEqual(wrapped);
    });

    it("produces identical results between scalar and parameter object signatures for LatticeOdd", () => {
      const direct = classifyDimensionGeometry(42);
      const wrapped = classifyDimensionGeometry({ length: 42 });
      expect(direct).toEqual(wrapped);
    });

    it("handles union input type ClassifyDimensionGeometryInput correctly", () => {
      const scalarInput: ClassifyDimensionGeometryInput = 25;
      const objectInput: ClassifyDimensionGeometryInput = { length: 25 };

      const resultScalar = classifyDimensionGeometry(scalarInput);
      const resultObject = classifyDimensionGeometry(objectInput);

      expect(resultScalar.type).toBe("Square2D");
      expect(resultScalar.dimension).toBe(5);
      expect(resultScalar).toEqual(resultObject);
    });
  });

  // ============================================================================
  // 2. CANONICAL MATRIX CIPHER LENGTHS
  // ============================================================================
  describe("Canonical Matrix Cipher Lengths", () => {
    it("classifies length 16 (Revelation 22:21 Line 2 / Colophon) as Square2D (4x4)", () => {
      // 16 characters embed isometrically into 4x4 planar keystone matrix M in M_{4x4}(Sigma)
      const direct = classifyDimensionGeometry(16);
      expect(direct.type).toBe("Square2D");
      expect(direct.dimension).toBe(4);
      expect(direct.length).toBe(16);
      expect(direct.isSquare).toBe(true);
      expect(direct.isCube).toBe(false);

      const wrapped = classifyDimensionGeometry({ length: 16 });
      expect(wrapped.type).toBe("Square2D");
      expect(wrapped.dimension).toBe(4);
      expect(wrapped.length).toBe(16);
      expect(wrapped.isSquare).toBe(true);
      expect(wrapped.isCube).toBe(false);
    });

    it("classifies length 27 (Revelation 22:21 Line 1 Cube of Grace) as Cube3D (3x3x3)", () => {
      // 27 characters embed into 3x3x3 spatial tensor cube T in Sigma^{3x3x3}
      const direct = classifyDimensionGeometry(27);
      expect(direct.type).toBe("Cube3D");
      expect(direct.dimension).toBe(3);
      expect(direct.length).toBe(27);
      expect(direct.isSquare).toBe(false);
      expect(direct.isCube).toBe(true);

      const wrapped = classifyDimensionGeometry({ length: 27 });
      expect(wrapped.type).toBe("Cube3D");
      expect(wrapped.dimension).toBe(3);
      expect(wrapped.length).toBe(27);
      expect(wrapped.isSquare).toBe(false);
      expect(wrapped.isCube).toBe(true);
    });

    it("classifies length 64 (both 8x8 square and 4x4x4 cube) as Square2D with dimension 8 and isCube: true", () => {
      // 64 = 8^2 and 64 = 4^3: Square2D representation takes planar precedence
      const direct = classifyDimensionGeometry(64);
      expect(direct.type).toBe("Square2D");
      expect(direct.dimension).toBe(8);
      expect(direct.length).toBe(64);
      expect(direct.isSquare).toBe(true);
      expect(direct.isCube).toBe(true);

      const wrapped = classifyDimensionGeometry({ length: 64 });
      expect(wrapped.type).toBe("Square2D");
      expect(wrapped.dimension).toBe(8);
      expect(wrapped.length).toBe(64);
      expect(wrapped.isSquare).toBe(true);
      expect(wrapped.isCube).toBe(true);
    });

    it("classifies length 9 as Square2D (3x3)", () => {
      const result = classifyDimensionGeometry(9);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(3);
      expect(result.length).toBe(9);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      const wrapped = classifyDimensionGeometry({ length: 9 });
      expect(wrapped).toEqual(result);
    });

    it("classifies length 8 as Cube3D (2x2x2)", () => {
      const result = classifyDimensionGeometry(8);
      expect(result.type).toBe("Cube3D");
      expect(result.dimension).toBe(2);
      expect(result.length).toBe(8);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(true);

      const wrapped = classifyDimensionGeometry({ length: 8 });
      expect(wrapped).toEqual(result);
    });
  });

  // ============================================================================
  // 3. EXTENDED CANONICAL SQUARES AND CUBES
  // ============================================================================
  describe("Extended Canonical Square and Cube Dimensions (1, 4, 25, 36, 49, 81, 100, 125)", () => {
    it("classifies length 1 as Square2D (1x1 scalar matrix, isSquare: true, isCube: true)", () => {
      // 1 = 1^2 = 1^3: scalar matrix c in M_{1x1}(Sigma)
      const result = classifyDimensionGeometry(1);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(1);
      expect(result.length).toBe(1);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(true);

      expect(classifyDimensionGeometry({ length: 1 })).toEqual(result);
    });

    it("classifies length 4 as Square2D (2x2 planar matrix)", () => {
      const result = classifyDimensionGeometry(4);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(2);
      expect(result.length).toBe(4);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: 4 })).toEqual(result);
    });

    it("classifies length 25 as Square2D (5x5 planar matrix)", () => {
      const result = classifyDimensionGeometry(25);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(5);
      expect(result.length).toBe(25);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: 25 })).toEqual(result);
    });

    it("classifies length 36 as Square2D (6x6 planar matrix)", () => {
      const result = classifyDimensionGeometry(36);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(6);
      expect(result.length).toBe(36);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: 36 })).toEqual(result);
    });

    it("classifies length 49 as Square2D (7x7 planar matrix)", () => {
      const result = classifyDimensionGeometry(49);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(7);
      expect(result.length).toBe(49);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: 49 })).toEqual(result);
    });

    it("classifies length 81 as Square2D (9x9 planar matrix)", () => {
      const result = classifyDimensionGeometry(81);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(9);
      expect(result.length).toBe(81);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: 81 })).toEqual(result);
    });

    it("classifies length 100 as Square2D (10x10 planar matrix)", () => {
      const result = classifyDimensionGeometry(100);
      expect(result.type).toBe("Square2D");
      expect(result.dimension).toBe(10);
      expect(result.length).toBe(100);
      expect(result.isSquare).toBe(true);
      expect(result.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: 100 })).toEqual(result);
    });

    it("classifies length 125 as Cube3D (5x5x5 spatial tensor cube)", () => {
      // 125 = 5^3
      const result = classifyDimensionGeometry(125);
      expect(result.type).toBe("Cube3D");
      expect(result.dimension).toBe(5);
      expect(result.length).toBe(125);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(true);

      expect(classifyDimensionGeometry({ length: 125 })).toEqual(result);
    });
  });

  // ============================================================================
  // 4. NON-SQUARE & NON-CUBE LENGTHS (LATTICEODD TOPOLOGY)
  // ============================================================================
  describe("Non-Square and Non-Cube Lengths (LatticeOdd)", () => {
    it("classifies canonical non-square/cube test cases (10, 15, 26, 42, 1000) as LatticeOdd", () => {
      const testCases = [10, 15, 26, 42, 1000];

      for (const len of testCases) {
        const direct = classifyDimensionGeometry(len);
        expect(direct.type).toBe("LatticeOdd");
        expect(direct.dimension).toBe(0);
        expect(direct.length).toBe(len);
        expect(direct.isSquare).toBe(false);
        expect(direct.isCube).toBe(false);

        const wrapped = classifyDimensionGeometry({ length: len });
        expect(wrapped).toEqual(direct);
      }
    });

    it("classifies length 10 (Decalogue count) as LatticeOdd", () => {
      const result = classifyDimensionGeometry(10);
      expect(result.type).toBe("LatticeOdd");
      expect(result.dimension).toBe(0);
      expect(result.length).toBe(10);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(false);
    });

    it("classifies length 15 (Yah covenant value) as LatticeOdd", () => {
      const result = classifyDimensionGeometry(15);
      expect(result.type).toBe("LatticeOdd");
      expect(result.dimension).toBe(0);
      expect(result.length).toBe(15);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(false);
    });

    it("classifies length 26 (YHVH Tetragrammaton invariant) as LatticeOdd", () => {
      const result = classifyDimensionGeometry(26);
      expect(result.type).toBe("LatticeOdd");
      expect(result.dimension).toBe(0);
      expect(result.length).toBe(26);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(false);
    });

    it("classifies length 42 (Covenant generations count) as LatticeOdd", () => {
      const result = classifyDimensionGeometry(42);
      expect(result.type).toBe("LatticeOdd");
      expect(result.dimension).toBe(0);
      expect(result.length).toBe(42);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(false);
    });

    it("classifies length 1000 as LatticeOdd", () => {
      const result = classifyDimensionGeometry(1000);
      expect(result.type).toBe("LatticeOdd");
      expect(result.dimension).toBe(0);
      expect(result.length).toBe(1000);
      expect(result.isSquare).toBe(false);
      expect(result.isCube).toBe(false);
    });

    it("classifies irregular and prime lengths (2, 3, 5, 7, 11, 13, 14, 28) as LatticeOdd", () => {
      const irregularLengths = [2, 3, 5, 7, 11, 13, 14, 28];

      for (const len of irregularLengths) {
        const result = classifyDimensionGeometry(len);
        expect(result.type).toBe("LatticeOdd");
        expect(result.dimension).toBe(0);
        expect(result.length).toBe(len);
        expect(result.isSquare).toBe(false);
        expect(result.isCube).toBe(false);
      }
    });
  });

  // ============================================================================
  // 5. BOUNDARY, INVALID & DEGENERATE INPUTS
  // ============================================================================
  describe("Boundary & Degenerate Values (0, negative, floats, NaN, Infinity)", () => {
    it("classifies length 0 (Null sequence) as LatticeOdd with dimension 0", () => {
      const direct = classifyDimensionGeometry(0);
      expect(direct.type).toBe("LatticeOdd");
      expect(direct.dimension).toBe(0);
      expect(direct.length).toBe(0);
      expect(direct.isSquare).toBe(false);
      expect(direct.isCube).toBe(false);

      const wrapped = classifyDimensionGeometry({ length: 0 });
      expect(wrapped).toEqual(direct);
    });

    it("classifies negative lengths (-16, -27, -64, -1) as LatticeOdd with dimension 0", () => {
      const negativeLengths = [-16, -27, -64, -1, -100];

      for (const len of negativeLengths) {
        const direct = classifyDimensionGeometry(len);
        expect(direct.type).toBe("LatticeOdd");
        expect(direct.dimension).toBe(0);
        expect(direct.length).toBe(len);
        expect(direct.isSquare).toBe(false);
        expect(direct.isCube).toBe(false);

        const wrapped = classifyDimensionGeometry({ length: len });
        expect(wrapped).toEqual(direct);
      }
    });

    it("classifies floating point lengths (16.5, 4.0001, 27.5, 9.99, 0.5) as LatticeOdd", () => {
      const floatLengths = [16.5, 4.0001, 27.5, 9.99, 0.5, 64.1];

      for (const len of floatLengths) {
        const direct = classifyDimensionGeometry(len);
        expect(direct.type).toBe("LatticeOdd");
        expect(direct.dimension).toBe(0);
        expect(direct.length).toBe(len);
        expect(direct.isSquare).toBe(false);
        expect(direct.isCube).toBe(false);

        const wrapped = classifyDimensionGeometry({ length: len });
        expect(wrapped).toEqual(direct);
      }
    });

    it("classifies NaN as LatticeOdd with dimension 0", () => {
      const direct = classifyDimensionGeometry(NaN);
      expect(direct.type).toBe("LatticeOdd");
      expect(direct.dimension).toBe(0);
      expect(Number.isNaN(direct.length)).toBe(true);
      expect(direct.isSquare).toBe(false);
      expect(direct.isCube).toBe(false);

      const wrapped = classifyDimensionGeometry({ length: NaN });
      expect(wrapped.type).toBe("LatticeOdd");
      expect(wrapped.dimension).toBe(0);
      expect(Number.isNaN(wrapped.length)).toBe(true);
      expect(wrapped.isSquare).toBe(false);
      expect(wrapped.isCube).toBe(false);
    });

    it("classifies Infinity and -Infinity as LatticeOdd with dimension 0", () => {
      const posInf = classifyDimensionGeometry(Infinity);
      expect(posInf.type).toBe("LatticeOdd");
      expect(posInf.dimension).toBe(0);
      expect(posInf.length).toBe(Infinity);
      expect(posInf.isSquare).toBe(false);
      expect(posInf.isCube).toBe(false);

      const negInf = classifyDimensionGeometry(-Infinity);
      expect(negInf.type).toBe("LatticeOdd");
      expect(negInf.dimension).toBe(0);
      expect(negInf.length).toBe(-Infinity);
      expect(negInf.isSquare).toBe(false);
      expect(negInf.isCube).toBe(false);

      expect(classifyDimensionGeometry({ length: Infinity })).toEqual(posInf);
      expect(classifyDimensionGeometry({ length: -Infinity })).toEqual(negInf);
    });
  });

  // ============================================================================
  // 6. IMMUTABILITY & PURE DETERMINISM
  // ============================================================================
  describe("Immutability & Pure Determinism", () => {
    it("never mutates frozen parameter objects", () => {
      const frozenParams: ClassifyDimensionGeometryParams = Object.freeze({
        length: 16,
      });

      const result = classifyDimensionGeometry(frozenParams);
      expect(result.type).toBe("Square2D");
      expect(frozenParams.length).toBe(16);
      expect(Object.isFrozen(frozenParams)).toBe(true);
    });

    it("is purely deterministic: consecutive calls with identical inputs yield deep-equal results", () => {
      const inputs: number[] = [0, 1, 4, 8, 9, 16, 25, 26, 27, 36, 64, 125, 1000, -16, 16.5];

      for (const len of inputs) {
        const call1 = classifyDimensionGeometry(len);
        const call2 = classifyDimensionGeometry(len);
        const call3 = classifyDimensionGeometry({ length: len });

        if (Number.isNaN(len)) {
          expect(call1.type).toBe(call2.type);
          expect(call1.dimension).toBe(call2.dimension);
        } else {
          expect(call1).toEqual(call2);
          expect(call1).toEqual(call3);
        }
      }
    });

    it("returns objects adhering strictly to the DimensionGeometryInfo interface contract", () => {
      const result: DimensionGeometryInfo = classifyDimensionGeometry(16);

      expect(typeof result.type).toBe("string");
      expect(["Square2D", "Cube3D", "LatticeOdd"]).toContain(result.type);
      expect(typeof result.dimension).toBe("number");
      expect(typeof result.length).toBe("number");
      expect(typeof result.isSquare).toBe("boolean");
      expect(typeof result.isCube).toBe("boolean");
    });

    it("preserves exact mathematical invariants between dimension and length", () => {
      // For all Square2D, dimension * dimension must equal length
      const squareLengths = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100];
      for (const len of squareLengths) {
        const info = classifyDimensionGeometry(len);
        expect(info.type).toBe("Square2D");
        expect(info.dimension * info.dimension).toBe(len);
        expect(info.isSquare).toBe(true);
      }

      // For Cube3D (excluding square priority 64), dimension * dimension * dimension must equal length
      const cubeLengths = [8, 27, 125];
      for (const len of cubeLengths) {
        const info = classifyDimensionGeometry(len);
        expect(info.type).toBe("Cube3D");
        expect(info.dimension * info.dimension * info.dimension).toBe(len);
        expect(info.isCube).toBe(true);
        expect(info.isSquare).toBe(false);
      }

      // For 64, both dimension relationships hold (planar dimension 8, cube dimension 4)
      const dual64 = classifyDimensionGeometry(64);
      expect(dual64.dimension * dual64.dimension).toBe(64);
      expect(dual64.isSquare).toBe(true);
      expect(dual64.isCube).toBe(true);
    });
  });
});
