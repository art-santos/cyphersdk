/**
 * Temple Architecture Decomposition & Invariant Conservation Types.
 * Part of Geometric Matrix Cipher Pipeline (Phase 3 / Saga 3).
 *
 * Partitions the 4x4 matrix into:
 * 1. The 12 Outer Wall Perimeter Cells (The 12 Gates of New Jerusalem, Rev 21:12-14)
 *    Raw Sum = 3794, Consecrated Sum (after -620 Keter transfer) = 3174.
 *    Anchors Outer Liturgical Phrase: מָרָן נָתַז נֶזֶם (Gematria: 1404).
 *
 * 2. The 4 Inner Sanctuary Core Cells (The Holy of Holies / Throne Room, Rev 22:1-4)
 *    Raw Sum = 122, Consecrated Sum (after +620 Keter transfer) = 742.
 *    Anchors Inner Liturgical Phrase: אַפָּא אֱמֶת וְאָמֵן (Gematria: 620 = כתר).
 *
 * Invariant Conservation Equations:
 * - Raw:         3794 + 122 = 3916
 * - Consecrated: 3174 + 742 = 3916
 * - Bilinear Idempotent Projector Decomposition:
 *   \Sigma_{wall}   = 1^T (M ⊙ \Pi_{wall}) 1   = 3794
 *   \Sigma_{throne} = 1^T (M ⊙ \Pi_{throne}) 1 = 122
 */

import type { MatrixCoordinate } from "../is-outer-wall-coordinate/index.ts";

export type { MatrixCoordinate };

/**
 * Raw Outer Wall sum across the 12 perimeter cells: 3794.
 */
export const TEMPLE_RAW_OUTER_SUM = 3794;

/**
 * Raw Inner Sanctuary sum across the 4 central cells: 122.
 */
export const TEMPLE_RAW_INNER_SUM = 122;

/**
 * Keter (Crown - כתר) energy transfer value: 620.
 * Derived from the Inner Sanctuary phrase אַפָּא אֱמֶת וְאָמֵן (82 + 441 + 97 = 620).
 */
export const TEMPLE_KETER_TRANSFER = 620;

/**
 * Consecrated Outer Wall sum: 3794 - 620 = 3174.
 */
export const TEMPLE_CONSECRATED_OUTER_SUM = 3174;

/**
 * Consecrated Inner Sanctuary sum: 122 + 620 = 742.
 */
export const TEMPLE_CONSECRATED_INNER_SUM = 742;

/**
 * Grand Invariant Total: 3916.
 * Conserved across both raw (3794 + 122) and consecrated (3174 + 742) states.
 */
export const TEMPLE_TOTAL_INVARIANT = 3916;

/**
 * Temple architectural classification zone.
 */
export type TempleZone = "outerWall" | "innerSanctuary";

/**
 * An individual cell within the decomposed Temple architecture.
 */
export interface TempleCell {
  readonly coord: MatrixCoordinate;
  readonly row: number;
  readonly col: number;
  readonly char: string;
  readonly value: number;
  readonly zone: TempleZone;
  readonly gateIndex?: number;
}

/**
 * Constituent word in a Temple liturgical phrase.
 */
export interface TemplePhraseWord {
  readonly word: string;
  readonly transliteration: string;
  readonly translation: string;
  readonly gematria: number;
  readonly calculation: string;
  readonly coordinates?: readonly MatrixCoordinate[];
}

/**
 * Liturgical phrase associated with a Temple architectural zone.
 */
export interface TemplePhraseSummary {
  readonly text: string;
  readonly translation: string;
  readonly scripturalReference: string;
  readonly gematria: number;
  readonly words: readonly TemplePhraseWord[];
  readonly hermeneuticSignificance: string;
}

/**
 * Partition summary for a single Temple zone (Outer Wall or Inner Sanctuary).
 */
export interface TempleZonePartition {
  readonly zone: TempleZone;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly cells: readonly TempleCell[];
  readonly rawSum: number;
  readonly keterTransfer: number;
  readonly consecratedSum: number;
  readonly phrase: string;
  readonly phraseGematria: number;
  readonly phraseSummary: TemplePhraseSummary;
}

/**
 * Complete structural decomposition of the 4x4 matrix into Temple zones.
 */
export interface TemplePartitionResult {
  readonly outerWall: TempleZonePartition;
  readonly innerSanctuary: TempleZonePartition;
  readonly rawTotalSum: number;
  readonly isRawInvariantValid: boolean;
  readonly keterTransfer: number;
  readonly consecratedTotalSum: number;
  readonly isConsecratedInvariantValid: boolean;
  readonly allCells: readonly TempleCell[];
}

/**
 * Parameters for decomposing a 4x4 matrix into Temple zones.
 */
export interface DecomposeTempleStructureParams {
  readonly matrix?: readonly (readonly string[])[];
  readonly numGrid?: readonly (readonly number[])[];
}

/**
 * Return type for decomposeTempleStructure.
 */
export type DecomposeTempleStructureResult = TemplePartitionResult;

/**
 * Canonical 12 perimeter gate coordinates in clockwise traversal order.
 */
export const CANONICAL_GATE_COORDINATES: readonly MatrixCoordinate[] = Object.freeze([
  Object.freeze({ row: 0, col: 0 }), // Gate 0: Top-Left
  Object.freeze({ row: 0, col: 1 }), // Gate 1: Top Row
  Object.freeze({ row: 0, col: 2 }), // Gate 2: Top Keystone (ת)
  Object.freeze({ row: 0, col: 3 }), // Gate 3: Top-Right
  Object.freeze({ row: 1, col: 3 }), // Gate 4: Right Flank
  Object.freeze({ row: 2, col: 3 }), // Gate 5: Right Flank
  Object.freeze({ row: 3, col: 3 }), // Gate 6: Bottom-Right
  Object.freeze({ row: 3, col: 2 }), // Gate 7: Bottom Row
  Object.freeze({ row: 3, col: 1 }), // Gate 8: Bottom Row
  Object.freeze({ row: 3, col: 0 }), // Gate 9: Bottom-Left
  Object.freeze({ row: 2, col: 0 }), // Gate 10: Left Flank
  Object.freeze({ row: 1, col: 0 }), // Gate 11: Left Flank
]);

/**
 * Canonical 4 central inner sanctuary coordinates (Holy of Holies / Throne Room).
 */
export const CANONICAL_INNER_COORDINATES: readonly MatrixCoordinate[] = Object.freeze([
  Object.freeze({ row: 1, col: 1 }),
  Object.freeze({ row: 1, col: 2 }),
  Object.freeze({ row: 2, col: 1 }),
  Object.freeze({ row: 2, col: 2 }),
]);

/**
 * Canonical Idempotent Indicator Projection Matrix for Outer Wall (\Pi_{wall} ∈ {0, 1}^{4×4}).
 */
export const CANONICAL_TEMPLE_WALL_PROJECTOR: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([1, 1, 1, 1]),
  Object.freeze([1, 0, 0, 1]),
  Object.freeze([1, 0, 0, 1]),
  Object.freeze([1, 1, 1, 1]),
]);

/**
 * Canonical Idempotent Indicator Projection Matrix for Inner Sanctuary Throne (\Pi_{throne} ∈ {0, 1}^{4×4}).
 */
export const CANONICAL_TEMPLE_THRONE_PROJECTOR: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([0, 0, 0, 0]),
  Object.freeze([0, 1, 1, 0]),
  Object.freeze([0, 1, 1, 0]),
  Object.freeze([0, 0, 0, 0]),
]);

/**
 * Inner Sanctuary Canonical Liturgical Phrase: "אַפָּא אֱמֶת וְאָמֵן"
 * "His Countenance is Truth and Amen" (Revelation 22:4)
 * Gematria: 82 + 441 + 97 = 620 = כתר (Crown).
 */
export const INNER_SANCTUARY_PHRASE: Readonly<TemplePhraseSummary> = Object.freeze({
  text: "אַפָּא אֱמֶת וְאָמֵן",
  translation: "His Countenance is Truth and Amen",
  scripturalReference: "Revelation 22:4",
  gematria: 620,
  words: Object.freeze([
    Object.freeze({
      word: "אַפָּא",
      transliteration: "Appa",
      translation: "The Face / Countenance",
      gematria: 82,
      calculation: "א:1 + פ:80 + א:1 = 82",
      coordinates: Object.freeze([
        Object.freeze({ row: 1, col: 2 }),
        Object.freeze({ row: 2, col: 2 }),
        Object.freeze({ row: 2, col: 1 }),
      ]),
    }),
    Object.freeze({
      word: "אֱמֶת",
      transliteration: "Emet",
      translation: "Truth",
      gematria: 441,
      calculation: "א:1 + מ:40 + ת:400 = 441",
      coordinates: Object.freeze([
        Object.freeze({ row: 1, col: 2 }),
        Object.freeze({ row: 1, col: 1 }),
        Object.freeze({ row: 0, col: 2 }),
      ]),
    }),
    Object.freeze({
      word: "וְאָמֵן",
      transliteration: "ve-Amen",
      translation: "and Amen",
      gematria: 97,
      calculation: "ו:6 + א:1 + מ:40 + נ:50 = 97",
      coordinates: Object.freeze([
        Object.freeze({ row: 2, col: 1 }),
        Object.freeze({ row: 1, col: 1 }),
        Object.freeze({ row: 3, col: 2 }),
      ]),
    }),
  ]),
  hermeneuticSignificance:
    "Gematria 620 perfectly matches Keter (כתר - Crown), representing the summit of the Tree of Life and the divine throne room consecration.",
});

/**
 * Outer Wall Canonical Liturgical Phrase: "מָרָן נָתַז נֶזֶם"
 * "Our Lord sprinkled the golden diadem"
 * (1 Corinthians 16:22 / Leviticus 6:20 / Genesis 24:22)
 * Gematria: 290 + 457 + 657 = 1404.
 */
export const OUTER_WALL_PHRASE: Readonly<TemplePhraseSummary> = Object.freeze({
  text: "מָרָן נָתַז נֶזֶם",
  translation: "Our Lord sprinkled the golden diadem",
  scripturalReference: "1 Cor 16:22 / Lev 6:20 / Gen 24:22",
  gematria: 1404,
  words: Object.freeze([
    Object.freeze({
      word: "מָרָן",
      transliteration: "Maran",
      translation: "Our Lord",
      gematria: 290,
      calculation: "מ:40 + ר:200 + נ:50 = 290",
      coordinates: Object.freeze([
        Object.freeze({ row: 3, col: 0 }),
        Object.freeze({ row: 3, col: 1 }),
        Object.freeze({ row: 3, col: 2 }),
      ]),
    }),
    Object.freeze({
      word: "נָתַז",
      transliteration: "Nitaz",
      translation: "Sprinkled",
      gematria: 457,
      calculation: "נ:50 + ת:400 + ז:7 = 457",
      coordinates: Object.freeze([
        Object.freeze({ row: 0, col: 3 }),
        Object.freeze({ row: 0, col: 2 }),
        Object.freeze({ row: 0, col: 1 }),
      ]),
    }),
    Object.freeze({
      word: "נֶזֶם",
      transliteration: "Nezem",
      translation: "Golden Diadem / Nose-ring",
      gematria: 657,
      calculation: "נ:50 + ז:7 + ם:600 = 657",
      coordinates: Object.freeze([
        Object.freeze({ row: 0, col: 3 }),
        Object.freeze({ row: 1, col: 3 }),
        Object.freeze({ row: 2, col: 3 }),
      ]),
    }),
  ]),
  hermeneuticSignificance:
    "Forms the outer rampart proclamation: Our Lord (Maran) sprinkles the consecrated covenant blood (Nitaz) upon the royal golden diadem (Nezem).",
});
