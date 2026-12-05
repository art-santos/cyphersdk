import { describe, it, expect } from "bun:test";
import { Option } from "effect";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import { Grid } from "./grid.ts";
import type { Coordinate, CellOverlayTuple } from "./grid.types.ts";

describe("Grid Base Class Quad (TB-90)", () => {
  describe("Scenario 1: Grid Construction & Dimension Validation", () => {
    it("should instantiate a uniform 3x3 numeric grid with valid dimensions and properties", () => {
      const data = [
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ];
      const grid = new Grid(data);

      expect(grid.rows).toBe(3);
      expect(grid.cols).toBe(3);
      expect(grid.cellCount).toBe(9);
      expect(grid.isSquare).toBe(true);
      expect(grid.data).toEqual([
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ]);
    });

    it("should instantiate a non-square 2x4 grid correctly", () => {
      const data = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
      ];
      const grid = new Grid(data);

      expect(grid.rows).toBe(2);
      expect(grid.cols).toBe(4);
      expect(grid.cellCount).toBe(8);
      expect(grid.isSquare).toBe(false);
    });

    it("should instantiate a 1x1 single-cell square grid", () => {
      const grid = new Grid([[42]]);

      expect(grid.rows).toBe(1);
      expect(grid.cols).toBe(1);
      expect(grid.cellCount).toBe(1);
      expect(grid.isSquare).toBe(true);
      expect(grid.at(0, 0)).toBe(42);
    });

    it("should support Grid.fromDimensions static factory with a generator function", () => {
      const grid = Grid.fromDimensions(3, 3, (r, c) => r * 3 + c + 1);

      expect(grid.rows).toBe(3);
      expect(grid.cols).toBe(3);
      expect(grid.cellCount).toBe(9);
      expect(grid.isSquare).toBe(true);
      expect(grid.toMatrix()).toEqual([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ]);
    });

    it("should reject jagged/ragged arrays with MatrixDimensionError", () => {
      const ragged = [
        [1, 2, 3],
        [4, 5],
        [6, 7, 8],
      ];

      expect(() => new Grid(ragged)).toThrow(MatrixDimensionError);
    });

    it("should reject empty array with MatrixDimensionError", () => {
      expect(() => new Grid([])).toThrow(MatrixDimensionError);
    });

    it("should reject array with empty row with MatrixDimensionError", () => {
      expect(() => new Grid([[]])).toThrow(MatrixDimensionError);
    });

    it("should reject non-array inputs with MatrixDimensionError", () => {
      expect(() => new Grid(null as unknown as readonly (readonly number[])[])).toThrow(MatrixDimensionError);
      expect(() => new Grid(undefined as unknown as readonly (readonly number[])[])).toThrow(MatrixDimensionError);
      expect(() => new Grid("not a matrix" as unknown as readonly (readonly number[])[])).toThrow(MatrixDimensionError);
    });

    it("should reject non-finite cell values (NaN, Infinity) with MatrixDimensionError", () => {
      const nanMatrix = [
        [1, NaN],
        [3, 4],
      ];
      expect(() => new Grid(nanMatrix)).toThrow(MatrixDimensionError);

      const infMatrix = [
        [1, 2],
        [Infinity, 4],
      ];
      expect(() => new Grid(infMatrix)).toThrow(MatrixDimensionError);
    });

    it("should reject invalid dimensions in Grid.fromDimensions with MatrixDimensionError", () => {
      expect(() => Grid.fromDimensions(0, 3, () => 0)).toThrow(MatrixDimensionError);
      expect(() => Grid.fromDimensions(3, 0, () => 0)).toThrow(MatrixDimensionError);
      expect(() => Grid.fromDimensions(-1, 3, () => 0)).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 2: Deep Immutability & Defensive Copying", () => {
    it("should defensively copy constructor input so outer mutations do not affect internal state", () => {
      const row0 = [1, 2, 3];
      const row1 = [4, 5, 6];
      const outer = [row0, row1];

      const grid = new Grid(outer);

      // Mutate outer arrays
      row0[0] = 999;
      outer[1] = [100, 200, 300];

      expect(grid.at(0, 0)).toBe(1);
      expect(grid.at(1, 0)).toBe(4);
      expect(grid.data[0]?.[0]).toBe(1);
    });

    it("should ensure internal data matrix and rows are deeply frozen", () => {
      const grid = new Grid([
        [1, 2],
        [3, 4],
      ]);

      expect(Object.isFrozen(grid.data)).toBe(true);
      expect(Object.isFrozen(grid.data[0])).toBe(true);
      expect(Object.isFrozen(grid.data[1])).toBe(true);
      expect(Object.isFrozen(grid)).toBe(true);

      // Attempted mutation throws in strict mode
      expect(() => {
        (grid.data[0] as unknown as number[])[0] = 999;
      }).toThrow();
    });

    it("should return a frozen immutable 2D array from toMatrix()", () => {
      const grid = new Grid([
        [10, 20],
        [30, 40],
      ]);
      const matrix = grid.toMatrix();

      expect(matrix).toEqual([
        [10, 20],
        [30, 40],
      ]);
      expect(Object.isFrozen(matrix)).toBe(true);
      expect(Object.isFrozen(matrix[0])).toBe(true);
    });
  });

  describe("Scenario 3: Safe Element Access & Boundary Checks", () => {
    const grid = new Grid([
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ]);

    it("should return correct cell values at valid coordinates via at()", () => {
      expect(grid.at(0, 0)).toBe(8);
      expect(grid.at(0, 1)).toBe(1);
      expect(grid.at(1, 1)).toBe(5);
      expect(grid.at(2, 2)).toBe(2);
    });

    it("should return undefined for out-of-bounds coordinates via at()", () => {
      expect(grid.at(-1, 0)).toBeUndefined();
      expect(grid.at(0, -1)).toBeUndefined();
      expect(grid.at(3, 0)).toBeUndefined();
      expect(grid.at(0, 3)).toBeUndefined();
      expect(grid.at(10, 10)).toBeUndefined();
      expect(grid.at(1.5, 0)).toBeUndefined();
    });

    it("should correctly validate coordinate boundaries via hasCoordinate()", () => {
      expect(grid.hasCoordinate([0, 0])).toBe(true);
      expect(grid.hasCoordinate([1, 2])).toBe(true);
      expect(grid.hasCoordinate([2, 2])).toBe(true);

      expect(grid.hasCoordinate([-1, 0])).toBe(false);
      expect(grid.hasCoordinate([0, -1])).toBe(false);
      expect(grid.hasCoordinate([3, 0])).toBe(false);
      expect(grid.hasCoordinate([0, 3])).toBe(false);
      expect(grid.hasCoordinate([5, 5])).toBe(false);
      expect(grid.hasCoordinate([0.5, 1])).toBe(false);
    });
  });

  describe("Scenario 4: Path Extraction with Option Semantics", () => {
    const grid = new Grid([
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ]);

    it("should return Option.some with numbers when all coordinates are within bounds", () => {
      const mainDiag: readonly Coordinate[] = [
        [0, 0],
        [1, 1],
        [2, 2],
      ];
      const result = grid.extract(mainDiag);

      expect(Option.isSome(result)).toBe(true);
      if (Option.isSome(result)) {
        expect(result.value).toEqual([8, 5, 2]);
      }
    });

    it("should return Option.none when any coordinate in the path is out of bounds", () => {
      const invalidPath: readonly Coordinate[] = [
        [0, 0],
        [1, 1],
        [3, 3], // out of bounds
      ];
      const result = grid.extract(invalidPath);

      expect(Option.isNone(result)).toBe(true);
    });

    it("should return Option.none when a coordinate has negative indices", () => {
      const negativePath: readonly Coordinate[] = [
        [0, 0],
        [-1, 1],
      ];
      const result = grid.extract(negativePath);

      expect(Option.isNone(result)).toBe(true);
    });

    it("should return Option.some([]) for empty coordinate sequence", () => {
      const result = grid.extract([]);

      expect(Option.isSome(result)).toBe(true);
      if (Option.isSome(result)) {
        expect(result.value).toEqual([]);
      }
    });

    it("should return Option.some with single element for single coordinate", () => {
      const result = grid.extract([[1, 2]]);

      expect(Option.isSome(result)).toBe(true);
      if (Option.isSome(result)) {
        expect(result.value).toEqual([7]);
      }
    });
  });

  describe("Scenario 5: Cell Overlay Pairing", () => {
    const grid = new Grid([
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ]);

    it("should produce paired tuples matching cell-by-cell coordinates and values", () => {
      const textMatrix = [
        ["א", "ב", "ג"],
        ["ד", "ה", "ו"],
        ["ז", "ח", "ט"],
      ];

      const overlaid = grid.overlay(textMatrix);

      expect(overlaid).toHaveLength(9);
      expect(overlaid[0]).toEqual({
        coordinate: [0, 0],
        value: "א",
        gridNumber: 8,
      });
      expect(overlaid[4]).toEqual({
        coordinate: [1, 1],
        value: "ה",
        gridNumber: 5,
      });
      expect(overlaid[8]).toEqual({
        coordinate: [2, 2],
        value: "ט",
        gridNumber: 2,
      });
    });

    it("should support generic types in overlay", () => {
      const objMatrix = [
        [{ id: 1 }, { id: 2 }, { id: 3 }],
        [{ id: 4 }, { id: 5 }, { id: 6 }],
        [{ id: 7 }, { id: 8 }, { id: 9 }],
      ];

      const overlaid: readonly CellOverlayTuple<{ id: number }>[] = grid.overlay(objMatrix);
      expect(overlaid[0]?.value).toEqual({ id: 1 });
      expect(overlaid[0]?.gridNumber).toBe(8);
    });

    it("should throw MatrixDimensionError when text matrix row count mismatches", () => {
      const textMatrixUnderflow = [
        ["א", "ב", "ג"],
        ["ד", "ה", "ו"],
      ];

      expect(() => grid.overlay(textMatrixUnderflow)).toThrow(MatrixDimensionError);

      const textMatrixOverflow = [
        ["א", "ב", "ג"],
        ["ד", "ה", "ו"],
        ["ז", "ח", "ט"],
        ["י", "כ", "ל"],
      ];

      expect(() => grid.overlay(textMatrixOverflow)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when text matrix col count mismatches or is ragged", () => {
      const raggedText = [
        ["א", "ב", "ג"],
        ["ד", "ה"],
        ["ז", "ח", "ט"],
      ];

      expect(() => grid.overlay(raggedText)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when text matrix is empty or not an array", () => {
      expect(() => grid.overlay([])).toThrow(MatrixDimensionError);
      expect(() => grid.overlay(null as unknown as readonly (readonly string[])[])).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 6: Linear Matrix Multiplication", () => {
    it("should compute standard matrix multiplication with another Grid instance", () => {
      // A is 2x3, B is 3x2 -> Product C is 2x2
      const gridA = new Grid([
        [1, 2, 3],
        [4, 5, 6],
      ]);
      const gridB = new Grid([
        [7, 8],
        [9, 1],
        [2, 3],
      ]);

      const result = gridA.multiply(gridB);

      expect(result.rows).toBe(2);
      expect(result.cols).toBe(2);
      expect(result.toMatrix()).toEqual([
        [31, 19],
        [85, 55],
      ]);
    });

    it("should compute standard matrix multiplication with raw GridData 2D array", () => {
      const gridA = new Grid([
        [1, 2],
        [3, 4],
      ]);
      const rawB = [
        [2, 0],
        [1, 2],
      ];

      const result = gridA.multiply(rawB);

      expect(result.toMatrix()).toEqual([
        [4, 4],
        [10, 8],
      ]);
    });

    it("should throw MatrixDimensionError when inner dimensions mismatch", () => {
      // gridA is 2x3 (cols = 3), gridB is 2x2 (rows = 2) -> mismatch
      const gridA = new Grid([
        [1, 2, 3],
        [4, 5, 6],
      ]);
      const gridB = new Grid([
        [1, 2],
        [3, 4],
      ]);

      expect(() => gridA.multiply(gridB)).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when other matrix is ragged or invalid", () => {
      const gridA = new Grid([
        [1, 2],
        [3, 4],
      ]);
      const ragged = [
        [1, 2, 3],
        [4, 5],
      ];

      expect(() => gridA.multiply(ragged)).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 7: Iterable Ergonomics & DevEx Formatters", () => {
    const grid = new Grid([
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ]);

    it("should yield each row via for...of iteration", () => {
      const rows: (readonly number[])[] = [];
      for (const row of grid) {
        rows.push(row);
      }

      expect(rows).toEqual([
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ]);
    });

    it("should spread into an array of rows", () => {
      const spread = [...grid];
      expect(spread).toEqual([
        [8, 1, 6],
        [3, 5, 7],
        [4, 9, 2],
      ]);
    });

    it("should format concise diagnostic string with toString()", () => {
      expect(grid.toString()).toBe("Grid(3x3, 9 cells)");

      const nonSquare = new Grid([
        [1, 2, 3, 4],
        [5, 6, 7, 8],
      ]);
      expect(nonSquare.toString()).toBe("Grid(2x4, 8 cells)");
    });

    it("should format clean ASCII table representation with toDebugTable()", () => {
      const table = grid.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table.length).toBeGreaterThan(0);
      expect(table).toContain("8");
      expect(table).toContain("5");
      expect(table).toContain("2");
    });
  });
});
