/**
 * @file Codices & Temple Keystone SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the codices-manuscripts feature (diplomatic uncial normalization,
 * geometric census, SQLite ingestion, query engine), the verse importer
 * reference parsers, and the temple-keystone feature (sanctuary partition,
 * keystone radiance, word path filtering) as unified `CipherSDK` instance properties.
 */

import {
  normalizeDiplomaticUncial,
  computeGreekIsopsephy,
  computeGreekRingResidue,
  hasMTAAnchor,
  classifyGeometricFormat,
  parseCodexDiplomaticLine,
  parseCodexDiplomaticLines,
  filterGeometricLines,
  computeGeometricCensus,
  createCodicesSummary,
  CodexQueryEngine,
  initManuscriptsDatabase,
  seedManuscriptsMetadata,
  toDbLineRow,
  ingestCodexBatch,
  insertManuscriptLines,
  queryCodexVerseDb,
} from "../../features/codices-manuscripts/codices.service.ts";
import {
  normalizeBookCode,
  parseVerseReference,
} from "../../features/codices-manuscripts/verse-importer/verse-importer.service.ts";
import { parseDiplomaticTranscription } from "../../codices/parse-diplomatic-transcription/parse-diplomatic-transcription.ts";
import { queryCodexVerse } from "../../codices/query-codex-verse/query-codex-verse.ts";
import {
  isOuterWallCoordinate,
  isInnerSanctuaryCoordinate,
  decomposeTempleStructure,
  formatTempleReport,
  normalizeKeystoneCoordinate,
  matchesCoordinate,
  createCoordinateSelectionMatrix,
  computePathKeystoneIncidence,
  filterKeystoneWordPaths,
  getCanonicalKeystoneWords,
  computeCanonicalKeystoneGematriaSum,
  calculateKeystoneRadiance,
  formatKeystoneReport,
  createTempleKeystoneSystem,
} from "../../features/temple-keystone/temple-keystone.service.ts";

export const codicesSdkMethods = {
  normalizeDiplomaticUncial,
  computeGreekIsopsephy,
  computeGreekRingResidue,
  hasMTAAnchor,
  classifyGeometricFormat,
  parseCodexDiplomaticLine,
  parseCodexDiplomaticLines,
  filterGeometricLines,
  computeGeometricCensus,
  createCodicesSummary,
  CodexQueryEngine,
  initManuscriptsDatabase,
  seedManuscriptsMetadata,
  toDbLineRow,
  ingestCodexBatch,
  insertManuscriptLines,
  queryCodexVerseDb,
  normalizeBookCode,
  parseVerseReference,
  parseDiplomaticTranscription,
  queryCodexVerse,
  isOuterWallCoordinate,
  isInnerSanctuaryCoordinate,
  decomposeTempleStructure,
  formatTempleReport,
  normalizeKeystoneCoordinate,
  matchesCoordinate,
  createCoordinateSelectionMatrix,
  computePathKeystoneIncidence,
  filterKeystoneWordPaths,
  getCanonicalKeystoneWords,
  computeCanonicalKeystoneGematriaSum,
  calculateKeystoneRadiance,
  formatKeystoneReport,
  createTempleKeystoneSystem,
} as const;

export type CodicesSdkMethods = typeof codicesSdkMethods;
