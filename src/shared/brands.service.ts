/**
 * @file brands.service.ts
 * @description The Constructive Proof: Deterministic pure functional algorithms for
 * Branded Nominal Types for Domain Integers (RingOrdinal, GematriaValue, MatrixDimension).
 *
 * Implements:
 * - Smart constructors, normalizers, and strict type guards
 * - Safe Euclidean modular arithmetic in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$
 * - Non-negative gematria and isopsephy integer arithmetic
 * - DevEx inspection protocols (.toString(), .toJSON(), .toDebugTable())
 *
 * Mathematical Invariants:
 * - Ring $\mathbb{Z}/22\mathbb{Z}$ safe Euclidean reduction: `((n % 22) + 22) % 22`
 * - Modular multiplicative inverse in $\mathbb{Z}/22\mathbb{Z}$ for units coprime to 22
 * - 100% offline purity, zero mutable state, and zero type-checking suppressions
 */

import type {
  BrandType,
  DomainIntegerInspection,
  DomainIntegerInspectionJson,
  GematriaValue,
  MatrixDimension,
  RingOrdinal,
} from "./brands.models.ts";
import { safeMod22 } from "./ring-z22z.ts";

/**
 * Builds an ASCII debug table for inspecting domain integer metadata.
 *
 * @param value Primitive integer value.
 * @param brand Nominal brand name.
 * @param isValid Whether value satisfies domain constraints.
 * @param ringResidue Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ canonical residue.
 * @param binary Formatted binary representation.
 * @param hex Formatted hexadecimal representation.
 * @returns Multi-line formatted ASCII table.
 */
function renderDebugTable(
  value: number,
  brand: BrandType,
  isValid: boolean,
  ringResidue: number,
  binary: string,
  hex: string
): string {
  const col1 = 18;
  const col2 = 24;
  const sep = `+${"-".repeat(col1 + 2)}+${"-".repeat(col2 + 2)}+`;
  const header = `| ${"PROPERTY".padEnd(col1)} | ${"VALUE".padEnd(col2)} |`;
  const rows = [
    `| ${"BRAND".padEnd(col1)} | ${brand.slice(0, col2).padEnd(col2)} |`,
    `| ${"VALUE".padEnd(col1)} | ${String(value).slice(0, col2).padEnd(col2)} |`,
    `| ${"IS VALID".padEnd(col1)} | ${String(isValid).slice(0, col2).padEnd(col2)} |`,
    `| ${"RING Z/22Z RESIDUE".padEnd(col1)} | ${String(ringResidue).slice(0, col2).padEnd(col2)} |`,
    `| ${"BINARY".padEnd(col1)} | ${binary.slice(0, col2).padEnd(col2)} |`,
    `| ${"HEX".padEnd(col1)} | ${hex.slice(0, col2).padEnd(col2)} |`,
  ];
  return [sep, header, sep, ...rows, sep].join("\n");
}

/**
 * Normalizes an arbitrary finite number into a valid branded `RingOrdinal` in $[0, 21]$
 * using Euclidean modulo reduction over Quotient Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Logic:
 * Applies safe Euclidean reduction after integer truncation:
 * $$\text{mod}_{22}(n) = ((\lfloor n \rfloor \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Arbitrary finite integer or real number.
 * @returns Branded `RingOrdinal` residue guaranteed in range $[0, 21]$.
 * @throws {TypeError} If $n$ is not a finite number (NaN, Infinity, -Infinity).
 *
 * @complexity $O(1)$ constant time modular reduction.
 *
 * @example
 * ```typescript
 * import { toRingOrdinal } from "./brands.service.ts";
 *
 * toRingOrdinal(23);  // 1
 * toRingOrdinal(-1);  // 21
 * toRingOrdinal(44);  // 0
 * toRingOrdinal(100); // 12
 * ```
 */
export function toRingOrdinal(n: number): RingOrdinal {
  if (!Number.isFinite(n)) {
    throw new TypeError(`Expected finite number for RingOrdinal, received: ${n}`);
  }
  const truncated = Math.trunc(n);
  const residue = safeMod22(truncated);
  return residue as RingOrdinal;
}

/**
 * Constructs a branded `RingOrdinal` asserting that the input is an integer strictly within $[0, 21]$.
 *
 * Mathematical Logic:
 * Enforces membership in the canonical residue class set of $\mathbb{Z}/22\mathbb{Z}$:
 * $$n \in \{0, 1, 2, \dots, 21\}$$
 *
 * @param n Integer value to validate.
 * @returns Branded `RingOrdinal` identical to input value.
 * @throws {TypeError} If $n$ is not a finite integer.
 * @throws {RangeError} If $n < 0$ or $n > 21$.
 *
 * @complexity $O(1)$ constant time validation.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal } from "./brands.service.ts";
 *
 * const ro = makeRingOrdinal(5); // 5 as RingOrdinal
 * ```
 */
export function makeRingOrdinal(n: number): RingOrdinal {
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new TypeError(`Expected finite integer for RingOrdinal, received: ${n}`);
  }
  if (n < 0 || n > 21) {
    throw new RangeError(`RingOrdinal must be in range [0, 21], received: ${n}`);
  }
  return n as RingOrdinal;
}

/**
 * Type guard determining whether a value is a valid branded `RingOrdinal`.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is an integer in range $[0, 21]$.
 *
 * @complexity $O(1)$ constant time check.
 *
 * @example
 * ```typescript
 * import { isRingOrdinal } from "./brands.service.ts";
 *
 * isRingOrdinal(7);   // true
 * isRingOrdinal(22);  // false
 * isRingOrdinal(-1);  // false
 * ```
 */
export function isRingOrdinal(value: unknown): value is RingOrdinal {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 21;
}

/**
 * Constructs a branded `GematriaValue` from a non-negative integer.
 *
 * Mathematical Logic:
 * Enforces non-negativity constraint for Hebrew gematria and Greek isopsephy sums:
 * $$v \in \mathbb{N}_0, \quad v \ge 0$$
 *
 * @param n Non-negative integer value.
 * @returns Branded `GematriaValue`.
 * @throws {TypeError} If $n$ is not a finite integer.
 * @throws {RangeError} If $n < 0$.
 *
 * @complexity $O(1)$ constant time validation.
 *
 * @example
 * ```typescript
 * import { toGematriaValue } from "./brands.service.ts";
 *
 * const g = toGematriaValue(3916); // Grand matrix sum
 * ```
 */
export function toGematriaValue(n: number): GematriaValue {
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new TypeError(`Expected finite integer for GematriaValue, received: ${n}`);
  }
  if (n < 0) {
    throw new RangeError(`GematriaValue must be non-negative (>= 0), received: ${n}`);
  }
  return n as GematriaValue;
}

/**
 * Strict constructor alias for `toGematriaValue`.
 *
 * @param n Non-negative integer value.
 * @returns Branded `GematriaValue`.
 * @throws {TypeError} If $n$ is not a finite integer.
 * @throws {RangeError} If $n < 0$.
 *
 * @complexity $O(1)$ constant time validation.
 */
export function makeGematriaValue(n: number): GematriaValue {
  return toGematriaValue(n);
}

/**
 * Type guard determining whether a value is a valid branded `GematriaValue`.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-negative integer ($v \ge 0$).
 *
 * @complexity $O(1)$ constant time check.
 *
 * @example
 * ```typescript
 * import { isGematriaValue } from "./brands.service.ts";
 *
 * isGematriaValue(1690); // true
 * isGematriaValue(-5);   // false
 * ```
 */
export function isGematriaValue(value: unknown): value is GematriaValue {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

/**
 * Constructs a branded `MatrixDimension` from a positive integer $\ge 1$.
 *
 * @param n Positive integer value.
 * @returns Branded `MatrixDimension`.
 * @throws {TypeError} If $n$ is not a finite integer.
 * @throws {RangeError} If $n < 1$.
 *
 * @complexity $O(1)$ constant time validation.
 *
 * @example
 * ```typescript
 * import { toMatrixDimension } from "./brands.service.ts";
 *
 * const dim = toMatrixDimension(4); // 4x4 matrix dimension
 * ```
 */
export function toMatrixDimension(n: number): MatrixDimension {
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new TypeError(`Expected finite integer for MatrixDimension, received: ${n}`);
  }
  if (n < 1) {
    throw new RangeError(`MatrixDimension must be >= 1, received: ${n}`);
  }
  return n as MatrixDimension;
}

/**
 * Strict constructor alias for `toMatrixDimension`.
 *
 * @param n Positive integer value.
 * @returns Branded `MatrixDimension`.
 * @throws {TypeError} If $n$ is not a finite integer.
 * @throws {RangeError} If $n < 1$.
 *
 * @complexity $O(1)$ constant time validation.
 */
export function makeMatrixDimension(n: number): MatrixDimension {
  return toMatrixDimension(n);
}

/**
 * Type guard determining whether a value is a valid branded `MatrixDimension`.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is an integer $\ge 1$.
 *
 * @complexity $O(1)$ constant time check.
 */
export function isMatrixDimension(value: unknown): value is MatrixDimension {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

/**
 * Modular addition in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$(a + b) \pmod{22}$$
 *
 * @param a First operand in $\mathbb{Z}/22\mathbb{Z}$.
 * @param b Second operand in $\mathbb{Z}/22\mathbb{Z}$.
 * @returns Branded `RingOrdinal` sum reduced modulo 22.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, addRingOrdinals } from "./brands.service.ts";
 *
 * const sum = addRingOrdinals(makeRingOrdinal(15), makeRingOrdinal(10)); // 3
 * ```
 */
export function addRingOrdinals(a: RingOrdinal, b: RingOrdinal): RingOrdinal {
  return toRingOrdinal(a + b);
}

/**
 * Modular subtraction in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$((a - b) \pmod{22} + 22) \pmod{22}$$
 *
 * @param a First operand in $\mathbb{Z}/22\mathbb{Z}$.
 * @param b Subtrahend in $\mathbb{Z}/22\mathbb{Z}$.
 * @returns Branded `RingOrdinal` difference safely reduced modulo 22.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, subRingOrdinals } from "./brands.service.ts";
 *
 * const diff = subRingOrdinals(makeRingOrdinal(5), makeRingOrdinal(10)); // 17
 * ```
 */
export function subRingOrdinals(a: RingOrdinal, b: RingOrdinal): RingOrdinal {
  return toRingOrdinal(a - b);
}

/**
 * Modular multiplication in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$(a \times b) \pmod{22}$$
 *
 * @param a First operand in $\mathbb{Z}/22\mathbb{Z}$.
 * @param b Second operand in $\mathbb{Z}/22\mathbb{Z}$.
 * @returns Branded `RingOrdinal` product reduced modulo 22.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, mulRingOrdinals } from "./brands.service.ts";
 *
 * const prod = mulRingOrdinals(makeRingOrdinal(7), makeRingOrdinal(5)); // 13
 * ```
 */
export function mulRingOrdinals(a: RingOrdinal, b: RingOrdinal): RingOrdinal {
  return toRingOrdinal(a * b);
}

/**
 * Computes the additive inverse of an element in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$(-a) \equiv (22 - a) \pmod{22}$$
 *
 * @param a Ring element.
 * @returns Additive inverse satisfying $a + (-a) \equiv 0 \pmod{22}$.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, negateRingOrdinal } from "./brands.service.ts";
 *
 * negateRingOrdinal(makeRingOrdinal(5)); // 17
 * negateRingOrdinal(makeRingOrdinal(0)); // 0
 * ```
 */
export function negateRingOrdinal(a: RingOrdinal): RingOrdinal {
  return toRingOrdinal(-a);
}

/**
 * Calculates the greatest common divisor of two integers using the Euclidean algorithm.
 *
 * @param a First integer.
 * @param b Second integer.
 * @returns Non-negative greatest common divisor.
 */
function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Computes the modular multiplicative inverse of an element in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * Finds $x \in [0, 21]$ such that:
 * $$(a \times x) \equiv 1 \pmod{22}$$
 *
 * Mathematical Logic:
 * An element $a \in \mathbb{Z}/22\mathbb{Z}$ is a unit (invertible) if and only if
 * $\gcd(a, 22) = 1$. The units of $\mathbb{Z}/22\mathbb{Z}$ are $\{1, 3, 5, 7, 9, 13, 15, 17, 19, 21\}$.
 *
 * @param a Ring element to invert.
 * @returns Modular multiplicative inverse $a^{-1} \in \mathbb{Z}/22\mathbb{Z}$.
 * @throws {RangeError} If $a$ is not coprime to 22 (has no inverse).
 *
 * @complexity $O(1)$ bounded modular search across residue units.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, invRingOrdinal } from "./brands.service.ts";
 *
 * invRingOrdinal(makeRingOrdinal(3));  // 15 (since 3 * 15 = 45 = 2*22 + 1)
 * invRingOrdinal(makeRingOrdinal(7));  // 19 (since 7 * 19 = 133 = 6*22 + 1)
 * ```
 */
export function invRingOrdinal(a: RingOrdinal): RingOrdinal {
  if (gcd(a, 22) !== 1) {
    throw new RangeError(`Element ${a} has no multiplicative inverse in Quotient Ring Z/22Z (gcd(${a}, 22) != 1)`);
  }

  // Find x in [1, 21] such that (a * x) % 22 === 1
  for (let x = 1; x < 22; x++) {
    if ((a * x) % 22 === 1) {
      return x as RingOrdinal;
    }
  }

  throw new RangeError(`Element ${a} has no multiplicative inverse in Z/22Z`);
}

/**
 * Computes modular exponentiation in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$base^{exponent} \pmod{22}$$
 * Supports negative exponents for units coprime to 22 via modular multiplicative inverse.
 *
 * @param base Base ring ordinal.
 * @param exponent Finite integer exponent (positive, zero, or negative).
 * @returns Resulting `RingOrdinal` residue in $[0, 21]$.
 * @throws {TypeError} If $exponent$ is not a finite integer.
 * @throws {RangeError} If $exponent < 0$ and $base$ is not invertible.
 *
 * @complexity $O(\log |exponent|)$ logarithmic time modular exponentiation.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, powRingOrdinal } from "./brands.service.ts";
 *
 * const ro = makeRingOrdinal(3);
 * powRingOrdinal(ro, 4);  // 15
 * powRingOrdinal(ro, -1); // 15 (modular inverse)
 * ```
 */
export function powRingOrdinal(base: RingOrdinal, exponent: number): RingOrdinal {
  if (!Number.isFinite(exponent) || !Number.isInteger(exponent)) {
    throw new TypeError(`Expected finite integer exponent, received: ${exponent}`);
  }

  if (exponent === 0) {
    return 1 as RingOrdinal;
  }

  let effectiveBase = base;
  let exp = exponent;

  if (exp < 0) {
    effectiveBase = invRingOrdinal(base);
    exp = -exp;
  }

  let result = 1;
  let cur = effectiveBase % 22;

  while (exp > 0) {
    if (exp % 2 === 1) {
      result = (result * cur) % 22;
    }
    cur = (cur * cur) % 22;
    exp = Math.floor(exp / 2);
  }

  return (result % 22) as RingOrdinal;
}

/**
 * Adds two non-negative gematria / isopsephy values, preserving the `GematriaValue` brand.
 *
 * @param a First gematria value.
 * @param b Second gematria value.
 * @returns Sum as branded `GematriaValue`.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { makeGematriaValue, addGematriaValues } from "./brands.service.ts";
 *
 * const sum = addGematriaValues(makeGematriaValue(1690), makeGematriaValue(2226)); // 3916
 * ```
 */
export function addGematriaValues(a: GematriaValue, b: GematriaValue): GematriaValue {
  return toGematriaValue(a + b);
}

/**
 * Projects a gematria / isopsephy numerical value into its canonical residue class
 * in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Logic:
 * Invariant projections of grand matrix constants:
 * - Grand Total Sum: $3916 \equiv 0 \pmod{22}$ ($44 \times F_{11}$)
 * - Corner Diagonal Sum: $1690 \equiv 18 \pmod{22}$
 * - Anti-Diagonal Sum: $92 \equiv 4 \pmod{22}$
 * - Main Diagonal Trace: $1720 \equiv 4 \pmod{22}$
 *
 * @param g Non-negative gematria value.
 * @returns Branded `RingOrdinal` residue in $[0, 21]$.
 *
 * @complexity $O(1)$ constant time reduction.
 *
 * @example
 * ```typescript
 * import { makeGematriaValue, gematriaToRingOrdinal } from "./brands.service.ts";
 *
 * gematriaToRingOrdinal(makeGematriaValue(3916)); // 0
 * gematriaToRingOrdinal(makeGematriaValue(1690)); // 18
 * gematriaToRingOrdinal(makeGematriaValue(92));   // 4
 * ```
 */
export function gematriaToRingOrdinal(g: GematriaValue): RingOrdinal {
  return toRingOrdinal(g);
}

/**
 * Creates an immutable DevEx inspection report for any domain integer.
 *
 * @param value Primitive integer value.
 * @param brand Nominal brand identifier tag.
 * @returns Full inspection report object equipped with `.toString()`, `.toJSON()`, `.toDebugTable()`.
 *
 * @complexity $O(1)$ constant time inspection formatting.
 *
 * @example
 * ```typescript
 * import { inspectDomainInteger } from "./brands.service.ts";
 *
 * const report = inspectDomainInteger(15, "RingOrdinal");
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectDomainInteger(value: number, brand: BrandType): DomainIntegerInspection {
  const isValid =
    brand === "RingOrdinal"
      ? isRingOrdinal(value)
      : brand === "GematriaValue"
        ? isGematriaValue(value)
        : isMatrixDimension(value);

  const ringResidue = Number.isFinite(value) ? safeMod22(Math.trunc(value)) : 0;
  const absInt = Number.isFinite(value) ? Math.abs(Math.trunc(value)) : 0;
  const binary = `0b${absInt.toString(2)}`;
  const hex = `0x${absInt.toString(16).toUpperCase().padStart(2, "0")}`;

  const json: DomainIntegerInspectionJson = {
    value,
    brand,
    isValid,
    ringResidue,
    binary,
    hex,
  };

  return {
    value,
    brand,
    isValid,
    ringResidue,
    binary,
    hex,
    toString(): string {
      return `${brand}(${value}) [valid: ${isValid}, Z/22Z: ${ringResidue}, hex: ${hex}, bin: ${binary}]`;
    },
    toJSON(): DomainIntegerInspectionJson {
      return json;
    },
    toDebugTable(): string {
      return renderDebugTable(value, brand, isValid, ringResidue, binary, hex);
    },
  };
}

/**
 * DevEx inspection helper for branded `RingOrdinal` values.
 *
 * @param value Branded `RingOrdinal`.
 * @returns Inspection report object.
 *
 * @complexity $O(1)$ constant time inspection.
 *
 * @example
 * ```typescript
 * import { makeRingOrdinal, inspectRingOrdinal } from "./brands.service.ts";
 *
 * const report = inspectRingOrdinal(makeRingOrdinal(15));
 * console.log(report.toString());
 * ```
 */
export function inspectRingOrdinal(value: RingOrdinal): DomainIntegerInspection {
  return inspectDomainInteger(value, "RingOrdinal");
}

/**
 * DevEx inspection helper for branded `GematriaValue` values.
 *
 * @param value Branded `GematriaValue`.
 * @returns Inspection report object.
 *
 * @complexity $O(1)$ constant time inspection.
 *
 * @example
 * ```typescript
 * import { makeGematriaValue, inspectGematriaValue } from "./brands.service.ts";
 *
 * const report = inspectGematriaValue(makeGematriaValue(3916));
 * console.log(report.toJSON());
 * ```
 */
export function inspectGematriaValue(value: GematriaValue): DomainIntegerInspection {
  return inspectDomainInteger(value, "GematriaValue");
}
