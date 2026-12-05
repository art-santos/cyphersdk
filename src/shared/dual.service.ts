/**
 * @file dual.service.ts
 * @description The Constructive Proof: Dual-API function overload primitives and
 * pipeable pipeline combinator.
 *
 * Implements:
 * - Data-First `fn(data, ...args)` and Data-Last `pipe(data, fn(...args))` calling conventions
 * - Arity-based (2..N) and Predicate-based discrimination
 * - Pipeable sequential functional pipeline combinator `pipe`
 * - DevEx inspection methods (.toString(), .toJSON(), .toDebugTable())
 *
 * Mathematical Invariants:
 * - Ring Z/22Z safe Euclidean reduction: `((n % 22) + 22) % 22`
 * - Pure, deterministic, 100% offline immutability
 */

import type {
  AnyDualFunction,
  DualArity,
  DualCurried,
  DualFunctionInspection,
  DualWrappedFunction,
} from "./dual.models.ts";

/**
 * Builds an ASCII debug table for inspecting dual function metadata.
 *
 * @param name Function name.
 * @param arity Target arity or "predicate".
 * @param isPredicate Whether discrimination uses a predicate.
 * @returns Multi-line formatted ASCII table.
 */
function renderDebugTable(
  name: string,
  arity: number | "predicate",
  isPredicate: boolean
): string {
  const col1 = 20;
  const col2 = 28;
  const sep = `+${"-".repeat(col1 + 2)}+${"-".repeat(col2 + 2)}+`;
  const header = `| ${"PROPERTY".padEnd(col1)} | ${"VALUE".padEnd(col2)} |`;
  const rows = [
    `| ${"FUNCTION NAME".padEnd(col1)} | ${name.slice(0, col2).padEnd(col2)} |`,
    `| ${"TARGET ARITY".padEnd(col1)} | ${String(arity).slice(0, col2).padEnd(col2)} |`,
    `| ${"PREDICATE".padEnd(col1)} | ${String(isPredicate).slice(0, col2).padEnd(col2)} |`,
    `| ${"CALLING CONVENTION".padEnd(col1)} | ${"DUAL (DATA-FIRST & LAST)".slice(0, col2).padEnd(col2)} |`,
  ];
  return [sep, header, sep, ...rows, sep].join("\n");
}

/**
 * Wraps an uncurried function in a dual-convention calling interface, supporting both
 * Data-First `fn(data, ...args)` and Data-Last (pipeable) `pipe(data, fn(...args))`.
 *
 * Mathematical Logic:
 * In modular cipher transformations over Quotient Ring $\mathbb{Z}/22\mathbb{Z}$,
 * operations are modeled as state transitions: $S_{t+1} = T(S_t, k)$.
 * Dual-API ergonomics permit both direct application $T(S, k)$ and point-free
 * pipeline threading $S \xrightarrow{pipe} T(k)$.
 * Euclidean modulo guarantees closure:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @template DataLast Curried data-last signature `(...args) => (data) => Result`.
 * @template DataFirst Uncurried data-first signature `(data, ...args) => Result`.
 * @param arity Parameter arity integer (>= 2) or discrimination predicate `(args) => boolean`.
 * @param body Core uncurried implementation function receiving data as its first argument.
 * @returns Immutable dual-convention wrapped function equipped with DevEx inspection methods.
 *
 * @throws {TypeError} If `body` is not a function or `arity` is not a valid number/function.
 * @throws {RangeError} If numeric `arity` is less than 2, NaN, or not an integer.
 *
 * @complexity $O(1)$ constant overhead dispatch per function invocation.
 *
 * @example
 * ```typescript
 * import { dual, pipe } from "./dual.service.ts";
 *
 * const add = dual<
 *   (that: number) => (self: number) => number,
 *   (self: number, that: number) => number
 * >(2, (self: number, that: number): number => self + that);
 *
 * // Data-first
 * const r1 = add(10, 5); // 15
 *
 * // Data-last via pipe
 * const r2 = pipe(10, add(5)); // 15
 * ```
 */
export function dual<
  DataLast extends AnyDualFunction,
  DataFirst extends AnyDualFunction
>(
  arity: DualArity,
  body: DataFirst
): DualWrappedFunction<DataLast, DataFirst>;
export function dual<First, Rest extends readonly unknown[], Ret>(
  arity: DualArity,
  body: (first: First, ...rest: Rest) => Ret
): DualWrappedFunction<DualCurried<(first: First, ...rest: Rest) => Ret>, (first: First, ...rest: Rest) => Ret>;
export function dual(
  arity: DualArity,
  body: AnyDualFunction
): unknown {
  if (typeof body !== "function") {
    throw new TypeError(`Expected body to be a function, received: ${body === null ? "null" : typeof body}`);
  }

  const isPredicate = typeof arity === "function";

  if (typeof arity === "number") {
    if (!Number.isInteger(arity) || Number.isNaN(arity) || !Number.isFinite(arity) || arity < 2) {
      throw new RangeError(`Invalid arity ${arity}. Dual function arity must be an integer >= 2`);
    }
  } else if (!isPredicate) {
    throw new TypeError(
      `Expected arity to be a positive integer >= 2 or a predicate function, received: ${arity === null ? "null" : typeof arity}`
    );
  }

  const fnName = body.name && body.name.length > 0 ? body.name : "anonymous";
  const targetArity: number | "predicate" = isPredicate ? "predicate" : arity;
  const typedBody = body as (...args: readonly unknown[]) => unknown;

  let dualFn: (...args: readonly unknown[]) => unknown;

  if (isPredicate) {
    const predicate = arity;
    dualFn = function (this: unknown, ...args: readonly unknown[]): unknown {
      if (predicate(args)) {
        return typedBody(...args);
      }
      return function (self: unknown): unknown {
        return typedBody(self, ...args);
      };
    };
  } else {
    switch (arity) {
      case 2:
        dualFn = function (this: unknown, a?: unknown, b?: unknown, ...extra: readonly unknown[]): unknown {
          if (arguments.length >= 2) {
            return typedBody(a, b, ...extra);
          }
          return function (self: unknown): unknown {
            return typedBody(self, a);
          };
        };
        break;

      case 3:
        dualFn = function (this: unknown, a?: unknown, b?: unknown, c?: unknown, ...extra: readonly unknown[]): unknown {
          if (arguments.length >= 3) {
            return typedBody(a, b, c, ...extra);
          }
          return function (self: unknown): unknown {
            return typedBody(self, a, b);
          };
        };
        break;

      case 4:
        dualFn = function (
          this: unknown,
          a?: unknown,
          b?: unknown,
          c?: unknown,
          d?: unknown,
          ...extra: readonly unknown[]
        ): unknown {
          if (arguments.length >= 4) {
            return typedBody(a, b, c, d, ...extra);
          }
          return function (self: unknown): unknown {
            return typedBody(self, a, b, c);
          };
        };
        break;

      case 5:
        dualFn = function (
          this: unknown,
          a?: unknown,
          b?: unknown,
          c?: unknown,
          d?: unknown,
          e?: unknown,
          ...extra: readonly unknown[]
        ): unknown {
          if (arguments.length >= 5) {
            return typedBody(a, b, c, d, e, ...extra);
          }
          return function (self: unknown): unknown {
            return typedBody(self, a, b, c, d);
          };
        };
        break;

      default:
        dualFn = function (this: unknown, ...args: readonly unknown[]): unknown {
          if (args.length >= arity) {
            return typedBody(...args);
          }
          return function (self: unknown): unknown {
            return typedBody(self, ...args);
          };
        };
        break;
    }
  }

  const toString = (): string => `[DualFunction: ${fnName} (arity=${String(targetArity)})]`;
  const toJSON = (): Record<string, unknown> => ({
    name: fnName,
    arity: targetArity,
    isPredicate,
    mode: "dual",
  });
  const toDebugTable = (): string => renderDebugTable(fnName, targetArity, isPredicate);

  Object.defineProperties(dualFn, {
    functionName: { value: fnName, enumerable: true, writable: false, configurable: false },
    targetArity: { value: targetArity, enumerable: true, writable: false, configurable: false },
    isPredicate: { value: isPredicate, enumerable: true, writable: false, configurable: false },
    mode: { value: "dual", enumerable: true, writable: false, configurable: false },
    toString: { value: toString, enumerable: true, writable: false, configurable: false },
    toJSON: { value: toJSON, enumerable: true, writable: false, configurable: false },
    toDebugTable: { value: toDebugTable, enumerable: true, writable: false, configurable: false },
  });

  return dualFn;
}

/**
 * Sequential left-to-right pipeable pipeline combinator. Passes an initial value
 * through zero or more transformation functions.
 *
 * Mathematical Logic:
 * Represents associative left-to-right morphism composition:
 * $$(f_n \circ \dots \circ f_2 \circ f_1)(a) = f_n(\dots(f_2(f_1(a))))$$
 * Preserves deterministic immutability and offline purity.
 *
 * @param a Initial seed value.
 * @param ops Sequential unary operators.
 * @returns Resulting transformed value.
 *
 * @throws {TypeError} If any operator in `ops` is not a function.
 *
 * @complexity $O(K)$ where $K$ is the number of pipeline operations.
 *
 * @example
 * ```typescript
 * import { pipe } from "./dual.service.ts";
 *
 * const result = pipe(
 *   10,
 *   (x: number) => x + 5,
 *   (x: number) => x * 2
 * ); // 30
 * ```
 */
export function pipe<A>(a: A): A;
export function pipe<A, B>(a: A, ab: (a: A) => B): B;
export function pipe<A, B, C>(a: A, ab: (a: A) => B, bc: (b: B) => C): C;
export function pipe<A, B, C, D>(a: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D): D;
export function pipe<A, B, C, D, E>(a: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D, de: (d: D) => E): E;
export function pipe<A, B, C, D, E, F>(a: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D, de: (d: D) => E, ef: (e: E) => F): F;
export function pipe<A, B, C, D, E, F, G>(a: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D, de: (d: D) => E, ef: (e: E) => F, fg: (f: F) => G): G;
export function pipe<A, B, C, D, E, F, G, H>(a: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D, de: (d: D) => E, ef: (e: E) => F, fg: (f: F) => G, gh: (g: G) => H): H;
export function pipe<A, B, C, D, E, F, G, H, I>(a: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D, de: (d: D) => E, ef: (e: E) => F, fg: (f: F) => G, gh: (g: G) => H, hi: (h: H) => I): I;
export function pipe(a: unknown, ...ops: readonly ((val: unknown) => unknown)[]): unknown {
  let current = a;
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (typeof op !== "function") {
      throw new TypeError(`Expected pipeline operator at index ${i} to be a function, received: ${op === null ? "null" : typeof op}`);
    }
    current = op(current);
  }
  return current;
}

/**
 * Extracts a structured DevEx inspection report from any dual-convention function.
 *
 * @param fn A dual-convention wrapped function.
 * @returns A structured inspection report containing function name, arity, predicate state, and views.
 *
 * @throws {TypeError} If `fn` is not a function.
 *
 * @complexity $O(1)$ constant time metadata extraction.
 *
 * @example
 * ```typescript
 * import { dual, inspectDual } from "./dual.service.ts";
 *
 * const fn = dual(2, (a: number, b: number) => a + b);
 * const report = inspectDual(fn);
 * console.log(report.toString());
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectDual(fn: unknown): DualFunctionInspection {
  if (typeof fn !== "function" || fn === null) {
    throw new TypeError(`Expected dual function, received: ${fn === null ? "null" : typeof fn}`);
  }

  const rec = fn as unknown as Record<string, unknown>;
  const name = typeof rec["functionName"] === "string" ? rec["functionName"] : (fn.name || "anonymous");
  const arity: number | "predicate" =
    typeof rec["targetArity"] === "number" || rec["targetArity"] === "predicate"
      ? (rec["targetArity"] as number | "predicate")
      : (fn.length >= 2 ? fn.length : 2);
  const isPredicate = rec["isPredicate"] === true;
  const mode = "dual" as const;

  const report: DualFunctionInspection = {
    name,
    arity,
    isPredicate,
    mode,
    toString(): string {
      return `[DualFunction: ${name} (arity=${String(arity)})]`;
    },
    toJSON(): Record<string, unknown> {
      return { name, arity, isPredicate, mode };
    },
    toDebugTable(): string {
      return renderDebugTable(name, arity, isPredicate);
    },
  };

  return Object.freeze(report);
}
