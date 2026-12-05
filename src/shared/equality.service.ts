/**
 * @file equality.service.ts
 * @description The Constructive Proof: Deterministic pure functional algorithms for
 * Value Semantics, Fast Structural Equality, and 32-bit Integer Hashing (Step 50).
 *
 * Implements:
 * - Deterministic, collision-resistant 32-bit integer structural hash algorithm
 * - Fast-path structural equality comparator with cycle detection
 * - Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ modular congruence equivalence
 * - Dual-API calling conventions (`equals(a, b)` and `pipe(a, equals(b))`)
 * - Effect-TS protocol interop (`Equal.symbol`, `Hash.symbol`)
 * - ValueObject abstract base class and createValueRecord factory
 * - DevEx inspection protocols (.toString(), .toJSON(), .toDebugTable())
 *
 * Mathematical Invariants:
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ safe Euclidean reduction: `((n % 22) + 22) % 22`
 * - Matrix Grand Total: $3916 \equiv 0 \pmod{22}$ ($44 \times F_{11} = T_{88}$)
 * - Corner Coupling Sum: $1690 \equiv 18 \pmod{22}$
 * - Anti-Diagonal Sum: $92 \equiv 4 \pmod{22}$
 * - Main Diagonal Trace: $1720 \equiv 4 \pmod{22}$
 * - Hash determinism: $\forall a, b: a = b \implies \text{hash}(a) = \text{hash}(b)$
 */

import { Equal, Hash } from "effect";
import { deepFreeze } from "./deep-freeze.ts";
import { dual } from "./dual.service.ts";
import type { DualWrappedFunction } from "./dual.models.ts";
import type {
  EqualityInspection,
  EqualityInspectionJson,
  EqualityOptions,
  HashInspection,
  HashInspectionJson,
  ValueEquatable,
  ValueRecord,
} from "./equality.models.ts";
import { safeMod22, safeModM } from "./ring-z22z.ts";

/**
 * Re-exported Effect Equal protocol symbol.
 */
export const EQUAL_SYMBOL: typeof Equal.symbol = Equal.symbol;

/**
 * Re-exported Effect Hash protocol symbol.
 */
export const HASH_SYMBOL: typeof Hash.symbol = Hash.symbol;

/**
 * Calling signature for data-last curried equals: `equals(that, options?)(self)`.
 */
export interface EqualsDataLast {
  <B>(that: B): <A>(self: A) => boolean;
}

/**
 * Calling signature for data-first direct equals: `equals(self, that, options?)`.
 */
export interface EqualsDataFirst {
  <A, B>(self: A, that: B, options?: EqualityOptions): boolean;
}

/**
 * Dual-API wrapped function overload for structural equality.
 */
export type EqualsFunction = DualWrappedFunction<EqualsDataLast, EqualsDataFirst>;

/**
 * Calling signature for data-last curried ring equals: `ringEquals(that)(self)`.
 */
export interface RingEqualsDataLast {
  <B>(that: B): <A>(self: A) => boolean;
}

/**
 * Calling signature for data-first direct ring equals: `ringEquals(self, that, modulus?)`.
 */
export interface RingEqualsDataFirst {
  <A, B>(self: A, that: B, modulus?: number): boolean;
}

/**
 * Dual-API wrapped function overload for Ring Z/22Z modular congruence.
 */
export type RingEqualsFunction = DualWrappedFunction<RingEqualsDataLast, RingEqualsDataFirst>;

/**
 * Internal 32-bit FNV-1a string hashing algorithm.
 *
 * @param str Input string.
 * @returns Signed 32-bit integer hash code.
 */
function hashString(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h | 0;
}

/**
 * Internal 32-bit integer mixing function (MurmurHash3 fmix32).
 *
 * @param k Input 32-bit integer.
 * @returns Avalanche-mixed 32-bit signed integer.
 */
function fmix32(k: number): number {
  let h = k | 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h | 0;
}

/**
 * Internal recursive structural hashing function with cycle detection.
 *
 * @param value Value to hash.
 * @param seen Set of ancestor objects visited along current traversal branch.
 * @param depth Current recursion depth.
 * @returns Signed 32-bit integer hash code.
 */
function internalHash(value: unknown, seen: Set<object>, depth: number): number {
  if (depth > 64) {
    return 0;
  }

  // Null & Undefined
  if (value === undefined) {
    return 0x55555555;
  }
  if (value === null) {
    return 0x33333333;
  }

  // Boolean
  if (typeof value === "boolean") {
    return value ? 0x12345678 : 0x87654321;
  }

  // Number
  if (typeof value === "number") {
    if (Number.isNaN(value)) {
      return 0x7f800001 | 0;
    }
    if (value === 0) {
      return 0; // Ensures +0 and -0 produce identical hash
    }
    if (Number.isInteger(value) && value >= -0x80000000 && value <= 0x7fffffff) {
      return fmix32(value);
    }
    return hashString(value.toString());
  }

  // BigInt
  if (typeof value === "bigint") {
    return hashString(`${value.toString()}n`);
  }

  // String
  if (typeof value === "string") {
    return hashString(value);
  }

  // Symbol
  if (typeof value === "symbol") {
    return hashString(Symbol.keyFor(value) ?? value.description ?? value.toString());
  }

  // Function
  if (typeof value === "function") {
    return hashString(`fn:${value.name || "anonymous"}`);
  }

  // Object / Collection
  if (typeof value === "object") {
    const obj = value as object;

    // Cycle detection on current ancestry path
    if (seen.has(obj)) {
      return 0x1e2d3c4b;
    }
    seen.add(obj);

    let result = 0;
    try {
      // Effect protocol hash check
      const hashFn = (obj as Record<symbol, unknown>)[HASH_SYMBOL];
      if (typeof hashFn === "function") {
        return (hashFn as () => number).call(obj) | 0;
      }

      // ValueObject / ValueEquatable method check
      if (typeof (obj as { hash?: unknown }).hash === "function") {
        return ((obj as { hash: () => number }).hash()) | 0;
      }

      // Date
      if (obj instanceof Date) {
        return fmix32(obj.getTime() | 0);
      }

      // RegExp
      if (obj instanceof RegExp) {
        return hashString(obj.toString());
      }

      // ArrayBufferView / Uint8Array
      if (ArrayBuffer.isView(obj)) {
        const u = new Uint8Array(obj.buffer, obj.byteOffset, obj.byteLength);
        let h = 0x811c9dc5;
        for (let i = 0; i < u.length; i++) {
          h ^= u[i]!;
          h = Math.imul(h, 0x01000193);
        }
        return h | 0;
      }

      // Array
      if (Array.isArray(obj)) {
        let h = (0x811c9dc5 ^ obj.length) | 0;
        for (let i = 0; i < obj.length; i++) {
          h = (Math.imul(h, 31) + internalHash(obj[i], seen, depth + 1)) | 0;
        }
        return h | 0;
      }

      // Set (order-independent)
      if (obj instanceof Set) {
        let h = (0x9e3779b9 ^ obj.size) | 0;
        let sum = 0;
        let xor = 0;
        for (const item of obj) {
          const itemHash = internalHash(item, seen, depth + 1);
          sum = (sum + itemHash) | 0;
          xor = (xor ^ itemHash) | 0;
        }
        return (h ^ sum ^ xor) | 0;
      }

      // Map (order-independent)
      if (obj instanceof Map) {
        let h = (0x7f4a7c15 ^ obj.size) | 0;
        let sum = 0;
        let xor = 0;
        for (const [k, v] of obj) {
          const pairHash =
            (Math.imul(internalHash(k, seen, depth + 1), 31) +
              internalHash(v, seen, depth + 1)) |
            0;
          sum = (sum + pairHash) | 0;
          xor = (xor ^ pairHash) | 0;
        }
        return (h ^ sum ^ xor) | 0;
      }

      // Plain Object (order-independent across keys)
      const keys = Object.keys(obj);
      let sum = 0;
      let xor = 0;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i]!;
        const val = (obj as Record<string, unknown>)[k];
        const propHash =
          (Math.imul(hashString(k), 31) + internalHash(val, seen, depth + 1)) | 0;
        sum = (sum + propHash) | 0;
        xor = (xor ^ propHash) | 0;
      }
      result = ((keys.length * 31) ^ sum ^ xor) | 0;
    } finally {
      seen.delete(obj);
    }

    return result;
  }

  return 0;
}

/**
 * Computes a deterministic, signed 32-bit integer structural hash code for any JavaScript value.
 *
 * Mathematical Logic:
 * Uses a hybrid Murmur3 / FNV-1a hash algorithm:
 * - Numbers and Booleans: Mixed via avalanche fmix32 or IEEE bit-casting.
 * - Strings: 32-bit FNV-1a multiplicative hash ($h_{i+1} = (h_i \oplus c) \times 16777619$).
 * - Arrays: Position-sensitive element combination ($\text{hash}_{i+1} = \text{hash}_i \times 31 + \text{hash}(elem)$).
 * - Plain Objects, Sets, and Maps: Order-independent sum/XOR combinations guaranteeing identical
 *   hashes regardless of key insertion order.
 * - Protocol Interop: Delegates to `[Hash.symbol]()` if present.
 * - Cycles: Detects circular references using an active ancestor path set.
 *
 * @param value Arbitrary input value to hash.
 * @returns Signed 32-bit integer in range $[-2^{31}, 2^{31}-1]$.
 *
 * @complexity $O(N)$ where $N$ is total reachable nodes in the object graph.
 *
 * @example
 * ```typescript
 * import { hash } from "./equality.service.ts";
 *
 * hash(42);                      // Deterministic integer
 * hash({ a: 1, b: 2 });          // Order-independent
 * hash([1, 2, 3]);               // Array hash
 * ```
 */
export function hash(value: unknown): number {
  return internalHash(value, new Set<object>(), 0);
}

/**
 * Computes a deterministic 32-bit hash code for a number after safe Euclidean reduction
 * in Quotient Ring $\mathbb{Z}/M\mathbb{Z}$ (default $M = 22$).
 *
 * Mathematical Logic:
 * Applies safe Euclidean reduction before hashing:
 * $$\text{mod}_{M}(n) = ((n \pmod{M}) + M) \pmod{M} \in [0, M - 1]$$
 * Guarantees that all congruent numbers $a \equiv b \pmod{M}$ yield identical hashes:
 * $$a \equiv b \pmod{M} \implies \text{ringHash}(a, M) = \text{ringHash}(b, M)$$
 *
 * @param n Arbitrary finite integer or float.
 * @param modulus Strictly positive integer modulus (defaults to 22 for Ring $\mathbb{Z}/22\mathbb{Z}$).
 * @returns Signed 32-bit integer hash code of the canonical ring residue.
 * @throws {TypeError} If modulus is not a finite integer.
 * @throws {RangeError} If modulus is less than or equal to 0.
 *
 * @complexity $O(1)$ constant time modular reduction and hashing.
 *
 * @example
 * ```typescript
 * import { ringHash } from "./equality.service.ts";
 *
 * ringHash(1, 22);   // Identical to ringHash(23, 22)
 * ringHash(-21, 22); // Identical to ringHash(1, 22)
 * ringHash(3916);    // 0 residue hash (matrix grand total)
 * ```
 */
export function ringHash(n: number, modulus: number = 22): number {
  if (!Number.isFinite(modulus) || !Number.isInteger(modulus)) {
    throw new TypeError(`Modulus must be a finite integer, received: ${modulus}`);
  }
  if (modulus <= 0) {
    throw new RangeError(`Modulus must be strictly positive, received: ${modulus}`);
  }
  if (!Number.isFinite(n)) {
    return hash(n);
  }
  const residue = safeModM(Math.trunc(n), modulus);
  return hash(residue);
}

/**
 * Internal recursive structural equality comparator with cycle detection.
 *
 * @param a First value.
 * @param b Second value.
 * @param options Structural equality configuration options.
 * @param seenPairs Coinductive cycle tracking map for active traversal paths.
 * @param depth Current recursion depth.
 * @returns True if values are structurally equal.
 */
function internalStructuralEquals(
  a: unknown,
  b: unknown,
  options: EqualityOptions | undefined,
  seenPairs: Map<object, Set<object>>,
  depth: number
): boolean {
  // Reference identity or identical primitive
  if (Object.is(a, b)) {
    return true;
  }

  // +0 and -0 equivalence under value semantics
  if (a === 0 && b === 0) {
    return true;
  }

  if (depth > 64) {
    return false;
  }

  // Ring modulo equivalence option for numeric values
  if (options?.ringModulo !== undefined && typeof a === "number" && typeof b === "number") {
    if (Number.isFinite(a) && Number.isFinite(b)) {
      return safeModM(Math.trunc(a), options.ringModulo) === safeModM(Math.trunc(b), options.ringModulo);
    }
    return Object.is(a, b);
  }

  // Floating-point epsilon comparison
  if (options?.epsilon !== undefined && typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) <= options.epsilon;
  }

  // Type mismatch
  if (typeof a !== typeof b) {
    return false;
  }

  // Primitive mismatch (since Object.is was false)
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return false;
  }

  const objA = a as object;
  const objB = b as object;

  // Cycle detection: check if (objA, objB) is already being compared on this ancestor path
  let aSet = seenPairs.get(objA);
  if (aSet && aSet.has(objB)) {
    return true;
  }
  if (!aSet) {
    aSet = new Set<object>();
    seenPairs.set(objA, aSet);
  }
  aSet.add(objB);

  try {
    // Effect protocol check: [Equal.symbol]
    const aEqual = (objA as Record<symbol, unknown>)[EQUAL_SYMBOL];
    if (typeof aEqual === "function") {
      return (aEqual as (that: unknown) => boolean).call(objA, objB);
    }
    const bEqual = (objB as Record<symbol, unknown>)[EQUAL_SYMBOL];
    if (typeof bEqual === "function") {
      return (bEqual as (that: unknown) => boolean).call(objB, objA);
    }

    // ValueObject / ValueEquatable method check: .equals
    if (typeof (objA as { equals?: unknown }).equals === "function") {
      return ((objA as { equals: (other: unknown) => boolean }).equals(objB));
    }
    if (typeof (objB as { equals?: unknown }).equals === "function") {
      return ((objB as { equals: (other: unknown) => boolean }).equals(objA));
    }

    // Date
    if (objA instanceof Date) {
      return objB instanceof Date && objA.getTime() === objB.getTime();
    }

    // RegExp
    if (objA instanceof RegExp) {
      return objB instanceof RegExp && objA.source === objB.source && objA.flags === objB.flags;
    }

    // ArrayBufferView / Uint8Array
    if (ArrayBuffer.isView(objA)) {
      if (!ArrayBuffer.isView(objB) || objA.constructor !== objB.constructor || objA.byteLength !== objB.byteLength) {
        return false;
      }
      const uA = new Uint8Array(objA.buffer, objA.byteOffset, objA.byteLength);
      const uB = new Uint8Array(objB.buffer, objB.byteOffset, objB.byteLength);
      for (let i = 0; i < uA.length; i++) {
        if (uA[i] !== uB[i]) return false;
      }
      return true;
    }

    // Array
    if (Array.isArray(objA)) {
      if (!Array.isArray(objB) || objA.length !== objB.length) {
        return false;
      }
      for (let i = 0; i < objA.length; i++) {
        if (!internalStructuralEquals(objA[i], objB[i], options, seenPairs, depth + 1)) {
          return false;
        }
      }
      return true;
    }

    // Set
    if (objA instanceof Set) {
      if (!(objB instanceof Set) || objA.size !== objB.size) {
        return false;
      }
      for (const itemA of objA) {
        let found = false;
        for (const itemB of objB) {
          if (internalStructuralEquals(itemA, itemB, options, seenPairs, depth + 1)) {
            found = true;
            break;
          }
        }
        if (!found) return false;
      }
      return true;
    }

    // Map
    if (objA instanceof Map) {
      if (!(objB instanceof Map) || objA.size !== objB.size) {
        return false;
      }
      for (const [kA, vA] of objA) {
        let found = false;
        for (const [kB, vB] of objB) {
          if (
            internalStructuralEquals(kA, kB, options, seenPairs, depth + 1) &&
            internalStructuralEquals(vA, vB, options, seenPairs, depth + 1)
          ) {
            found = true;
            break;
          }
        }
        if (!found) return false;
      }
      return true;
    }

    // Plain Object Prototype check
    if (options?.strictPrototypes && Object.getPrototypeOf(objA) !== Object.getPrototypeOf(objB)) {
      return false;
    }

    // Plain Object property check
    const keysA = Object.keys(objA);
    const keysB = Object.keys(objB);
    if (keysA.length !== keysB.length) {
      return false;
    }

    for (let i = 0; i < keysA.length; i++) {
      const k = keysA[i]!;
      if (!Object.prototype.hasOwnProperty.call(objB, k)) {
        return false;
      }
      if (
        !internalStructuralEquals(
          (objA as Record<string, unknown>)[k],
          (objB as Record<string, unknown>)[k],
          options,
          seenPairs,
          depth + 1
        )
      ) {
        return false;
      }
    }

    return true;
  } finally {
    aSet.delete(objB);
  }
}

/**
 * Evaluates deep structural equality between two arbitrary values.
 *
 * Mathematical Logic:
 * Traverses values recursively:
 * 1. Reference Fast-Path: `Object.is(a, b)` returns true immediately.
 * 2. Primitives: IEEE values, NaN equality (`NaN === NaN`), $+0 = -0$.
 * 3. Modular Equivalence: If `options.ringModulo` is specified, numeric values are compared
 *    via Euclidean residue: $\text{mod}_M(a) = \text{mod}_M(b)$.
 * 4. Collections:
 *    - Arrays: Strict positional structural equality ($A_i = B_i$).
 *    - Plain Objects: Key-set equality and structural property equality.
 *    - Sets and Maps: Isomorphic size and element equality regardless of insertion order.
 * 5. Cycle Safety: Tracks active pair traversals in a coinductive `Map<object, Set<object>>`.
 * 6. Effect Interop: Respects `[Equal.symbol]` and `.equals()`.
 *
 * @param a First value to compare.
 * @param b Second value to compare.
 * @param options Configuration options (ringModulo, epsilon, strictPrototypes).
 * @returns True if $a$ and $b$ are structurally equivalent.
 *
 * @complexity $O(N)$ where $N$ is total reachable properties.
 *
 * @example
 * ```typescript
 * import { structuralEquals } from "./equality.service.ts";
 *
 * structuralEquals([1, 2], [1, 2]);                       // true
 * structuralEquals({ a: 1 }, { a: 1 });                   // true
 * structuralEquals(3916, 0, { ringModulo: 22 });          // true (matrix invariant)
 * ```
 */
export function structuralEquals(a: unknown, b: unknown, options?: EqualityOptions): boolean {
  if (options?.ringModulo !== undefined) {
    if (!Number.isFinite(options.ringModulo) || !Number.isInteger(options.ringModulo)) {
      throw new TypeError(`ringModulo must be a finite integer, received: ${options.ringModulo}`);
    }
    if (options.ringModulo <= 0) {
      throw new RangeError(`ringModulo must be strictly positive, received: ${options.ringModulo}`);
    }
  }
  return internalStructuralEquals(a, b, options, new Map<object, Set<object>>(), 0);
}

/**
 * Dual-API wrapped function overload for structural equality.
 *
 * Supports both:
 * - Data-First: `equals(self, that, options?)`
 * - Data-Last (Pipeable): `pipe(self, equals(that))`
 *
 * @complexity $O(N)$ structural comparison.
 *
 * @example
 * ```typescript
 * import { equals } from "./equality.service.ts";
 * import { pipe } from "./dual.service.ts";
 *
 * // Data-first
 * equals({ x: 10 }, { x: 10 }); // true
 *
 * // Data-last via pipe
 * pipe({ x: 10 }, equals({ x: 10 })); // true
 * ```
 */
export const equals: EqualsFunction = dual<EqualsDataLast, EqualsDataFirst>(
  2,
  (self: unknown, that: unknown, options?: EqualityOptions): boolean =>
    structuralEquals(self, that, options)
);

/**
 * Dual-API wrapped function overload for Ring $\mathbb{Z}/22\mathbb{Z}$ modular congruence.
 *
 * Mathematical Logic:
 * Invariant conservation in ancient matrix ciphers:
 * $$a \equiv b \pmod{22} \iff ((a \pmod{22}) + 22) \pmod{22} = ((b \pmod{22}) + 22) \pmod{22}$$
 *
 * Supports both:
 * - Data-First: `ringEquals(self, that, modulus = 22)`
 * - Data-Last (Pipeable): `pipe(self, ringEquals(that))`
 *
 * @complexity $O(1)$ constant time for numbers, $O(N)$ for nested structures.
 *
 * @example
 * ```typescript
 * import { ringEquals } from "./equality.service.ts";
 * import { pipe } from "./dual.service.ts";
 *
 * // Data-first
 * ringEquals(3916, 0);       // true (Grand total sum)
 * ringEquals(1690, 18);      // true (Corner sum)
 * ringEquals(92, 4);         // true (Anti-diagonal sum)
 *
 * // Data-last via pipe
 * pipe(3916, ringEquals(0)); // true
 * ```
 */
export const ringEquals: RingEqualsFunction = dual<RingEqualsDataLast, RingEqualsDataFirst>(
  (args: IArguments | readonly unknown[]) => args.length >= 2,
  (self: unknown, that: unknown, modulus: number = 22): boolean =>
    structuralEquals(self, that, { ringModulo: modulus })
);

/**
 * ASCII debug table renderer for DevEx inspection reports.
 *
 * @param rows Array of label-value tuples.
 * @returns Formatted ASCII table string.
 */
function renderAsciiTable(rows: readonly [string, string][]): string {
  const col1 = 20;
  const col2 = 36;
  const sep = `+${"-".repeat(col1 + 2)}+${"-".repeat(col2 + 2)}+`;
  const header = `| ${"PROPERTY".padEnd(col1)} | ${"VALUE".padEnd(col2)} |`;
  const renderedRows = rows.map(
    ([k, v]) => `| ${k.padEnd(col1)} | ${v.slice(0, col2).padEnd(col2)} |`
  );
  return [sep, header, sep, ...renderedRows, sep].join("\n");
}

/**
 * Abstract base class equipping domain entities with automatic Value Semantics,
 * fast 32-bit hashing, Effect `Equal` and `Hash` protocol compliance, and DevEx methods.
 *
 * Subclasses implement `valueProperties()` returning their structural state payload.
 *
 * @example
 * ```typescript
 * import { ValueObject } from "./equality.service.ts";
 *
 * class Coordinate extends ValueObject {
 *   constructor(public readonly row: number, public readonly col: number) {
 *     super();
 *   }
 *   protected valueProperties(): Record<string, unknown> {
 *     return { row: this.row, col: this.col };
 *   }
 * }
 * ```
 */
export abstract class ValueObject implements ValueEquatable {
  public readonly [EQUAL_SYMBOL] = (that: unknown): boolean => {
    return this.equals(that);
  };

  public readonly [HASH_SYMBOL] = (): number => {
    return this.hash();
  };

  /**
   * Returns the structural property record defining this entity's value semantics.
   */
  protected abstract valueProperties(): Record<string, unknown>;

  /**
   * Evaluates structural equality against another entity.
   */
  public equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof ValueObject)) return false;
    if (this.constructor !== other.constructor) return false;
    return structuralEquals(this.valueProperties(), other.valueProperties());
  }

  /**
   * Computes deterministic 32-bit integer hash code for this entity.
   */
  public hash(): number {
    return hash(this.valueProperties());
  }

  /**
   * Emits human-readable string representation.
   */
  public toString(): string {
    const props = this.valueProperties();
    return `${this.constructor.name}(${JSON.stringify(props)})`;
  }

  /**
   * Emits JSON-serializable structured record representation.
   */
  public toJSON(): Record<string, unknown> {
    return this.valueProperties();
  }

  /**
   * Emits formatted ASCII diagnostic inspection table.
   */
  public toDebugTable(): string {
    const props = this.valueProperties();
    const rows: [string, string][] = [
      ["ENTITY", this.constructor.name],
      ["HASH CODE", String(this.hash())],
      ...Object.entries(props).map(([k, v]): [string, string] => [k.toUpperCase(), JSON.stringify(v)]),
    ];
    return renderAsciiTable(rows);
  }
}

/**
 * Creates an immutable value record wrapper equipping plain data structures
 * with Value Semantics, memoized 32-bit integer hashing, and DevEx methods.
 *
 * @template T Type of the record dictionary.
 * @param data Data dictionary to wrap.
 * @returns Frozen `ValueRecord<T>` instance.
 *
 * @complexity $O(N)$ deep freeze and hash computation.
 *
 * @example
 * ```typescript
 * import { createValueRecord } from "./equality.service.ts";
 *
 * const rec = createValueRecord({ row: 0, col: 3, gematria: 1690 });
 * rec.equals({ row: 0, col: 3, gematria: 1690 }); // true
 * ```
 */
export function createValueRecord<T extends Record<string, unknown>>(data: T): ValueRecord<T> {
  const frozenData = deepFreeze({ ...data }) as Readonly<T>;
  const memoHash = hash(frozenData);

  const record: ValueRecord<T> = {
    value: frozenData,
    [EQUAL_SYMBOL](that: unknown): boolean {
      return record.equals(that);
    },
    [HASH_SYMBOL](): number {
      return memoHash;
    },
    equals(other: unknown): boolean {
      if (record === other) return true;
      if (other && typeof other === "object" && "value" in other) {
        return structuralEquals(frozenData, (other as ValueRecord<T>).value);
      }
      return structuralEquals(frozenData, other);
    },
    hash(): number {
      return memoHash;
    },
    toString(): string {
      return `ValueRecord(${JSON.stringify(frozenData)})`;
    },
    toJSON(): T {
      return frozenData as T;
    },
    toDebugTable(): string {
      const rows: [string, string][] = [
        ["ENTITY", "ValueRecord"],
        ["HASH CODE", String(memoHash)],
        ...Object.entries(frozenData).map(([k, v]): [string, string] => [k.toUpperCase(), JSON.stringify(v)]),
      ];
      return renderAsciiTable(rows);
    },
  };

  return Object.freeze(record);
}

/**
 * Creates an immutable DevEx inspection report evaluating the structural equality
 * and modular equivalence between two arbitrary values.
 *
 * @param a First value.
 * @param b Second value.
 * @param options Equality configuration options.
 * @returns EqualityInspection report object equipped with `.toString()`, `.toJSON()`, `.toDebugTable()`.
 *
 * @complexity $O(N)$ structural comparison and hashing.
 *
 * @example
 * ```typescript
 * import { inspectEquality } from "./equality.service.ts";
 *
 * const report = inspectEquality({ a: 1 }, { a: 1 });
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectEquality(a: unknown, b: unknown, options?: EqualityOptions): EqualityInspection {
  const areEqual = structuralEquals(a, b, options);
  const areRingEquivalent = structuralEquals(a, b, {
    ...options,
    ringModulo: options?.ringModulo ?? 22,
  });
  const leftType = typeof a;
  const rightType = typeof b;
  const leftHash = hash(a);
  const rightHash = hash(b);
  const ringModulo = options?.ringModulo;

  const json: EqualityInspectionJson = {
    areEqual,
    areRingEquivalent,
    leftType,
    rightType,
    leftHash,
    rightHash,
    ringModulo,
  };

  return {
    areEqual,
    areRingEquivalent,
    leftType,
    rightType,
    leftHash,
    rightHash,
    ringModulo,
    toString(): string {
      return `EqualityInspection(areEqual: ${areEqual}, areRingEquivalent: ${areRingEquivalent}, leftHash: ${leftHash}, rightHash: ${rightHash})`;
    },
    toJSON(): EqualityInspectionJson {
      return json;
    },
    toDebugTable(): string {
      const rows: [string, string][] = [
        ["ARE EQUAL", String(areEqual)],
        ["RING EQUIVALENT", String(areRingEquivalent)],
        ["LEFT TYPE", leftType],
        ["RIGHT TYPE", rightType],
        ["LEFT HASH", String(leftHash)],
        ["RIGHT HASH", String(rightHash)],
        ["RING MODULO", ringModulo !== undefined ? String(ringModulo) : "none"],
      ];
      return renderAsciiTable(rows);
    },
  };
}

/**
 * Creates an immutable DevEx inspection report analyzing the 32-bit hash code
 * and modular properties of any JavaScript value.
 *
 * @param value Input value.
 * @returns HashInspection report object equipped with `.toString()`, `.toJSON()`, `.toDebugTable()`.
 *
 * @complexity $O(N)$ structural hashing.
 *
 * @example
 * ```typescript
 * import { inspectHash } from "./equality.service.ts";
 *
 * const report = inspectHash(3916);
 * console.log(report.toString());
 * ```
 */
export function inspectHash(value: unknown): HashInspection {
  const valueType = typeof value;
  const hashCode = hash(value);
  const absCode = hashCode >>> 0;
  const hexHash = `0x${absCode.toString(16).toUpperCase().padStart(8, "0")}`;
  const binaryHash = `0b${absCode.toString(2).padStart(32, "0")}`;
  const ringResidue22 =
    typeof value === "number" && Number.isFinite(value)
      ? safeMod22(Math.trunc(value))
      : undefined;

  const json: HashInspectionJson = {
    valueType,
    hashCode,
    hexHash,
    binaryHash,
    ringResidue22,
  };

  return {
    valueType,
    hashCode,
    hexHash,
    binaryHash,
    ringResidue22,
    toString(): string {
      return `Hash(${valueType}) [code: ${hashCode}, hex: ${hexHash}, bin: ${binaryHash}${
        ringResidue22 !== undefined ? `, Z/22Z: ${ringResidue22}` : ""
      }]`;
    },
    toJSON(): HashInspectionJson {
      return json;
    },
    toDebugTable(): string {
      const rows: [string, string][] = [
        ["VALUE TYPE", valueType],
        ["HASH CODE", String(hashCode)],
        ["HEX HASH", hexHash],
        ["BINARY HASH", binaryHash],
        ["RING Z/22Z RESIDUE", ringResidue22 !== undefined ? String(ringResidue22) : "n/a"],
      ];
      return renderAsciiTable(rows);
    },
  };
}
