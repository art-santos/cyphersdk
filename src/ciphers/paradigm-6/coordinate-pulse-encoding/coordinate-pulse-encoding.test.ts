import { describe, it, expect } from "bun:test";
import { CoordinatePulseEncoding } from "./coordinate-pulse-encoding.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("CoordinatePulseEncoding (Tap Code / Prison Polybius Quad)", () => {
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
      const cipher = new CoordinatePulseEncoding({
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
      expect(cipher.pauseToken).toBe(0);
      expect(cipher.letterPauseToken).toBe(-1);
    });

    it("should instantiate via static factory create() method", () => {
      const cipher = CoordinatePulseEncoding.create({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new CoordinatePulseEncoding(sample4x4Grid, 4, 4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = CoordinatePulseEncoding.create(sample4x4Grid, 4, 4);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
    });

    it("should infer rows and cols when omitted in positional construction", () => {
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);
      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
    });

    it("should instantiate with default canonical grid when called without configuration", () => {
      const cipher = new CoordinatePulseEncoding();
      expect(cipher.rows).toBe(5);
      expect(cipher.cols).toBe(5);
      expect(cipher.modulus).toBe(22);
      expect(cipher.grid.length).toBe(5);
    });

    it("should throw MatrixDimensionError on empty grid", () => {
      expect(() => {
        new CoordinatePulseEncoding({
          grid: [],
          rows: 0,
          cols: 0,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged grid (unequal row lengths)", () => {
      expect(() => {
        new CoordinatePulseEncoding({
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
        new CoordinatePulseEncoding({
          grid: sample4x4Grid,
          rows: 3,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared cols do not match actual grid cols", () => {
      expect(() => {
        new CoordinatePulseEncoding({
          grid: sample4x4Grid,
          rows: 4,
          cols: 5,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on negative or non-integer row/col dimensions", () => {
      expect(() => {
        new CoordinatePulseEncoding({
          grid: sample4x4Grid,
          rows: -4,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new CoordinatePulseEncoding({
          grid: sample4x4Grid,
          rows: 4.5,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw InvalidModulusError on modulus < 2", () => {
      expect(() => {
        new CoordinatePulseEncoding({
          grid: sample4x4Grid,
          rows: 4,
          cols: 4,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when grid contains invalid non-integer cell values", () => {
      expect(() => {
        new CoordinatePulseEncoding({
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
      const cipher = new CoordinatePulseEncoding({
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
      const cipher = new CoordinatePulseEncoding({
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
      const cipher = new CoordinatePulseEncoding({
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
      const cipher = new CoordinatePulseEncoding({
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

    it("should roundtrip using toPulsePairs and fromPulsePairs", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12];
      const pairs = cipher.toPulsePairs(plaintext);
      expect(pairs.length).toBe(4);
      expect(pairs[0]).toEqual({ rowTaps: 1, colTaps: 1 });
      expect(pairs[1]).toEqual({ rowTaps: 1, colTaps: 2 });

      const recovered = cipher.fromPulsePairs(pairs);
      expect(recovered).toEqual(plaintext);
    });

    it("should roundtrip using toPulseStream and fromPulseStream with pause tokens", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13];
      // 1 is at (0, 0) -> rowTaps=1, colTaps=1 -> [1, PAUSE(0), 1]
      // letter pause (-1)
      // 13 is at (0, 1) -> rowTaps=1, colTaps=2 -> [1, PAUSE(0), 1, 1]
      const stream = cipher.toPulseStream(plaintext);
      expect(stream).toEqual([1, 0, 1, -1, 1, 0, 1, 1]);

      const recovered = cipher.fromPulseStream(stream);
      expect(recovered).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should assert all transformed tap count elements fall within valid 1-based bounds [1, R] and [1, C]", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13, 20, 12, 11, 4, 14, 9, 0, 21, 5, 8, 2, 3, 6, 7];
      const ciphertext = cipher.encrypt(plaintext);

      for (let i = 0; i < ciphertext.length; i += 2) {
        const rowTap = ciphertext[i]!;
        const colTap = ciphertext[i + 1]!;
        expect(rowTap).toBeGreaterThanOrEqual(1);
        expect(rowTap).toBeLessThanOrEqual(4);
        expect(colTap).toBeGreaterThanOrEqual(1);
        expect(colTap).toBeLessThanOrEqual(4);
      }
    });

    it("should normalize negative values via safeMod ((n % 22) + 22) % 22", () => {
      const cipher = new CoordinatePulseEncoding({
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

      expect(CoordinatePulseEncoding.safeMod(-1, 22)).toBe(21);
      expect(CoordinatePulseEncoding.safeMod(-7, 22)).toBe(15);
    });

    it("should normalize negative input characters via safe Hebrew modulo reduction", () => {
      // 21 in sample4x4Grid is at (2, 1) -> 1-based rowTaps=3, colTaps=2
      // -1 mod 22 === 21
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      const ciphertext = cipher.encrypt([-1]);
      expect(ciphertext).toEqual([3, 2]);
    });

    it("should normalize negative residues and maintain ring bounds across operations", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
        modulus: 22,
      });

      // Shifting plaintext by negative offset normalized in Z/22Z:
      // (1 - 3) = -2 => 20 (which is in grid at (0, 2) -> rowTaps=1, colTaps=3)
      // (4 - 3) = 1 => 1 (which is in grid at (0, 0) -> rowTaps=1, colTaps=1)
      const shifted = [-2, 1].map((v) => cipher.safeMod(v, 22));
      expect(shifted).toEqual([20, 1]);

      const ciphertext = cipher.encrypt(shifted);
      expect(ciphertext).toEqual([1, 3, 1, 1]);

      for (const tap of ciphertext) {
        expect(tap).toBeGreaterThanOrEqual(1);
        expect(tap).toBeLessThanOrEqual(4);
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

      const cipher = new CoordinatePulseEncoding({
        grid: mutableGrid,
        rows: 2,
        cols: 4,
      });

      mutableRow0[0] = 999;
      expect(cipher.grid[0]![0]).toBe(1);
      expect(cipher.invertPulses(1, 1)).toBe(1);
    });

    it("should return deeply frozen arrays from encrypt, decrypt, transform, toPulsePairs, and toPulseStream", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const plaintext = [1, 13];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      const transformed = cipher.transform(plaintext);
      const pairs = cipher.toPulsePairs(plaintext);
      const stream = cipher.toPulseStream(plaintext);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(Object.isFrozen(transformed)).toBe(true);
      expect(Object.isFrozen(pairs)).toBe(true);
      expect(Object.isFrozen(stream)).toBe(true);
    });

    it("should guarantee cipher instance properties are deeply frozen", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.grid)).toBe(true);
      expect(Object.isFrozen(cipher.grid[0])).toBe(true);
    });

    it("should leave caller input plaintext array untouched", () => {
      const cipher = new CoordinatePulseEncoding({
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
      const cipher = new CoordinatePulseEncoding({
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

      const pairsEmpty = cipher.toPulsePairs([]);
      expect(pairsEmpty).toEqual([]);
      expect(Object.isFrozen(pairsEmpty)).toBe(true);

      const streamEmpty = cipher.toPulseStream([]);
      expect(streamEmpty).toEqual([]);
      expect(Object.isFrozen(streamEmpty)).toBe(true);
    });

    it("should handle single-character vector correctly enciphering and deciphering", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      // 11 is at row 1, col 0 -> 1-based: rowTaps=2, colTaps=1
      const ciphertext = cipher.encrypt([11]);
      expect(ciphertext).toEqual([2, 1]);

      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual([11]);
    });

    it("should throw VectorDimensionMismatchError when decrypting odd-length tap sequence", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(() => {
        cipher.decrypt([1, 1, 2]);
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw UnmappedNumberError when encrypting character scalar not present in grid", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      expect(() => {
        cipher.encrypt([99]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting tap counts that are out of bounds", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      // rowTaps 5 is out of bounds for 4x4 grid (valid: 1..4)
      expect(() => {
        cipher.decrypt([5, 1]);
      }).toThrow(UnmappedNumberError);

      // colTaps 5 is out of bounds
      expect(() => {
        cipher.decrypt([1, 5]);
      }).toThrow(UnmappedNumberError);

      // rowTaps 0 is out of bounds (1-based taps)
      expect(() => {
        cipher.decrypt([0, 1]);
      }).toThrow(UnmappedNumberError);

      // negative taps out of bounds
      expect(() => {
        cipher.decrypt([-1, 1]);
      }).toThrow(UnmappedNumberError);
    });

    it("should handle a 1x1 minimal grid edge case correctly", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: [[42]],
        rows: 1,
        cols: 1,
      });

      expect(cipher.encrypt([42])).toEqual([1, 1]);
      expect(cipher.decrypt([1, 1])).toEqual([42]);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should satisfy p -> (r, c) -> (r+1) pulses || PAUSE || (c+1) pulses", () => {
      const grid3x3: readonly (readonly number[])[] = [
        [10, 20, 30],
        [40, 50, 60],
        [70, 80, 90],
      ];

      const cipher = new CoordinatePulseEncoding({
        grid: grid3x3,
        rows: 3,
        cols: 3,
      });

      // Verify each individual cell projection into 1-based pulse pairs
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const char = grid3x3[r]![c]!;
          const pulsePair = cipher.projectCharacter(char);
          expect(pulsePair).toEqual({ rowTaps: r + 1, colTaps: c + 1 });

          const recovered = cipher.invertPulses(r + 1, c + 1);
          expect(recovered).toBe(char);
        }
      }
    });

    it("should assert 1-based pulse counts for row and column in a 5x5 grid (C/K consolidated)", () => {
      // In classical 5x5 Tap Code, alphabet letters A-Z (excluding K or with C/K merged)
      // Represented by numerical indices 0..24
      // Let cell (0, 2) contain 2 (representing C and K consolidated)
      const cipher = new CoordinatePulseEncoding({
        grid: sample5x5Grid,
        rows: 5,
        cols: 5,
        modulus: 25,
      });

      // Cell (0, 0) = 0 -> 1 tap, 1 tap
      expect(cipher.encrypt([0])).toEqual([1, 1]);

      // Cell (0, 2) = 2 -> 1 tap, 3 taps
      expect(cipher.encrypt([2])).toEqual([1, 3]);

      // Cell (4, 4) = 24 -> 5 taps, 5 taps
      expect(cipher.encrypt([24])).toEqual([5, 5]);

      // Pulse stream with pauses: 1-based pulses with 0 as intra-letter pause
      const stream = cipher.toPulseStream([2]); // 1 tap, pause, 3 taps: [1, 0, 1, 1, 1]
      expect(stream).toEqual([1, 0, 1, 1, 1]);

      const decoded = cipher.fromPulseStream(stream);
      expect(decoded).toEqual([2]);
    });

    it("should serialize multi-character plaintext into linear pairs [r0+1, c0+1, r1+1, c1+1, ...]", () => {
      const grid: readonly (readonly number[])[] = [
        [5, 6],
        [7, 8],
      ];
      const cipher = new CoordinatePulseEncoding(grid, 2, 2);

      // 5 -> (0, 0) -> [1, 1], 8 -> (1, 1) -> [2, 2], 7 -> (1, 0) -> [2, 1]
      const ciphertext = cipher.encrypt([5, 8, 7]);
      expect(ciphertext).toEqual([1, 1, 2, 2, 2, 1]);

      const plaintext = cipher.decrypt(ciphertext);
      expect(plaintext).toEqual([5, 8, 7]);
    });

    it("should provide hasCharacter and hasPulses query methods", () => {
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);

      expect(cipher.hasCharacter(1)).toBe(true);
      expect(cipher.hasCharacter(13)).toBe(true);
      expect(cipher.hasCharacter(999)).toBe(false);

      expect(cipher.hasPulses(1, 1)).toBe(true);
      expect(cipher.hasPulses(4, 4)).toBe(true);
      expect(cipher.hasPulses(5, 1)).toBe(false);
      expect(cipher.hasPulses(1, 5)).toBe(false);
      expect(cipher.hasPulses(0, 1)).toBe(false);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should allow ciphertext to be iterated with native for...of loop and spread syntax", () => {
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);
      const ciphertext = cipher.encrypt([1, 13]); // -> [1, 1, 1, 2]

      const collected: number[] = [];
      for (const val of ciphertext) {
        collected.push(val);
      }
      expect(collected).toEqual([1, 1, 1, 2]);

      const spread = [...ciphertext];
      expect(spread).toEqual([1, 1, 1, 2]);
    });

    it("should support .at(index) lookups with positive and negative indices on ciphertext", () => {
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);
      const ciphertext = cipher.encrypt([1, 13]); // [1, 1, 1, 2]

      expect(ciphertext.at(0)).toBe(1);
      expect(ciphertext.at(1)).toBe(1);
      expect(ciphertext.at(-1)).toBe(2);
      expect(ciphertext.at(-2)).toBe(1);
      expect(ciphertext.at(99)).toBeUndefined();
    });

    it("should support native iteration over cipher instance grid rows", () => {
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);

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
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);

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
      const cipher = new CoordinatePulseEncoding(sample4x4Grid);

      const transformed = cipher
        .transform([1, 13, 20])
        .map((v) => ((v % 22) + 22) % 22);

      expect(transformed).toEqual([1, 1, 1, 2, 1, 3]);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive string representation from toString()", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const str = cipher.toString();
      expect(str).toContain("CoordinatePulseEncoding");
      expect(str).toContain("rows=4");
      expect(str).toContain("cols=4");
      expect(str).toContain("modulus=22");
    });

    it("should output valid serialized state record from toJSON()", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const json = cipher.toJSON();
      expect(json["rows"]).toBe(4);
      expect(json["cols"]).toBe(4);
      expect(json["modulus"]).toBe(22);
      expect(json["pauseToken"]).toBe(0);
      expect(json["letterPauseToken"]).toBe(-1);
      expect(json["grid"]).toEqual(sample4x4Grid);
    });

    it("should format multi-line aligned ASCII table from toDebugTable()", () => {
      const cipher = new CoordinatePulseEncoding({
        grid: sample4x4Grid,
        rows: 4,
        cols: 4,
      });

      const table = cipher.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table).toContain("CoordinatePulseEncoding");
      expect(table).toContain("Row \\ Col");
      expect(table.split("\n").length).toBeGreaterThan(4);
    });
  });
});
