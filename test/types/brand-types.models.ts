/**
 * @file brand-types.models.ts
 * @description The Axioms: Pure TypeScript type definitions, nominal brand phantom types,
 * algebraic contracts, and type-level assertion specifications.
 *
 * Rules:
 * - Zero runtime code.
 * - Zero imports from runtime libraries.
 * - Zero external dependencies.
 * - Zero `: any` and zero type suppressions.
 */

/**
 * Nominal phantom brand symbols for matrix spatial coordinates and determinant residues.
 */
declare const GridCoordBrand: unique symbol;
declare const DeterminantResidueBrand: unique symbol;

/**
 * Branded nominal type for a Cartesian grid coordinate index (row or column) strictly bounded in $[0, 3]$.
 *
 * Guarantees zero-indexed matrix coordinate compliance for 4x4 matrix ciphers.
 */
export type GridCoord = number & { readonly [GridCoordBrand]: "GridCoord" };

/**
 * Branded nominal type for a modular matrix determinant residue in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Guarantees residue class bounds strictly within $[0, 21]$, preserving invertibility
 * when $\gcd(\det, 22) = 1$.
 */
export type DeterminantResidue = number & {
  readonly [DeterminantResidueBrand]: "DeterminantResidue";
};

/**
 * Discriminator union of all supported domain integer and coordinate nominal brand identifiers.
 */
export type BrandKind =
  | "RingOrdinal"
  | "GematriaValue"
  | "MatrixDimension"
  | "GridCoord"
  | "DeterminantResidue";

/**
 * Mathematical type equality operator based on conditional function variance.
 *
 * Evaluates to `true` if and only if types `A` and `B` are identical.
 */
export type TypeEquality<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B
  ? 1
  : 2
  ? true
  : false;

/**
 * Detects whether a given type `T` is `any`.
 */
export type IsAny<T> = 0 extends 1 & T ? true : false;

/**
 * Detects whether a given type `T` is `never`.
 */
export type IsNever<T> = [T] extends [never] ? true : false;

/**
 * Detects whether a given type `T` is `unknown`.
 */
export type IsUnknown<T> = IsAny<T> extends true
  ? false
  : unknown extends T
    ? true
    : false;

/**
 * Evaluates whether type `A` is assignable to type `B`.
 */
export type Extends<A, B> = A extends B ? true : false;

/**
 * Negates a boolean literal type.
 */
export type Not<T extends boolean> = T extends true ? false : true;

/**
 * Inverted assertion operations for fluent type-level assertions.
 */
export interface InvertedExpectTypeOf {
  /**
   * Asserts that `Actual` is NOT structurally identical to `Expected`.
   */
  toEqualTypeOf<Expected>(): boolean;

  /**
   * Asserts that `Actual` is NOT assignable to `Expected`.
   */
  toBeAssignableTo<Expected>(): boolean;
}

/**
 * Fluent assertion interface for compile-time and runtime type verification.
 */
export interface ExpectTypeOf<Actual> {
  /**
   * Asserts that `Actual` is structurally identical to `Expected`.
   */
  toEqualTypeOf<Expected>(): boolean;

  /**
   * Asserts that `Actual` is assignable to `Expected`.
   */
  toBeAssignableTo<Expected>(): boolean;

  /**
   * Asserts that `Actual` is a primitive number.
   */
  toBeNumber(): boolean;

  /**
   * Asserts that `Actual` is a primitive string.
   */
  toBeString(): boolean;

  /**
   * Asserts that `Actual` is a primitive boolean.
   */
  toBeBoolean(): boolean;

  /**
   * Asserts that `Actual` is a callable function.
   */
  toBeFunction(): boolean;

  /**
   * Asserts that `Actual` is a non-null object.
   */
  toBeObject(): boolean;

  /**
   * Inverted assertions namespace.
   */
  readonly not: InvertedExpectTypeOf;
}

/**
 * Classification category for type assertion records.
 */
export type TypeAssertionCategory =
  | "nominal-brand"
  | "ring-invariant"
  | "schema-type"
  | "subpath-type";

/**
 * Individual record representing the verification state of a type-level assertion.
 */
export interface TypeAssertionRecord {
  /**
   * Human-readable description of the assertion contract.
   */
  readonly label: string;

  /**
   * Category domain of the assertion.
   */
  readonly category: TypeAssertionCategory;

  /**
   * Whether the assertion succeeded.
   */
  readonly passed: boolean;

  /**
   * Expected type signature representation.
   */
  readonly expectedType: string;

  /**
   * Actual type signature observed.
   */
  readonly actualType: string;

  /**
   * Optional diagnostic message or context.
   */
  readonly message?: string;
}

/**
 * Ring $\mathbb{Z}/22\mathbb{Z}$ grand matrix invariant verification metrics.
 */
export interface TypeLevelRingInvariants {
  /**
   * Invariant Grand Total Sum: $\Sigma = \sum M_{i,j} = 3916$.
   */
  readonly grandTotal: 3916;

  /**
   * Invariant Corner Diagonal Coupling: $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$.
   */
  readonly cornerSum: 1690;

  /**
   * Invariant Anti-Diagonal Trace: $\text{AntiTr}(M) = 92$.
   */
  readonly antiDiagonalSum: 92;

  /**
   * Invariant Main Diagonal Trace: $\text{Tr}(M) = 1720$.
   */
  readonly mainDiagonalTrace: 1720;

  /**
   * Grand Total residue modulo 22: $3916 \pmod{22} \equiv 0$.
   */
  readonly grandTotalMod22: 0;

  /**
   * Fixed algebraic ring modulus: 22.
   */
  readonly ringModulus: 22;
}

/**
 * Options configuring typecheck gate audit execution.
 */
export interface TypecheckGateConfig {
  /**
   * Whether to enforce strict nominal brand isolation checks.
   */
  readonly strictBrands: boolean;

  /**
   * Whether to verify Ring Z/22Z algebraic invariants.
   */
  readonly verifyRingInvariants: boolean;

  /**
   * Whether to include detailed diagnostic logs.
   */
  readonly verbose?: boolean;
}

/**
 * Full audit report returned by the type-level regression testing suite.
 */
export interface TypeCheckGateReport {
  /**
   * Overall gate outcome: "pass" if all assertions hold, otherwise "fail".
   */
  readonly status: "pass" | "fail";

  /**
   * Total count of type-level assertions executed.
   */
  readonly testsRun: number;

  /**
   * Count of assertions that passed successfully.
   */
  readonly passedAssertions: number;

  /**
   * Count of assertions that failed.
   */
  readonly failedAssertions: number;

  /**
   * Detailed breakdown of each individual type assertion.
   */
  readonly details: readonly TypeAssertionRecord[];

  /**
   * Whether all Ring $\mathbb{Z}/22\mathbb{Z}$ invariants are conserved.
   */
  readonly ringModuloInvariantsValid: boolean;

  /**
   * Returns a human-readable diagnostic textual summary.
   */
  toString(): string;

  /**
   * Returns a structured plain JSON record conforming to `TypeCheckGateReportSchema`.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Renders a multi-line formatted ASCII table visualizing test results.
   */
  toDebugTable(): string;
}
