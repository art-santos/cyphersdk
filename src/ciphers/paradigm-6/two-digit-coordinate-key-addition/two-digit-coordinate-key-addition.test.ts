import { describe, it, expect } from "bun:test";
import { TwoDigitCoordinateKeyAddition } from "./two-digit-coordinate-key-addition.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("TwoDigitCoordinateKeyAddition (Nihilist Cipher Quad)", () => {
  // Canonical 4x4 coordinate grid using values from Ring Z/22Z
  const sample4x4Grid: readonly (readonly number[])[] = [
    [1, 13, 20, 12],
    [11, 4, 14, 9],
    [0, 21, 5, 8],
    [2, 3, 6, 7],
  ];

  // Canonical 5x5 grid (25 cells)
  const sample5x5Grid: readonly (readonly number[])[] = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
  ];

  // Canonical 4x4 grid matching public-seams verification
  // where coord 24 (1-based: row 2, col 4 -> index (1, 3)) + coord 35 (1-based: row 3, col 5) = 59
  const seam5x5Grid: readonly (readonly number[])[] = [
    [10, 11, 12, 13, 14],
    [15, 16, 17, 24, 19], // row 2 (1-based), col 4 (1-based) is 24
    [20, 21, 22, 23, 35], // row 3 (1-based), col 5 (1-based) is 35
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
  ];

  const sampleKey: readonly number[] = [1, 13, 20];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
      expect(cipher.oneBased).toBe(true);
      expect(cipher.grid).toEqual(sample4x4Grid);
      expect(cipher.key).toEqual(sampleKey);
      expect(cipher.config.rows).toBe(4);
      expect(cipher.config.cols).toBe(4);
      expect(cipher.config.key).toEqual(sampleKey);
    });

    it("should instantiate via static factory create() method", () => {
      const cipher = TwoDigitCoordinateKeyAddition.create({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
      expect(cipher.key).toEqual(sampleKey);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new TwoDigitCoordinateKeyAddition(sample4x4Grid, sampleKey, 4, 4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.key).toEqual(sampleKey);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = TwoDigitCoordinateKeyAddition.create(sample4x4Grid, sampleKey, 4, 4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.key).toEqual(sampleKey);
    });

    it("should infer rows and cols when omitted in positional construction", () => {
      const cipher = new TwoDigitCoordinateKeyAddition(sample4x4Grid, sampleKey);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.key).toEqual(sampleKey);
    });

    it("should throw MatrixDimensionError on empty grid", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: [],
          key: sampleKey,
          rows: 0,
          cols: 0,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged grid (unequal row lengths)", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: [
            [1, 2, 3],
            [4, 5],
          ],
          key: [1, 2],
          rows: 2,
          cols: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared rows do not match actual grid rows", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: sampleKey,
          rows: 3,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared cols do not match actual grid cols", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: sampleKey,
          rows: 4,
          cols: 5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on negative or non-integer row/col dimensions", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: sampleKey,
          rows: -4,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: sampleKey,
          rows: 4.5,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError on empty key", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: [],
          rows: 4,
          cols: 4,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError on modulus < 2", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: sampleKey,
          rows: 4,
          cols: 4,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when grid contains invalid non-integer cell values", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: [
            [1, 2.5],
            [3, 4],
          ],
          key: [1, 2],
          rows: 2,
          cols: 2,
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when key contains unmapped character not in grid", () => {
      expect(() => {
        new TwoDigitCoordinateKeyAddition({
          grid: sample4x4Grid,
          key: [18], // 18 is neither in sample4x4Grid (contains 0..9, 11..14, 20..21) nor a valid 4x4 coordinate (col=8)
          rows: 4,
          cols: 4,
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Z/22Z", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip across entire alphabet grid elements", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample5x5Grid,
        key: [0, 5, 10, 15, 20],
        rows: 5,
        cols: 5,
      });

      const allElements = sample5x5Grid.flat();
      const ciphertext = cipher.encrypt(allElements);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allElements);
    });

    it("should roundtrip with key shorter than plaintext (repeating key schedule)", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: [1, 13], // length 2
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21, 5]; // length 11
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip with key longer than plaintext", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: [1, 13, 20, 12, 11, 4, 14], // length 7
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20]; // length 3
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip using encryptDetailed and decryptDetailed contracts", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });

    it("should roundtrip with zero-based coordinate configuration (oneBased: false)", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
        oneBased: false,
      });

      const plaintext = [1, 13, 20, 12];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert all decrypted elements fall within the valid alphabet domain", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21, 5, 8, 2, 3, 6, 7];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      for (const val of decrypted) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should normalize negative values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(TwoDigitCoordinateKeyAddition.safeMod(-1, 22)).toBe(21);
      expect(TwoDigitCoordinateKeyAddition.safeMod(-7, 22)).toBe(15);
    });

    it("should normalize negative input characters via safe Hebrew modulo reduction", () => {
      // 21 in sample4x4Grid is at row 2, col 1
      // -1 mod 22 === 21
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const ciphertextFromNegative = cipher.encrypt([-1]);
      const ciphertextFromResidue = cipher.encrypt([21]);

      expect(ciphertextFromNegative).toEqual(ciphertextFromResidue);

      const decrypted = cipher.decrypt(ciphertextFromNegative);
      expect(decrypted).toEqual([21]);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone input grid so external mutation does not affect cipher", () => {
      const mutableRow: number[] = [1, 13, 20, 12];
      const mutableGrid: number[][] = [
        mutableRow,
        [11, 4, 14, 9],
        [0, 21, 5, 8],
        [2, 3, 6, 7],
      ];

      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: mutableGrid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      mutableRow[0] = 999;
      expect(cipher.grid[0]?.[0]).toBe(1);
    });

    it("should defensively clone input key so external mutation does not affect cipher", () => {
      const mutableKey: number[] = [1, 13, 20];
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: mutableKey,
        rows: 4,
        cols: 4,
      });

      mutableKey[0] = 999;
      expect(cipher.key[0]).toBe(1);
    });

    it("should return frozen arrays from encrypt and decrypt", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(cipher.grid)).toBe(true);
      expect(Object.isFrozen(cipher.key)).toBe(true);
    });

    it("should not mutate the input array passed to encrypt or decrypt", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const originalPlaintext = [1, 13, 20];
      const plaintextCopy = [...originalPlaintext];
      const ciphertext = cipher.encrypt(plaintextCopy);

      expect(plaintextCopy).toEqual([...originalPlaintext]);

      const ciphertextCopy = [...ciphertext];
      cipher.decrypt(ciphertextCopy);

      expect(ciphertextCopy).toEqual([...ciphertext]);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return empty array when encrypting empty vector", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const ciphertext = cipher.encrypt([]);
      expect(ciphertext).toEqual([]);
      expect(Object.isFrozen(ciphertext)).toBe(true);
    });

    it("should return empty array when decrypting empty vector", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const decrypted = cipher.decrypt([]);
      expect(decrypted).toEqual([]);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should return empty array when transforming empty vector", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const transformed = cipher.transform([]);
      expect(transformed).toEqual([]);
    });

    it("should correctly handle single character vector", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: [1],
        rows: 4,
        cols: 4,
      });

      const single = [20];
      const ciphertext = cipher.encrypt(single);
      expect(ciphertext.length).toBe(1);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(single);
    });

    it("should work on rectangular non-square grids (e.g. 3x4)", () => {
      const rectGrid: readonly (readonly number[])[] = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
      ];
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: rectGrid,
        key: [1, 5],
        rows: 3,
        cols: 4,
      });

      const plaintext = [3, 7, 11];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should throw UnmappedNumberError on invalid ciphertext in decrypt", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: [1], // 1 is at row 0, col 0 -> 1-based coord: 11
        rows: 4,
        cols: 4,
      });

      // If ciphertext is 999, 999 - 11 = 988, row coord = 98, col coord = 8 (out of 4x4 bounds)
      expect(() => {
        cipher.decrypt([999]);
      }).toThrow(UnmappedNumberError);

      // If ciphertext is non-finite or non-integer
      expect(() => {
        cipher.decrypt([22.5]);
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should verify exact mathematical specification C_i = (10 * r_p + c_p) + (10 * r_k + c_k)", () => {
      // sample4x4Grid:
      // Row 0: [1, 13, 20, 12] -> (1,1)=11, (1,2)=12, (1,3)=13, (1,4)=14
      // Row 1: [11, 4, 14, 9]  -> (2,1)=21, (2,2)=22, (2,3)=23, (2,4)=24
      // Row 2: [0, 21, 5, 8]   -> (3,1)=31, (3,2)=32, (3,3)=33, (3,4)=34
      // Row 3: [2, 3, 6, 7]    -> (4,1)=41, (4,2)=42, (4,3)=43, (4,4)=44
      //
      // Plaintext: [1, 13, 20] -> coords: [11, 12, 13]
      // Key:       [11, 4, 14] -> coords: [21, 22, 23]
      // Expected sums: [11+21, 12+22, 13+23] = [32, 34, 36]
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: [11, 4, 14],
        rows: 4,
        cols: 4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20]);
      expect(ciphertext).toEqual([32, 34, 36]);
    });

    it("should verify coordinate sum 24 + 35 === 59 matching public seams verification", () => {
      // In seam5x5Grid:
      // Cell 24 is at row index 1, col index 3 -> 1-based coordinate: 24 (row 2, col 4)
      // Cell 35 is at row index 2, col index 4 -> 1-based coordinate: 35 (row 3, col 5)
      // Ciphertext sum = 24 + 35 = 59
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: seam5x5Grid,
        key: [35],
        rows: 5,
        cols: 5,
      });

      const ciphertext = cipher.encrypt([24]);
      expect(ciphertext).toEqual([59]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([24]);
    });

    it("should verify pre-encoded two-digit key coordinates [35] directly", () => {
      // seam5x5Grid has 24 at (1, 3) -> 1-based coord 24
      // key can be passed as coordinate 35 directly
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: seam5x5Grid,
        key: [35],
        rows: 5,
        cols: 5,
      });

      expect(cipher.encrypt([24])).toEqual([59]);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow native for...of loops and spread syntax on ciphertext", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20]);
      const elements: number[] = [];
      for (const val of ciphertext) {
        elements.push(val);
      }
      expect(elements).toEqual([...ciphertext]);
    });

    it("should support .at(index) on ciphertext with positive and negative indices", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20]);
      expect(ciphertext.at(0)).toBe(ciphertext[0]);
      expect(ciphertext.at(-1)).toBe(ciphertext[2]);
    });

    it("should make cipher instance iterable over grid rows", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const rows: (readonly number[])[] = [];
      for (const row of cipher) {
        rows.push(row);
      }
      expect(rows).toEqual(sample4x4Grid as number[][]);
    });

    it("should support cipher.at(row) and cipher.at(row, col) with negative indices", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      expect(cipher.at(0)).toEqual(sample4x4Grid[0]);
      expect(cipher.at(-1)).toEqual(sample4x4Grid[3]);
      expect(cipher.at(0, 0)).toBe(1);
      expect(cipher.at(-1, -1)).toBe(7);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(0, 10)).toBeUndefined();
    });

    it("should support fluent chaining via transform().map()", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20];
      const mapped = cipher
        .transform(plaintext)
        .map((v) => ((v % 22) + 22) % 22);

      expect(mapped.length).toBe(3);
      for (const val of mapped) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should produce descriptive toString() summary", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      const str = cipher.toString();
      expect(str).toContain("TwoDigitCoordinateKeyAddition");
      expect(str).toContain("4x4");
      expect(str).toContain("modulus=22");
    });

    it("should produce serialized JSON state via toJSON()", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json.rows).toBe(4);
      expect(json.cols).toBe(4);
      expect(json.modulus).toBe(22);
      expect(json.oneBased).toBe(true);
      expect(json.grid).toEqual(sample4x4Grid);
      expect(json.key).toEqual(sampleKey);
    });

    it("should generate diagnostic ASCII debug table via toDebugTable()", () => {
      const cipher = new TwoDigitCoordinateKeyAddition({
        grid: sample4x4Grid,
        key: sampleKey,
        rows: 4,
        cols: 4,
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table.length).toBeGreaterThan(0);
      expect(table).toContain("|");
    });
  });
});
