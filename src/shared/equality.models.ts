/**
 * @file equality.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Value Semantics & Fast Structural Equality Protocol (Step 50).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Trait interface for entities implementing structural value equality.
 */
export interface ValueEquatable {
  /**
   * Evaluates value-level structural equality.
   */
  equals?(other: unknown): boolean;

  /**
   * Emits deterministic 32-bit integer hash code.
   */
  hash?(): number;
}

/**
 * Options configuring structural equality comparisons.
 */
export interface EqualityOptions {
  /**
   * Optional modulo arithmetic base (e.g. 22 for Ring Z/22Z).
   * When set, numeric values are compared via Euclidean reduction.
   */
  readonly ringModulo?: number;

  /**
   * Optional floating-point tolerance epsilon for numeric comparisons.
   */
  readonly epsilon?: number;

  /**
   * Whether plain objects must share identical prototypes / constructors.
   * Default is false (duck-typing structural equivalence).
   */
  readonly strictPrototypes?: boolean;
}

/**
 * Serialized JSON structure of an equality inspection report.
 */
export interface EqualityInspectionJson {
  readonly areEqual: boolean;
  readonly areRingEquivalent: boolean;
  readonly leftType: string;
  readonly rightType: string;
  readonly leftHash: number;
  readonly rightHash: number;
  readonly ringModulo?: number;
}

/**
 * DevEx inspection report interface for structural equality evaluations.
 */
export interface EqualityInspection {
  readonly areEqual: boolean;
  readonly areRingEquivalent: boolean;
  readonly leftType: string;
  readonly rightType: string;
  readonly leftHash: number;
  readonly rightHash: number;
  readonly ringModulo?: number;

  toString(): string;
  toJSON(): EqualityInspectionJson;
  toDebugTable(): string;
}

/**
 * Serialized JSON structure of a hash inspection report.
 */
export interface HashInspectionJson {
  readonly valueType: string;
  readonly hashCode: number;
  readonly hexHash: string;
  readonly binaryHash: string;
  readonly ringResidue22?: number;
}

/**
 * DevEx inspection report interface for structural hash codes.
 */
export interface HashInspection {
  readonly valueType: string;
  readonly hashCode: number;
  readonly hexHash: string;
  readonly binaryHash: string;
  readonly ringResidue22?: number;

  toString(): string;
  toJSON(): HashInspectionJson;
  toDebugTable(): string;
}

/**
 * Interface contract for immutable value record wrappers.
 */
export interface ValueRecord<T extends Record<string, unknown>> extends ValueEquatable {
  readonly value: Readonly<T>;
  equals(other: unknown): boolean;
  hash(): number;
  toString(): string;
  toJSON(): T;
  toDebugTable(): string;
  readonly [key: symbol]: unknown;
}
