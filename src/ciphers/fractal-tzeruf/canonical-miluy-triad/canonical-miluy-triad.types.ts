/**
 * @file canonical-miluy-triad.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/canonical-miluy-triad
 * @description
 * Type contracts and interfaces for the Canonical Miluy Triad Expander Quad,
 * operating at Step 38a of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Maps each Hebrew consonant $x \in \mathbb{Z}/22\mathbb{Z}$ to its canonical
 * 3-letter spelled plene triad $[t_0, t_1, t_2] \in (\mathbb{Z}/22\mathbb{Z})^3$.
 *
 * Invariant Ring Formula:
 * Modular residues are normalized via Euclidean non-negative reduction:
 * $$\text{safeMod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time table lookup.
 * - Space Complexity: $O(1)$ constant space allocation.
 */

/**
 * Triliteral numerical vector tuple in Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Exactly three 0-indexed integer scalars in $[0..21]$.
 */
export type MiluyTriadTuple = readonly [number, number, number];

/**
 * Deeply immutable record representing a Hebrew letter's expanded Miluy triad.
 *
 * @example
 * ```typescript
 * import { expandLetterToTriad, type MiluyTriadRecord } from "@geometry/matrix-sdk";
 *
 * const triad: MiluyTriadRecord = expandLetterToTriad(0);
 * console.log(triad.sourceChar); // 0
 * console.log(triad.sourceGlyph); // "א"
 * console.log(triad.vector); // [0, 11, 16]
 * console.log(triad.text); // "אלף"
 * console.log(triad.gematria); // 111
 * console.log(triad.toString()); // "MiluyTriad(א -> אלף [0, 11, 16])"
 * ```
 */
export interface MiluyTriadRecord {
  /**
   * 0-indexed integer scalar in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$).
   */
  readonly sourceChar: number;

  /**
   * Hebrew character glyph corresponding to the source character.
   */
  readonly sourceGlyph: string;

  /**
   * Triliteral numerical vector tuple $[t_0, t_1, t_2]$ in $\mathbb{Z}/22\mathbb{Z}$.
   */
  readonly vector: MiluyTriadTuple;

  /**
   * Hebrew surface text for the expanded triad (3 letters).
   */
  readonly text: string;

  /**
   * Standard Mispar Hechrachi gematria sum of the triad.
   */
  readonly gematria: number;

  /**
   * Formats the record into a human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * triad.toString(); // "MiluyTriad(א -> אלף [0, 11, 16])"
   * ```
   */
  toString(): string;

  /**
   * Serializes the record into a plain serializable JSON object.
   *
   * @example
   * ```typescript
   * triad.toJSON();
   * // { sourceChar: 0, sourceGlyph: "א", vector: [0, 11, 16], text: "אלף", gematria: 111 }
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Optional configuration governing the Miluy triad expansion.
 */
export interface ExpandMiluyTriadOptions {
  /**
   * Custom mapping of 0-indexed letter ordinals ($0..21$) to 3-letter triad vectors.
   */
  readonly customTable?: Readonly<Record<number, MiluyTriadTuple>>;

  /**
   * Custom alphabet mapping ordinals to character glyphs.
   * Defaults to STANDARD_HEBREW_ALPHABET_22.
   */
  readonly alphabet?: readonly string[];
}

/**
 * Pure function signature for expanding a Hebrew letter ordinal or character glyph into a Miluy triad.
 *
 * @param letter 0-indexed ordinal ($0..21$) or single Hebrew character glyph.
 * @param options Optional custom table or alphabet overrides.
 * @returns Deeply frozen MiluyTriadRecord.
 */
export type ExpandLetterToTriadFn = (
  letter: number | string,
  options?: ExpandMiluyTriadOptions
) => MiluyTriadRecord;
