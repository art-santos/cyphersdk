/**
 * Universal Linguistic Matrix Model (ULMM) - Continuous Hamiltonian Serpent Sentences Types
 *
 * Implements the 4 continuous Hamiltonian serpent ribbons across the 4x4 matrix:
 * 1. reverseRow: Row 3 (LTR) -> Row 2 (RTL) -> Row 1 (LTR) -> Row 0 (RTL) (16 cells)
 * 2. reverseCol: Col 3 (TTB) -> Col 2 (BTT) -> Col 1 (TTB) -> Col 0 (BTT) (16 cells)
 * 3. forwardCol: Col 0 (TTB) -> Col 1 (BTT) -> Col 2 (TTB) -> Col 3 (BTT) (16 cells)
 * 4. centralCore: Col 1 Down -> Col 2 Up (8 cells)
 *
 * Each ribbon constitutes an unbroken serpentine traversal of the matrix with Chebyshev
 * step distance d_∞(c_i, c_{i+1}) <= 1, leaving zero orphan cells behind.
 */

import type { MatrixCoordinate } from "../calculate-coordinate-distance/index.ts";

export type { MatrixCoordinate };

/**
 * The canonical 4x4 Hebrew Atbash matrix for phrasal extraction.
 * Invariant Grand Sum: 3916.
 */
export const CANONICAL_PHRASES_HEBREW_MATRIX: readonly (readonly string[])[] = Object.freeze([
  Object.freeze(["ף", "ז", "ת", "נ"]),
  Object.freeze(["ף", "מ", "א", "ז"]),
  Object.freeze(["מ", "א", "פ", "ם"]),
  Object.freeze(["מ", "ר", "נ", "ף"]),
]);

/**
 * Reverse Row Serpent (Row 3 LTR -> Row 2 RTL -> Row 1 LTR -> Row 0 RTL).
 * 16-letter unbroken ribbon sequence.
 */
export const HAMILTONIAN_REVERSE_ROW_LETTERS = "מרנףםפאמףמאזנתזף";

/**
 * Reverse Column Serpent (Col 3 TTB -> Col 2 BTT -> Col 1 TTB -> Col 0 BTT).
 * 16-letter unbroken ribbon sequence.
 */
export const HAMILTONIAN_REVERSE_COL_LETTERS = "נזםףנפאתזמארממףף";

/**
 * Forward Column Serpent (Col 0 TTB -> Col 1 BTT -> Col 2 TTB -> Col 3 BTT).
 * 16-letter unbroken ribbon sequence.
 */
export const HAMILTONIAN_FORWARD_COL_LETTERS = "ףףממראמזתאפנףםזנ";

/**
 * Central Core Snake Ribbon (Col 1 Down -> Col 2 Up).
 * 8-letter unbroken central ribbon sequence.
 */
export const HAMILTONIAN_CENTRAL_CORE_LETTERS = "זמארנפאת";

/**
 * Hebrew nomenclature aliases for Hamiltonian serpent ribbon paths.
 */
export const HAMILTONIAN_REVERSE_ROW_HEBREW = "הרואח תורוש";
export const HAMILTONIAN_REVERSE_COL_HEBREW = "הרואח תודומע";
export const HAMILTONIAN_FORWARD_COL_HEBREW = "םינפל תודומע";
export const HAMILTONIAN_CENTRAL_CORE_HEBREW = "זכרמ ביבל";

/**
 * Constituent Hebrew word formed along a continuous Hamiltonian ribbon path.
 */
export interface HamiltonianConstituentWord {
  readonly word: string;
  readonly meaning?: string;
  readonly coordinates?: readonly MatrixCoordinate[];
}

/**
 * Single Hamiltonian sentence ribbon traversal across the matrix.
 */
export interface HamiltonianSentence {
  readonly id: "reverseRow" | "reverseCol" | "forwardCol" | "centralCore" | string;
  readonly name: string;
  readonly letters: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly hebrewSentence?: string;
  readonly translation?: string;
  readonly constituentWords?: readonly HamiltonianConstituentWord[];
}

/**
 * Complete collection of the 4 canonical Hamiltonian sentences.
 */
export interface HamiltonianSentencesResult {
  readonly reverseRow: HamiltonianSentence;
  readonly reverseCol: HamiltonianSentence;
  readonly forwardCol: HamiltonianSentence;
  readonly centralCore: HamiltonianSentence;
}

/**
 * Parameter object for generateHamiltonianSentences.
 */
export interface GenerateHamiltonianSentencesParams {
  readonly matrix?: readonly (readonly string[])[] | string[][];
}
