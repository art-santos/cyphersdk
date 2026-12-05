/**
 * @file deduplication.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Deduplication & Master Lemma Card Synthesis (TB-180).
 *
 * Models:
 * - 4-tier precedence hierarchy (Linear Rays, Serpent Ribbon, Symmetrical Polygons, ELS Skips).
 * - Orthographic normalization and sofit letter variation keys.
 * - Cartesian coordinates and sub-trajectory preservation contracts.
 * - Master Lemma Card representation aggregating surface forms and multi-path occurrences.
 * - DevEx inspection system entity contracts.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 4-Tier algorithmic precedence levels defined by matrix cipher specifications:
 * - Tier 1: Linear Rays (horizontal, vertical, diagonal, straight rays).
 * - Tier 2: Serpent Ribbon (boustrophedon paths and ribbons).
 * - Tier 3: Symmetrical Polygons (triangles, chevrons, diamond, spiral).
 * - Tier 4: Equidistant Skips (ELS skips and fallback unknown algorithms).
 */
export type PrecedenceTier = 1 | 2 | 3 | 4;

/**
 * Determinant property bag for determining the algorithmic precedence tier of a path.
 */
export interface PathTierDeterminant {
  readonly algorithmType?: string;
  readonly direction?: string;
  readonly rayName?: string;
}

/**
 * Zero-indexed Cartesian planar coordinate representing (row, col) in M_{R x C}.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Symmetrical triangle geometric metadata accompanying polygonal paths.
 */
export interface TriangleGeometry {
  readonly type?: string;
  readonly label: string;
  readonly apexIndex?: number;
  readonly apexCoordinate?: MatrixCoordinate;
  readonly leg1Vector?: readonly [number, number];
  readonly leg2Vector?: readonly [number, number];
  readonly leg1Length?: number;
  readonly leg2Length?: number;
  readonly apexAngleDegrees: number;
}

/**
 * Summary record of a verified lexicon database match.
 */
export interface LexiconMatchSummary {
  readonly strongNumber?: string | null;
  readonly lemma: string;
  readonly definition: string;
  readonly language?: string;
  readonly source?: string;
}

/**
 * Discrete word path extracted from planar or tensor ray traversal.
 */
export interface ExtractedWordPath {
  readonly word: string;
  readonly orthographicWord?: string;
  readonly length: number;
  readonly rayId?: string;
  readonly rayName?: string;
  readonly direction?: string;
  readonly algorithmType?: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly values?: readonly number[];
  readonly gematriaSum: number;
  readonly numericalSequence?: string;
  readonly semanticCluster?: string;
  readonly triangleGeometry?: TriangleGeometry;
  readonly hebrewMatches?: readonly LexiconMatchSummary[];
  readonly aramaicMatches?: readonly LexiconMatchSummary[];
  readonly greekMatches?: readonly LexiconMatchSummary[];
  readonly hasDictionaryMatch?: boolean;
}

/**
 * Unified Master Lemma Card aggregating multiple surface forms, gematria variants,
 * and preserved sub-trajectories for a unique root lemma.
 */
export interface MasterLemmaCard {
  readonly rootWord: string;
  readonly orthographicWord: string;
  readonly lemma: string;
  readonly strongNumber: string | null;
  readonly definition: string;
  readonly surfaceForms: readonly string[];
  readonly gematriaValues: readonly number[];
  readonly tier: PrecedenceTier;
  readonly language: "hebrew" | "aramaic" | "greek";
  readonly semanticCluster?: string;
  readonly matches: readonly LexiconMatchSummary[];
  readonly paths: readonly ExtractedWordPath[];
  readonly occurrences: readonly ExtractedWordPath[];
}

/**
 * Target linguistic vocabulary classification for language-specific consolidation.
 */
export type WordBlockLanguage = "hebrew" | "aramaic" | "greek";

/**
 * Filtering and constraint options when consolidating word paths into lemma cards.
 */
export interface ConsolidateOptions {
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly tier?: PrecedenceTier | number;
}

/**
 * Options for single word card box formatting.
 */
export interface FormatWordCardOptions {
  readonly maxMatches?: number;
  readonly maxDefinitionLength?: number;
}

/**
 * Options for master lemma card box formatting.
 */
export interface FormatMasterLemmaCardOptions {
  readonly showCoordinates?: boolean;
}

/**
 * Unified DevEx inspection entity for deduplication and lemma consolidation.
 */
export interface LexiconDeduplicationSystem {
  readonly cards: readonly MasterLemmaCard[];
  readonly totalPaths: number;
  readonly uniqueLemmas: number;

  consolidate(
    paths: readonly ExtractedWordPath[],
    language?: WordBlockLanguage,
    options?: ConsolidateOptions
  ): readonly MasterLemmaCard[];

  formatWordCard(
    wp: ExtractedWordPath,
    matches?: readonly LexiconMatchSummary[],
    options?: FormatWordCardOptions
  ): string;

  formatMasterLemmaCard(
    card: MasterLemmaCard,
    options?: FormatMasterLemmaCardOptions
  ): string;

  formatLanguageWordBlock(
    paths: readonly ExtractedWordPath[],
    language: WordBlockLanguage,
    minLen?: number,
    maxLen?: number
  ): readonly string[];

  getPathTier(path: ExtractedWordPath | PathTierDeterminant): PrecedenceTier;

  safeMod22(n: number): number;

  toString(): string;
  toJSON(): {
    readonly totalPaths: number;
    readonly uniqueLemmas: number;
    readonly cards: readonly MasterLemmaCard[];
  };
  toDebugTable(): string;
}
