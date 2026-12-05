/**
 * @file brands.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for Branded Nominal Types for Domain Integers (RingOrdinal, GematriaValue, MatrixDimension).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Nominal type brand phantom symbols.
 */
declare const RingOrdinalBrand: unique symbol;
declare const GematriaValueBrand: unique symbol;
declare const MatrixDimensionBrand: unique symbol;

/**
 * Universal nominal brand phantom marker type.
 */
export type Brand<B extends string> = { readonly [K in B as `__brand_${K}`]: B };

/**
 * Branded nominal type for an integer element in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Guarantees residue class bounds strictly within $[0, 21]$, corresponding
 * to the canonical 22-consonant Hebrew alphabet indexing.
 */
export type RingOrdinal = number & { readonly [RingOrdinalBrand]: "RingOrdinal" };

/**
 * Branded nominal type for a non-negative integer representing Hebrew gematria
 * or Greek isopsephy numerical value.
 *
 * Guarantees integer bounds $v \in \mathbb{N}_0$, $v \ge 0$.
 */
export type GematriaValue = number & { readonly [GematriaValueBrand]: "GematriaValue" };

/**
 * Branded nominal type for matrix spatial dimensions (row count, column count).
 *
 * Guarantees integer bounds $d \in \mathbb{N}^+$, $d \ge 1$.
 */
export type MatrixDimension = number & { readonly [MatrixDimensionBrand]: "MatrixDimension" };

/**
 * Discriminator union of all supported domain integer nominal brand identifiers.
 */
export type BrandType = "RingOrdinal" | "GematriaValue" | "MatrixDimension";

/**
 * JSON serialization representation of domain integer inspection reports.
 */
export interface DomainIntegerInspectionJson {
  readonly value: number;
  readonly brand: BrandType;
  readonly isValid: boolean;
  readonly ringResidue: number;
  readonly binary: string;
  readonly hex: string;
}

/**
 * DevEx inspection report interface providing human-readable, JSON serialization,
 * and formatted ASCII table representations for branded domain integers.
 */
export interface DomainIntegerInspection {
  /**
   * The underlying primitive integer value.
   */
  readonly value: number;

  /**
   * The nominal brand discriminator tag.
   */
  readonly brand: BrandType;

  /**
   * Whether the integer satisfies all domain invariant constraints.
   */
  readonly isValid: boolean;

  /**
   * The canonical residue class in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$: $((v \pmod{22}) + 22) \pmod{22}$.
   */
  readonly ringResidue: number;

  /**
   * Formatted binary string representation (e.g., "0b1111").
   */
  readonly binary: string;

  /**
   * Formatted hexadecimal string representation (e.g., "0x0F").
   */
  readonly hex: string;

  /**
   * Returns human-readable diagnostic description of the branded domain integer.
   */
  toString(): string;

  /**
   * Returns JSON-serializable structured record representation.
   */
  toJSON(): DomainIntegerInspectionJson;

  /**
   * Returns formatted ASCII table visualizing domain integer properties and invariant metrics.
   */
  toDebugTable(): string;
}
