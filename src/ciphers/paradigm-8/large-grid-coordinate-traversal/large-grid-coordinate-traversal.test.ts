/**
 * @file large-grid-coordinate-traversal.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/large-grid-coordinate-traversal
 * @description
 * Exhaustive outside-in BDD test suite asserting the complete contract and DevEx
 * of the Large Grid Coordinate Traversal Quad (Enochian Tables) across all 8 developer scenarios.
 */

import { describe, expect, it } from "bun:test";
import { LargeGridCoordinateTraversal } from "./large-grid-coordinate-traversal.ts";
import type {
  KnightMove,
  LargeGridTraversalConfig,
} from "./large-grid-coordinate-traversal.types.ts";
import {
  InvalidModulusError,
  MatrixDimensionError,
  UnmappedNumberError,
} from "../../../domain/errors/index.ts";

describe("TB-82: LargeGridCoordinateTraversal (Enochian Tables)", () => {
  // Canonical sample 5x5 test grid with values in Z/22Z
  const sampleGrid5x5: readonly (readonly number[])[] = Object.freeze([
    Object.freeze([1, 2, 3, 4, 5]),
    Object.freeze([6, 7, 8, 9, 10]),
    Object.freeze([11, 12, 13, 14, 15]),
    Object.freeze([16, 17, 18, 19, 20]),
    Object.freeze([21, 0, 1, 2, 3]),
  ]);

  // Standard Knight's moves in chess
  const knightMoves: readonly KnightMove[] = [
    [-2, 1],
    [-1, 2],
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
  ] as const;

  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with valid configuration record (default alphabetSize=22, wrapToroidal=true)", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      expect(cipher.rows).toBe(5);
      expect(cipher.cols).toBe(5);
      expect(cipher.startCoord).toEqual([0, 0]);
      expect(cipher.moves).toEqual(knightMoves);
      expect(cipher.wrapToroidal).toBe(true);
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.config.wrapToroidal).toBe(true);
    });

    it("should instantiate with custom alphabetSize and wrapToroidal=false", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [2, 3],
        moves: [[1, 2], [-1, -2]],
        wrapToroidal: false,
        alphabetSize: 26,
      });

      expect(cipher.rows).toBe(5);
      expect(cipher.cols).toBe(5);
      expect(cipher.startCoord).toEqual([2, 3]);
      expect(cipher.moves).toEqual([[1, 2], [-1, -2]]);
      expect(cipher.wrapToroidal).toBe(false);
      expect(cipher.alphabetSize).toBe(26);
    });

    it("should instantiate via static factory LargeGridCoordinateTraversal.create()", () => {
      const cipher = LargeGridCoordinateTraversal.create({
        grid: sampleGrid5x5,
        startCoord: [1, 1],
        moves: [[2, 1]],
      });

      expect(cipher).toBeInstanceOf(LargeGridCoordinateTraversal);
      expect(cipher.startCoord).toEqual([1, 1]);
      expect(cipher.rows).toBe(5);
    });

    it("should instantiate via positional argument overload", () => {
      const cipher = new LargeGridCoordinateTraversal(
        sampleGrid5x5,
        [0, 0],
        knightMoves,
        true,
        22
      );

      expect(cipher.rows).toBe(5);
      expect(cipher.cols).toBe(5);
      expect(cipher.startCoord).toEqual([0, 0]);
    });

    it("should throw MatrixDimensionError when grid is empty", () => {
      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: [],
            startCoord: [0, 0],
            moves: knightMoves,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: [[]],
            startCoord: [0, 0],
            moves: knightMoves,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when grid has ragged rows", () => {
      const ragged = [
        [1, 2, 3],
        [4, 5], // Ragged row
      ];
      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: ragged,
            startCoord: [0, 0],
            moves: knightMoves,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when moves is empty", () => {
      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: sampleGrid5x5,
            startCoord: [0, 0],
            moves: [],
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when startCoord is out of grid bounds", () => {
      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: sampleGrid5x5,
            startCoord: [-1, 0],
            moves: knightMoves,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: sampleGrid5x5,
            startCoord: [5, 0],
            moves: knightMoves,
          })
      ).toThrow(MatrixDimensionError);

      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: sampleGrid5x5,
            startCoord: [0, 5],
            moves: knightMoves,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError when alphabetSize < 2 or non-integer", () => {
      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: sampleGrid5x5,
            startCoord: [0, 0],
            moves: knightMoves,
            alphabetSize: 1,
          })
      ).toThrow(InvalidModulusError);

      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: sampleGrid5x5,
            startCoord: [0, 0],
            moves: knightMoves,
            alphabetSize: 2.5,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when grid contains non-integer or non-finite numbers", () => {
      const invalidGrid = [
        [1, 2],
        [3, NaN],
      ];
      expect(
        () =>
          new LargeGridCoordinateTraversal({
            grid: invalidGrid,
            startCoord: [0, 0],
            moves: [[1, 0]],
          })
      ).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew vectors", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip through encryptDetailed and decryptDetailed", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [1, 2],
        moves: knightMoves,
      });

      const plaintext = [0, 5, 10, 15, 20, 7, 14, 21];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });

    it("should preserve roundtrip identity across different starting coordinates and alphabet sizes", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [4, 4],
        moves: [[2, 1], [-1, 2]],
        alphabetSize: 26,
      });

      const plaintext = [25, 0, 13, 7, 24, 18, 9];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should guarantee all ciphertext elements are in [0, alphabetSize - 1]", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      const plaintext = [0, 1, 2, 21, 20, 19, 15, 11];
      const ciphertext = cipher.encrypt(plaintext);

      for (const c of ciphertext) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(22);
      }
    });

    it("should normalize negative inputs using Euclidean modulo ((n % 22) + 22) % 22", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      const negativePlaintext = [-1, -22, -23, -5];
      const ciphertext = cipher.encrypt(negativePlaintext);

      for (const c of ciphertext) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(22);
      }

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([21, 0, 21, 17]);
    });

    it("should handle inputs exceeding modulus by wrapping into [0, 21]", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      const largePlaintext = [22, 23, 44, 45];
      const ciphertext = cipher.encrypt(largePlaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual([0, 1, 0, 1]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should freeze internal grid, moves, and startCoord defensively", () => {
      const mutableGrid = [
        [1, 2],
        [3, 4],
      ];
      const mutableMoves: KnightMove[] = [[1, 0]];
      const mutableStart: [number, number] = [0, 0];

      const cipher = new LargeGridCoordinateTraversal({
        grid: mutableGrid,
        startCoord: mutableStart,
        moves: mutableMoves,
      });

      // Mutate originals
      mutableGrid[0]![0] = 999;
      mutableMoves.push([0, 1]);
      mutableStart[0] = 1;

      // Cipher state remains unchanged
      expect(cipher.grid[0]![0]).toBe(1);
      expect(cipher.moves.length).toBe(1);
      expect(cipher.startCoord).toEqual([0, 0]);
      expect(Object.isFrozen(cipher.grid)).toBe(true);
      expect(Object.isFrozen(cipher.grid[0])).toBe(true);
      expect(Object.isFrozen(cipher.moves)).toBe(true);
    });

    it("should return frozen ciphertext and plaintext arrays without mutating inputs", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      const input = [1, 2, 3];
      const originalInputCopy = [...input];

      const ciphertext = cipher.encrypt(input);
      expect(input).toEqual(originalInputCopy);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty arrays gracefully when input is empty []", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      expect(cipher.encrypt([])).toEqual([]);
      expect(cipher.decrypt([])).toEqual([]);
      expect(cipher.transform([])).toEqual([]);
      expect(cipher.traverse(0)).toEqual([]);
      expect(cipher.getPath(0)).toEqual([]);
    });

    it("should correctly encipher single-character vectors [5]", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      // At startCoord [0, 0], grid value is sampleGrid5x5[0][0] = 1
      // Expected ciphertext: (5 + 1) mod 22 = 6
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext).toEqual([6]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should cycle moves periodically when plaintext length exceeds moves count", () => {
      const singleMove: readonly KnightMove[] = [[1, 2]];
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: singleMove,
      });

      const longPlaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const ciphertext = cipher.encrypt(longPlaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(ciphertext.length).toBe(11);
      expect(decrypted).toEqual(longPlaintext);
    });

    it("should throw UnmappedNumberError when plaintext contains non-finite or non-integer numbers", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      expect(() => cipher.encrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, Infinity, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2.5, 3])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, NaN, 3])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should strictly follow toroidal jumping formula: (r_{t+1}, c_{t+1}) = ((r_t + dr) mod R, (c_t + dc) mod C)", () => {
      // 3x3 grid
      const grid3x3: readonly (readonly number[])[] = [
        [10, 20, 30],
        [40, 50, 60],
        [70, 80, 90],
      ];
      // Moves: jump by [1, 2] then [2, 1]
      const moves: readonly KnightMove[] = [
        [1, 2],
        [2, 1],
      ];

      const cipher = new LargeGridCoordinateTraversal({
        grid: grid3x3,
        startCoord: [0, 0],
        moves,
        wrapToroidal: true,
      });

      // Trace steps:
      // t=0: coord [0, 0], grid value 10
      // t=1: move [1, 2] -> (0+1)%3=1, (0+2)%3=2 -> coord [1, 2], grid value 60
      // t=2: move [2, 1] -> (1+2)%3=0, (2+1)%3=0 -> coord [0, 0], grid value 10
      // t=3: move [1, 2] -> (0+1)%3=1, (0+2)%3=2 -> coord [1, 2], grid value 60

      const path = cipher.getPath(4);
      expect(path).toEqual([
        [0, 0],
        [1, 2],
        [0, 0],
        [1, 2],
      ]);

      const keyStream = cipher.traverse(4);
      expect(keyStream).toEqual([10, 60, 10, 60]);

      // Encrypt [0, 0, 0, 0] with alphabetSize 22:
      // (0 + 10)%22 = 10
      // (0 + 60)%22 = 60%22 = 16
      // (0 + 10)%22 = 10
      // (0 + 60)%22 = 16
      const ciphertext = cipher.encrypt([0, 0, 0, 0]);
      expect(ciphertext).toEqual([10, 16, 10, 16]);
    });

    it("should clamp coordinates when wrapToroidal is false (bounded traversal)", () => {
      const grid3x3: readonly (readonly number[])[] = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      // Moves that would push out of bounds: jump [2, 2] from [1, 1]
      const moves: readonly KnightMove[] = [[2, 2]];

      const cipher = new LargeGridCoordinateTraversal({
        grid: grid3x3,
        startCoord: [1, 1],
        moves,
        wrapToroidal: false,
      });

      // t=0: [1, 1] -> 5
      // t=1: [1+2, 1+2] clamped to [2, 2] -> 9
      // t=2: [2+2, 2+2] clamped to [2, 2] -> 9
      const path = cipher.getPath(3);
      expect(path).toEqual([
        [1, 1],
        [2, 2],
        [2, 2],
      ]);

      const keyStream = cipher.traverse(3);
      expect(keyStream).toEqual([5, 9, 9]);
    });

    it("should correctly traverse large 49x49 Enochian table geometry", () => {
      // Build 49x49 grid where grid[r][c] = (r * 49 + c) % 22
      const enochianGrid: number[][] = [];
      for (let r = 0; r < 49; r++) {
        const row: number[] = [];
        for (let c = 0; c < 49; c++) {
          row.push((r * 49 + c) % 22);
        }
        enochianGrid.push(row);
      }

      const cipher = new LargeGridCoordinateTraversal({
        grid: enochianGrid,
        startCoord: [24, 24], // Center of 49x49 table (Great Cross junction)
        moves: knightMoves,
        wrapToroidal: true,
      });

      const path = cipher.getPath(8);
      expect(path.length).toBe(8);
      expect(path[0]).toEqual([24, 24]);
      // First move [-2, 1] -> [22, 25]
      expect(path[1]).toEqual([22, 25]);

      const message = [1, 2, 3, 4, 5, 6, 7, 8];
      const ciphertext = cipher.encrypt(message);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(message);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining via transform().map()", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const transformed = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed.length).toBe(plaintext.length);
      for (const val of transformed) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should support native for...of loops and spread syntax on cipher instance", () => {
      const smallGrid = [
        [10, 20],
        [30, 40],
      ];
      const cipher = new LargeGridCoordinateTraversal({
        grid: smallGrid,
        startCoord: [0, 0],
        moves: [[1, 0]],
      });

      // Iteration over cipher yields flattened grid elements
      const elements: number[] = [];
      for (const cell of cipher) {
        elements.push(cell);
      }
      expect(elements).toEqual([10, 20, 30, 40]);
      expect([...cipher]).toEqual([10, 20, 30, 40]);
    });

    it("should support at() index lookups with positive and negative indices", () => {
      const smallGrid = [
        [10, 20],
        [30, 40],
      ];
      const cipher = new LargeGridCoordinateTraversal({
        grid: smallGrid,
        startCoord: [0, 0],
        moves: [[1, 0]],
      });

      expect(cipher.at(0)).toBe(10);
      expect(cipher.at(1)).toBe(20);
      expect(cipher.at(2)).toBe(30);
      expect(cipher.at(3)).toBe(40);
      expect(cipher.at(-1)).toBe(40);
      expect(cipher.at(-2)).toBe(30);
      expect(cipher.at(99)).toBeUndefined();
    });

    it("should support coordinateAt(r, c) cell lookup", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
      });

      expect(cipher.coordinateAt(0, 0)).toBe(1);
      expect(cipher.coordinateAt(2, 2)).toBe(13);
      expect(cipher.coordinateAt(-1, 0)).toBeUndefined();
      expect(cipher.coordinateAt(10, 10)).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format clean diagnostic summary with toString()", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [0, 0],
        moves: knightMoves,
        wrapToroidal: true,
        alphabetSize: 22,
      });

      const str = cipher.toString();
      expect(str).toContain("LargeGridCoordinateTraversal");
      expect(str).toContain("rows=5");
      expect(str).toContain("cols=5");
      expect(str).toContain("wrapToroidal=true");
      expect(str).toContain("alphabetSize=22");
    });

    it("should serialize state with toJSON()", () => {
      const cipher = new LargeGridCoordinateTraversal({
        grid: sampleGrid5x5,
        startCoord: [1, 2],
        moves: knightMoves,
        wrapToroidal: false,
        alphabetSize: 22,
      });

      const json = cipher.toJSON();
      expect(json).toEqual({
        rows: 5,
        cols: 5,
        startCoord: [1, 2],
        moves: knightMoves,
        wrapToroidal: false,
        alphabetSize: 22,
      });
    });

    it("should generate readable ASCII table with toDebugTable()", () => {
      const smallGrid = [
        [1, 2],
        [3, 4],
      ];
      const cipher = new LargeGridCoordinateTraversal({
        grid: smallGrid,
        startCoord: [0, 0],
        moves: [[1, 0]],
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("LargeGridCoordinateTraversal");
      expect(table).toContain("Grid (2x2)");
    });
  });
});
