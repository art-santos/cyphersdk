/**
 * Temple Architecture Decomposition & Invariant Conservation Module.
 * Part of Geometric Matrix Cipher Pipeline (Phase 3 / Saga 3 & Phase 6 / Saga 6).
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
 *
 * Backwards compatibility facade delegating to geometry/src/temple/.
 */

export {
  TEMPLE_RAW_OUTER_SUM,
  TEMPLE_RAW_INNER_SUM,
  TEMPLE_KETER_TRANSFER,
  TEMPLE_CONSECRATED_OUTER_SUM,
  TEMPLE_CONSECRATED_INNER_SUM,
  TEMPLE_TOTAL_INVARIANT,
  INNER_SANCTUARY_PHRASE,
  OUTER_WALL_PHRASE,
  CANONICAL_GATE_COORDINATES,
  CANONICAL_INNER_COORDINATES,
  CANONICAL_TEMPLE_WALL_PROJECTOR,
  CANONICAL_TEMPLE_THRONE_PROJECTOR,
  isOuterWallCoordinate,
  isInnerSanctuaryCoordinate,
  decomposeTempleStructure,
  formatTempleReport,
} from "../src/temple/index.ts";

export type {
  MatrixCoordinate,
  TempleZone,
  TempleCell,
  TemplePhraseWord,
  TemplePhraseSummary,
  TempleZonePartition,
  TemplePartitionResult,
  DecomposeTempleStructureParams,
  DecomposeTempleStructureResult,
  FormatTempleReportParams,
  FormatTempleReportResult,
  IsOuterWallCoordinateParams,
  IsOuterWallCoordinateResult,
  IsInnerSanctuaryCoordinateParams,
  IsInnerSanctuaryCoordinateResult,
} from "../src/temple/index.ts";
