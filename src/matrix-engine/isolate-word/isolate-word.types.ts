/**
 * @file isolate-word.types.ts
 * @description Types and contracts for dynamic word isolation, coordinate tracking,
 * and gematria computation in 2D matrices.
 */

export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

export interface IsolatedWordPath {
  readonly word: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly cellValues: readonly number[];
  readonly gematria: number;
  readonly startCoordinate: MatrixCoordinate;
  readonly endCoordinate: MatrixCoordinate;
  readonly trajectoryDeltas: readonly (readonly [number, number])[];
  readonly geometryType: string;
  readonly isContiguous: boolean;
}

export interface IsolateWordParams {
  /** 2D character matrix (e.g. Hebrew or Greek grid). */
  readonly matrix: readonly (readonly string[])[];
  /** Word to isolate (e.g. "פתר", "רמז", "נאם"). */
  readonly word: string;
  /** Optional paired numerical grid to extract cell values from. */
  readonly numericalGrid?: readonly (readonly number[])[];
  /** Optional maximum step distance (Chebyshev) between consecutive letters. */
  readonly maxStepDistance?: number;
}

export interface IsolateWordResult {
  readonly word: string;
  readonly gematria: number;
  readonly paths: readonly IsolatedWordPath[];
  readonly primaryPath: IsolatedWordPath | null;
  /**
   * Checks whether this word's terminal coordinate connects to the start of another word path.
   */
  readonly isContiguousWith: (next: IsolatedWordPath | IsolateWordResult) => boolean;
}
