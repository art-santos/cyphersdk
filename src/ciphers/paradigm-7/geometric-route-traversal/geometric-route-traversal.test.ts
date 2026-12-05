/**
 * @file geometric-route-traversal.test.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-7/geometric-route-traversal
 * @description
 * Exhaustive outside-in BDD test suite verifying the Geometric Route Traversal Quad
 * (Route Cipher) across all 8 developer scenarios.
 */

import { describe, it, expect } from "bun:test";
import { GeometricRouteTraversal } from "./geometric-route-traversal.ts";
import type {
  GeometricRouteConfig,
  RouteType,
} from "./geometric-route-traversal.types.ts";
import {
  MatrixDimensionError,
  UnmappedNumberError,
  InvalidModulusError,
} from "../../../domain/errors/index.ts";

describe("GeometricRouteTraversal (Route Cipher Quad)", () => {
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with a valid configuration record and initialize state", () => {
      const config: GeometricRouteConfig = {
        rows: 3,
        cols: 4,
        route: "SPIRAL_INWARD_CW",
        modulus: 22,
        padNulls: false,
        nullValue: 0,
      };
      const cipher = new GeometricRouteTraversal(config);

      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(4);
      expect(cipher.route).toBe("SPIRAL_INWARD_CW");
      expect(cipher.capacity).toBe(12);
      expect(cipher.modulus).toBe(22);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.config.rows).toBe(3);
      expect(cipher.config.cols).toBe(4);
      expect(cipher.config.route).toBe("SPIRAL_INWARD_CW");
      expect(cipher.routeCoordinates.length).toBe(12);
      expect(cipher.routeIndices.length).toBe(12);
    });

    it("should default modulus to 22, padNulls to false, and nullValue to 0 when omitted", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 3,
        route: "SNAKE_BOUSTROPHEDON",
      });

      expect(cipher.rows).toBe(2);
      expect(cipher.cols).toBe(3);
      expect(cipher.route).toBe("SNAKE_BOUSTROPHEDON");
      expect(cipher.capacity).toBe(6);
      expect(cipher.modulus).toBe(22);
      expect(cipher.padNulls).toBe(false);
      expect(cipher.nullValue).toBe(0);
      expect(cipher.config.modulus).toBe(22);
      expect(cipher.config.padNulls).toBe(false);
      expect(cipher.config.nullValue).toBe(0);
    });

    it("should instantiate via static factory create() method with config record", () => {
      const cipher = GeometricRouteTraversal.create({
        rows: 4,
        cols: 4,
        route: "DIAGONAL_ZIGZAG",
        modulus: 22,
        padNulls: true,
        nullValue: 5,
      });

      expect(cipher.rows).toBe(4);
      expect(cipher.cols).toBe(4);
      expect(cipher.route).toBe("DIAGONAL_ZIGZAG");
      expect(cipher.capacity).toBe(16);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(5);
    });

    it("should instantiate via positional constructor parameters", () => {
      const cipher = new GeometricRouteTraversal(
        3,
        3,
        "SPIRAL_INWARD_CCW",
        22,
        true,
        3
      );

      expect(cipher.rows).toBe(3);
      expect(cipher.cols).toBe(3);
      expect(cipher.route).toBe("SPIRAL_INWARD_CCW");
      expect(cipher.capacity).toBe(9);
      expect(cipher.modulus).toBe(22);
      expect(cipher.padNulls).toBe(true);
      expect(cipher.nullValue).toBe(3);
    });

    it("should instantiate via positional static factory create()", () => {
      const cipher = GeometricRouteTraversal.create(
        2,
        5,
        "SPIRAL_OUTWARD_CW",
        22,
        false,
        0
      );

      expect(cipher.rows).toBe(2);
      expect(cipher.cols).toBe(5);
      expect(cipher.route).toBe("SPIRAL_OUTWARD_CW");
      expect(cipher.capacity).toBe(10);
    });

    it("should normalize nullValue into canonical residue", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
        modulus: 22,
        padNulls: true,
        nullValue: -1,
      });

      expect(cipher.nullValue).toBe(21);
    });

    it("should throw MatrixDimensionError when rows is <= 0 or not an integer", () => {
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 0,
            cols: 3,
            route: "SPIRAL_INWARD_CW",
          })
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: -2,
            cols: 3,
            route: "SPIRAL_INWARD_CW",
          })
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 2.5,
            cols: 3,
            route: "SPIRAL_INWARD_CW",
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when cols is <= 0 or not an integer", () => {
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 3,
            cols: 0,
            route: "SPIRAL_INWARD_CW",
          })
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 3,
            cols: -1,
            route: "SPIRAL_INWARD_CW",
          })
      ).toThrow(MatrixDimensionError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 3,
            cols: 1.5,
            route: "SPIRAL_INWARD_CW",
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when route is invalid", () => {
      const invalidRoute = "INVALID_ROUTE" as unknown as RouteType;
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 3,
            cols: 3,
            route: invalidRoute,
          })
      ).toThrow(MatrixDimensionError);
    });

    it("should throw MatrixDimensionError when config parameter is missing or invalid", () => {
      const emptyConfig = {} as unknown as GeometricRouteConfig;
      expect(() => new GeometricRouteTraversal(emptyConfig)).toThrow(
        MatrixDimensionError
      );
      const invalidParam = "not-an-object" as unknown as GeometricRouteConfig;
      expect(() => new GeometricRouteTraversal(invalidParam)).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw InvalidModulusError when modulus is < 2 or not an integer", () => {
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 2,
            cols: 2,
            route: "SPIRAL_INWARD_CW",
            modulus: 1,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 2,
            cols: 2,
            route: "SPIRAL_INWARD_CW",
            modulus: -5,
          })
      ).toThrow(InvalidModulusError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 2,
            cols: 2,
            route: "SPIRAL_INWARD_CW",
            modulus: 2.7,
          })
      ).toThrow(InvalidModulusError);
    });

    it("should throw UnmappedNumberError when nullValue is non-integer or non-finite", () => {
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 2,
            cols: 2,
            route: "SPIRAL_INWARD_CW",
            padNulls: true,
            nullValue: 1.5,
          })
      ).toThrow(UnmappedNumberError);
      expect(
        () =>
          new GeometricRouteTraversal({
            rows: 2,
            cols: 2,
            route: "SPIRAL_INWARD_CW",
            padNulls: true,
            nullValue: NaN,
          })
      ).toThrow(UnmappedNumberError);
    });

    it("should throw MatrixDimensionError when non-array is passed to encrypt or decrypt", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const invalid = "not-an-array" as unknown as readonly number[];
      expect(() => cipher.encrypt(invalid)).toThrow(MatrixDimensionError);
      expect(() => cipher.decrypt(invalid)).toThrow(MatrixDimensionError);
    });

    it("should throw UnmappedNumberError when vector contains NaN or non-integer", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      expect(() => cipher.encrypt([1, NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([1, 2.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([1, Infinity])).toThrow(UnmappedNumberError);
    });

    it("should throw MatrixDimensionError when plaintext length exceeds matrix capacity", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      expect(() => cipher.encrypt([1, 2, 3, 4, 5])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when ciphertext length exceeds matrix capacity", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      expect(() => cipher.decrypt([1, 2, 3, 4, 5])).toThrow(
        MatrixDimensionError
      );
    });

    it("should throw MatrixDimensionError when padNulls is true and ciphertext length !== capacity", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
        padNulls: true,
      });
      expect(() => cipher.decrypt([1, 2, 3])).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    const routes: readonly RouteType[] = [
      "SPIRAL_INWARD_CW",
      "SPIRAL_INWARD_CCW",
      "SPIRAL_OUTWARD_CW",
      "SNAKE_BOUSTROPHEDON",
      "DIAGONAL_ZIGZAG",
    ];

    for (const route of routes) {
      it(`should satisfy decrypt(encrypt(P)) === P for full capacity grid on ${route}`, () => {
        const cipher = new GeometricRouteTraversal({
          rows: 3,
          cols: 4,
          route,
        });
        const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        const ciphertext = cipher.encrypt(plaintext);
        const decrypted = cipher.decrypt(ciphertext);

        expect(decrypted).toEqual(plaintext);
      });

      it(`should satisfy decrypt(encrypt(P)) === P for partial input when padNulls is false on ${route}`, () => {
        const cipher = new GeometricRouteTraversal({
          rows: 3,
          cols: 4,
          route,
          padNulls: false,
        });
        const plaintext = [1, 13, 20, 12, 11, 4, 8];
        const ciphertext = cipher.encrypt(plaintext);
        expect(ciphertext.length).toBe(7);

        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual(plaintext);
      });

      it(`should pad to capacity when padNulls is true and decrypt recovers padded vector on ${route}`, () => {
        const cipher = new GeometricRouteTraversal({
          rows: 3,
          cols: 3,
          route,
          padNulls: true,
          nullValue: 0,
        });
        const plaintext = [1, 2, 3, 4, 5];
        const ciphertext = cipher.encrypt(plaintext);
        expect(ciphertext.length).toBe(9);

        const decrypted = cipher.decrypt(ciphertext);
        expect(decrypted).toEqual([1, 2, 3, 4, 5, 0, 0, 0, 0]);
      });
    }

    it("should roundtrip correctly across various matrix dimensions", () => {
      const dimensions: [number, number][] = [
        [1, 1],
        [1, 5],
        [5, 1],
        [2, 3],
        [4, 2],
        [5, 5],
      ];

      for (const [r, c] of dimensions) {
        const cipher = new GeometricRouteTraversal({
          rows: r,
          cols: c,
          route: "SPIRAL_INWARD_CW",
        });
        const input = Array.from({ length: r * c }, (_, i) => (i * 3) % 22);
        const ct = cipher.encrypt(input);
        const pt = cipher.decrypt(ct);
        expect(pt).toEqual(input);
      }
    });
  });

  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should normalize all transformed elements strictly into [0..21]", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
        modulus: 22,
      });
      const inputWithNegativesAndExcess = [-1, -22, -23, 22, 43, 66];
      const ciphertext = cipher.encrypt(inputWithNegativesAndExcess);

      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
      expect(ciphertext.includes(21)).toBe(true);
    });

    it("should normalize negative scalars correctly via static safeMod", () => {
      expect(GeometricRouteTraversal.safeMod(-1, 22)).toBe(21);
      expect(GeometricRouteTraversal.safeMod(-22, 22)).toBe(0);
      expect(GeometricRouteTraversal.safeMod(-23, 22)).toBe(21);
      expect(GeometricRouteTraversal.safeMod(22, 22)).toBe(0);
      expect(GeometricRouteTraversal.safeMod(23, 22)).toBe(1);
      expect(GeometricRouteTraversal.safeMod(0, 22)).toBe(0);
    });

    it("should normalize via instance safeMod matching instance modulus", () => {
      const cipher10 = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
        modulus: 10,
      });
      expect(cipher10.safeMod(-1)).toBe(9);
      expect(cipher10.safeMod(15)).toBe(5);
    });
  });

  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should not be affected by mutation of input array after encryption", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const input = [1, 2, 3, 4];
      const ciphertext = cipher.encrypt(input);

      input[0] = 99;
      expect(ciphertext[0]).not.toBe(99);
    });

    it("should return frozen arrays from encrypt and decrypt", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const ciphertext = cipher.encrypt([1, 2, 3, 4]);
      expect(Object.isFrozen(ciphertext)).toBe(true);

      const plaintext = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(plaintext)).toBe(true);
    });

    it("should keep routeCoordinates, routeIndices, and config deeply frozen", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });

      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.routeCoordinates)).toBe(true);
      expect(Object.isFrozen(cipher.routeIndices)).toBe(true);
      expect(Object.isFrozen(cipher.routeCoordinates[0])).toBe(true);
    });

    it("should freeze the record returned by toJSON()", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const json = cipher.toJSON();
      expect(Object.isFrozen(json)).toBe(true);
    });
  });

  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should gracefully handle empty arrays in encrypt and decrypt", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
      });
      const emptyEnc = cipher.encrypt([]);
      expect(emptyEnc).toEqual([]);
      expect(Object.isFrozen(emptyEnc)).toBe(true);

      const emptyDec = cipher.decrypt([]);
      expect(emptyDec).toEqual([]);
      expect(Object.isFrozen(emptyDec)).toBe(true);
    });

    it("should handle single character vector correctly", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
      });
      const ct = cipher.encrypt([7]);
      expect(ct).toEqual([7]);
      const pt = cipher.decrypt(ct);
      expect(pt).toEqual([7]);
    });

    it("should handle 1x1 matrix edge case", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 1,
        cols: 1,
        route: "SPIRAL_INWARD_CW",
      });
      expect(cipher.capacity).toBe(1);
      expect(cipher.encrypt([15])).toEqual([15]);
      expect(cipher.decrypt([15])).toEqual([15]);
    });

    it("should handle 1xN single row matrix", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 1,
        cols: 4,
        route: "SPIRAL_INWARD_CW",
      });
      const input = [1, 2, 3, 4];
      const ct = cipher.encrypt(input);
      expect(ct).toEqual(input);
      expect(cipher.decrypt(ct)).toEqual(input);
    });

    it("should handle Nx1 single column matrix", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 4,
        cols: 1,
        route: "SPIRAL_INWARD_CW",
      });
      const input = [1, 2, 3, 4];
      const ct = cipher.encrypt(input);
      expect(ct).toEqual(input);
      expect(cipher.decrypt(ct)).toEqual(input);
    });
  });

  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should traverse 3x3 SPIRAL_INWARD_CW in exact mathematical order", () => {
      // 3x3 grid:
      // [0, 1, 2]
      // [3, 4, 5]
      // [6, 7, 8]
      // Clockwise spiral: 0 -> 1 -> 2 -> 5 -> 8 -> 7 -> 6 -> 3 -> 4
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
      });

      expect(cipher.routeCoordinates).toEqual([
        [0, 0],
        [0, 1],
        [0, 2],
        [1, 2],
        [2, 2],
        [2, 1],
        [2, 0],
        [1, 0],
        [1, 1],
      ]);
      expect(cipher.routeIndices).toEqual([0, 1, 2, 5, 8, 7, 6, 3, 4]);

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([0, 1, 2, 5, 8, 7, 6, 3, 4]);
    });

    it("should traverse 3x3 SNAKE_BOUSTROPHEDON in exact mathematical order", () => {
      // 3x3 grid:
      // Row 0 (LTR): 0, 1, 2
      // Row 1 (RTL): 5, 4, 3
      // Row 2 (LTR): 6, 7, 8
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SNAKE_BOUSTROPHEDON",
      });

      expect(cipher.routeCoordinates).toEqual([
        [0, 0],
        [0, 1],
        [0, 2],
        [1, 2],
        [1, 1],
        [1, 0],
        [2, 0],
        [2, 1],
        [2, 2],
      ]);
      expect(cipher.routeIndices).toEqual([0, 1, 2, 5, 4, 3, 6, 7, 8]);

      const plaintext = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      const ciphertext = cipher.encrypt(plaintext);
      expect(ciphertext).toEqual([0, 1, 2, 5, 4, 3, 6, 7, 8]);
    });

    it("should traverse 3x3 DIAGONAL_ZIGZAG in alternating anti-diagonals", () => {
      // 3x3 grid:
      // d=0: (0,0) -> 0
      // d=1: (0,1), (1,0) -> 1, 3
      // d=2: (2,0), (1,1), (0,2) -> 6, 4, 2
      // d=3: (1,2), (2,1) -> 5, 7
      // d=4: (2,2) -> 8
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "DIAGONAL_ZIGZAG",
      });

      expect(cipher.routeIndices).toEqual([0, 1, 3, 6, 4, 2, 5, 7, 8]);
    });

    it("should have SPIRAL_OUTWARD_CW as exact reverse of SPIRAL_INWARD_CW", () => {
      const inward = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
      });
      const outward = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_OUTWARD_CW",
      });

      expect(outward.routeCoordinates).toEqual(
        [...inward.routeCoordinates].reverse()
      );
      expect(outward.routeIndices).toEqual(
        [...inward.routeIndices].reverse()
      );
    });

    it("should support encryptDetailed and decryptDetailed result contracts", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const encResult = cipher.encryptDetailed([1, 2, 3, 4]);
      expect(encResult.ciphertext).toBeDefined();
      expect(Object.isFrozen(encResult)).toBe(true);

      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual([1, 2, 3, 4]);
      expect(Object.isFrozen(decResult)).toBe(true);
    });
  });

  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should be iterable via for...of yielding route linear indices", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const indices: number[] = [];
      for (const idx of cipher) {
        indices.push(idx);
      }
      expect(indices).toEqual([...cipher.routeIndices]);
    });

    it("should support spread operator syntax [...cipher]", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 3,
        route: "SNAKE_BOUSTROPHEDON",
      });
      expect([...cipher]).toEqual([...cipher.routeIndices]);
    });

    it("should support at() index lookups with positive and negative offsets", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
      });
      expect(cipher.at(0)).toBe(cipher.routeIndices[0]);
      expect(cipher.at(1)).toBe(cipher.routeIndices[1]);
      expect(cipher.at(-1)).toBe(cipher.routeIndices[cipher.routeIndices.length - 1]);
      expect(cipher.at(-2)).toBe(cipher.routeIndices[cipher.routeIndices.length - 2]);
      expect(cipher.at(100)).toBeUndefined();
      expect(cipher.at(-100)).toBeUndefined();
    });

    it("should support coordinateAt() lookups with positive and negative offsets", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 3,
        route: "SPIRAL_INWARD_CW",
      });
      expect(cipher.coordinateAt(0)).toEqual([0, 0]);
      expect(cipher.coordinateAt(-1)).toEqual([1, 1]);
      expect(cipher.coordinateAt(100)).toBeUndefined();
      expect(cipher.coordinateAt(-100)).toBeUndefined();
    });

    it("should support transform() method as an alias for encrypt()", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const input = [1, 2, 3, 4];
      expect(cipher.transform(input)).toEqual(cipher.encrypt(input));
    });
  });

  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return a clean diagnostic summary from toString()", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 3,
        cols: 4,
        route: "SPIRAL_INWARD_CW",
        modulus: 22,
        padNulls: false,
      });
      expect(cipher.toString()).toBe(
        "GeometricRouteTraversal(rows=3, cols=4, route=SPIRAL_INWARD_CW, modulus=22, padNulls=false)"
      );
    });

    it("should serialize state correctly via toJSON()", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
        modulus: 22,
        padNulls: true,
        nullValue: 5,
      });
      const json = cipher.toJSON();

      expect(json.rows).toBe(2);
      expect(json.cols).toBe(2);
      expect(json.route).toBe("SPIRAL_INWARD_CW");
      expect(json.capacity).toBe(4);
      expect(json.modulus).toBe(22);
      expect(json.padNulls).toBe(true);
      expect(json.nullValue).toBe(5);
      expect(Array.isArray(json.routeCoordinates)).toBe(true);
      expect(Array.isArray(json.routeIndices)).toBe(true);
    });

    it("should generate formatted diagnostic ASCII table without vector", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const table = cipher.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("GeometricRouteTraversal");
      expect(table).toContain("Capacity: 4");
      expect(table).toContain("Row 0");
      expect(table).toContain("Col 0");
    });

    it("should generate formatted diagnostic ASCII table with packed vector", () => {
      const cipher = new GeometricRouteTraversal({
        rows: 2,
        cols: 2,
        route: "SPIRAL_INWARD_CW",
      });
      const table = cipher.toDebugTable([10, 20]);

      expect(typeof table).toBe("string");
      expect(table).toContain("v=10");
      expect(table).toContain("v=20");
    });
  });
});
