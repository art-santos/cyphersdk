/**
 * @file hermetic-tzeruf.models.ts
 * @description Axiomatic pure TypeScript domain models for Hermetic,
 * Steganographic & Kabbalistic Mathematics (Paradigm 8).
 *
 * Formal types for:
 * 1. Modulo-9 Chamber Equivalence (Aiq Beker / Nine Chambers):
 *    $$\text{Chamber}(v) = ((v - 1) \pmod 9) + 1 \in [1..9]$$
 * 2. Canonical Miluy Triad Expander (Plene Spelling):
 *    Maps consonant $x$ into canonical triliteral Miluy triad $\text{Miluy}(x) \in (\mathbb{Z}/22\mathbb{Z})^3$.
 * 3. Triad Tzeruf Permutation:
 *    Calculates all $3! = 6$ factorial branches over $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Curry-Howard Axioms: Pure types ONLY. Zero runtime code. Zero runtime library imports.
 */

/**
 * Result record from Aiq Beker chamber classification.
 */
export interface ChamberResult {
  /**
   * Chamber index in $[1..9]$.
   */
  readonly chamberIndex: number;

  /**
   * Tier level within the chamber:
   * 1 = Units (1..9), 2 = Tens (10..90), 3 = Hundreds (100..900).
   */
  readonly tier: number;
}

/**
 * Configuration options for Modulo-9 Chamber Equivalence (Aiq Beker).
 */
export interface AiqBekarConfig {
  readonly valuesTable?: Readonly<Record<number, number>>;
  readonly alphabetSize?: number;
}

/**
 * Deeply immutable tuple of 3 letter indices representing a Miluy triad.
 */
export type MiluyTriadTuple = readonly [number, number, number];

/**
 * Domain record encapsulating a single letter's Miluy plene expansion.
 */
export interface MiluyTriadRecord {
  readonly sourceChar: number;
  readonly sourceGlyph: string;
  readonly vector: MiluyTriadTuple;
  readonly text: string;
  readonly gematria: number;
  toString(): string;
  toJSON(): unknown;
}

/**
 * Result record from triad permutation (Tzeruf).
 */
export interface PermuteTriadResult {
  readonly original: MiluyTriadTuple;
  readonly permutations: readonly MiluyTriadTuple[];
  readonly count: number;
}
