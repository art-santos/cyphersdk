/**
 * Keystone "Tav" Subsystem - 7 Canonical Covenant Words Types
 * Part of Geometric Matrix Cipher Pipeline (Phase 6 / Saga 6).
 *
 * Cell (0, 2) in the 4x4 matrix holds the letter Tav (ת) with Mispar Gadol value 400.
 * Seven sacred covenant words intersect this keystone cell, possessing an invariant
 * grand total gematria sum across all 7 words of:
 *   680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459.
 */

import type { MatrixCoordinate } from "../filter-keystone-word-paths/filter-keystone-word-paths.types.ts";

export type {
  MatrixCoordinate,
  CoordinateTuple,
  AlternateCoordinate,
  FlexibleCoordinate,
} from "../filter-keystone-word-paths/filter-keystone-word-paths.types.ts";

export {
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
} from "../filter-keystone-word-paths/filter-keystone-word-paths.types.ts";

/**
 * Representation of one of the 7 canonical covenant words anchored at Keystone (0, 2)ת.
 */
export interface CanonicalKeystoneWord {
  readonly word: string;
  readonly lemma: string;
  readonly transliteration: string;
  readonly meaning: string;
  readonly gematria: number;
  readonly gematriaSum: number;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly trajectory: string;
  readonly scripturalReference?: string;
  readonly notes?: string;
}

/**
 * Invariant grand total gematria sum across all 7 canonical covenant keystone words:
 * 680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459.
 */
export const CANONICAL_KEYSTONE_TOTAL_GEMATRIA = 4459;

/**
 * The 7 canonical covenant words strictly intersecting Keystone cell (0, 2)ת.
 * Invariant grand total gematria across all 7 words:
 * 680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459.
 */
export const CANONICAL_KEYSTONE_WORDS: readonly CanonicalKeystoneWord[] = Object.freeze([
  Object.freeze({
    word: "פתר",
    lemma: "פָּתַר",
    transliteration: "Patar",
    meaning: "To decrypt / solve / interpret",
    gematria: 680,
    gematriaSum: 680,
    coordinates: Object.freeze([
      Object.freeze({ row: 2, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 3, col: 1 }),
    ]),
    trajectory: "Knight's Leap Triangle (2,2)פ -> (0,2)ת -> (3,1)ר",
    scripturalReference: "Genesis 40:8",
    notes: "Knight's leap chevron through the central keystone apex",
  }),
  Object.freeze({
    word: "מפת",
    lemma: "מוֹפֵת",
    transliteration: "Mofet",
    meaning: "Wonder / sign / miracle",
    gematria: 520,
    gematriaSum: 520,
    coordinates: Object.freeze([
      Object.freeze({ row: 1, col: 1 }),
      Object.freeze({ row: 2, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
    ]),
    trajectory: "Angle Ray (1,1)מ -> (2,2)פ -> (0,2)ת",
    scripturalReference: "Exodus 7:9",
    notes: "Prophetic sign terminating at Keystone",
  }),
  Object.freeze({
    word: "פאת",
    lemma: "פֵּאָה",
    transliteration: "Pe'at",
    meaning: "Border / corner / edge",
    gematria: 481,
    gematriaSum: 481,
    coordinates: Object.freeze([
      Object.freeze({ row: 2, col: 2 }),
      Object.freeze({ row: 1, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
    ]),
    trajectory: "Vertical Column 2 (2,2)פ -> (1,2)א -> (0,2)ת",
    scripturalReference: "Leviticus 19:9",
    notes: "Ascending column 2 directly into Keystone",
  }),
  Object.freeze({
    word: "נתז",
    lemma: "נָתַז",
    transliteration: "Nitaz",
    meaning: "Sprinkled blood / splattered",
    gematria: 457,
    gematriaSum: 457,
    coordinates: Object.freeze([
      Object.freeze({ row: 0, col: 3 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 0, col: 1 }),
    ]),
    trajectory: "Horizontal Row 0 (0,3)נ -> (0,2)ת -> (0,1)ז",
    scripturalReference: "Leviticus 6:20",
    notes: "Atonement ray traversing row 0 through Keystone",
  }),
  Object.freeze({
    word: "תרפא",
    lemma: "תִּרְפָּא",
    transliteration: "Tirpa",
    meaning: "Healing of the nations",
    gematria: 681,
    gematriaSum: 681,
    coordinates: Object.freeze([
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 3, col: 1 }),
      Object.freeze({ row: 2, col: 2 }),
      Object.freeze({ row: 1, col: 2 }),
    ]),
    trajectory: "Serpent Base U-Turn (0,2)ת -> (3,1)ר -> (2,2)פ -> (1,2)א",
    scripturalReference: "Revelation 22:2",
    notes: "Initiated directly at Keystone Tav",
  }),
  Object.freeze({
    word: "מתת",
    lemma: "מַתָּת",
    transliteration: "Mattat",
    meaning: "Gift / reward of God",
    gematria: 840,
    gematriaSum: 840,
    coordinates: Object.freeze([
      Object.freeze({ row: 1, col: 1 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
    ]),
    trajectory: "Serpent Upper Loop (1,1)מ -> (0,2)ת -> (0,2)ת",
    scripturalReference: "Ecclesiastes 3:13",
    notes: "Upper apex anchored at Keystone Tav",
  }),
  Object.freeze({
    word: "תת",
    lemma: "תֵּת",
    transliteration: "Tet",
    meaning: "Double Seal / To give",
    gematria: 800,
    gematriaSum: 800,
    coordinates: Object.freeze([
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
    ]),
    trajectory: "Double Cell Reflector / Apex Terminal Loop (0,2)ת -> (0,2)ת",
    scripturalReference: "Ezekiel 9:4",
    notes: "Double seal mark at Keystone Tav",
  }),
]);

/**
 * Parameter object contract for getCanonicalKeystoneWords.
 */
export interface GetCanonicalKeystoneWordsParams {
  readonly includeMetadata?: boolean;
}

/**
 * Dual input contract: accepts either undefined / void or a parameter object.
 */
export type GetCanonicalKeystoneWordsInput = GetCanonicalKeystoneWordsParams | void;

/**
 * Result contract for getCanonicalKeystoneWords.
 */
export type GetCanonicalKeystoneWordsResult = readonly CanonicalKeystoneWord[];
