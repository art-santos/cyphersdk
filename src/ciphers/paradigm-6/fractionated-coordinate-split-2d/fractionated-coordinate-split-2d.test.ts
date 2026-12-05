import { describe, it, expect } from "bun:test";
import { FractionatedCoordinateSplit2D } from "./fractionated-coordinate-split-2d.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("FractionatedCoordinateSplit2D (Bifid Cipher Quad)", () => {
  // Canonical 4x4 coordinate grid using values from Ring Z/22Z
  const sample4x4Grid: readonly (readonly number[])[] = [
    [1, 13, 20, 12],
    [11, 4, 14, 9],
    [0, 21, 5, 8],
    [2, 3, 6, 7],
  ];

  // Canonical 5x5 grid (25 elements)
  const sample5x5Grid: readonly (readonly number[])[] = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
  ];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      expect(cipher.period).toBe(4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
      expect(cipher.grid).toEqual(sample4x4Grid);
      expect(cipher.config.period).toBe(4);
      expect(cipher.config.grid).toEqual(sample4x4Grid);
    });

    it("should instantiate via static factory create() method with config", () => {
      const cipher = FractionatedCoordinateSplit2D.create({
        grid: sample4x4Grid,
        period: 3,
        modulus: 22,
      });

      expect(cipher.period).toBe(3);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);
      expect(cipher.period).toBe(4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = FractionatedCoordinateSplit2D.create(sample4x4Grid, 5, 4, 4, 22);
      expect(cipher.period).toBe(5);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
    });

    it("should throw MatrixDimensionError on empty grid", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: [],
          period: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged grid (unequal row lengths)", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: [
            [1, 2, 3],
            [4, 5],
          ],
          period: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on non-square grid (rows !== cols)", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: [
            [1, 2, 3],
            [4, 5, 6],
          ],
          period: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared rows do not match actual grid rows", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: 4,
          rows: 3,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared cols do not match actual grid cols", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: 4,
          rows: 4,
          cols: 5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError on non-positive or non-integer period", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: 0,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: -3,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: 2.5,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: NaN,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError on modulus < 2", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: sample4x4Grid,
          period: 4,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when grid contains non-integer cell values", () => {
      expect(() => {
        new FractionatedCoordinateSplit2D({
          grid: [
            [1, 2.5],
            [3, 4],
          ],
          period: 2,
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Z/22Z", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip across entire alphabet grid elements", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample5x5Grid,
        period: 5,
        modulus: 25,
      });

      const allElements = sample5x5Grid.flat();
      const ciphertext = cipher.encrypt(allElements);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allElements);
    });

    it("should roundtrip when plaintext length is less than period", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 5,
      });

      const plaintext = [1, 13, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip when plaintext length is an exact multiple of period", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip when plaintext length is a non-multiple of period", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 3,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip with repeated identical symbols", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const plaintext = [13, 13, 13, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip using encryptDetailed and decryptDetailed contracts", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const plaintext = [1, 13, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert all transformed elements fall within Ring Z/22Z bounds [0..21]", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
        modulus: 22,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21, 5, 8, 2, 3, 6, 7];
      const ciphertext = cipher.encrypt(plaintext);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
        modulus: 22,
      });

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(FractionatedCoordinateSplit2D.safeMod(-1, 22)).toBe(21);
      expect(FractionatedCoordinateSplit2D.safeMod(-7, 22)).toBe(15);
    });

    it("should normalize negative input characters via safe Hebrew modulo reduction", () => {
      // 21 in sample4x4Grid is at (2, 1)
      // -1 mod 22 === 21
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
        modulus: 22,
      });

      // Single character vector [-1] normalizes to [21], single character encrypts to itself
      const ciphertext = cipher.encrypt([-1]);
      expect(ciphertext).toEqual([21]);
    });

    it("should normalize negative residues and maintain ring bounds across operations", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
        modulus: 22,
      });

      const shifted = [-2, 1].map((v) => cipher.safeMod(v, 22));
      expect(shifted).toEqual([20, 1]);

      const ciphertext = cipher.encrypt(shifted);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([20, 1]);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively copy grid so mutating input grid does not alter cipher state", () => {
      const row0 = [1, 13, 20, 12];
      const row1 = [11, 4, 14, 9];
      const row2 = [0, 21, 5, 8];
      const row3 = [2, 3, 6, 7];
      const mutableGrid = [row0, row1, row2, row3];

      const cipher = new FractionatedCoordinateSplit2D({
        grid: mutableGrid,
        period: 4,
      });

      row0[0] = 999;
      expect(cipher.grid[0]![0]).toBe(1);
      expect(cipher.invertCoordinate(0, 0)).toBe(1);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const plaintext = [1, 13, 20, 12];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform(plaintext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should guarantee cipher instance properties are deeply frozen", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.grid)).toBe(true);
      expect(Object.isFrozen(cipher.grid[0])).toBe(true);
    });

    it("should leave caller input plaintext array untouched", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const input = [1, 13, 20, 12];
      const inputCopy = [...input];
      cipher.encrypt(input);
      expect(input).toEqual(inputCopy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector gracefully returning empty frozen array", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const encEmpty = cipher.encrypt([]);
      expect(encEmpty).toEqual([]);
      expect(Object.isFrozen(encEmpty)).toBe(true);

      const decEmpty = cipher.decrypt([]);
      expect(decEmpty).toEqual([]);
      expect(Object.isFrozen(decEmpty)).toBe(true);
    });

    it("should handle single-character vector correctly enciphering and deciphering", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      // Single character [5]: for length 1, Bifid maps p -> (r, c) -> [r, c] -> (r, c) -> p
      const ciphertext = cipher.encrypt([5]);
      expect(ciphertext).toEqual([5]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([5]);
    });

    it("should throw UnmappedNumberError when encrypting character scalar not present in grid", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      expect(() => {
        cipher.encrypt([99]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting character scalar not present in grid", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      expect(() => {
        cipher.decrypt([99]);
      }).toThrow(UnmappedNumberError);
    });

    it("should handle a 1x1 minimal grid edge case correctly", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: [[42]],
        period: 1,
      });

      expect(cipher.encrypt([42])).toEqual([42]);
      expect(cipher.decrypt([42])).toEqual([42]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy mathematical formula: [p1..pP] -> (r, c) -> [r1..rP, c1..cP] -> [p'1..p'P]", () => {
      // Hand-calculated verification on sample4x4Grid with period = 4:
      // Grid:
      // [1, 13, 20, 12]  (row 0)
      // [11, 4, 14, 9]   (row 1)
      // [0, 21, 5, 8]    (row 2)
      // [2, 3, 6, 7]     (row 3)
      //
      // Plaintext: [1, 13, 20, 12]
      // 1  -> (0, 0)
      // 13 -> (0, 1)
      // 20 -> (0, 2)
      // 12 -> (0, 3)
      // Rows: [0, 0, 0, 0]
      // Cols: [0, 1, 2, 3]
      // Stream: [0, 0, 0, 0, 0, 1, 2, 3]
      // Pairs:
      // (0, 0) -> 1
      // (0, 0) -> 1
      // (0, 1) -> 13
      // (2, 3) -> 8
      // Ciphertext: [1, 1, 13, 8]
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12]);
      expect(ciphertext).toEqual([1, 1, 13, 8]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([1, 13, 20, 12]);
    });

    it("should correctly partition and transform multiple blocks with remaining tail", () => {
      // Plaintext: [1, 13, 20, 12, 11, 4] with period = 4
      // Block 1 (len 4): [1, 13, 20, 12] -> [1, 1, 13, 8]
      // Block 2 (len 2): [11, 4]
      // 11 -> (1, 0)
      // 4  -> (1, 1)
      // Rows: [1, 1], Cols: [0, 1]
      // Stream: [1, 1, 0, 1]
      // Pairs: (1, 1) -> 4, (0, 1) -> 13
      // Block 2 Ciphertext: [4, 13]
      // Total Ciphertext: [1, 1, 13, 8, 4, 13]
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
      expect(ciphertext).toEqual([1, 1, 13, 8, 4, 13]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([1, 13, 20, 12, 11, 4]);
    });

    it("should provide projectCharacter and invertCoordinate methods", () => {
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);

      expect(cipher.projectCharacter(1)).toEqual([0, 0]);
      expect(cipher.projectCharacter(13)).toEqual([0, 1]);
      expect(cipher.projectCharacter(8)).toEqual([2, 3]);

      expect(cipher.invertCoordinate(0, 0)).toBe(1);
      expect(cipher.invertCoordinate(0, 1)).toBe(13);
      expect(cipher.invertCoordinate(2, 3)).toBe(8);
    });

    it("should provide hasCharacter and hasCoordinate query methods", () => {
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);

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
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);
      const ciphertext = cipher.encrypt([1, 13, 20, 12]); // [1, 1, 13, 8]

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([1, 1, 13, 8]);

      const spread = [...ciphertext];
      expect(spread).toEqual([1, 1, 13, 8]);
    });

    it("should support .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);
      const ciphertext = cipher.encrypt([1, 13, 20, 12]); // [1, 1, 13, 8]

      expect(ciphertext.at(0)).toBe(1);
      expect(ciphertext.at(1)).toBe(1);
      expect(ciphertext.at(-1)).toBe(8);
      expect(ciphertext.at(-2)).toBe(13);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should support native iteration over cipher instance grid rows", () => {
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);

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
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);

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
      const cipher = new FractionatedCoordinateSplit2D(sample4x4Grid, 4);

      const transformed = cipher
        .transform([1, 13, 20, 12])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([1, 1, 13, 8]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive string representation from toString()", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const str = cipher.toString();
      expect(str).toContain("FractionatedCoordinateSplit2D");
      expect(str).toContain("period=4");
      expect(str).toContain("rows=4");
      expect(str).toContain("cols=4");
      expect(str).toContain("modulus=22");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const json = cipher.toJSON();
      expect(json["period"]).toBe(4);
      expect(json["rows"]).toBe(4);
      expect(json["cols"]).toBe(4);
      expect(json["modulus"]).toBe(22);
      expect(json["grid"]).toEqual(sample4x4Grid);
    });

    it("should format multi-line aligned ASCII table from toDebugTable()", () => {
      const cipher = new FractionatedCoordinateSplit2D({
        grid: sample4x4Grid,
        period: 4,
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("FractionatedCoordinateSplit2D");
      expect(table).toContain("Row \\ Col");
      expect(table.split("\n").length).toBeGreaterThan(4);
    });
  });
});
