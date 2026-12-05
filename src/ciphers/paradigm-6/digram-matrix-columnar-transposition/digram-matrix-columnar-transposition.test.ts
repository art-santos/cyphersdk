import { describe, it, expect } from "bun:test";
import { DigramMatrixColumnarTransposition } from "./digram-matrix-columnar-transposition.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("DigramMatrixColumnarTransposition (ADFGVX Cipher Quad)", () => {
  // Canonical 6x6 coordinate grid for ADFGVX (36 symbols)
  const sample6x6Grid: readonly (readonly number[])[] = [
    [0, 1, 2, 3, 4, 5],
    [6, 7, 8, 9, 10, 11],
    [12, 13, 14, 15, 16, 17],
    [18, 19, 20, 21, 22, 23],
    [24, 25, 26, 27, 28, 29],
    [30, 31, 32, 33, 34, 35],
  ];

  // Canonical ADFGVX headers: A=0, D=3, F=5, G=6, V=21, X=23
  const sample6Headers: readonly number[] = [0, 3, 5, 6, 21, 23];

  // Transposition key of width 4: [3, 1, 4, 2]
  const sampleKeyWidth4: readonly number[] = [3, 1, 4, 2];

  // Canonical 5x5 grid for ADFGX (25 symbols)
  const sample5x5Grid: readonly (readonly number[])[] = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
  ];

  const sample5Headers: readonly number[] = [0, 1, 2, 3, 4];
  const sampleKeyWidth3: readonly number[] = [2, 0, 1];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
        rows: 6,
        cols: 6,
        modulus: 22,
      });

      expect(cipher.rows).toBe(6);
      expect(cipher.cols).toBe(6);
      expect(cipher.modulus).toBe(22);
      expect(cipher.headers).toEqual(sample6Headers);
      expect(cipher.transpositionKey).toEqual(sampleKeyWidth4);
      expect(cipher.grid).toEqual(sample6x6Grid);
      expect(cipher.config.grid).toEqual(sample6x6Grid);
      expect(cipher.config.headers).toEqual(sample6Headers);
      expect(cipher.config.transpositionKey).toEqual(sampleKeyWidth4);
    });

    it("should instantiate via static factory create() method with config", () => {
      const cipher = DigramMatrixColumnarTransposition.create({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      expect(cipher.rows).toBe(6);
      expect(cipher.cols).toBe(6);
      expect(cipher.modulus).toBe(22);
      expect(cipher.headers).toEqual(sample6Headers);
      expect(cipher.transpositionKey).toEqual(sampleKeyWidth4);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new DigramMatrixColumnarTransposition(
        sample6x6Grid,
        sample6Headers,
        sampleKeyWidth4
      );

      expect(cipher.rows).toBe(6);
      expect(cipher.cols).toBe(6);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = DigramMatrixColumnarTransposition.create(
        sample6x6Grid,
        sample6Headers,
        sampleKeyWidth4,
        6,
        6,
        22
      );

      expect(cipher.rows).toBe(6);
      expect(cipher.cols).toBe(6);
      expect(cipher.modulus).toBe(22);
    });

    it("should throw MatrixDimensionError on empty grid", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: [],
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged grid (unequal row lengths)", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: [
            [1, 2, 3],
            [4, 5],
          ],
          headers: [0, 1, 2],
          transpositionKey: [1, 0],
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared rows do not match actual grid rows", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          rows: 5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared cols do not match actual grid cols", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          cols: 5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on negative or non-integer row/col dimensions", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          rows: -1,
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          cols: 3.5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError if headers length is less than grid rows or cols", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: [0, 1, 2], // Only 3 headers for 6x6 grid
          transpositionKey: sampleKeyWidth4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError on empty headers array", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: [],
          transpositionKey: sampleKeyWidth4,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError on duplicate headers", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: [0, 1, 2, 3, 4, 0], // duplicate 0
          transpositionKey: sampleKeyWidth4,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw VectorDimensionMismatchError on empty transposition key", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: [],
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError when modulus < 2 or non-integer", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          modulus: -5,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: sampleKeyWidth4,
          modulus: 2.5,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when grid cells contain non-integer or non-finite values", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: [
            [0, 1],
            [2, NaN],
          ],
          headers: [0, 1],
          transpositionKey: [1, 0],
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when headers contain non-integer or non-finite values", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: [0, 1, 2, 3, 4, Infinity],
          transpositionKey: sampleKeyWidth4,
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when transpositionKey contains non-integer or non-finite values", () => {
      expect(() => {
        new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: [1, 2.7, 3],
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P on representative vectors", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const vectors = [
        [1, 13, 20, 12, 11, 4],
        [0, 5, 10, 15, 20, 25, 30, 35],
        [7, 14, 21, 28, 35],
        [18, 19, 20],
        [2],
      ];

      for (const vec of vectors) {
        const encrypted = cipher.encrypt(vec);
        const decrypted = cipher.decrypt(encrypted);
        expect(decrypted).toEqual(vec);
      }
    });

    it("should satisfy roundtrip identity across different key widths and prime lengths", () => {
      const keys = [
        [1],
        [2, 0],
        [3, 1, 4, 0, 2],
        [7, 3, 5, 1, 9, 2, 8, 4, 6],
      ];

      for (const key of keys) {
        const cipher = new DigramMatrixColumnarTransposition({
          grid: sample6x6Grid,
          headers: sample6Headers,
          transpositionKey: key,
        });

        // Prime length vectors
        const primeVector = [2, 3, 5, 7, 11, 13, 17];
        const encrypted = cipher.encrypt(primeVector);
        const decrypted = cipher.decrypt(encrypted);
        expect(decrypted).toEqual(primeVector);
      }
    });

    it("should satisfy roundtrip identity with keys containing duplicate values via stable sorting", () => {
      const duplicateKey = [3, 1, 3, 2];
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: duplicateKey,
      });

      const message = [1, 13, 20, 12, 11, 4, 18, 9];
      const encrypted = cipher.encrypt(message);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toEqual(message);
    });

    it("should satisfy roundtrip identity on 5x5 ADFGX configuration", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample5x5Grid,
        headers: sample5Headers,
        transpositionKey: sampleKeyWidth3,
      });

      const message = [11, 4, 14, 0, 24, 8];
      const encrypted = cipher.encrypt(message);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toEqual(message);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure safeMod normalizes negative residues to non-negative range", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
        modulus: 22,
      });

      expect(cipher.safeMod(0)).toBe(0);
      expect(cipher.safeMod(21)).toBe(21);
      expect(cipher.safeMod(22)).toBe(0);
      expect(cipher.safeMod(23)).toBe(1);
      expect(cipher.safeMod(-1)).toBe(21);
      expect(cipher.safeMod(-22)).toBe(0);
      expect(cipher.safeMod(-23)).toBe(21);
    });

    it("should support static safeMod method", () => {
      expect(DigramMatrixColumnarTransposition.safeMod(-1, 22)).toBe(21);
      expect(DigramMatrixColumnarTransposition.safeMod(-5, 10)).toBe(5);
      expect(DigramMatrixColumnarTransposition.safeMod(15, 7)).toBe(1);
    });

    it("should transparently normalize negative plaintext residues mapped in grid", () => {
      // Grid contains residues 0..21 in top 4 rows
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
        modulus: 22,
      });

      // -1 normalizes to 21 (row 3, col 3)
      const encrypted = cipher.encrypt([-1]);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toEqual([21]);
    });

    it("should ensure all ciphertext elements are members of the headers set", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12, 11, 4]);
      const headerSet = new Set(sample6Headers);

      for (const val of ciphertext) {
        expect(headerSet.has(val)).toBe(true);
      }
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone and freeze configuration arrays on construction", () => {
      const mutableGrid = [
        [0, 1, 2, 3, 4, 5],
        [6, 7, 8, 9, 10, 11],
        [12, 13, 14, 15, 16, 17],
        [18, 19, 20, 21, 22, 23],
        [24, 25, 26, 27, 28, 29],
        [30, 31, 32, 33, 34, 35],
      ];
      const mutableHeaders = [0, 3, 5, 6, 21, 23];
      const mutableKey = [3, 1, 4, 2];

      const cipher = new DigramMatrixColumnarTransposition({
        grid: mutableGrid,
        headers: mutableHeaders,
        transpositionKey: mutableKey,
      });

      // Mutate original arrays after construction
      mutableGrid[0]![0] = 999;
      mutableHeaders[0] = 999;
      mutableKey[0] = 999;

      // Assert cipher state remains untouched
      expect(cipher.grid[0]![0]).toBe(0);
      expect(cipher.headers[0]).toBe(0);
      expect(cipher.transpositionKey[0]).toBe(3);

      // Assert internal properties are frozen
      expect(Object.isFrozen(cipher.grid)).toBe(true);
      expect(Object.isFrozen(cipher.grid[0])).toBe(true);
      expect(Object.isFrozen(cipher.headers)).toBe(true);
      expect(Object.isFrozen(cipher.transpositionKey)).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should return frozen arrays from encrypt, decrypt, and transform without mutating inputs", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const input = [1, 13, 20, 12];
      const inputCopy = [...input];

      const ciphertext = cipher.encrypt(input);
      expect(input).toEqual(inputCopy);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const cipherCopy = [...ciphertext];
      const decrypted = cipher.decrypt(ciphertext);
      expect(ciphertext).toEqual(cipherCopy);
      expect(Object.isFrozen(decrypted)).toBe(true);

      const transformed = cipher.transform(input);
      expect(input).toEqual(inputCopy);
      expect(Object.isFrozen(transformed)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should return frozen empty array when encrypting empty input", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return frozen empty array when decrypting empty input", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should handle single-character vector correctly enciphering and deciphering", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const singleChar = [11]; // Row 1, Col 5 -> headers [3, 23]
      const ciphertext = cipher.encrypt(singleChar);
      expect(ciphertext.length).toBe(2);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(singleChar);
    });

    it("should throw VectorDimensionMismatchError when decrypting odd-length ciphertext sequence", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      expect(() => {
        cipher.decrypt([0, 3, 5]); // Length 3 is odd
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when encrypting a scalar not present in grid", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      expect(() => {
        cipher.encrypt([999]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting a ciphertext containing invalid header symbol", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      expect(() => {
        cipher.decrypt([0, 999]); // 999 is not in sample6Headers
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact hand-computed 6x6 ADFGVX transformation", () => {
      // Step-by-step verification of formula:
      // p_i -> (H_{r_i}, H_{c_i}) -> ColumnarTransposition(Digrams, k)
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      // Plaintext: [1, 13, 20, 12]
      // 1  is at [0, 1] -> headers [0, 3]
      // 13 is at [2, 1] -> headers [5, 3]
      // 20 is at [3, 2] -> headers [6, 5]
      // 12 is at [2, 0] -> headers [5, 0]
      // Linearized digrams D = [0, 3, 5, 3, 6, 5, 5, 0]
      // Transposition grid of width 4:
      //   Col 0: [0, 6] (key 3)
      //   Col 1: [3, 5] (key 1)
      //   Col 2: [5, 5] (key 4)
      //   Col 3: [3, 0] (key 2)
      // Columns read out in sorted key order: Col 1, Col 3, Col 0, Col 2
      // Expected ciphertext: [3, 5, 3, 0, 0, 6, 5, 5]
      const plaintext = [1, 13, 20, 12];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([3, 5, 3, 0, 0, 6, 5, 5]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should match exact hand-computed 5x5 ADFGX irregular transposition", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample5x5Grid,
        headers: sample5Headers,
        transpositionKey: sampleKeyWidth3,
      });

      // Plaintext: [11, 4]
      // 11 is at [2, 1] -> headers [2, 1]
      // 4  is at [0, 4] -> headers [0, 4]
      // Digrams D = [2, 1, 0, 4]
      // Transposition grid width 3 (key: [2, 0, 1]):
      //   Row 0: [2, 1, 0]
      //   Row 1: [4]
      // Column lengths: Col 0 has 2, Col 1 has 1, Col 2 has 1
      // Columns in key order: Col 1 (key 0), Col 2 (key 1), Col 0 (key 2)
      // Col 1: [1]
      // Col 2: [0]
      // Col 0: [2, 4]
      // Expected ciphertext: [1, 0, 2, 4]
      const plaintext = [11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([1, 0, 2, 4]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should provide projectCharacter and invertHeaders helper methods", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      // 13 is at [2, 1] -> row header sample6Headers[2] = 5, col header sample6Headers[1] = 3
      const headers = cipher.projectCharacter(13);
      expect(headers).toEqual([5, 3]);

      const recovered = cipher.invertHeaders(5, 3);
      expect(recovered).toBe(13);
    });

    it("should provide hasCharacter and hasHeader query methods", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      expect(cipher.hasCharacter(0)).toBe(true);
      expect(cipher.hasCharacter(35)).toBe(true);
      expect(cipher.hasCharacter(100)).toBe(false);

      expect(cipher.hasHeader(0)).toBe(true);
      expect(cipher.hasHeader(23)).toBe(true);
      expect(cipher.hasHeader(1)).toBe(false);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of loop and spread syntax", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12]);
      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([3, 5, 3, 0, 0, 6, 5, 5]);

      const spread = [...ciphertext];
      expect(spread).toEqual([3, 5, 3, 0, 0, 6, 5, 5]);
    });

    it("should support .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const ciphertext = cipher.encrypt([1, 13, 20, 12]); // [3, 5, 3, 0, 0, 6, 5, 5]

      expect(ciphertext.at(0)).toBe(3);
      expect(ciphertext.at(1)).toBe(5);
      expect(ciphertext.at(-1)).toBe(5);
      expect(ciphertext.at(-2)).toBe(5);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should support native iteration over cipher instance grid rows", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const rows: (readonly number[])[] = [];
      for (const row of cipher) {
        rows.push(row);
      }

      expect(rows.length).toBe(6);
      expect(rows[0]).toEqual(sample6x6Grid[0]!);
      expect(rows[5]).toEqual(sample6x6Grid[5]!);

      const spreadRows = [...cipher];
      expect(spreadRows.length).toBe(6);
      expect(spreadRows).toEqual([...sample6x6Grid]);
    });

    it("should support cipher.at() lookups for rows and individual cells with negative indices", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      // Row lookup
      expect(cipher.at(0)).toEqual(sample6x6Grid[0]);
      expect(cipher.at(-1)).toEqual(sample6x6Grid[5]);
      expect(cipher.at(10)).toBeUndefined();

      // Cell lookup (row, col)
      expect(cipher.at(0, 0)).toBe(0);
      expect(cipher.at(0, 5)).toBe(5);
      expect(cipher.at(-1, -1)).toBe(35);
      expect(cipher.at(-1, 0)).toBe(30);
      expect(cipher.at(0, 10)).toBeUndefined();
      expect(cipher.at(10, 0)).toBeUndefined();
    });

    it("should support fluent chaining via transform and functional pipeline", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const transformed = cipher
        .transform([1, 13, 20, 12])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed.length).toBe(8);
      for (const val of transformed) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should format clean summary string via toString()", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
        modulus: 22,
      });

      expect(cipher.toString()).toBe(
        "DigramMatrixColumnarTransposition(rows=6, cols=6, modulus=22, keyWidth=4)"
      );
    });

    it("should output valid serialized state record via toJSON()", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json.rows).toBe(6);
      expect(json.cols).toBe(6);
      expect(json.modulus).toBe(22);
      expect(json.headers).toEqual([...sample6Headers]);
      expect(json.transpositionKey).toEqual([...sampleKeyWidth4]);
      expect(json.grid).toEqual(sample6x6Grid.map((r) => [...r]));
    });

    it("should generate diagnostic ASCII table via toDebugTable()", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
        modulus: 22,
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table.includes("DigramMatrixColumnarTransposition")).toBe(true);
      expect(table.includes("Headers")).toBe(true);
      expect(table.includes("Transposition Key")).toBe(true);
    });

    it("should provide detailed result wrappers via encryptDetailed and decryptDetailed", () => {
      const cipher = new DigramMatrixColumnarTransposition({
        grid: sample6x6Grid,
        headers: sample6Headers,
        transpositionKey: sampleKeyWidth4,
      });

      const encResult = cipher.encryptDetailed([1, 13, 20, 12]);
      expect(encResult.ciphertext).toEqual([3, 5, 3, 0, 0, 6, 5, 5]);
      expect(Object.isFrozen(encResult)).toBe(true);
      expect(Object.isFrozen(encResult.ciphertext)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual([1, 13, 20, 12]);
      expect(Object.isFrozen(decResult)).toBe(true);
      expect(Object.isFrozen(decResult.plaintext)).toBe(true);
    });
  });
});
