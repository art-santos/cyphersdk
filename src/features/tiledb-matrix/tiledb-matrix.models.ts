/**
 * @file tiledb-matrix.models.ts
 * @description The Axioms: Pure TypeScript domain types and algebraic contracts
 * for TileDB multi-dimensional array storage and matrix operations.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 2D Matrix dimension extent specification.
 */
export interface MatrixDimensions2D {
  readonly rows: number;
  readonly cols: number;
}

/**
 * Tile layout configuration for 2D dense arrays.
 */
export interface MatrixTileConfiguration {
  readonly rowTile?: number;
  readonly colTile?: number;
}

/**
 * Options for creating a persistent TileDB dense 2D matrix array.
 */
export interface CreateTileDBDenseMatrixOptions {
  /** Local file system directory path or URI for the TileDB array. */
  readonly uri: string;
  /** Matrix row count (must be > 0). */
  readonly rows: number;
  /** Matrix column count (must be > 0). */
  readonly cols: number;
  /** Optional custom tile dimensions. Defaults to equal or square extents. */
  readonly tileConfig?: MatrixTileConfiguration;
}

/**
 * Subarray rectangular slice bounds within the matrix.
 */
export interface MatrixSubarrayRange {
  readonly rowStart: number;
  readonly rowEnd: number;
  readonly colStart: number;
  readonly colEnd: number;
}

/**
 * Version information returned by the native TileDB runtime.
 */
export interface TileDBVersionInfo {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  readonly versionString: string;
}

/**
 * Diagnostic metadata and statistics for a TileDB-backed matrix.
 */
export interface TileDBMatrixMetadata {
  readonly uri: string;
  readonly dimensions: MatrixDimensions2D;
  readonly cellCount: number;
  readonly byteSize: number;
}
