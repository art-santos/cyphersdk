/**
 * @file temple-keystone.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Temple Architecture & Keystone Subsystem (TB-178).
 *
 * Models Cartesian matrix coordinates, Temple architectural zones (12 outer gates vs 4 inner throne cells),
 * Keter transfer invariants, liturgical phrases, Keystone Tav (0, 2) vector radiance field,
 * canonical covenant words, and DevEx inspection entities.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 2D planar matrix coordinate representing zero-indexed (row, col) in M_{R x C}.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Alternate coordinate representation { r, c } for backwards compatibility.
 */
export interface MatrixCoordinateAlt {
  readonly r: number;
  readonly c: number;
}

/**
 * Coordinate representation as a 2-element tuple [row, col].
 */
export type CoordinateTuple = readonly [number, number];

/**
 * Supported flexible coordinate input representations.
 */
export type MatrixCoordinateInput =
  | MatrixCoordinate
  | CoordinateTuple
  | MatrixCoordinateAlt;

/**
 * Explicit row/col parameter object for outer wall coordinate evaluation.
 */
export interface IsOuterWallCoordinateRowColParams {
  readonly row: number;
  readonly col: number;
  readonly dimension?: number;
}

/**
 * Wrapped coordinate parameter object for outer wall coordinate evaluation.
 */
export interface IsOuterWallCoordinateCoordParams {
  readonly coord: MatrixCoordinateInput;
  readonly dimension?: number;
}

/**
 * Parameter contract for isOuterWallCoordinate.
 */
export type IsOuterWallCoordinateParams =
  | IsOuterWallCoordinateRowColParams
  | IsOuterWallCoordinateCoordParams;

/**
 * Explicit row/col parameter object for inner sanctuary coordinate evaluation.
 */
export interface IsInnerSanctuaryCoordinateRowColParams {
  readonly row: number;
  readonly col: number;
  readonly dimension?: number;
}

/**
 * Wrapped coordinate parameter object for inner sanctuary coordinate evaluation.
 */
export interface IsInnerSanctuaryCoordinateCoordParams {
  readonly coord: MatrixCoordinateInput;
  readonly dimension?: number;
}

/**
 * Parameter contract for isInnerSanctuaryCoordinate.
 */
export type IsInnerSanctuaryCoordinateParams =
  | IsInnerSanctuaryCoordinateRowColParams
  | IsInnerSanctuaryCoordinateCoordParams;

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
 * Parameters for formatting a Temple Architecture Markdown decryptograph report.
 */
export interface FormatTempleReportParams {
  readonly partition: TemplePartitionResult;
}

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
 * Vector representation of a cell relative to the Keystone coordinate.
 */
export interface KeystoneRadianceVector {
  readonly coord: MatrixCoordinate;
  readonly char: string;
  readonly value: number;
  readonly deltaRow: number;
  readonly deltaCol: number;
  readonly dr: number;
  readonly dc: number;
  readonly distance: number;
  readonly screenAngle: number;
  readonly mathAngle: number;
  readonly normalized: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
  };
  readonly weightedVector: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
  };
}

/**
 * The full 16-cell vector radiance field result originating from the Keystone cell.
 */
export interface KeystoneRadianceResult {
  readonly keystoneCoord: MatrixCoordinate;
  readonly keystoneChar: string;
  readonly keystoneValue: number;
  readonly vectors: readonly KeystoneRadianceVector[];
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly averageDistance: number;
  readonly netVector: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
    readonly y: number;
    readonly x: number;
    readonly magnitude: number;
  };
  readonly weightedNetVector: {
    readonly deltaRow: number;
    readonly deltaCol: number;
    readonly dr: number;
    readonly dc: number;
    readonly y: number;
    readonly x: number;
    readonly magnitude: number;
  };
}

/**
 * Parameter object contract for calculateKeystoneRadiance.
 */
export interface CalculateKeystoneRadianceParams {
  readonly matrix?: readonly (readonly string[])[];
  readonly numGrid?: readonly (readonly number[])[];
  readonly keystoneCoord?: MatrixCoordinate;
}

/**
 * Parameter object contract for filtering word paths intersecting a keystone coordinate.
 */
export interface FilterKeystoneWordPathsParams<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] } = {
    readonly coordinates?: readonly MatrixCoordinate[];
  }
> {
  readonly wordPaths: readonly T[];
  readonly keystoneCoord?: MatrixCoordinateInput;
}

/**
 * Dual input contract: accepts either a direct list of word paths or a parameter object.
 */
export type FilterKeystoneWordPathsInput<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] }
> = readonly T[] | FilterKeystoneWordPathsParams<T>;

/**
 * Result contract for filterKeystoneWordPaths.
 */
export type FilterKeystoneWordPathsResult<T> = readonly T[];

/**
 * Parameters for formatting a Keystone Tav vector radiance report.
 */
export interface FormatKeystoneReportParams {
  readonly radiance: KeystoneRadianceResult;
  readonly words?: readonly CanonicalKeystoneWord[];
}

/**
 * Unified DevEx inspection system entity combining Temple architecture and Keystone vector fields.
 */
export interface TempleKeystoneSystem {
  readonly partition: TemplePartitionResult;
  readonly radiance: KeystoneRadianceResult;
  readonly canonicalWords: readonly CanonicalKeystoneWord[];
  readonly outerGateCount: number;
  readonly innerCoreCount: number;
  readonly grandTotalInvariant: number;
  readonly isInvariantValid: boolean;

  getGate(index: number): TempleCell | undefined;
  getRadianceVector(row: number, col: number): KeystoneRadianceVector | undefined;
  filterPaths<T extends { readonly coordinates?: readonly MatrixCoordinateInput[] }>(
    paths: readonly T[]
  ): readonly T[];

  formatTempleReport(): string;
  formatKeystoneReport(): string;

  toString(): string;
  toJSON(): {
    readonly partition: TemplePartitionResult;
    readonly radiance: KeystoneRadianceResult;
    readonly words: readonly CanonicalKeystoneWord[];
  };
  toDebugTable(): string;
}
