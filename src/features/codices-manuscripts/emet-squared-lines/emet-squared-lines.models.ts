/**
 * @file emet-squared-lines.models.ts
 * @description The Axioms: Pure TypeScript domain types and algebraic contracts
 * for the EMET Squared Lines Subgroup in Codex Diplomatic Matrices.
 *
 * Mathematical Invariant:
 * Greek uncial characters (Ε, Ω, Ν) map bijectively under Alpha-Omega Reciprocal
 * Inversion (Greek Atbash) and horizontal spatial reflection (LTR -> RTL) to
 * Hebrew Mispar Gadol characters (ת = 400, א = 1, מ = 40).
 *
 * Any Greek squared matrix containing (Ε, Ω, Ν) is guaranteed to constructively
 * contain the Hebrew word אֶמֶת (EMET - "Truth / Faithfulness") post-transposition.
 *
 * Rules: Zero runtime code. Zero external dependencies. Zero : any types.
 */

/**
 * Valid constituent letters of the Hebrew word EMET.
 */
export type EmetHebrewLetter = "א" | "מ" | "ם" | "ת";

/**
 * Corresponding Greek precursor letters in the Alpha-Omega reciprocal cipher.
 */
export type EmetGreekPrecursor = "Ε" | "Ω" | "Ν";

/**
 * 2D zero-indexed coordinate inside a square matrix grid.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Triplet of coordinates identifying a specific occurrence of (א, מ, ת).
 */
export interface EmetTripletOccurrence {
  readonly aleph: MatrixCoordinate;
  readonly mem: MatrixCoordinate;
  readonly tav: MatrixCoordinate;
  /** Maximum pairwise Chebyshev distance max(|r1-r2|, |c1-c2|) between the 3 nodes */
  readonly chebyshevSpan: number;
  /** True if all three letters are immediately adjacent (span <= 1) */
  readonly isContiguous: boolean;
}

/**
 * Persistent domain record of a squared manuscript line containing EMET.
 */
export interface EmetSquaredLineRecord {
  readonly id?: number;
  readonly sourceLineId: number;
  readonly codexId: string;
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly columnNum: number;
  readonly lineNum: number;
  readonly lineId: string;
  readonly rawText: string;
  readonly uncialClean: string;
  readonly isAmenCoupled: boolean;
  readonly matrixDimension: number;
  readonly squareUncial: string;
  readonly greekIsopsephy: number;
  readonly ringResidue22: number;
  readonly hebrewLetters: string;
  readonly alephCoords: readonly MatrixCoordinate[];
  readonly memCoords: readonly MatrixCoordinate[];
  readonly tavCoords: readonly MatrixCoordinate[];
  readonly minChebyshevSpan: number;
  readonly isContiguousEmet: boolean;
}

/**
 * Raw database row shape for the square_lines_emet SQLite table.
 */
export interface EmetDbRow {
  readonly id?: number;
  readonly source_line_id: number;
  readonly codex_id: string;
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly column_num: number;
  readonly line_num: number;
  readonly line_id: string;
  readonly raw_text: string;
  readonly uncial_clean: string;
  readonly is_amen_coupled: number;
  readonly matrix_dimension: number;
  readonly square_uncial: string;
  readonly greek_isopsephy: number;
  readonly ring_residue_22: number;
  readonly hebrew_letters: string;
  readonly aleph_coords: string;
  readonly mem_coords: string;
  readonly tav_coords: string;
  readonly min_chebyshev_span: number;
  readonly is_contiguous_emet: number;
}

/**
 * Query criteria filter for the EMET squared lines subgroup.
 */
export interface EmetQueryFilter {
  readonly codexId?: string;
  readonly book?: string;
  readonly chapter?: number;
  readonly verse?: number;
  readonly matrixDimension?: number;
  readonly contiguousOnly?: boolean;
  readonly isAmenCoupled?: boolean;
  readonly limit?: number;
  readonly offset?: number;
}

/**
 * Statistical census aggregation of the EMET subgroup.
 */
export interface EmetSubgroupCensus {
  readonly totalEmetSquaredLines: number;
  readonly contiguousCount: number;
  readonly byDimension: Readonly<Record<number, number>>;
  readonly byBook: Readonly<Record<string, number>>;
  readonly byAmenCoupling: {
    readonly native: number;
    readonly amenCoupled: number;
  };
}
