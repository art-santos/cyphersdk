/**
 * @file equality.spec.ts
 * @description The Empirical Proofs: Outside-in BDD behavioral test suite for
 * Value Semantics & Fast Structural Equality Protocol (Step 50).
 *
 * Mathematical Invariants:
 * - Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction: $((n \pmod{22}) + 22) \pmod{22}$
 * - Matrix Grand Total: 3916 = 0 (mod 22)
 * - Corner Coupling Sum: 1690 = 18 (mod 22)
 * - Anti-Diagonal Sum: 92 = 4 (mod 22)
 * - Main Diagonal Trace: 1720 = 4 (mod 22)
 * - 32-bit signed integer hash code normalization: (h | 0)
 * - Effect Equal and Hash protocol compatibility: Symbol.for("effect/Equal"), Symbol.for("effect/Hash")
 */

import { describe, expect, it } from "bun:test";
import { Equal, Hash, Schema } from "effect";
import type {
  EqualityInspection,
  EqualityOptions,
  HashInspection,
} from "./equality.models.ts";
import {
  EqualityInspectionSchema,
  EqualityOptionsSchema,
  HashInspectionSchema,
} from "./equality.schema.ts";
import {
  createValueRecord,
  EQUAL_SYMBOL,
  equals,
  HASH_SYMBOL,
  hash,
  inspectEquality,
  inspectHash,
  ringEquals,
  ringHash,
  structuralEquals,
  ValueObject,
} from "./equality.service.ts";
import { pipe } from "./dual.service.ts";

describe("TB-188: Value Semantics & Fast Structural Equality Protocol", () => {
  describe("1. Primitive Value Equality & Hash Determinism", () => {
    it("Given: identical primitive numbers, strings, and booleans, When: equals and hash evaluated, Then: returns true and identical 32-bit hashes", () => {
      expect(equals(42, 42)).toBe(true);
      expect(equals("cipher", "cipher")).toBe(true);
      expect(equals(true, true)).toBe(true);
      expect(equals(false, false)).toBe(true);
      expect(equals(null, null)).toBe(true);
      expect(equals(undefined, undefined)).toBe(true);

      expect(hash(42)).toBe(hash(42));
      expect(hash("cipher")).toBe(hash("cipher"));
      expect(hash(true)).toBe(hash(true));
      expect(hash(null)).toBe(hash(null));
      expect(hash(undefined)).toBe(hash(undefined));

      // Hash returns 32-bit integer
      const h = hash("matrix");
      expect(Number.isInteger(h)).toBe(true);
      expect(h).toBe(h | 0);
    });

    it("Given: NaN values, When: equals is called, Then: returns true under IEEE NaN value semantics", () => {
      expect(equals(NaN, NaN)).toBe(true);
      expect(hash(NaN)).toBe(hash(NaN));
    });

    it("Given: zero variations (+0 and -0), When: equals is called, Then: returns true under value semantics", () => {
      expect(equals(+0, -0)).toBe(true);
      expect(equals(-0, +0)).toBe(true);
      expect(hash(+0)).toBe(hash(-0));
    });

    it("Given: distinct primitive values, When: equals evaluated, Then: returns false", () => {
      expect(equals(42, 43)).toBe(false);
      expect(equals("alef", "bet")).toBe(false);
      expect(equals(true, false)).toBe(false);
      expect(equals(null, undefined)).toBe(false);
      expect(equals(0, "0")).toBe(false);
    });

    it("Given: bigint and symbol primitives, When: equals and hash evaluated, Then: handles them deterministically", () => {
      const sym1 = Symbol.for("geometry.test");
      const sym2 = Symbol.for("geometry.test");
      const sym3 = Symbol("unique");

      expect(equals(sym1, sym2)).toBe(true);
      expect(equals(sym1, sym3)).toBe(false);
      expect(hash(sym1)).toBe(hash(sym2));

      expect(equals(100n, 100n)).toBe(true);
      expect(equals(100n, 101n)).toBe(false);
      expect(hash(100n)).toBe(hash(100n));
    });
  });

  describe("2. Sequence & Array Structural Equality", () => {
    it("Given: different array references with identical elements, When: equals called, Then: returns true", () => {
      const a = [1, 2, 3];
      const b = [1, 2, 3];
      expect(equals(a, b)).toBe(true);
      expect(hash(a)).toBe(hash(b));
    });

    it("Given: arrays of different length or ordering, When: equals called, Then: returns false", () => {
      expect(equals([1, 2, 3], [1, 2])).toBe(false);
      expect(equals([1, 2, 3], [3, 2, 1])).toBe(false);
    });

    it("Given: deeply nested multi-dimensional arrays, When: equals evaluated, Then: recursively asserts structural equality", () => {
      const m1 = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];
      const m2 = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];
      const m3 = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 99],
      ];

      expect(equals(m1, m2)).toBe(true);
      expect(equals(m1, m3)).toBe(false);
      expect(hash(m1)).toBe(hash(m2));
    });
  });

  describe("3. Plain Object & Record Structural Equality", () => {
    it("Given: plain objects with same keys in different insertion order, When: equals and hash evaluated, Then: returns true and identical hash", () => {
      const objA = { alpha: 1, beta: 2, gamma: 3 };
      const objB = { gamma: 3, beta: 2, alpha: 1 };

      expect(equals(objA, objB)).toBe(true);
      expect(hash(objA)).toBe(hash(objB));
    });

    it("Given: objects with mismatched properties or values, When: equals called, Then: returns false", () => {
      expect(equals({ a: 1 }, { a: 2 })).toBe(false);
      expect(equals({ a: 1 }, { b: 1 })).toBe(false);
      expect(equals({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    });

    it("Given: deeply nested object trees, When: equals called, Then: returns true for structurally identical trees", () => {
      const treeA = {
        meta: { name: "cipher", version: 1 },
        matrix: { dimensions: [4, 4], values: [1, 2, 3, 4] },
      };
      const treeB = {
        matrix: { dimensions: [4, 4], values: [1, 2, 3, 4] },
        meta: { name: "cipher", version: 1 },
      };

      expect(equals(treeA, treeB)).toBe(true);
      expect(hash(treeA)).toBe(hash(treeB));
    });
  });

  describe("4. Specialized Collections: Sets, Maps, Dates, RegExps, TypedArrays", () => {
    it("Given: Date objects, When: comparing same or different timestamps, Then: respects temporal value equality", () => {
      const d1 = new Date("2026-09-19T00:00:00Z");
      const d2 = new Date("2026-09-19T00:00:00Z");
      const d3 = new Date("2026-09-20T00:00:00Z");

      expect(equals(d1, d2)).toBe(true);
      expect(equals(d1, d3)).toBe(false);
      expect(hash(d1)).toBe(hash(d2));
    });

    it("Given: RegExp objects, When: comparing pattern and flags, Then: returns true only if both match", () => {
      const r1 = /cipher/gi;
      const r2 = /cipher/gi;
      const r3 = /cipher/g;

      expect(equals(r1, r2)).toBe(true);
      expect(equals(r1, r3)).toBe(false);
      expect(hash(r1)).toBe(hash(r2));
    });

    it("Given: Set instances with identical elements in different insertion orders, When: equals and hash evaluated, Then: returns true and identical hash", () => {
      const s1 = new Set([1, 2, 3]);
      const s2 = new Set([3, 2, 1]);
      const s3 = new Set([1, 2, 4]);

      expect(equals(s1, s2)).toBe(true);
      expect(equals(s1, s3)).toBe(false);
      expect(hash(s1)).toBe(hash(s2));
    });

    it("Given: Map instances with identical key-value entries in different orders, When: equals and hash evaluated, Then: returns true and identical hash", () => {
      const m1 = new Map<string, number>([
        ["a", 1],
        ["b", 2],
      ]);
      const m2 = new Map<string, number>([
        ["b", 2],
        ["a", 1],
      ]);
      const m3 = new Map<string, number>([
        ["a", 1],
        ["b", 99],
      ]);

      expect(equals(m1, m2)).toBe(true);
      expect(equals(m1, m3)).toBe(false);
      expect(hash(m1)).toBe(hash(m2));
    });

    it("Given: TypedArray buffers (Uint8Array), When: comparing byte contents, Then: asserts binary structural equality", () => {
      const u1 = new Uint8Array([1, 2, 3, 4]);
      const u2 = new Uint8Array([1, 2, 3, 4]);
      const u3 = new Uint8Array([1, 2, 3, 5]);

      expect(equals(u1, u2)).toBe(true);
      expect(equals(u1, u3)).toBe(false);
      expect(hash(u1)).toBe(hash(u2));
    });
  });

  describe("5. Cycle Detection & Recursive Reference Safety", () => {
    it("Given: circular self-referencing objects, When: equals and hash evaluated, Then: does not crash and detects isomorphic cycles", () => {
      interface CircularObj {
        val: number;
        self?: CircularObj;
      }

      const a: CircularObj = { val: 1 };
      a.self = a;

      const b: CircularObj = { val: 1 };
      b.self = b;

      const c: CircularObj = { val: 2 };
      c.self = c;

      expect(equals(a, b)).toBe(true);
      expect(equals(a, c)).toBe(false);

      // Hash execution does not stack-overflow on cycles
      const hA = hash(a);
      const hB = hash(b);
      expect(Number.isInteger(hA)).toBe(true);
      expect(hA).toBe(hB);
    });
  });

  describe("6. Ring Z/22Z Modular Equivalence & Invariant Conservation", () => {
    it("Given: integers congruent modulo 22, When: ringEquals and ringHash evaluated, Then: returns true and identical residue hashes", () => {
      // Modulo 22 congruences: 1 = 23 = -21 (mod 22)
      expect(ringEquals(1, 23, 22)).toBe(true);
      expect(ringEquals(-21, 1, 22)).toBe(true);
      expect(ringEquals(0, 22, 22)).toBe(true);
      expect(ringEquals(0, 44, 22)).toBe(true);
      expect(ringEquals(-22, 0, 22)).toBe(true);

      // Default modulus is 22
      expect(ringEquals(1, 23)).toBe(true);
      expect(ringEquals(-1, 21)).toBe(true);

      // Hash invariance under Ring Z/22Z
      expect(ringHash(1, 22)).toBe(ringHash(23, 22));
      expect(ringHash(-21, 22)).toBe(ringHash(1, 22));
      expect(ringHash(0, 22)).toBe(ringHash(44, 22));
      expect(ringHash(-22, 22)).toBe(ringHash(0, 22));
    });

    it("Given: Grand Matrix Invariants, When: ringEquals evaluated against expected residues, Then: confirms modular theorems", () => {
      const grandTotalSum = 3916; // 44 * F_11, congruent to 0 mod 22
      const cornerSum = 1690;     // congruent to 18 mod 22
      const antiDiagonalSum = 92; // congruent to 4 mod 22
      const mainDiagonalTrace = 1720; // congruent to 4 mod 22

      expect(ringEquals(grandTotalSum, 0, 22)).toBe(true);
      expect(ringEquals(cornerSum, 18, 22)).toBe(true);
      expect(ringEquals(antiDiagonalSum, 4, 22)).toBe(true);
      expect(ringEquals(mainDiagonalTrace, 4, 22)).toBe(true);

      // Anti-diagonal trace and main diagonal trace share the identical Z/22Z residue 4
      expect(ringEquals(antiDiagonalSum, mainDiagonalTrace, 22)).toBe(true);
      expect(ringHash(antiDiagonalSum, 22)).toBe(ringHash(mainDiagonalTrace, 22));
    });

    it("Given: complex nested structures compared with ringModulo option, When: numeric values match modulo 22, Then: structural equality holds", () => {
      const recordA = {
        invariants: { total: 3916, corner: 1690, antiDiag: 92 },
        name: "Jerusalem Matrix",
      };
      const recordB = {
        invariants: { total: 0, corner: 18, antiDiag: 4 },
        name: "Jerusalem Matrix",
      };

      // Standard equals fails because numbers differ
      expect(equals(recordA, recordB)).toBe(false);

      // Structural equals with ringModulo: 22 passes
      expect(structuralEquals(recordA, recordB, { ringModulo: 22 })).toBe(true);
    });

    it("Given: adversarial non-positive or invalid modulus, When: ringEquals called, Then: throws RangeError or TypeError", () => {
      expect(() => ringEquals(1, 2, 0)).toThrow(RangeError);
      expect(() => ringEquals(1, 2, -5)).toThrow(RangeError);
      expect(() => ringEquals(1, 2, NaN)).toThrow(TypeError);
      expect(() => ringEquals(1, 2, 2.5)).toThrow(TypeError);
    });
  });

  describe("7. Dual-API Function Overload Ergonomics (Data-First & Data-Last Pipe)", () => {
    it("Given: equals invoked in data-first and data-last pipe styles, When: evaluated, Then: produces identical results", () => {
      const a = { x: 10, y: 20 };
      const b = { x: 10, y: 20 };
      const c = { x: 10, y: 21 };

      // Data-first
      expect(equals(a, b)).toBe(true);
      expect(equals(a, c)).toBe(false);

      // Data-last via pipe
      expect(pipe(a, equals(b))).toBe(true);
      expect(pipe(a, equals(c))).toBe(false);
    });

    it("Given: ringEquals invoked in data-first and data-last pipe styles, When: evaluated, Then: produces identical results", () => {
      // Data-first
      expect(ringEquals(3916, 0, 22)).toBe(true);
      expect(ringEquals(1690, 18, 22)).toBe(true);

      // Data-last via pipe
      expect(pipe(3916, ringEquals(0))).toBe(true);
      expect(pipe(1690, ringEquals(18))).toBe(true);
      expect(pipe(92, ringEquals(4))).toBe(true);
    });
  });

  describe("8. Effect Equal and Hash Protocol Interoperability", () => {
    it("Given: custom classes implementing Equal.symbol and Hash.symbol, When: equals and Effect's Equal.equals invoked, Then: both respect custom protocol", () => {
      class Coordinate {
        constructor(
          public readonly row: number,
          public readonly col: number
        ) {}

        [Equal.symbol](that: unknown): boolean {
          return that instanceof Coordinate && this.row === that.row && this.col === that.col;
        }

        [Hash.symbol](): number {
          return (hash(this.row) * 31 + hash(this.col)) | 0;
        }

        equals(other: unknown): boolean {
          return this[Equal.symbol](other);
        }

        hash(): number {
          return this[Hash.symbol]();
        }
      }

      const c1 = new Coordinate(0, 3);
      const c2 = new Coordinate(0, 3);
      const c3 = new Coordinate(1, 2);

      // Our equals
      expect(equals(c1, c2)).toBe(true);
      expect(equals(c1, c3)).toBe(false);
      expect(hash(c1)).toBe(hash(c2));

      // Effect's native Equal.equals and Hash.hash
      expect(Equal.equals(c1, c2)).toBe(true);
      expect(Equal.equals(c1, c3)).toBe(false);
      expect(Hash.hash(c1)).toBe(Hash.hash(c2));
    });

    it("Given: ValueObject base class, When: subclassed, Then: automatically provides full value semantics, hash, and DevEx methods", () => {
      class CipherKey extends ValueObject {
        constructor(
          public readonly id: string,
          public readonly shift: number
        ) {
          super();
        }

        protected valueProperties(): Record<string, unknown> {
          return { id: this.id, shift: this.shift };
        }
      }

      const k1 = new CipherKey("alef", 7);
      const k2 = new CipherKey("alef", 7);
      const k3 = new CipherKey("bet", 7);

      expect(equals(k1, k2)).toBe(true);
      expect(equals(k1, k3)).toBe(false);
      expect(k1.equals(k2)).toBe(true);
      expect(k1.equals(k3)).toBe(false);
      expect(k1.hash()).toBe(k2.hash());

      // Protocol symbols present
      expect(Equal.equals(k1, k2)).toBe(true);
      expect(Hash.hash(k1)).toBe(Hash.hash(k2));

      // DevEx methods
      expect(typeof k1.toString()).toBe("string");
      expect(k1.toJSON()).toEqual({ id: "alef", shift: 7 });
      expect(k1.toDebugTable()).toContain("PROPERTY");
    });

    it("Given: createValueRecord factory, When: wrapping plain data, Then: returns an immutable object with value semantics", () => {
      const record1 = createValueRecord({ row: 0, col: 3, gematria: 1690 });
      const record2 = createValueRecord({ col: 3, row: 0, gematria: 1690 });
      const record3 = createValueRecord({ row: 1, col: 2, gematria: 92 });

      expect(record1.equals(record2)).toBe(true);
      expect(record1.equals(record3)).toBe(false);
      expect(record1.hash()).toBe(record2.hash());

      // Effect Equal protocol
      expect(Equal.equals(record1, record2)).toBe(true);
      expect(Equal.equals(record1, record3)).toBe(false);

      // DevEx
      expect(record1.toJSON()).toEqual({ row: 0, col: 3, gematria: 1690 });
      expect(record1.toDebugTable()).toContain("PROPERTY");
    });
  });

  describe("9. DevEx Inspection & Diagnostic Table Generation", () => {
    it("Given: inspectEquality called on two values, When: inspected, Then: returns structured diagnostic inspection with toString, toJSON, and toDebugTable", () => {
      const inspection: EqualityInspection = inspectEquality(
        { a: 1, b: 2 },
        { b: 2, a: 1 }
      );

      expect(inspection.areEqual).toBe(true);
      expect(inspection.leftType).toBe("object");
      expect(inspection.rightType).toBe("object");
      expect(inspection.leftHash).toBe(inspection.rightHash);

      // toString
      const str = inspection.toString();
      expect(str).toContain("areEqual: true");

      // toJSON
      const json = inspection.toJSON();
      expect(json.areEqual).toBe(true);
      expect(json.leftHash).toBe(inspection.leftHash);

      // toDebugTable
      const table = inspection.toDebugTable();
      expect(table).toContain("+----------------------+");
      expect(table).toContain("ARE EQUAL");
      expect(table).toContain("LEFT HASH");
    });

    it("Given: inspectHash called on a value, When: inspected, Then: returns 32-bit integer, hex, and binary representations", () => {
      const inspection: HashInspection = inspectHash(3916);

      expect(Number.isInteger(inspection.hashCode)).toBe(true);
      expect(inspection.hexHash.startsWith("0x")).toBe(true);
      expect(inspection.binaryHash.startsWith("0b")).toBe(true);
      expect(inspection.ringResidue22).toBe(0); // 3916 % 22 === 0

      expect(inspection.toString()).toContain("Hash(");
      expect(inspection.toJSON().hashCode).toBe(inspection.hashCode);
      expect(inspection.toDebugTable()).toContain("HASH CODE");
    });
  });

  describe("10. Effect Schema Validation Gates", () => {
    it("Given: EqualityOptionsSchema, When: validated with valid and invalid options, Then: parses or rejects according to contracts", () => {
      const validOptions: EqualityOptions = {
        ringModulo: 22,
        epsilon: 1e-9,
        strictPrototypes: true,
      };

      const parsed = Schema.decodeUnknownSync(EqualityOptionsSchema)(validOptions);
      expect(parsed.ringModulo).toBe(22);
      expect(parsed.epsilon).toBe(1e-9);

      // Negative modulo should fail
      expect(() =>
        Schema.decodeUnknownSync(EqualityOptionsSchema)({ ringModulo: -1 })
      ).toThrow();
    });

    it("Given: EqualityInspectionSchema and HashInspectionSchema, When: validating inspection reports, Then: conforms to Effect Schema propositions", () => {
      const eqReport = inspectEquality(42, 42);
      const decodedEq = Schema.decodeUnknownSync(EqualityInspectionSchema)(eqReport.toJSON());
      expect(decodedEq.areEqual).toBe(true);

      const hashReport = inspectHash("keystone");
      const decodedHash = Schema.decodeUnknownSync(HashInspectionSchema)(hashReport.toJSON());
      expect(decodedHash.valueType).toBe("string");
    });
  });
});
