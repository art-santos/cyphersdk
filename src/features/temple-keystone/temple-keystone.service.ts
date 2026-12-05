/**
 * @file temple-keystone.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical
 * algorithms for Temple Architecture & Keystone Subsystem (TB-178).
 *
 * Implements:
 * 1. Ring Z/22Z Euclidean safe reduction: mod22(n) = ((n % 22) + 22) % 22.
 * 2. Temple perimeter wall and inner sanctuary coordinate predicates.
 * 3. Idempotent projector matrix decomposition (12 perimeter gates vs 4 throne cells).
 * 4. Keter transfer (620) and invariant conservation (3794 + 122 = 3916, 3174 + 742 = 3916).
 * 5. Keystone Tav (0, 2) anchor and path filtering operator.
 * 6. The 7 canonical covenant keystone words (gematria invariant = 4459).
 * 7. 16-cell vector radiance field and weighted directional contractions.
 * 8. Comprehensive markdown decryptograph report formatters.
 * 9. DevEx inspection system entity (TempleKeystoneSystem).
 */

import { safeMod22 } from "../../shared/ring-z22z.ts";
import {
  isOuterWallCoordinate as baseIsOuterWallCoordinate,
  isInnerSanctuaryCoordinate as baseIsInnerSanctuaryCoordinate,
  decomposeTempleStructure as baseDecomposeTempleStructure,
  formatTempleReport as baseFormatTempleReport,
  TEMPLE_RAW_OUTER_SUM as BASE_TEMPLE_RAW_OUTER_SUM,
  TEMPLE_RAW_INNER_SUM as BASE_TEMPLE_RAW_INNER_SUM,
  TEMPLE_KETER_TRANSFER as BASE_TEMPLE_KETER_TRANSFER,
  TEMPLE_CONSECRATED_OUTER_SUM as BASE_TEMPLE_CONSECRATED_OUTER_SUM,
  TEMPLE_CONSECRATED_INNER_SUM as BASE_TEMPLE_CONSECRATED_INNER_SUM,
  TEMPLE_TOTAL_INVARIANT as BASE_TEMPLE_TOTAL_INVARIANT,
  CANONICAL_GATE_COORDINATES as BASE_CANONICAL_GATE_COORDINATES,
  CANONICAL_INNER_COORDINATES as BASE_CANONICAL_INNER_COORDINATES,
  CANONICAL_TEMPLE_WALL_PROJECTOR as BASE_CANONICAL_TEMPLE_WALL_PROJECTOR,
  CANONICAL_TEMPLE_THRONE_PROJECTOR as BASE_CANONICAL_TEMPLE_THRONE_PROJECTOR,
  INNER_SANCTUARY_PHRASE as BASE_INNER_SANCTUARY_PHRASE,
  OUTER_WALL_PHRASE as BASE_OUTER_WALL_PHRASE,
} from "../../temple/index.ts";

import {
  filterKeystoneWordPaths as baseFilterKeystoneWordPaths,
  matchesCoordinate as baseMatchesCoordinate,
  normalizeKeystoneCoordinate as baseNormalizeKeystoneCoordinate,
  createCoordinateSelectionMatrix as baseCreateCoordinateSelectionMatrix,
  computePathKeystoneIncidence as baseComputePathKeystoneIncidence,
  getCanonicalKeystoneWords as baseGetCanonicalKeystoneWords,
  computeCanonicalKeystoneGematriaSum as baseComputeCanonicalKeystoneGematriaSum,
  calculateKeystoneRadiance as baseCalculateKeystoneRadiance,
  formatKeystoneReport as baseFormatKeystoneReport,
  KEYSTONE_COORDINATE as BASE_KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER as BASE_KEYSTONE_CHARACTER,
  KEYSTONE_VALUE as BASE_KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX as BASE_CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID as BASE_CANONICAL_KEYSTONE_NUMERICAL_GRID,
  CANONICAL_KEYSTONE_WORDS as BASE_CANONICAL_KEYSTONE_WORDS,
  CANONICAL_KEYSTONE_TOTAL_GEMATRIA as BASE_CANONICAL_KEYSTONE_TOTAL_GEMATRIA,
} from "../../keystone/index.ts";

import type {
  MatrixCoordinate,
  MatrixCoordinateInput,
  IsOuterWallCoordinateParams,
  IsInnerSanctuaryCoordinateParams,
  TemplePartitionResult,
  DecomposeTempleStructureParams,
  FormatTempleReportParams,
  CanonicalKeystoneWord,
  KeystoneRadianceVector,
  KeystoneRadianceResult,
  CalculateKeystoneRadianceParams,
  FilterKeystoneWordPathsInput,
  FilterKeystoneWordPathsParams,
  FilterKeystoneWordPathsResult,
  FormatKeystoneReportParams,
  TempleKeystoneSystem,
  TempleCell,
} from "./temple-keystone.models.ts";

/**
 * Raw Outer Wall sum across the 12 perimeter cells: 3794.
 */
export const TEMPLE_RAW_OUTER_SUM: number = BASE_TEMPLE_RAW_OUTER_SUM;

/**
 * Raw Inner Sanctuary sum across the 4 central cells: 122.
 */
export const TEMPLE_RAW_INNER_SUM: number = BASE_TEMPLE_RAW_INNER_SUM;

/**
 * Keter (Crown - כתר) energy transfer value: 620.
 */
export const TEMPLE_KETER_TRANSFER: number = BASE_TEMPLE_KETER_TRANSFER;

/**
 * Consecrated Outer Wall sum: 3794 - 620 = 3174.
 */
export const TEMPLE_CONSECRATED_OUTER_SUM: number = BASE_TEMPLE_CONSECRATED_OUTER_SUM;

/**
 * Consecrated Inner Sanctuary sum: 122 + 620 = 742.
 */
export const TEMPLE_CONSECRATED_INNER_SUM: number = BASE_TEMPLE_CONSECRATED_INNER_SUM;

/**
 * Grand Invariant Total: 3916.
 */
export const TEMPLE_TOTAL_INVARIANT: number = BASE_TEMPLE_TOTAL_INVARIANT;

/**
 * Canonical Keystone coordinate: Row 0, Column 2.
 */
export const KEYSTONE_COORDINATE: Readonly<MatrixCoordinate> = BASE_KEYSTONE_COORDINATE;

/**
 * Canonical Keystone character: Hebrew letter Tav (ת).
 */
export const KEYSTONE_CHARACTER: string = BASE_KEYSTONE_CHARACTER;

/**
 * Canonical Keystone Mispar Gadol value: 400.
 */
export const KEYSTONE_VALUE: number = BASE_KEYSTONE_VALUE;

/**
 * Invariant grand total gematria across all 7 canonical covenant words: 4459.
 */
export const CANONICAL_KEYSTONE_TOTAL_GEMATRIA: number = BASE_CANONICAL_KEYSTONE_TOTAL_GEMATRIA;

/**
 * Canonical 12 perimeter gate coordinates in clockwise traversal order.
 */
export const CANONICAL_GATE_COORDINATES: readonly MatrixCoordinate[] = BASE_CANONICAL_GATE_COORDINATES;

/**
 * Canonical 4 central inner sanctuary coordinates.
 */
export const CANONICAL_INNER_COORDINATES: readonly MatrixCoordinate[] = BASE_CANONICAL_INNER_COORDINATES;

/**
 * Canonical Idempotent Indicator Projection Matrix for Outer Wall (\Pi_{wall} \in \{0, 1\}^{4 \times 4}).
 */
export const CANONICAL_TEMPLE_WALL_PROJECTOR: readonly (readonly number[])[] = BASE_CANONICAL_TEMPLE_WALL_PROJECTOR;

/**
 * Canonical Idempotent Indicator Projection Matrix for Inner Sanctuary (\Pi_{throne} \in \{0, 1\}^{4 \times 4}).
 */
export const CANONICAL_TEMPLE_THRONE_PROJECTOR: readonly (readonly number[])[] = BASE_CANONICAL_TEMPLE_THRONE_PROJECTOR;

/**
 * Inner Sanctuary Canonical Liturgical Phrase: "אַפָּא אֱמֶת וְאָמֵן" (Gematria 620 = Keter).
 */
export const INNER_SANCTUARY_PHRASE = BASE_INNER_SANCTUARY_PHRASE;

/**
 * Outer Wall Canonical Liturgical Phrase: "מָרָן נָתַז נֶזֶם" (Gematria 1404).
 */
export const OUTER_WALL_PHRASE = BASE_OUTER_WALL_PHRASE;

/**
 * Canonical 4x4 Hebrew Matrix for Revelation 22:21 Line 2.
 */
export const CANONICAL_KEYSTONE_HEBREW_MATRIX: readonly (readonly string[])[] = BASE_CANONICAL_KEYSTONE_HEBREW_MATRIX;

/**
 * Canonical 4x4 Numerical Grid for Revelation 22:21 Line 2 (Mispar Gadol values).
 */
export const CANONICAL_KEYSTONE_NUMERICAL_GRID: readonly (readonly number[])[] = BASE_CANONICAL_KEYSTONE_NUMERICAL_GRID;

/**
 * The 7 canonical covenant words strictly intersecting Keystone cell (0, 2)ת.
 */
export const CANONICAL_KEYSTONE_WORDS: readonly CanonicalKeystoneWord[] = BASE_CANONICAL_KEYSTONE_WORDS;

/**
 * Computes canonical Euclidean modulo residue in quotient Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Enforces the Euclidean invariant:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Arbitrary integer value.
 * @returns Canonical positive residue in range $[0, 21]$.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { mod22 } from "./temple-keystone.service.ts";
 * console.log(mod22(23)); // 1
 * console.log(mod22(-1)); // 21
 * ```
 */
export function mod22(n: number): number {
  return safeMod22(n);
}

/**
 * Determines whether a coordinate lies on the outer perimeter wall of a square matrix.
 *
 * Evaluates the indicator condition:
 * $$r \in \{0, d-1\} \lor c \in \{0, d-1\}$$
 *
 * Supports positional arguments, coordinate object, parameter object, or tuple.
 *
 * @param arg1 Coordinate, row index, or parameter object.
 * @param arg2 Column index (if arg1 is row) or matrix dimension.
 * @param arg3 Matrix dimension (default 4).
 * @returns True if coordinate is on the perimeter; false otherwise.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { isOuterWallCoordinate } from "./temple-keystone.service.ts";
 * console.log(isOuterWallCoordinate(0, 2)); // true
 * console.log(isOuterWallCoordinate(1, 1)); // false
 * ```
 */
export function isOuterWallCoordinate(
  row: number,
  col: number,
  dimension?: number
): boolean;
export function isOuterWallCoordinate(
  coordOrParams: MatrixCoordinateInput | IsOuterWallCoordinateParams,
  dimension?: number
): boolean;
export function isOuterWallCoordinate(
  arg1: number | MatrixCoordinateInput | IsOuterWallCoordinateParams,
  arg2?: number,
  arg3?: number
): boolean {
  if (typeof arg1 === "number") {
    return baseIsOuterWallCoordinate(arg1, arg2 as number, arg3);
  }
  return baseIsOuterWallCoordinate(arg1, arg2);
}

/**
 * Determines whether a coordinate lies in the inner core sanctuary of a square matrix.
 *
 * Evaluates the orthogonal complement condition:
 * $$\Pi_{sanctuary} = J_{d,d} - \Pi_{wall}$$
 *
 * @param arg1 Coordinate, row index, or parameter object.
 * @param arg2 Column index (if arg1 is row) or matrix dimension.
 * @param arg3 Matrix dimension (default 4).
 * @returns True if coordinate is in inner sanctuary; false otherwise.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { isInnerSanctuaryCoordinate } from "./temple-keystone.service.ts";
 * console.log(isInnerSanctuaryCoordinate(1, 1)); // true
 * console.log(isInnerSanctuaryCoordinate(0, 2)); // false
 * ```
 */
export function isInnerSanctuaryCoordinate(
  row: number,
  col: number,
  dimension?: number
): boolean;
export function isInnerSanctuaryCoordinate(
  coordOrParams: MatrixCoordinateInput | IsInnerSanctuaryCoordinateParams,
  dimension?: number
): boolean;
export function isInnerSanctuaryCoordinate(
  arg1: number | MatrixCoordinateInput | IsInnerSanctuaryCoordinateParams,
  arg2?: number,
  arg3?: number
): boolean {
  if (typeof arg1 === "number") {
    return baseIsInnerSanctuaryCoordinate(arg1, arg2 as number, arg3);
  }
  return baseIsInnerSanctuaryCoordinate(arg1, arg2);
}

/**
 * Decomposes a 4x4 matrix into the 12-cell Outer Wall and 4-cell Inner Sanctuary.
 *
 * Evaluates bilinear idempotent projections:
 * - $\Sigma_{wall} = \mathbf{1}^T (M \odot \Pi_{wall}) \mathbf{1} = 3794$
 * - $\Sigma_{throne} = \mathbf{1}^T (M \odot \Pi_{throne}) \mathbf{1} = 122$
 * - Keter transfer: 620 ($\text{Consecrated Outer} = 3174$, $\text{Consecrated Inner} = 742$)
 * - Conserves grand invariant $\Sigma = 3916$.
 *
 * @param matrixOrParams Hebrew character matrix or parameter object.
 * @param numGrid Numerical gematria grid (when using positional call).
 * @returns Complete Temple structural partition result.
 *
 * @complexity $O(R \times C)$ bilinear contraction.
 *
 * @example
 * ```typescript
 * import { decomposeTempleStructure } from "./temple-keystone.service.ts";
 * const result = decomposeTempleStructure();
 * console.log(result.rawTotalSum); // 3916
 * console.log(result.keterTransfer); // 620
 * ```
 */
export function decomposeTempleStructure(
  params?: DecomposeTempleStructureParams
): TemplePartitionResult;
export function decomposeTempleStructure(
  matrix?: readonly (readonly string[])[],
  numGrid?: readonly (readonly number[])[]
): TemplePartitionResult;
export function decomposeTempleStructure(
  matrixOrParams?: readonly (readonly string[])[] | DecomposeTempleStructureParams,
  numGrid?: readonly (readonly number[])[]
): TemplePartitionResult {
  if (matrixOrParams === undefined) {
    return baseDecomposeTempleStructure();
  }
  if (Array.isArray(matrixOrParams)) {
    return baseDecomposeTempleStructure(
      matrixOrParams as readonly (readonly string[])[],
      numGrid
    );
  }
  return baseDecomposeTempleStructure(
    matrixOrParams as DecomposeTempleStructureParams
  );
}

/**
 * Formats a comprehensive Markdown decryptograph report for Temple structural decomposition.
 *
 * @param partitionOrParams Temple structural decomposition result or parameter object.
 * @returns Formatted Markdown string report.
 *
 * @complexity $O(N)$ formatting.
 *
 * @example
 * ```typescript
 * import { decomposeTempleStructure, formatTempleReport } from "./temple-keystone.service.ts";
 * const partition = decomposeTempleStructure();
 * console.log(formatTempleReport(partition));
 * ```
 */
export function formatTempleReport(
  partition: TemplePartitionResult
): string;
export function formatTempleReport(
  params: FormatTempleReportParams
): string;
export function formatTempleReport(
  partitionOrParams: TemplePartitionResult | FormatTempleReportParams
): string {
  if ("partition" in partitionOrParams) {
    return baseFormatTempleReport(partitionOrParams);
  }
  return baseFormatTempleReport(partitionOrParams);
}

/**
 * Normalizes any flexible coordinate representation into a canonical MatrixCoordinate { row, col }.
 *
 * @param coord Flexible coordinate candidate.
 * @returns Canonical MatrixCoordinate { row, col }.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { normalizeKeystoneCoordinate } from "./temple-keystone.service.ts";
 * console.log(normalizeKeystoneCoordinate([0, 2])); // { row: 0, col: 2 }
 * ```
 */
export function normalizeKeystoneCoordinate(
  coord?: MatrixCoordinateInput | null
): MatrixCoordinate {
  return baseNormalizeKeystoneCoordinate(coord);
}

/**
 * Pure predicate checking whether a coordinate matches the target lattice coordinate.
 *
 * @param coord Candidate coordinate.
 * @param target Normalized target coordinate.
 * @returns True if coordinate matches target; false otherwise.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { matchesCoordinate } from "./temple-keystone.service.ts";
 * console.log(matchesCoordinate([0, 2], { row: 0, col: 2 })); // true
 * ```
 */
export function matchesCoordinate(
  coord: MatrixCoordinateInput | undefined | null,
  target: MatrixCoordinate
): boolean {
  return baseMatchesCoordinate(coord, target);
}

/**
 * Constructs an elementary coordinate selection projector matrix $S_{(r_0, c_0)} = e_{r_0} e_{c_0}^T$.
 *
 * Satisfies:
 * $$S_{i,j} = 1 \iff (i,j) = (r_0, c_0), \quad \mathbf{1}^T S \mathbf{1} = 1$$
 *
 * @param targetCoord Target lattice coordinate (default Keystone (0, 2)).
 * @param rows Total grid rows (default 4).
 * @param cols Total grid columns (default 4).
 * @returns Immutable 2D elementary selection matrix.
 *
 * @complexity $O(R \times C)$.
 *
 * @example
 * ```typescript
 * import { createCoordinateSelectionMatrix } from "./temple-keystone.service.ts";
 * const mat = createCoordinateSelectionMatrix({ row: 0, col: 2 });
 * console.log(mat[0][2]); // 1
 * ```
 */
export function createCoordinateSelectionMatrix(
  targetCoord: MatrixCoordinate = KEYSTONE_COORDINATE,
  rows = 4,
  cols = 4
): readonly (readonly number[])[] {
  return baseCreateCoordinateSelectionMatrix(targetCoord, rows, cols);
}

/**
 * Evaluates the incidence count of a word path at the keystone coordinate strictly
 * via matrix Hadamard contraction:
 * $$\text{Incidence} = \mathbf{1}^T (O_P \odot S_{(r_0, c_0)}) \mathbf{1}$$
 *
 * @param path Word path object containing coordinate trajectory.
 * @param targetCoord Target keystone coordinate.
 * @returns Non-negative integer incidence count.
 *
 * @complexity $O(L + R \times C)$ where $L$ is path length.
 *
 * @example
 * ```typescript
 * import { computePathKeystoneIncidence } from "./temple-keystone.service.ts";
 * const inc = computePathKeystoneIncidence({ coordinates: [{ row: 0, col: 2 }] });
 * console.log(inc); // 1
 * ```
 */
export function computePathKeystoneIncidence<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] }
>(path: T, targetCoord: MatrixCoordinate = KEYSTONE_COORDINATE): number {
  return baseComputePathKeystoneIncidence(path, targetCoord);
}

/**
 * Filters a list of word paths strictly to those intersecting the keystone coordinate.
 *
 * @param input Word paths array or parameter object.
 * @param keystoneCoord Optional custom keystone coordinate.
 * @returns Filtered immutable array of word paths intersecting the target coordinate.
 *
 * @complexity $O(P \times L)$ where $P$ is path count and $L$ is average path length.
 *
 * @example
 * ```typescript
 * import { filterKeystoneWordPaths } from "./temple-keystone.service.ts";
 * const paths = [{ id: 1, coordinates: [{ row: 0, col: 2 }] }];
 * const filtered = filterKeystoneWordPaths(paths);
 * console.log(filtered.length); // 1
 * ```
 */
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] }
>(
  wordPaths: readonly T[],
  keystoneCoord?: MatrixCoordinateInput
): FilterKeystoneWordPathsResult<T>;
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] }
>(
  params: FilterKeystoneWordPathsParams<T>
): FilterKeystoneWordPathsResult<T>;
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] }
>(
  input: FilterKeystoneWordPathsInput<T>,
  keystoneCoord?: MatrixCoordinateInput
): FilterKeystoneWordPathsResult<T>;
export function filterKeystoneWordPaths<
  T extends { readonly coordinates?: readonly (MatrixCoordinate | MatrixCoordinateInput)[] }
>(
  input: FilterKeystoneWordPathsInput<T>,
  keystoneCoord?: MatrixCoordinateInput
): FilterKeystoneWordPathsResult<T> {
  return baseFilterKeystoneWordPaths(input, keystoneCoord);
}

/**
 * Retrieves the 7 canonical covenant words strictly intersecting the Keystone cell (0, 2)ת.
 * Grand total gematria invariant: 4459.
 *
 * @returns Immutable array of the 7 canonical covenant keystone words.
 *
 * @complexity $O(1)$ constant time lookup.
 *
 * @example
 * ```typescript
 * import { getCanonicalKeystoneWords } from "./temple-keystone.service.ts";
 * const words = getCanonicalKeystoneWords();
 * console.log(words.length); // 7
 * ```
 */
export function getCanonicalKeystoneWords(): readonly CanonicalKeystoneWord[] {
  return baseGetCanonicalKeystoneWords();
}

/**
 * Computes the total gematria sum across all 7 canonical keystone words
 * via matrix-vector multiplication ($\mathbf{1}^T \cdot \mathbf{g} = 4459$).
 *
 * @returns Invariant grand total gematria sum: 4459.
 *
 * @complexity $O(W)$ where $W = 7$.
 *
 * @example
 * ```typescript
 * import { computeCanonicalKeystoneGematriaSum } from "./temple-keystone.service.ts";
 * console.log(computeCanonicalKeystoneGematriaSum()); // 4459
 * ```
 */
export function computeCanonicalKeystoneGematriaSum(): number {
  return baseComputeCanonicalKeystoneGematriaSum();
}

/**
 * Calculates the 16-cell vector radiance field originating from Keystone cell (0, 2)ת.
 *
 * Evaluates Euclidean displacement, screen and mathematical angles, normalized direction,
 * and value-weighted vectors across the 4x4 matrix grid via bilinear forms and Hadamard products.
 *
 * @param matrixOrParams Optional 4x4 character matrix or parameter object.
 * @param numGridParam Optional 4x4 numerical grid (Mispar Gadol values).
 * @param keystoneCoordParam Optional custom Keystone coordinate.
 * @returns Immutable KeystoneRadianceResult.
 *
 * @complexity $O(R \times C)$ grid evaluation.
 *
 * @example
 * ```typescript
 * import { calculateKeystoneRadiance } from "./temple-keystone.service.ts";
 * const radiance = calculateKeystoneRadiance();
 * console.log(radiance.vectors.length); // 16
 * console.log(radiance.keystoneValue); // 400
 * ```
 */
export function calculateKeystoneRadiance(
  matrix?: readonly (readonly string[])[],
  numGrid?: readonly (readonly number[])[],
  keystoneCoord?: MatrixCoordinate
): KeystoneRadianceResult;
export function calculateKeystoneRadiance(
  params: CalculateKeystoneRadianceParams
): KeystoneRadianceResult;
export function calculateKeystoneRadiance(
  matrixOrParams?: readonly (readonly string[])[] | CalculateKeystoneRadianceParams,
  numGridParam?: readonly (readonly number[])[],
  keystoneCoordParam?: MatrixCoordinate
): KeystoneRadianceResult {
  if (matrixOrParams === undefined) {
    return baseCalculateKeystoneRadiance(
      undefined,
      numGridParam,
      keystoneCoordParam
    );
  }
  if (Array.isArray(matrixOrParams)) {
    return baseCalculateKeystoneRadiance(
      matrixOrParams as readonly (readonly string[])[],
      numGridParam,
      keystoneCoordParam
    );
  }
  return baseCalculateKeystoneRadiance(
    matrixOrParams as CalculateKeystoneRadianceParams
  );
}

/**
 * Formats a comprehensive Markdown decryptograph report for the Keystone Tav subsystem
 * and its 16-cell vector radiance field.
 *
 * @param radianceOrParams KeystoneRadianceResult or parameter object.
 * @param canonicalWordsParam Optional array of canonical keystone words.
 * @returns Formatted Markdown string report.
 *
 * @complexity $O(N)$ string formatting.
 *
 * @example
 * ```typescript
 * import { calculateKeystoneRadiance, formatKeystoneReport } from "./temple-keystone.service.ts";
 * const radiance = calculateKeystoneRadiance();
 * console.log(formatKeystoneReport(radiance));
 * ```
 */
export function formatKeystoneReport(
  radiance: KeystoneRadianceResult,
  canonicalWords?: readonly CanonicalKeystoneWord[]
): string;
export function formatKeystoneReport(
  params: FormatKeystoneReportParams
): string;
export function formatKeystoneReport(
  radianceOrParams: KeystoneRadianceResult | FormatKeystoneReportParams,
  canonicalWordsParam?: readonly CanonicalKeystoneWord[]
): string {
  if ("radiance" in radianceOrParams) {
    return baseFormatKeystoneReport(radianceOrParams);
  }
  return baseFormatKeystoneReport(radianceOrParams, canonicalWordsParam);
}

/**
 * Implementation class of the unified DevEx inspection system for Temple & Keystone.
 */
class TempleKeystoneSystemImpl implements TempleKeystoneSystem {
  readonly partition: TemplePartitionResult;
  readonly radiance: KeystoneRadianceResult;
  readonly canonicalWords: readonly CanonicalKeystoneWord[];
  readonly outerGateCount: number = 12;
  readonly innerCoreCount: number = 4;
  readonly grandTotalInvariant: number = TEMPLE_TOTAL_INVARIANT;
  readonly isInvariantValid: boolean;

  constructor(
    matrix?: readonly (readonly string[])[],
    numGrid?: readonly (readonly number[])[]
  ) {
    this.partition = decomposeTempleStructure(matrix, numGrid);
    this.radiance = calculateKeystoneRadiance(matrix, numGrid);
    this.canonicalWords = getCanonicalKeystoneWords();
    this.isInvariantValid =
      this.partition.isRawInvariantValid && this.partition.isConsecratedInvariantValid;
  }

  getGate(index: number): TempleCell | undefined {
    return this.partition.outerWall.cells.find((c) => c.gateIndex === index);
  }

  getRadianceVector(row: number, col: number): KeystoneRadianceVector | undefined {
    return this.radiance.vectors.find(
      (v) => v.coord.row === row && v.coord.col === col
    );
  }

  filterPaths<T extends { readonly coordinates?: readonly MatrixCoordinateInput[] }>(
    paths: readonly T[]
  ): readonly T[] {
    return filterKeystoneWordPaths(paths);
  }

  formatTempleReport(): string {
    return formatTempleReport(this.partition);
  }

  formatKeystoneReport(): string {
    return formatKeystoneReport(this.radiance, this.canonicalWords);
  }

  toString(): string {
    return `TempleKeystoneSystem(total=${this.partition.rawTotalSum}, invariant=${this.grandTotalInvariant}, valid=${this.isInvariantValid})`;
  }

  toJSON(): {
    readonly partition: TemplePartitionResult;
    readonly radiance: KeystoneRadianceResult;
    readonly words: readonly CanonicalKeystoneWord[];
  } {
    return {
      partition: this.partition,
      radiance: this.radiance,
      words: this.canonicalWords,
    };
  }

  toDebugTable(): string {
    const lines = [
      "+----------------------------------------------------------------+",
      "|           TEMPLE ARCHITECTURE & KEYSTONE SUBSYSTEM             |",
      "+------------------------------------+---------------------------+",
      "| METRIC                             | VALUE                     |",
      "+------------------------------------+---------------------------+",
      `| RAW_OUTER_SUM                      | ${String(this.partition.outerWall.rawSum).padEnd(25)} |`,
      `| RAW_INNER_SUM                      | ${String(this.partition.innerSanctuary.rawSum).padEnd(25)} |`,
      `| GRAND_TOTAL                        | ${String(this.partition.rawTotalSum).padEnd(25)} |`,
      `| KETER_TRANSFER                     | ${String(this.partition.keterTransfer).padEnd(25)} |`,
      `| CONSECRATED_OUTER_SUM              | ${String(this.partition.outerWall.consecratedSum).padEnd(25)} |`,
      `| CONSECRATED_INNER_SUM              | ${String(this.partition.innerSanctuary.consecratedSum).padEnd(25)} |`,
      `| CANONICAL_KEYSTONE_WORDS           | ${String(this.canonicalWords.length).padEnd(25)} |`,
      `| KEYSTONE_GEMATRIA_SUM              | ${String(CANONICAL_KEYSTONE_TOTAL_GEMATRIA).padEnd(25)} |`,
      `| INVARIANT_VALID                    | ${String(this.isInvariantValid).padEnd(25)} |`,
      "+------------------------------------+---------------------------+",
    ];
    return lines.join("\n");
  }
}

/**
 * Creates a DevEx inspection system entity combining Temple architecture and Keystone vector fields.
 *
 * @param matrix Optional 4x4 character matrix.
 * @param numGrid Optional 4x4 numerical grid (Mispar Gadol values).
 * @returns Unified TempleKeystoneSystem entity with operational and inspection methods.
 *
 * @complexity $O(R \times C)$ initialization.
 *
 * @example
 * ```typescript
 * import { createTempleKeystoneSystem } from "./temple-keystone.service.ts";
 * const system = createTempleKeystoneSystem();
 * console.log(system.toDebugTable());
 * ```
 */
export function createTempleKeystoneSystem(
  matrix?: readonly (readonly string[])[],
  numGrid?: readonly (readonly number[])[]
): TempleKeystoneSystem {
  return new TempleKeystoneSystemImpl(matrix, numGrid);
}
