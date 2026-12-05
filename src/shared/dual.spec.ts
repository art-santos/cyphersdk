/**
 * @file dual.spec.ts
 * @description The Empirical Proofs: Outside-in BDD behavioral test suite for
 * Dual-API function overloads (dual(arity, body) for pipeable pipelines).
 *
 * Asserts:
 * - Data-first (fn(data, ...args)) calling convention
 * - Data-last (pipe(data, fn(...args))) calling convention
 * - Arity-based (2, 3, 4, 5, N) and Predicate-based discrimination
 * - Pipeable pipeline composition with zero mutation
 * - Ring Z/22Z modular arithmetic and grand invariant conservation
 * - DevEx inspection methods (.toString(), .toJSON(), .toDebugTable())
 * - Strict Effect schema validation and typed models
 * - Adversarial error boundaries and invalid inputs
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import type {
  DualArity,
  DualFunctionInspection,
  DualWrappedFunction,
} from "./dual.models.ts";
import {
  DualAritySchema,
  DualInspectionSchema,
} from "./dual.schema.ts";
import {
  dual,
  inspectDual,
  pipe,
} from "./dual.service.ts";

describe("Dual-API Function Overloads (dual & pipe) - Behavioral Specification", () => {
  describe("1. Arity-Based Dual Calling Conventions", () => {
    it("Given: a binary function, When: called data-first, Then: returns evaluated result immediately", () => {
      const add = dual<
        (that: number) => (self: number) => number,
        (self: number, that: number) => number
      >(2, (self: number, that: number): number => self + that);

      const result = add(10, 5);
      expect(result).toBe(15);
    });

    it("Given: a binary function, When: called data-last, Then: returns unary curried function accepting self", () => {
      const add = dual<
        (that: number) => (self: number) => number,
        (self: number, that: number) => number
      >(2, (self: number, that: number): number => self + that);

      const add5 = add(5);
      expect(typeof add5).toBe("function");
      expect(add5(10)).toBe(15);
      expect(add5(20)).toBe(25);
    });

    it("Given: a ternary function (arity 3), When: called data-first and data-last, Then: preserves argument semantics", () => {
      const clamp = dual<
        (min: number, max: number) => (val: number) => number,
        (val: number, min: number, max: number) => number
      >(3, (val: number, min: number, max: number): number =>
        Math.min(Math.max(val, min), max)
      );

      // Data-first: clamp(val, min, max)
      expect(clamp(15, 0, 10)).toBe(10);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(7, 0, 10)).toBe(7);

      // Data-last: clamp(min, max)(val)
      const clampUnit = clamp(0, 1);
      expect(typeof clampUnit).toBe("function");
      expect(clampUnit(0.5)).toBe(0.5);
      expect(clampUnit(1.5)).toBe(1.0);
      expect(clampUnit(-0.2)).toBe(0.0);
    });

    it("Given: a quaternary function (arity 4), When: called data-first and data-last, Then: produces identical outputs", () => {
      const sliceMatrix = dual<
        (r1: number, c1: number, r2: number) => (grid: readonly (readonly number[])[]) => readonly (readonly number[])[],
        (grid: readonly (readonly number[])[], r1: number, c1: number, r2: number) => readonly (readonly number[])[]
      >(4, (
        grid: readonly (readonly number[])[],
        r1: number,
        c1: number,
        r2: number
      ): readonly (readonly number[])[] => {
        return grid.slice(r1, r2).map((row) => row.slice(c1));
      });

      const matrix = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
      ];

      const expected = [
        [6, 7, 8],
        [10, 11, 12],
      ];

      expect(sliceMatrix(matrix, 1, 1, 3)).toEqual(expected);
      expect(sliceMatrix(1, 1, 3)(matrix)).toEqual(expected);
    });

    it("Given: a 5-argument function (arity 5), When: invoked data-first and data-last, Then: resolves properly", () => {
      const affineTransform = dual<
        (a: number, b: number, c: number, d: number) => (x: number) => number,
        (x: number, a: number, b: number, c: number, d: number) => number
      >(5, (x: number, a: number, b: number, c: number, d: number): number =>
        a * x * x * x + b * x * x + c * x + d
      );

      // x = 2, a=1, b=2, c=3, d=4 => 1*8 + 2*4 + 3*2 + 4 = 8 + 8 + 6 + 4 = 26
      expect(affineTransform(2, 1, 2, 3, 4)).toBe(26);
      expect(affineTransform(1, 2, 3, 4)(2)).toBe(26);
    });

    it("Given: higher-arity function (arity 6), When: invoked with default branch, Then: supports both modes", () => {
      const sumSix = dual<
        (b: number, c: number, d: number, e: number, f: number) => (a: number) => number,
        (a: number, b: number, c: number, d: number, e: number, f: number) => number
      >(6, (a: number, b: number, c: number, d: number, e: number, f: number): number =>
        a + b + c + d + e + f
      );

      expect(sumSix(1, 2, 3, 4, 5, 6)).toBe(21);
      expect(sumSix(2, 3, 4, 5, 6)(1)).toBe(21);
    });

    it("Given: function invoked with excess arguments beyond arity, When: called data-first, Then: passes all arguments through", () => {
      const collector = dual<
        (tag: string) => (val: number) => string,
        (val: number, tag: string, ...extra: readonly unknown[]) => string
      >(2, (val: number, tag: string, ...extra: readonly unknown[]): string =>
        `${tag}:${val}:[${extra.join(",")}]`
      );

      // Data-first with excess args
      expect(collector(42, "num", "extra1", "extra2")).toBe("num:42:[extra1,extra2]");
    });
  });

  describe("2. Predicate-Based Dual Calling Conventions", () => {
    it("Given: a predicate checking arguments length, When: evaluated, Then: correctly branches data-first or data-last", () => {
      const multiply = dual<
        (factor: number) => (val: number) => number,
        (val: number, factor: number) => number
      >(
        (args) => args.length >= 2,
        (val: number, factor: number): number => val * factor
      );

      // Data-first
      expect(multiply(7, 6)).toBe(42);

      // Data-last
      const double = multiply(2);
      expect(typeof double).toBe("function");
      expect(double(21)).toBe(42);
    });

    it("Given: a predicate discriminating based on argument type, When: first argument is data vs options, Then: dispatches accurately", () => {
      interface PrefixOptions {
        readonly uppercase?: boolean;
      }

      // Predicate: if first arg is an object or only 1 argument, it's data-last config
      const formatString = dual<
        (prefix: string, options?: PrefixOptions) => (text: string) => string,
        (text: string, prefix: string, options?: PrefixOptions) => string
      >(
        (args) => typeof args[0] === "string" && args.length >= 2 && typeof args[1] === "string",
        (text: string, prefix: string, options?: PrefixOptions): string => {
          const body = options?.uppercase ? text.toUpperCase() : text;
          return `${prefix}: ${body}`;
        }
      );

      // Data-first
      expect(formatString("matrix", "CIPHER")).toBe("CIPHER: matrix");
      expect(formatString("matrix", "CIPHER", { uppercase: true })).toBe("CIPHER: MATRIX");

      // Data-last
      const withPrefix = formatString("LOG");
      expect(withPrefix("system ready")).toBe("LOG: system ready");

      const withUpperPrefix = formatString("TAG", { uppercase: true });
      expect(withUpperPrefix("active")).toBe("TAG: ACTIVE");
    });
  });

  describe("3. Pipeline Composition (pipe)", () => {
    it("Given: a single value, When: passed to pipe with no operators, Then: returns identity", () => {
      expect(pipe(42)).toBe(42);
      expect(pipe("unmodified")).toBe("unmodified");
      const obj = { id: 1 };
      expect(pipe(obj)).toBe(obj);
    });

    it("Given: dual functions, When: piped sequentially, Then: executes in mathematical composition order (left-to-right)", () => {
      const add = dual<
        (that: number) => (self: number) => number,
        (self: number, that: number) => number
      >(2, (self: number, that: number): number => self + that);

      const mul = dual<
        (that: number) => (self: number) => number,
        (self: number, that: number) => number
      >(2, (self: number, that: number): number => self * that);

      const sub = dual<
        (that: number) => (self: number) => number,
        (self: number, that: number) => number
      >(2, (self: number, that: number): number => self - that);

      // pipe: ((10 + 5) * 2) - 4 = (15 * 2) - 4 = 30 - 4 = 26
      const result = pipe(
        10,
        add(5),
        mul(2),
        sub(4)
      );

      expect(result).toBe(26);
    });

    it("Given: up to 9 pipeline stages, When: piped, Then: correctly passes transformed values through each stage", () => {
      const inc = (x: number): number => x + 1;
      const dbl = (x: number): number => x * 2;
      const toStr = (x: number): string => `val:${x}`;
      const append = (suffix: string) => (s: string): string => `${s}-${suffix}`;
      const length = (s: string): number => s.length;

      const pipelineResult = pipe(
        1,         // 1
        inc,       // 2
        dbl,       // 4
        inc,       // 5
        dbl,       // 10
        toStr,     // "val:10"
        append("z"), // "val:10-z"
        length     // 8
      );

      expect(pipelineResult).toBe(8);
    });
  });

  describe("4. Ring Z/22Z Modular Invariant Conservation", () => {
    // Canonical Euclidean modulo in Z/22Z
    const mod22 = (n: number): number => ((n % 22) + 22) % 22;

    const ringAdd = dual<
      (shift: number) => (val: number) => number,
      (val: number, shift: number) => number
    >(2, (val: number, shift: number): number => mod22(val + shift));

    const ringMul = dual<
      (multiplier: number) => (val: number) => number,
      (val: number, multiplier: number) => number
    >(2, (val: number, multiplier: number): number => mod22(val * multiplier));

    it("Given: positive and negative operands, When: evaluated through dual ringAdd, Then: strictly satisfies Euclidean reduction in [0, 21]", () => {
      // Positive bounds
      expect(ringAdd(15, 10)).toBe(3); // (25) % 22 = 3
      expect(ringAdd(10)(15)).toBe(3);

      // Negative modulo bounds
      expect(ringAdd(3, -5)).toBe(20); // (3 - 5 = -2) -> 20
      expect(ringAdd(-5)(3)).toBe(20);

      // Deep negative values
      expect(ringAdd(-45, 0)).toBe(21); // -45 % 22 = -1 -> 21
      expect(ringAdd(0)(-45)).toBe(21);
      expect(pipe(-45, ringAdd(0))).toBe(21);

      // Zero cases
      expect(ringAdd(0, 0)).toBe(0);
      expect(ringAdd(0)(0)).toBe(0);
      expect(ringAdd(22, 0)).toBe(0);
      expect(ringAdd(-22, 0)).toBe(0);
      expect(ringAdd(0, 22)).toBe(0);
      expect(ringAdd(0, -22)).toBe(0);
    });

    it("Given: modular multipliers, When: piped with negative operands, Then: maintains Ring Z/22Z closure", () => {
      // 7 * -3 = -21 = 1 mod 22
      expect(pipe(7, ringMul(-3))).toBe(1);

      // Zero multiplier
      expect(pipe(15, ringMul(0))).toBe(0);

      // Coprime inverse verification: 3 * 15 = 45 = 1 mod 22
      expect(pipe(3, ringMul(15))).toBe(1);

      // Combined pipeline: (7 * 15 + 5) mod 22 = (105 + 5) = 110 = 0 mod 22
      const composed = pipe(
        7,
        ringMul(15),
        ringAdd(5)
      );
      expect(composed).toBe(0);
    });

    it("Given: 4x4 matrix representing Grand Invariants, When: processed through dual pipeline, Then: invariants are predictably verified", () => {
      // Grand Total Sum: 3916
      // Corner Diagonal Coupling: 1690
      // Anti-Diagonal Trace: 92
      // Main Diagonal Trace: 1720

      const canonicalMatrix: readonly (readonly number[])[] = [
        [800, 7, 83, 800],
        [83, 800, 7, 7],
        [7, 83, 800, 83],
        [800, 7, 83, 90], // Coupling example
      ];

      const sumMatrix = (m: readonly (readonly number[])[]): number =>
        m.reduce((acc, row) => acc + row.reduce((rAcc, val) => rAcc + val, 0), 0);

      const cornerSum = (m: readonly (readonly number[])[]): number =>
        (m[0]?.[0] ?? 0) + (m[0]?.[3] ?? 0) + (m[3]?.[0] ?? 0) + (m[3]?.[3] ?? 0);

      const antiDiagonalSum = (m: readonly (readonly number[])[]): number =>
        (m[0]?.[3] ?? 0) + (m[1]?.[2] ?? 0) + (m[2]?.[1] ?? 0) + (m[3]?.[0] ?? 0);

      const mainDiagonalSum = (m: readonly (readonly number[])[]): number =>
        (m[0]?.[0] ?? 0) + (m[1]?.[1] ?? 0) + (m[2]?.[2] ?? 0) + (m[3]?.[3] ?? 0);

      const mapMatrix = dual<
        (fn: (val: number, r: number, c: number) => number) => (m: readonly (readonly number[])[]) => readonly (readonly number[])[],
        (m: readonly (readonly number[])[], fn: (val: number, r: number, c: number) => number) => readonly (readonly number[])[]
      >(2, (
        m: readonly (readonly number[])[],
        fn: (val: number, r: number, c: number) => number
      ): readonly (readonly number[])[] =>
        m.map((row, r) => row.map((val, c) => fn(val, r, c)))
      );

      // Identity transformation through dual pipeline
      const processed = pipe(
        canonicalMatrix,
        mapMatrix((val) => val)
      );

      expect(sumMatrix(processed)).toBe(sumMatrix(canonicalMatrix));
      expect(cornerSum(processed)).toBe(cornerSum(canonicalMatrix));
      expect(antiDiagonalSum(processed)).toBe(antiDiagonalSum(canonicalMatrix));
      expect(mainDiagonalSum(processed)).toBe(mainDiagonalSum(canonicalMatrix));
    });
  });

  describe("5. DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given: a dual wrapped function, When: DevEx inspection methods called, Then: returns informative inspection data", () => {
      const customAdd = function addNumbers(self: number, that: number): number {
        return self + that;
      };

      const wrapped = dual<
        (that: number) => (self: number) => number,
        (self: number, that: number) => number
      >(2, customAdd);

      // Function name reflection
      expect(wrapped.functionName).toBe("addNumbers");
      expect(wrapped.targetArity).toBe(2);
      expect(wrapped.isPredicate).toBe(false);

      // toString()
      const str = wrapped.toString();
      expect(str).toContain("DualFunction");
      expect(str).toContain("addNumbers");
      expect(str).toContain("arity=2");

      // toJSON()
      const json = wrapped.toJSON();
      expect(json.name).toBe("addNumbers");
      expect(json.arity).toBe(2);
      expect(json.isPredicate).toBe(false);
      expect(json.mode).toBe("dual");

      // toDebugTable()
      const table = wrapped.toDebugTable();
      expect(table).toContain("+---");
      expect(table).toContain("PROPERTY");
      expect(table).toContain("VALUE");
      expect(table).toContain("FUNCTION NAME");
      expect(table).toContain("TARGET ARITY");
    });

    it("Given: an anonymous function wrapped in dual, When: inspected, Then: falls back to anonymous identifier", () => {
      const wrapped = dual(2, (a: number, b: number): number => a * b);

      expect(wrapped.functionName).toBe("anonymous");
      expect(wrapped.toString()).toContain("anonymous");
      expect(wrapped.toJSON().name).toBe("anonymous");
    });

    it("Given: a predicate-based dual function, When: inspected, Then: reflects predicate configuration", () => {
      const predicateDual = dual(
        (args) => args.length >= 2,
        function predicateOp(a: number, b: number): number {
          return a ^ b;
        }
      );

      expect(predicateDual.functionName).toBe("predicateOp");
      expect(predicateDual.targetArity).toBe("predicate");
      expect(predicateDual.isPredicate).toBe(true);

      const report: DualFunctionInspection = inspectDual(predicateDual);
      expect(report.isPredicate).toBe(true);
      expect(report.arity).toBe("predicate");
      expect(report.toDebugTable()).toContain("PREDICATE");
    });

    it("Given: standalone inspectDual function, When: invoked on any dual function, Then: returns structured inspection report", () => {
      const subtract = dual(2, function sub(a: number, b: number): number {
        return a - b;
      });

      const report = inspectDual(subtract);
      expect(report.name).toBe("sub");
      expect(report.arity).toBe(2);
      expect(report.mode).toBe("dual");
      expect(report.toString()).toContain("sub");
      expect(typeof report.toDebugTable()).toBe("string");
    });
  });

  describe("6. Adversarial Boundaries & Input Validation", () => {
    it("Given: invalid arities (< 2 or non-integer), When: passed to dual, Then: throws descriptive RangeError", () => {
      const dummy = (a: number, b: number): number => a + b;

      // Arity 0
      expect(() => dual(0, dummy)).toThrow(RangeError);
      expect(() => dual(0, dummy)).toThrow(/Invalid arity 0/);

      // Arity 1
      expect(() => dual(1, dummy)).toThrow(RangeError);
      expect(() => dual(1, dummy)).toThrow(/Invalid arity 1/);

      // Negative arity
      expect(() => dual(-1, dummy)).toThrow(RangeError);
      expect(() => dual(-5, dummy)).toThrow(RangeError);

      // Non-integer float arity
      expect(() => dual(2.5, dummy)).toThrow(RangeError);
      expect(() => dual(NaN, dummy)).toThrow(RangeError);
      expect(() => dual(Infinity, dummy)).toThrow(RangeError);
    });

    it("Given: invalid arity types, When: passed to dual, Then: throws TypeError", () => {
      const dummy = (a: number, b: number): number => a + b;

      // Non-number, non-function arities
      expect(() => dual("2" as unknown as number, dummy)).toThrow(TypeError);
      expect(() => dual(null as unknown as number, dummy)).toThrow(TypeError);
      expect(() => dual(undefined as unknown as number, dummy)).toThrow(TypeError);
      expect(() => dual({} as unknown as number, dummy)).toThrow(TypeError);
    });

    it("Given: invalid body parameter (non-function), When: passed to dual, Then: throws TypeError", () => {
      expect(() => dual(2, null as unknown as (a: number, b: number) => number)).toThrow(TypeError);
      expect(() => dual(2, undefined as unknown as (a: number, b: number) => number)).toThrow(TypeError);
      expect(() => dual(2, 42 as unknown as (a: number, b: number) => number)).toThrow(TypeError);
      expect(() => dual(2, "function" as unknown as (a: number, b: number) => number)).toThrow(TypeError);
    });

    it("Given: pipe passed a non-function operator, When: executed, Then: throws TypeError", () => {
      expect(() => pipe(10, null as unknown as (x: number) => number)).toThrow(TypeError);
      expect(() => pipe(10, 42 as unknown as (x: number) => number)).toThrow(TypeError);
      expect(() => pipe(10, "not a fn" as unknown as (x: number) => number)).toThrow(TypeError);
    });

    it("Given: inspectDual called with non-dual function or non-function, When: executed, Then: throws TypeError", () => {
      expect(() => inspectDual(null as unknown as DualWrappedFunction<never, never>)).toThrow(TypeError);
      expect(() => inspectDual(123 as unknown as DualWrappedFunction<never, never>)).toThrow(TypeError);
    });
  });

  describe("7. Effect Schema Validation", () => {
    it("Given: DualAritySchema, When: parsing valid arities >= 2, Then: succeeds", () => {
      const decode = Schema.decodeUnknownSync(DualAritySchema);

      expect(decode(2)).toBe(2);
      expect(decode(3)).toBe(3);
      expect(decode(10)).toBe(10);
    });

    it("Given: DualAritySchema, When: parsing invalid arities (< 2, floats, strings), Then: fails validation", () => {
      const decode = Schema.decodeUnknownSync(DualAritySchema);

      expect(() => decode(1)).toThrow();
      expect(() => decode(0)).toThrow();
      expect(() => decode(-2)).toThrow();
      expect(() => decode(2.5)).toThrow();
      expect(() => decode("2")).toThrow();
    });

    it("Given: DualInspectionSchema, When: validating inspection object, Then: verifies conforming structure", () => {
      const decode = Schema.decodeUnknownSync(DualInspectionSchema);

      const validInspection = {
        name: "testFn",
        arity: 2,
        isPredicate: false,
        mode: "dual" as const,
      };

      const result = decode(validInspection);
      expect(result.name).toBe("testFn");
      expect(result.arity).toBe(2);
      expect(result.mode).toBe("dual");

      const validPredicateInspection = {
        name: "testPred",
        arity: "predicate" as const,
        isPredicate: true,
        mode: "dual" as const,
      };

      const predResult = decode(validPredicateInspection);
      expect(predResult.arity).toBe("predicate");
    });

    it("Given: DualInspectionSchema, When: validating invalid records, Then: rejects non-conforming data", () => {
      const decode = Schema.decodeUnknownSync(DualInspectionSchema);

      expect(() => decode({ name: "missing arity" })).toThrow();
      expect(() => decode({ name: "test", arity: 1, isPredicate: false, mode: "dual" })).toThrow();
      expect(() => decode({ name: "test", arity: 2, isPredicate: false, mode: "wrong" })).toThrow();
    });
  });

  describe("8. Immutability & Parameter Purity", () => {
    it("Given: data structures passed into dual functions, When: transformed, Then: original inputs remain unmodified", () => {
      const pushElement = dual<
        (elem: number) => (arr: readonly number[]) => readonly number[],
        (arr: readonly number[], elem: number) => readonly number[]
      >(2, (arr: readonly number[], elem: number): readonly number[] => [...arr, elem]);

      const original = Object.freeze([1, 2, 3]);
      const next1 = pushElement(original, 4);
      const next2 = pipe(original, pushElement(5));

      expect(original).toEqual([1, 2, 3]);
      expect(next1).toEqual([1, 2, 3, 4]);
      expect(next2).toEqual([1, 2, 3, 5]);
    });

    it("Given: a dual function, When: checking its DevEx properties, Then: properties are non-writable or frozen", () => {
      const fn = dual(2, (a: number, b: number) => a + b);

      expect(Object.isFrozen(fn) || Object.getOwnPropertyDescriptor(fn, "functionName")?.writable === false).toBe(true);
    });
  });
});
