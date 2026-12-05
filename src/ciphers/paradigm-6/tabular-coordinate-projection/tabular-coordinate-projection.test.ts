import { describe, it, expect } from "bun:test";
import { TabularCoordinateProjection } from "./tabular-coordinate-projection.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("TabularCoordinateProjection (Polybius Square Quad)", () => {
  // Canonical 4x4 coordinate grid using values from Ring Z/22Z
  const sample4x4Grid: readonly (readonly number[])[] = [
    [1, 13, 20, 12],
    [11, 4, 14, 9],
    [0, 21, 5, 8],
    [2, 3, 6, 7],
  ];

  // Canonical 5x5 grid
  const sample5x5Grid: readonly (readonly number[])[] = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
  ];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
      expect(cipher.grid).toEqual(sample4x4Grid);
      expect(cipher.config.rows).toBe(4);
      expect(cipher.config.cols).toBe(4);
    });

    it("should instantiate via static factory create() method", () => {
      const cipher = TabularCoordinateProjection.create({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid, 4, 4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = TabularCoordinateProjection.create(sample4x4Grid, 4, 4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
    });

    it("should infer rows and cols when omitted in positional construction", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
    });

    it("should throw MatrixDimensionError on empty grid", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: [],
          rows: 0,
          cols: 0,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged grid (unequal row lengths)", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: [
            [1, 2, 3],
            [4, 5],
          ],
          rows: 2,
          cols: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared rows do not match actual grid rows", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: sample4x4Grid,
          rows: 3,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared cols do not match actual grid cols", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: sample4x4Grid,
          rows: 4,
          cols: 5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on negative or non-integer row/col dimensions", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: sample4x4Grid,
          rows: -4,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new TabularCoordinateProjection({
          grid: sample4x4Grid,
          rows: 4.5,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError on modulus < 2", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: sample4x4Grid,
          rows: 4,
          cols: 4,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when grid contains invalid non-integer cell values", () => {
      expect(() => {
        new TabularCoordinateProjection({
          grid: [
            [1, 2.5],
            [3, 4],
          ],
          rows: 2,
          cols: 2,
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Z/22Z", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip across entire alphabet grid elements", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample5x5Grid,
        rows: 5,
        cols: 5,
        modulus: 25,
      });

      const allElements = sample5x5Grid.flat();
      const ciphertext = cipher.encrypt(allElements);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allElements);
    });

    it("should roundtrip with repeated identical symbols", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [13, 13, 13, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip using encryptDetailed and decryptDetailed contracts", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert all transformed coordinate elements c_i fall within [0..21]", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21, 5, 8, 2, 3, 6, 7];
      const ciphertext = cipher.encrypt(plaintext);

      for (const coord of ciphertext) {
        expect(coord).toBeGreaterThanOrEqual(0);
        expect(coord).toBeLessThan(22);
      }
    });

    it("should normalize negative values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(TabularCoordinateProjection.safeMod(-1, 22)).toBe(21);
      expect(TabularCoordinateProjection.safeMod(-7, 22)).toBe(15);
    });

    it("should normalize negative input characters via safe Hebrew modulo reduction", () => {
      // 21 in sample4x4Grid is at (2, 1)
      // -1 mod 22 === 21
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      const ciphertext = cipher.encrypt([-1]);
      expect(ciphertext).toEqual([2, 1]);
    });

    it("should normalize negative residues and maintain ring bounds across operations", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      // Shifting plaintext by negative offset normalized in Z/22Z:
      // (1 - 3) = -2 => 20 (which is in grid at (0, 2))
      // (4 - 3) = 1 => 1 (which is in grid at (0, 0))
      const shifted = [-2, 1].map((v) => cipher.safeMod(v, 22));
      expect(shifted).toEqual([20, 1]);

      const ciphertext = cipher.encrypt(shifted);
      expect(ciphertext).toEqual([0, 2, 0, 0]);

      for (const coord of ciphertext) {
        expect(coord).toBeGreaterThanOrEqual(0);
        expect(coord).toBeLessThan(22);
      }

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([20, 1]);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively copy grid so mutating input grid does not alter cipher state", () => {
      const mutableRow0 = [1, 13, 20, 12];
      const mutableRow1 = [11, 4, 14, 9];
      const mutableGrid = [mutableRow0, mutableRow1];

      const cipher = new TabularCoordinateProjection({
        grid: mutableGrid,
        rows: 2,
        cols: 4,
      });

      mutableRow0[0] = 999;
      expect(cipher.grid[0]![0]).toBe(1);
      expect(cipher.invertCoordinate(0, 0)).toBe(1);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform(plaintext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should guarantee cipher instance properties are deeply frozen", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.grid)).toBe(true);
      expect(Object.isFrozen(cipher.grid[0])).toBe(true);
    });

    it("should leave caller input plaintext array untouched", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const input = [1, 13, 20];
      const inputCopy = [...input];
      cipher.encrypt(input);
      expect(input).toEqual(inputCopy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector gracefully returning empty frozen array", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const encEmpty = cipher.encrypt([]);
      expect(encEmpty).toEqual([]);
      expect(Object.isFrozen(encEmpty)).toBe(true);

      const decEmpty = cipher.decrypt([]);
      expect(decEmpty).toEqual([]);
      expect(Object.isFrozen(decEmpty)).toBe(true);
    });

    it("should handle single-character vector correctly enciphering and deciphering", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      // 11 is at row 1, col 0
      const ciphertext = cipher.encrypt([11]);
      expect(ciphertext).toEqual([1, 0]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([11]);
    });

    it("should throw VectorDimensionMismatchError when decrypting odd-length coordinate sequence", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(() => {
        cipher.decrypt([0, 1, 2]);
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when encrypting character scalar not present in grid", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(() => {
        cipher.encrypt([99]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting coordinates that are out of bounds", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      // row 4 is out of bounds for 4x4 grid (valid rows: 0..3)
      expect(() => {
        cipher.decrypt([4, 0]);
      }).toThrow(UnmappedNumberError);

      // col 4 is out of bounds
      expect(() => {
        cipher.decrypt([0, 4]);
      }).toThrow(UnmappedNumberError);

      // negative coordinate out of bounds
      expect(() => {
        cipher.decrypt([-1, 0]);
      }).toThrow(UnmappedNumberError);
    });

    it("should handle a 1x1 minimal grid edge case correctly", () => {
      const cipher = new TabularCoordinateProjection({
        grid: [[42]],
        rows: 1,
        cols: 1,
      });

      expect(cipher.encrypt([42])).toEqual([0, 0]);
      expect(cipher.decrypt([0, 0])).toEqual([42]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy p <-> (r, c) where p = Grid[r, c], r in [0..R-1], c in [0..C-1]", () => {
      const grid3x3: readonly (readonly number[])[] = [
        [10, 20, 30],
        [40, 50, 60],
        [70, 80, 90],
      ];

      const cipher = new TabularCoordinateProjection({
        grid: grid3x3,
        rows: 3,
        cols: 3,
      });

      // Verify each individual cell projection
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const char = grid3x3[r]![c]!;
          const coords = cipher.projectCharacter(char);
          expect(coords).toEqual([r, c]);

          const recovered = cipher.invertCoordinate(r, c);
          expect(recovered).toBe(char);
        }
      }
    });

    it("should serialize multi-character plaintext into linear pairs [r0, c0, r1, c1, ...]", () => {
      const grid: readonly (readonly number[])[] = [
        [5, 6],
        [7, 8],
      ];
      const cipher = new TabularCoordinateProjection(grid, 2, 2);

      // 5 -> (0, 0), 8 -> (1, 1), 7 -> (1, 0)
      const ciphertext = cipher.encrypt([5, 8, 7]);
      expect(ciphertext).toEqual([0, 0, 1, 1, 1, 0]);

      const plaintext = cipher.decrypt(ciphertext);
      expect(plaintext).toEqual([5, 8, 7]);
    });

    it("should provide hasCharacter and hasCoordinate query methods", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);

      expect(cipher.hasCharacter(1)).toBe(true);
      expect(cipher.hasCharacter(13)).toBe(true);
      expect(cipher.hasCharacter(999)).toBe(false);

      expect(cipher.hasCoordinate(0, 0)).toBe(true);
      expect(cipher.hasCoordinate(3, 3)).toBe(true);
      expect(cipher.hasCoordinate(4, 0)).toBe(false);
      expect(cipher.hasCoordinate(0, 4)).toBe(false);
      expect(cipher.hasCoordinate(-1, 0)).toBe(false);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of loop and spread syntax", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);
      const ciphertext = cipher.encrypt([1, 13]); // -> [0, 0, 0, 1]

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([0, 0, 0, 1]);

      const spread = [...ciphertext];
      expect(spread).toEqual([0, 0, 0, 1]);
    });

    it("should support .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);
      const ciphertext = cipher.encrypt([1, 13]); // [0, 0, 0, 1]

      expect(ciphertext.at(0)).toBe(0);
      expect(ciphertext.at(1)).toBe(0);
      expect(ciphertext.at(-1)).toBe(1);
      expect(ciphertext.at(-2)).toBe(0);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should support native iteration over cipher instance grid rows", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);

      const rows: (readonly number[])[] = [];
      for (const row of cipher) {
        rows.push(row);
      }

      expect(rows.length).toBe(4);
      expect(rows[0]).toEqual(sample4x4Grid[0]!);
      expect(rows[3]).toEqual(sample4x4Grid[3]!);

      const spreadRows = [...cipher];
      expect(spreadRows.length).toBe(4);
      expect(spreadRows).toEqual([...sample4x4Grid]);
    });

    it("should support cipher.at() lookups for rows and individual cells with negative indices", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);

      // Row lookup
      expect(cipher.at(0)).toEqual(sample4x4Grid[0]);
      expect(cipher.at(-1)).toEqual(sample4x4Grid[3]);
      expect(cipher.at(10)).toBeUndefined();

      // Cell lookup (row, col)
      expect(cipher.at(0, 0)).toBe(1);
      expect(cipher.at(0, 1)).toBe(13);
      expect(cipher.at(-1, -1)).toBe(7);
      expect(cipher.at(-1, 0)).toBe(2);
      expect(cipher.at(0, 10)).toBeUndefined();
      expect(cipher.at(10, 0)).toBeUndefined();
    });

    it("should support fluent chaining via transform() pipeline", () => {
      const cipher = new TabularCoordinateProjection(sample4x4Grid);

      const transformed = cipher
        .transform([1, 13, 20])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([0, 0, 0, 1, 0, 2]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive string representation from toString()", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const str = cipher.toString();
      expect(str).toContain("TabularCoordinateProjection");
      expect(str).toContain("rows=4");
      expect(str).toContain("cols=4");
      expect(str).toContain("modulus=22");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const json = cipher.toJSON();
      expect(json["rows"]).toBe(4);
      expect(json["cols"]).toBe(4);
      expect(json["modulus"]).toBe(22);
      expect(json["grid"]).toEqual(sample4x4Grid);
    });

    it("should format multi-line aligned ASCII table from toDebugTable()", () => {
      const cipher = new TabularCoordinateProjection({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("TabularCoordinateProjection");
      expect(table).toContain("Row \\ Col");
      expect(table.split("\n").length).toBeGreaterThan(4);
    });
  });
});
