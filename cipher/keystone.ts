/**
 * Keystone "Tav" Subsystem & Vector Radiance Field Module.
 * Part of Geometric Matrix Cipher Pipeline (Phase 3 / Saga 3 & Phase 6 / Saga 6).
 *
 * Cell (0, 2) in the 4x4 matrix holds the letter Tav (ת) with Mispar Gadol value 400.
 * This cell serves as the central cryptographic keystone anchoring 7 canonical covenant words
 * and radiating a 16-cell vector directional field across the matrix geometry.
 *
 * Backwards compatibility facade delegating to geometry/src/keystone/.
 */

export {
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
  CANONICAL_KEYSTONE_WORDS,
  CANONICAL_KEYSTONE_TOTAL_GEMATRIA,
  filterKeystoneWordPaths,
  getCanonicalKeystoneWords,
  calculateKeystoneRadiance,
  formatKeystoneReport,
  matchesCoordinate,
  normalizeKeystoneCoordinate,
  createCoordinateSelectionMatrix,
  computePathKeystoneIncidence,
  computeCanonicalKeystoneGematriaSum,
} from "../src/keystone/index.ts";

export type {
  MatrixCoordinate,
  CoordinateTuple,
  AlternateCoordinate,
  FlexibleCoordinate,
  PathWithCoordinates,
  CanonicalKeystoneWord,
  KeystoneRadianceVector,
  KeystoneRadianceResult,
  FilterKeystoneWordPathsParams,
  FilterKeystoneWordPathsInput,
  FilterKeystoneWordPathsResult,
  GetCanonicalKeystoneWordsParams,
  GetCanonicalKeystoneWordsInput,
  GetCanonicalKeystoneWordsResult,
  CalculateKeystoneRadianceParams,
  CalculateKeystoneRadianceResult,
  FormatKeystoneReportParams,
  FormatKeystoneReportResult,
} from "../src/keystone/index.ts";
