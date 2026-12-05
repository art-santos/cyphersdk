/**
 * @file shem-hamephorash-classifier.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/shem-hamephorash-classifier
 * @description
 * Type contracts and interfaces for the Shem HaMephorash 72-Triad Catalog & Nodal Classifier Quad,
 * operating at Step 38g of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The 72 Names of God (Shem HaMephorash, שם המפורש) are derived from the 72 letters of three
 * consecutive verses in Exodus 14 (14:19, 14:20, and 14:21). The first verse is aligned forward,
 * the second verse boustrophedon (reversed), and the third verse forward, producing 72 vertical
 * three-letter column triads:
 *
 * $$\text{Triad}_j = \begin{pmatrix} v_{19}[j] \\ v_{20}[71 - j] \\ v_{21}[j] \end{pmatrix} \in (\mathbb{Z}/22\mathbb{Z})^3 \quad \text{for } j \in [0..71]$$
 *
 * Four-Quadrant Factorisation ($72 = 4 \times 18$):
 * The catalog factorises symmetrically into four 18-name quadrants corresponding to the four letters
 * of the Tetragrammaton ($\text{יהוה}$):
 * - Names 1..18: Quadrant `"Yod"` ($\text{י}$)
 * - Names 19..36: Quadrant `"He1"` ($\text{ה}_1$)
 * - Names 37..54: Quadrant `"Vav"` ($\text{ו}$)
 * - Names 55..72: Quadrant `"He2"` ($\text{ה}_2$)
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant-time precomputed hash-index lookup.
 * - Space Complexity: $O(1)$ constant-bounded memory footprint.
 */

/**
 * Tetragrammaton ($\text{יהוה}$) quadrant partition of the 72 Divine Names.
 * Each quadrant contains strictly 18 names ($4 \times 18 = 72$).
 */
export type ShemQuadrant = "Yod" | "He1" | "Vav" | "He2";

/**
 * Deeply immutable catalog entry representing one of the 72 Divine Names of Exodus 14.
 *
 * @example
 * ```typescript
 * import { getShemHaMephorashCatalog, type ShemNameEntry } from "@geometry/matrix-sdk";
 *
 * const catalog: readonly ShemNameEntry[] = getShemHaMephorashCatalog();
 * const first = catalog[0];
 * console.log(first.index); // 1
 * console.log(first.name); // "והו"
 * console.log(first.vector); // [5, 4, 5]
 * console.log(first.gematria); // 17
 * console.log(first.quadrant); // "Yod"
 * ```
 */
export interface ShemNameEntry {
  /**
   * 1-based cardinal index of the Divine Name ($1 \dots 72$).
   */
  readonly index: number;

  /**
   * Surface 3-character Hebrew name representation (canonical spelling).
   */
  readonly name: string;

  /**
   * Triliteral numerical vector tuple in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$).
   */
  readonly vector: readonly [number, number, number];

  /**
   * Standard Mispar Hechrachi gematria valuation of the 3-letter name.
   */
  readonly gematria: number;

  /**
   * Assigned Tetragrammaton quadrant partition ("Yod" | "He1" | "Vav" | "He2").
   */
  readonly quadrant: ShemQuadrant;
}

/**
 * Result record returned when classifying a candidate triad against the Shem HaMephorash catalog.
 *
 * @example
 * ```typescript
 * import { classifyShemTriad, type ShemClassificationResult } from "@geometry/matrix-sdk";
 *
 * const match: ShemClassificationResult | null = classifyShemTriad("והו");
 * if (match) {
 *   console.log(match.index); // 1
 *   console.log(match.canonicalName); // "והו"
 *   console.log(match.isDirectMatch); // true
 *   console.log(match.quadrant); // "Yod"
 *   console.log(match.toString()); // "ShemClassification(Name #1: והו, quadrant=Yod)"
 * }
 * ```
 */
export interface ShemClassificationResult {
  /**
   * 1-based cardinal index of the matched Divine Name ($1 \dots 72$).
   */
  readonly index: number;

  /**
   * Canonical surface Hebrew spelling of the matched Divine Name.
   */
  readonly canonicalName: string;

  /**
   * Surface text of the input triad that was evaluated.
   */
  readonly matchedText: string;

  /**
   * Whether the triad matched the canonical name directly in character sequence.
   */
  readonly isDirectMatch: boolean;

  /**
   * Whether the triad matched the canonical name as an anagram permutation.
   */
  readonly isPermutationMatch: boolean;

  /**
   * Assigned Tetragrammaton quadrant partition of the matched name.
   */
  readonly quadrant: ShemQuadrant;

  /**
   * Standard Mispar Hechrachi gematria sum of the triad.
   */
  readonly gematria: number;

  /**
   * Formats the classification result for DevEx inspection and logging.
   *
   * @returns Formatted string representation.
   */
  toString(): string;

  /**
   * Serializes the classification result into a JSON-compatible record.
   *
   * @returns Serialized JSON record.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure functional contract for classifying candidate 3-letter triads against
 * the 72 Names of God (Shem HaMephorash).
 *
 * @param triad Triliteral consonant vector in $\mathbb{Z}/22\mathbb{Z}$ or 3-character Hebrew string.
 * @returns Classification result if matched directly or via permutation; otherwise `null`.
 */
export type ClassifyShemTriadFn = (
  triad: readonly number[] | string
) => ShemClassificationResult | null;

/**
 * Architectural alias for ClassifyShemTriadFn.
 */
export type ShemHaMephorashClassifierFn = ClassifyShemTriadFn;
