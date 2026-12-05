import { describe, it, expect } from "bun:test";
import { FractionatedCoordinateSplit3D } from "./fractionated-coordinate-split-3d.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("FractionatedCoordinateSplit3D (Trifid Cipher Quad)", () => {
  // Canonical 3x3x3 coordinate cube (27 cells)
  const sample3x3x3Cube: readonly (readonly (readonly number[])[])[] = [
    [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
    ],
    [
      [9, 10, 11],
      [12, 13, 14],
      [15, 16, 17],
    ],
    [
      [18, 19, 20],
      [21, 22, 23],
      [24, 25, 26],
    ],
  ];

  // Hebrew 22 letters + 5 final forms (27 characters mapped to 3x3x3 cube)
  // Alef(0) through Tav(21), plus Sofit Kaf(22), Mem(23), Nun(24), Pe(25), Tsadi(26)
  const hebrew3x3x3Cube: readonly (readonly (readonly number[])[])[] = [
    [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
    ],
    [
      [9, 10, 11],
      [12, 13, 14],
      [15, 16, 17],
    ],
    [
      [18, 19, 20],
      [21, 22, 23],
      [24, 25, 26],
    ],
  ];

  // 2x2x2 cube for smaller scale testing
  const sample2x2x2Cube: readonly (readonly (readonly number[])[])[] = [
    [
      [0, 1],
      [2, 3],
    ],
    [
      [4, 5],
      [6, 7],
    ],
  ];

  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      expect(cipher.period).toBe(3);
      expect(cipher.layers).toBe(3);
      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(3);
      expect(cipher.modulus).toBe(22);
      expect(cipher.cube).toEqual(sample3x3x3Cube);
      expect(cipher.config.period).toBe(3);
      expect(cipher.config.cube).toEqual(sample3x3x3Cube);
    });

    it("should instantiate via static factory create() method with config", () => {
      const cipher = FractionatedCoordinateSplit3D.create({
        cube: sample3x3x3Cube,
        period: 4,
        modulus: 27,
      });

      expect(cipher.period).toBe(4);
      expect(cipher.layers).toBe(3);
      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(3);
      expect(cipher.modulus).toBe(27);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new FractionatedCoordinateSplit3D(sample3x3x3Cube, 5);
      expect(cipher.period).toBe(5);
      expect(cipher.layers).toBe(3);
      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(3);
      expect(cipher.modulus).toBe(22);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = FractionatedCoordinateSplit3D.create(
        sample3x3x3Cube,
        3,
        3,
        3,
        3,
        22
      );
      expect(cipher.period).toBe(3);
      expect(cipher.layers).toBe(3);
      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(3);
      expect(cipher.modulus).toBe(22);
    });

    it("should throw MatrixDimensionError on empty cube", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [],
          period: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on empty layer", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [[], []],
          period: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on empty row", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [[[]], [[]]],
          period: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on non-cubic dimensions (layers !== rows)", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [
            [
              [0, 1, 2],
              [3, 4, 5],
            ],
            [
              [6, 7, 8],
              [9, 10, 11],
            ],
          ],
          period: 3,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged layers", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [
            [
              [0, 1],
              [2, 3],
            ],
            [[4, 5]],
          ],
          period: 2,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError on ragged rows within a layer", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [
            [
              [0, 1],
              [2, 3, 4],
            ],
            [
              [4, 5],
              [6, 7],
            ],
          ],
          period: 2,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when declared dimensions mismatch actual cube", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 3,
          layers: 4,
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 3,
          rows: 2,
        });
      }).toThrow(MatrixDimensionError);

      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 3,
          cols: 4,
        });
      }).toThrow(MatrixDimensionError);
    });

    it("should throw VectorDimensionMismatchError on non-positive or non-integer period", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 0,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: -2,
        });
      }).toThrow(VectorDimensionMismatchError);

      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 2.5,
        });
      }).toThrow(VectorDimensionMismatchError);
    });

    it("should throw InvalidModulusError on modulus < 2 or non-integer", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 3,
          modulus: 1,
        });
      }).toThrow(InvalidModulusError);

      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period: 3,
          modulus: -5,
        });
      }).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError on non-integer or NaN cell values in cube", () => {
      expect(() => {
        new FractionatedCoordinateSplit3D({
          cube: [
            [
              [0, 1.5],
              [2, 3],
            ],
            [
              [4, 5],
              [6, 7],
            ],
          ],
          period: 2,
        });
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should guarantee decrypt(encrypt(P)) === P for arbitrary vectors in Ring Z/22Z", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const plaintexts = [
        [0, 1, 2],
        [1, 13, 20, 12, 11, 4],
        [18, 5, 22, 14, 0, 9, 26, 7],
        [0, 0, 0, 0],
        [26, 25, 24, 23, 22, 21, 20],
      ];

      for (const pt of plaintexts) {
        const ct = cipher.encrypt(pt);
        const recovered = cipher.decrypt(ct);
        expect(recovered).toEqual(pt);
      }
    });

    it("should preserve roundtrip identity across diverse period sizes", () => {
      const pt = [0, 4, 8, 12, 16, 20, 24, 1, 5, 9, 13, 17, 21, 25];

      for (const period of [1, 2, 3, 4, 5, 7, 10, 14, 20]) {
        const cipher = new FractionatedCoordinateSplit3D({
          cube: sample3x3x3Cube,
          period,
        });
        const ct = cipher.encrypt(pt);
        const recovered = cipher.decrypt(ct);
        expect(recovered).toEqual(pt);
      }
    });

    it("should preserve roundtrip identity using encryptDetailed and decryptDetailed", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 4,
      });

      const plaintext = [3, 7, 11, 15, 19, 23];
      const encResult = cipher.encryptDetailed(plaintext);
      const decResult = cipher.decryptDetailed(encResult.ciphertext);

      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should compute safeMod for negative numbers correctly", () => {
      expect(FractionatedCoordinateSplit3D.safeMod(-1, 22)).toBe(21);
      expect(FractionatedCoordinateSplit3D.safeMod(-22, 22)).toBe(0);
      expect(FractionatedCoordinateSplit3D.safeMod(-23, 22)).toBe(21);
      expect(FractionatedCoordinateSplit3D.safeMod(25, 22)).toBe(3);
      expect(FractionatedCoordinateSplit3D.safeMod(0, 22)).toBe(0);
    });

    it("should normalize negative character lookups via safeMod", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: hebrew3x3x3Cube,
        period: 3,
        modulus: 22,
      });

      // -1 mod 22 is 21 (Tav). In the cube, 21 is at [2, 1, 0]
      const coord = cipher.projectCharacter(-1);
      expect(coord).toEqual([2, 1, 0]);
      expect(cipher.hasCharacter(-1)).toBe(true);
    });

    it("should normalize negative character lookups in instance safeMod", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
        modulus: 22,
      });

      expect(cipher.safeMod(-3)).toBe(19);
      expect(cipher.safeMod(-22)).toBe(0);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should defensively clone cube preventing external mutation from altering cipher state", () => {
      const mutableCube = [
        [
          [0, 1],
          [2, 3],
        ],
        [
          [4, 5],
          [6, 7],
        ],
      ];

      const cipher = new FractionatedCoordinateSplit3D({
        cube: mutableCube,
        period: 2,
      });

      mutableCube[0]![0]![0] = 999;
      expect(cipher.cube[0]![0]![0]).toBe(0);
      expect(cipher.at(0, 0, 0)).toBe(0);
    });

    it("should freeze internal cube structures", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      expect(Object.isFrozen(cipher.cube)).toBe(true);
      expect(Object.isFrozen(cipher.cube[0])).toBe(true);
      expect(Object.isFrozen(cipher.cube[0]![0])).toBe(true);
      expect(Object.isFrozen(cipher.config)).toBe(true);
    });

    it("should not mutate input arrays in place and return frozen results", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const originalPlaintext = [1, 2, 3, 4, 5];
      const copy = [...originalPlaintext];

      const ciphertext = cipher.encrypt(originalPlaintext);
      expect(originalPlaintext).toEqual(copy);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);
      expect(decrypted).toEqual(originalPlaintext);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should gracefully handle empty input array [] returning frozen []", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const enc = cipher.encrypt([]);
      expect(enc).toEqual([]);
      expect(Object.isFrozen(enc)).toBe(true);

      const dec = cipher.decrypt([]);
      expect(dec).toEqual([]);
      expect(Object.isFrozen(dec)).toBe(true);

      const trans = cipher.transform([]);
      expect(trans).toEqual([]);
    });

    it("should handle single character vector identically (block length 1 is an identity)", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const single = [13];
      const ct = cipher.encrypt(single);
      expect(ct).toEqual([13]);

      const pt = cipher.decrypt(ct);
      expect(pt).toEqual([13]);
    });

    it("should throw UnmappedNumberError when encrypting unmapped characters", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      expect(() => {
        cipher.encrypt([0, 999]);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when inverting out-of-bounds coordinates", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      expect(() => {
        cipher.invertCoordinate(3, 0, 0);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.invertCoordinate(0, -1, 0);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.invertCoordinate(0, 0, 3);
      }).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError on non-finite or non-integer character projection", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      expect(() => {
        cipher.projectCharacter(1.5);
      }).toThrow(UnmappedNumberError);

      expect(() => {
        cipher.projectCharacter(NaN);
      }).toThrow(UnmappedNumberError);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should match exact manual trace on canonical 3x3x3 cube", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      // Verification Case 1: [0, 13, 26]
      // 0  -> (0, 0, 0)
      // 13 -> (1, 1, 1)
      // 26 -> (2, 2, 2)
      // Layers: [0, 1, 2], Rows: [0, 1, 2], Cols: [0, 1, 2]
      // Stream: [0, 1, 2, 0, 1, 2, 0, 1, 2]
      // Triplets:
      // Triplet 0: (0, 1, 2) -> layer 0, row 1, col 2 = 5
      // Triplet 1: (0, 1, 2) -> layer 0, row 1, col 2 = 5
      // Triplet 2: (0, 1, 2) -> layer 0, row 1, col 2 = 5
      // Expected ciphertext: [5, 5, 5]
      const ct1 = cipher.encrypt([0, 13, 26]);
      expect(ct1).toEqual([5, 5, 5]);

      const pt1 = cipher.decrypt(ct1);
      expect(pt1).toEqual([0, 13, 26]);

      // Verification Case 2: [1, 9, 20]
      // 1  -> (0, 0, 1)
      // 9  -> (1, 0, 0)
      // 20 -> (2, 0, 2)
      // Layers: [0, 1, 2], Rows: [0, 0, 0], Cols: [1, 0, 2]
      // Stream: [0, 1, 2, 0, 0, 0, 1, 0, 2]
      // Triplets:
      // Triplet 0: (0, 1, 2) -> layer 0, row 1, col 2 = 5
      // Triplet 1: (0, 0, 0) -> layer 0, row 0, col 0 = 0
      // Triplet 2: (1, 0, 2) -> layer 1, row 0, col 2 = 11
      // Expected ciphertext: [5, 0, 11]
      const ct2 = cipher.encrypt([1, 9, 20]);
      expect(ct2).toEqual([5, 0, 11]);

      const pt2 = cipher.decrypt(ct2);
      expect(pt2).toEqual([1, 9, 20]);
    });

    it("should correctly process partial blocks smaller than period", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 5,
      });

      // Length 3 < period 5
      const ct = cipher.encrypt([0, 13, 26]);
      expect(ct).toEqual([5, 5, 5]);

      const pt = cipher.decrypt(ct);
      expect(pt).toEqual([0, 13, 26]);
    });

    it("should correctly handle multi-block vectors with residual final block", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      // Length 5 = block of 3 + block of 2
      const input = [0, 13, 26, 1, 9];
      const ct = cipher.encrypt(input);
      expect(ct.length).toBe(5);

      // First 3 should match [5, 5, 5]
      expect(ct.slice(0, 3)).toEqual([5, 5, 5]);

      // Block 2: [1, 9]
      // 1 -> (0, 0, 1), 9 -> (1, 0, 0)
      // Stream: [0, 1, 0, 0, 1, 0]
      // Triplet 0: (0, 1, 0) -> layer 0, row 1, col 0 = 3
      // Triplet 1: (0, 1, 0) -> layer 0, row 1, col 0 = 3
      expect(ct.slice(3)).toEqual([3, 3]);

      const pt = cipher.decrypt(ct);
      expect(pt).toEqual(input);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support fluent chaining with transform and map", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const result = cipher
        .transform([0, 13, 26])
        .map((x) => ((x % 22) + 22) % 22);

      expect(result).toEqual([5, 5, 5]);
    });

    it("should support native for...of loop and spread over cube layers", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const layersFromIter: (readonly (readonly number[])[])[] = [];
      for (const layer of cipher) {
        layersFromIter.push(layer);
      }

      expect(layersFromIter.length).toBe(3);
      expect(layersFromIter).toEqual([...sample3x3x3Cube]);

      const spreadLayers = [...cipher];
      expect(spreadLayers).toEqual([...sample3x3x3Cube]);
    });

    it("should support at() index lookups with 1, 2, or 3 arguments and negative indices", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      // 1 arg: layer
      expect(cipher.at(0)).toEqual(sample3x3x3Cube[0]);
      expect(cipher.at(-1)).toEqual(sample3x3x3Cube[2]);
      expect(cipher.at(10)).toBeUndefined();
      expect(cipher.at(-10)).toBeUndefined();

      // 2 args: layer, row
      expect(cipher.at(0, 1)).toEqual(sample3x3x3Cube[0]![1]);
      expect(cipher.at(0, -1)).toEqual(sample3x3x3Cube[0]![2]);
      expect(cipher.at(0, 5)).toBeUndefined();

      // 3 args: layer, row, col
      expect(cipher.at(0, 1, 2)).toBe(5);
      expect(cipher.at(-1, -1, -1)).toBe(26);
      expect(cipher.at(0, 0, 10)).toBeUndefined();
    });

    it("should verify hasCharacter and hasCoordinate query methods", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      expect(cipher.hasCharacter(0)).toBe(true);
      expect(cipher.hasCharacter(26)).toBe(true);
      expect(cipher.hasCharacter(999)).toBe(false);
      expect(cipher.hasCharacter(1.5)).toBe(false);

      expect(cipher.hasCoordinate(0, 0, 0)).toBe(true);
      expect(cipher.hasCoordinate(2, 2, 2)).toBe(true);
      expect(cipher.hasCoordinate(3, 0, 0)).toBe(false);
      expect(cipher.hasCoordinate(0, -1, 0)).toBe(false);
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean descriptive string from toString()", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
        modulus: 22,
      });

      expect(cipher.toString()).toBe(
        "FractionatedCoordinateSplit3D(period=3, layers=3, rows=3, cols=3, modulus=22)"
      );
    });

    it("should serialize to JSON-compatible record via toJSON()", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
        modulus: 22,
      });

      const json = cipher.toJSON();
      expect(json).toEqual({
        period: 3,
        layers: 3,
        rows: 3,
        cols: 3,
        modulus: 22,
        cube: sample3x3x3Cube.map((l) => l.map((r) => [...r])),
      });
    });

    it("should format multi-layer ASCII diagnostic table via toDebugTable()", () => {
      const cipher = new FractionatedCoordinateSplit3D({
        cube: sample3x3x3Cube,
        period: 3,
      });

      const table = cipher.toDebugTable();
      expect(table).toContain("FractionatedCoordinateSplit3D");
      expect(table).toContain("--- Layer 0 ---");
      expect(table).toContain("--- Layer 1 ---");
      expect(table).toContain("--- Layer 2 ---");
      expect(table).toContain("Row \\ Col |");
      expect(table).toContain("0 |    0    1    2");
    });
  });
});
