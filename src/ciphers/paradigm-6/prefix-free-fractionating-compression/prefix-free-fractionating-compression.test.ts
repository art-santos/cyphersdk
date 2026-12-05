import { describe, it, expect } from "bun:test";
import { PrefixFreeFractionatingCompression } from "./prefix-free-fractionating-compression.ts";
import type { StraddlingCheckerboardDefinition } from "./prefix-free-fractionating-compression.types.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("PrefixFreeFractionatingCompression (Straddling Checkerboard Quad)", () => {
  // Canonical 10-column Straddling Checkerboard
  // Row 0 has 8 frequent symbols + 2 blank escape positions at columns 2 and 6
  // Row 1 (escaped by 2) has 10 symbols
  // Row 2 (escaped by 6) has 10 symbols
  // Total 28 distinct symbols: 0..27 (covering Hebrew 0..21 + 6 extra symbols)
  const sampleBoard: StraddlingCheckerboardDefinition = {
    row0: [0, 1, null, 3, 4, 5, null, 7, 8, 9],
    escapeIndices: [2, 6],
    row1: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
    row2: [20, 21, 22, 23, 24, 25, 26, 27, 2, 6], // wait, symbols 2 and 6 appear in row2?
  };
  // To avoid duplicate symbols, let's make all symbols distinct:
  // 0..27 distinct symbols:
  // Row 0: 0, 1, (null), 2, 3, 4, (null), 5, 6, 7  (8 symbols)
  // Row 1: 8, 9, 10, 11, 12, 13, 14, 15, 16, 17 (10 symbols)
  // Row 2: 18, 19, 20, 21, 22, 23, 24, 25, 26, 27 (10 symbols)
  const canonicalBoard: StraddlingCheckerboardDefinition = {
    row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
    escapeIndices: [2, 6],
    row1: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    row2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
  };

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      expect(cipher.board).toBeDefined();
      expect(cipher.board.row0).toEqual(canonicalBoard.row0);
      expect(cipher.board.row1).toEqual(canonicalBoard.row1);
      expect(cipher.board.row2).toEqual(canonicalBoard.row2);
      expect(cipher.escapeIndices).toEqual([2, 6]);
      expect(cipher.modulus).toBe(22);
      expect(cipher.config.board).toBeDefined();
    });

    it("should instantiate with custom modulus", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
        modulus: 28,
      });

      expect(cipher.modulus).toBe(28);
    });

    it("should instantiate via static factory create() method with config object", () => {
      const cipher = PrefixFreeFractionatingCompression.create({
        board: canonicalBoard,
      });

      expect(cipher.modulus).toBe(22);
      expect(cipher.escapeIndices).toEqual([2, 6]);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new PrefixFreeFractionatingCompression(canonicalBoard, 22);
      expect(cipher.escapeIndices).toEqual([2, 6]);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = PrefixFreeFractionatingCompression.create(canonicalBoard, 28);
      expect(cipher.escapeIndices).toEqual([2, 6]);
      expect(cipher.modulus).toBe(28);
    });

    it("should throw MatrixDimensionError on empty row0 or invalid board structure", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: [],
            escapeIndices: [0, 1],
            row1: [],
            row2: [],
          },
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged rows (row1 or row2 length != row0 length)", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
            escapeIndices: [2, 6],
            row1: [8, 9, 10], // too short
            row2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
          },
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: [0, 1, null, 2, 3, 4, null, 5, 6, 7],
            escapeIndices: [2, 6],
            row1: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
            row2: [18, 19], // too short
          },
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError when escapeIndices does not have length 2", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: canonicalBoard.row0,
            escapeIndices: [2] as unknown as readonly [number, number],
            row1: canonicalBoard.row1,
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw MatrixDimensionError when escape indices are identical", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: [0, 1, null, 2, 3, 4, 5, 6, 7, 8],
            escapeIndices: [2, 2],
            row1: canonicalBoard.row1,
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when escape indices are out of bounds for row0", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: canonicalBoard.row0,
            escapeIndices: [2, 99],
            row1: canonicalBoard.row1,
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when row0 escape positions are not null", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: [0, 1, 99, 2, 3, 4, null, 5, 6, 7], // index 2 is not null
            escapeIndices: [2, 6],
            row1: canonicalBoard.row1,
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when non-escape positions in row0 are null", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: [null, 1, null, 2, 3, 4, null, 5, 6, 7], // 3 nulls instead of 2
            escapeIndices: [2, 6],
            row1: canonicalBoard.row1,
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError on modulus < 2 or non-integer", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: canonicalBoard,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: canonicalBoard,
          modulus: -5,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: canonicalBoard,
          modulus: 22.5,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError on non-integer symbols in board", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: canonicalBoard.row0,
            escapeIndices: [2, 6],
            row1: [8, 9.5, 10, 11, 12, 13, 14, 15, 16, 17],
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(UnmappedNumberError);
    });

    it("should throw MatrixDimensionError when board contains duplicate character symbols", () => {
      expect(() => {
        new PrefixFreeFractionatingCompression({
          board: {
            row0: canonicalBoard.row0,
            escapeIndices: [2, 6],
            row1: [8, 8, 10, 11, 12, 13, 14, 15, 16, 17], // duplicate 8
            row2: canonicalBoard.row2,
          },
        });
      }).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy algebraic identity decrypt(encrypt(P)) === P for representative vectors in Z/22Z", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Sample Hebrew text letters in Z/22Z
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip across entire board character set", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
        modulus: 28,
      });

      // All 28 symbols in board
      const allSymbols = [
        0, 1, 2, 3, 4, 5, 6, 7, // row0
        8, 9, 10, 11, 12, 13, 14, 15, 16, 17, // row1
        18, 19, 20, 21, 22, 23, 24, 25, 26, 27, // row2
      ];

      const ciphertext = cipher.encrypt(allSymbols);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(allSymbols);
    });

    it("should roundtrip with repeated identical symbols", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const plaintext = [13, 13, 13, 1, 1, 20, 20];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toEqual(plaintext);
    });

    it("should roundtrip using encryptDetailed and decryptDetailed contracts", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const plaintext = [0, 10, 20];
      const encResult = cipher.encryptDetailed(plaintext);
      expect(encResult.ciphertext).toBeDefined();

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert all transformed ciphertext elements fall within [0..21]", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 0, 21, 5, 8, 2, 3, 6, 7];
      const ciphertext = cipher.encrypt(plaintext);

      for (const digit of ciphertext) {
        expect(digit).toBeGreaterThanOrEqual(0);
        expect(digit).toBeLessThan(22);
      }
    });

    it("should normalize negative values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
        modulus: 22,
      });

      expect(cipher.safeMod(-1, 22)).toBe(21);
      expect(cipher.safeMod(-23, 22)).toBe(21);
      expect(cipher.safeMod(-44, 22)).toBe(0);
      expect(cipher.safeMod(22, 22)).toBe(0);
      expect(cipher.safeMod(25, 22)).toBe(3);

      expect(PrefixFreeFractionatingCompression.safeMod(-1, 22)).toBe(21);
      expect(PrefixFreeFractionatingCompression.safeMod(-7, 22)).toBe(15);
    });

    it("should normalize negative input characters via safe Hebrew modulo reduction in encrypt", () => {
      // In canonicalBoard:
      // Symbol 21 is in Row 2 at index 3 (21 is at column 3, escape index 6 -> [6, 3])
      // -1 mod 22 === 21
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
        modulus: 22,
      });

      const ciphertext = cipher.encrypt([-1]);
      expect(ciphertext).toEqual([6, 3]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([21]);
    });

    it("should maintain ring bounds across operations when shifting", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
        modulus: 22,
      });

      // Shift plaintext by offset and normalize in Z/22Z
      const shifted = [-2, 1].map((v) => cipher.safeMod(v, 22));
      expect(shifted).toEqual([20, 1]);

      const ciphertext = cipher.encrypt(shifted);
      for (const digit of ciphertext) {
        expect(digit).toBeGreaterThanOrEqual(0);
        expect(digit).toBeLessThan(22);
      }

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([20, 1]);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively copy board arrays so caller mutations do not alter cipher state", () => {
      const mutableRow0 = [0, 1, null, 2, 3, 4, null, 5, 6, 7];
      const mutableRow1 = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
      const mutableRow2 = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
      const mutableEscapes: [number, number] = [2, 6];

      const cipher = new PrefixFreeFractionatingCompression({
        board: {
          row0: mutableRow0,
          escapeIndices: mutableEscapes,
          row1: mutableRow1,
          row2: mutableRow2,
        },
      });

      mutableRow0[0] = 999;
      mutableRow1[0] = 888;
      mutableRow2[0] = 777;
      mutableEscapes[0] = 99;

      expect(cipher.board.row0[0]).toBe(0);
      expect(cipher.board.row1[0]).toBe(8);
      expect(cipher.board.row2[0]).toBe(18);
      expect(cipher.escapeIndices[0]).toBe(2);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, and transform", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const plaintext = [1, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform(plaintext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
    });

    it("should guarantee cipher instance properties and board are deeply frozen", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.board)).toBe(true);
      expect(Object.isFrozen(cipher.board.row0)).toBe(true);
      expect(Object.isFrozen(cipher.board.row1)).toBe(true);
      expect(Object.isFrozen(cipher.board.row2)).toBe(true);
      expect(Object.isFrozen(cipher.escapeIndices)).toBe(true);
    });

    it("should leave caller input plaintext array untouched", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const input = [1, 13, 20];
      const inputCopy = [...input];
      cipher.encrypt(input);
      expect(input).toEqual(inputCopy);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty vector gracefully returning empty frozen array", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const encEmpty = cipher.encrypt([]);
      expect(encEmpty).toEqual([]);
      expect(Object.isFrozen(encEmpty)).toBe(true);

      const decEmpty = cipher.decrypt([]);
      expect(decEmpty).toEqual([]);
      expect(Object.isFrozen(decEmpty)).toBe(true);
    });

    it("should handle single-character vector for row 0 (single digit)", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Symbol 0 is at row0 column 0 -> [0]
      const ciphertext = cipher.encrypt([0]);
      expect(ciphertext).toEqual([0]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([0]);
    });

    it("should handle single-character vector for row 1 (two digits, prefix e1)", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Symbol 8 is at row1 column 0 -> escape prefix 2, col 0 -> [2, 0]
      const ciphertext = cipher.encrypt([8]);
      expect(ciphertext).toEqual([2, 0]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([8]);
    });

    it("should handle single-character vector for row 2 (two digits, prefix e2)", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Symbol 18 is at row2 column 0 -> escape prefix 6, col 0 -> [6, 0]
      const ciphertext = cipher.encrypt([18]);
      expect(ciphertext).toEqual([6, 0]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([18]);
    });

    it("should throw VectorDimensionMismatchError when decrypting incomplete escape sequence", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Ciphertext ends with escape index 2 but has no following column index
      expect(() => {
        cipher.decrypt([0, 2]);
      }).toThrow(VectorDimensionMismatchError);

      // Ciphertext ends with escape index 6 but has no following column index
      expect(() => {
        cipher.decrypt([6]);
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when encrypting character scalar not present in board", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      expect(() => {
        cipher.encrypt([999]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting invalid or out-of-bounds digits", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Digit 99 is out of bounds for row0
      expect(() => {
        cipher.decrypt([99]);
      }).toThrow(UnmappedNumberError);

      // Digit -1 is out of bounds
      expect(() => {
        cipher.decrypt([-1]);
      }).toThrow(UnmappedNumberError);

      // Escape index 2 followed by out-of-bounds column 99
      expect(() => {
        cipher.decrypt([2, 99]);
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy mathematical formula p -> c if p in Row 0, and (r_label, c) if p in Row r", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Row 0 symbol: 1 is at index 1 -> [1]
      expect(cipher.projectCharacter(1)).toEqual([1]);

      // Row 1 symbol: 10 is at index 2 of row1 -> [2, 2] (prefix e1=2)
      expect(cipher.projectCharacter(10)).toEqual([2, 2]);

      // Row 2 symbol: 20 is at index 2 of row2 -> [6, 2] (prefix e2=6)
      expect(cipher.projectCharacter(20)).toEqual([6, 2]);

      // Invert digits
      expect(cipher.invertDigits([1])).toBe(1);
      expect(cipher.invertDigits([2, 2])).toBe(10);
      expect(cipher.invertDigits([6, 2])).toBe(20);
    });

    it("should verify self-synchronizing prefix-free variable-length code", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Mixed vector: [0 (1-digit), 8 (2-digits), 1 (1-digit), 18 (2-digits)]
      // 0 -> [0]
      // 8 -> [2, 0]
      // 1 -> [1]
      // 18 -> [6, 0]
      // Combined ciphertext: [0, 2, 0, 1, 6, 0]
      const plaintext = [0, 8, 1, 18];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([0, 2, 0, 1, 6, 0]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should provide hasCharacter query method", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      expect(cipher.hasCharacter(0)).toBe(true);
      expect(cipher.hasCharacter(10)).toBe(true);
      expect(cipher.hasCharacter(27)).toBe(true);
      expect(cipher.hasCharacter(999)).toBe(false);
      // Negative residue normalization in hasCharacter
      expect(cipher.hasCharacter(-1)).toBe(true); // -1 mod 22 = 21, which is in board
    });

    it("should throw VectorDimensionMismatchError on invertDigits with invalid length", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      expect(() => {
        cipher.invertDigits([]);
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        cipher.invertDigits([1, 2, 3]);
      }).toThrow(VectorDimensionMismatchError);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of loop and spread syntax", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });
      const ciphertext = cipher.encrypt([0, 8]); // -> [0, 2, 0]

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([0, 2, 0]);

      const spread = [...ciphertext];
      expect(spread).toEqual([0, 2, 0]);
    });

    it("should support .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });
      const ciphertext = cipher.encrypt([0, 8]); // [0, 2, 0]

      expect(ciphertext.at(0)).toBe(0);
      expect(ciphertext.at(1)).toBe(2);
      expect(ciphertext.at(-1)).toBe(0);
      expect(ciphertext.at(-2)).toBe(2);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should support native iteration over cipher instance rows", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const rows: (readonly (number | null)[])[] = [];
      for (const row of cipher) {
        rows.push(row);
      }

      expect(rows.length).toBe(3);
      expect(rows[0]).toEqual(canonicalBoard.row0);
      expect(rows[1]).toEqual(canonicalBoard.row1);
      expect(rows[2]).toEqual(canonicalBoard.row2);

      const spreadRows = [...cipher];
      expect(spreadRows.length).toBe(3);
      expect(spreadRows[0]).toEqual(canonicalBoard.row0);
    });

    it("should support cipher.at() lookups for rows and individual cells with negative indices", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      // Row lookup
      expect(cipher.at(0)).toEqual(canonicalBoard.row0);
      expect(cipher.at(1)).toEqual(canonicalBoard.row1);
      expect(cipher.at(-1)).toEqual(canonicalBoard.row2);
      expect(cipher.at(10)).toBeUndefined();

      // Cell lookup (row, col)
      expect(cipher.at(0, 0)).toBe(0);
      expect(cipher.at(0, 2)).toBeNull(); // escape position is null
      expect(cipher.at(1, 0)).toBe(8);
      expect(cipher.at(-1, -1)).toBe(27);
      expect(cipher.at(0, 99)).toBeUndefined();
      expect(cipher.at(99, 0)).toBeUndefined();
    });

    it("should support fluent chaining via transform() pipeline", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const transformed = cipher
        .transform([0, 8])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([0, 2, 0]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive string representation from toString()", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const str = cipher.toString();
      expect(str).toContain("PrefixFreeFractionatingCompression");
      expect(str).toContain("escapes=[2, 6]");
      expect(str).toContain("cols=10");
      expect(str).toContain("modulus=22");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const json = cipher.toJSON();
      expect(json["modulus"]).toBe(22);
      expect(json["escapeIndices"]).toEqual([2, 6]);
      expect(json["cols"]).toBe(10);
      expect(json["board"]).toBeDefined();
    });

    it("should format multi-line aligned ASCII table from toDebugTable()", () => {
      const cipher = new PrefixFreeFractionatingCompression({
        board: canonicalBoard,
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("PrefixFreeFractionatingCompression");
      expect(table).toContain("Row 0");
      expect(table).toContain("Row 1");
      expect(table).toContain("Row 2");
      expect(table).toContain("ESC");
      expect(table.split("\n").length).toBeGreaterThan(4);
    });
  });
});
