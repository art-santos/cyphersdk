import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";
import type { D4SymmetryType } from "../generate-d4-magic-matrices/index.ts";
import type {
  D4Direction,
  BatchMultiplyMatrixD4Result,
} from "../batch-multiply-matrix-d4/index.ts";
import type { DecryptedLemmaMatch } from "../trace-magic-decrypted-rays/index.ts";

export type {
  Matrix2D,
  D4SymmetryType,
  D4Direction,
  DecryptedLemmaMatch,
};

/**
 * Catalog entry for a single decrypted matrix layout within the D_4 symmetry orbit.
 * Encapsulates matrix identifier, dihedral symmetry operation, multiplication orientation,
 * the decrypted Hebrew character grid, ray counts, matched lemmas, and representative sample words.
 */
export interface D4LemmaCatalogEntry {
  readonly matrixId: string;
  readonly symmetry: D4SymmetryType;
  readonly direction: D4Direction;
  readonly characterGrid: Matrix2D<string>;
  readonly totalRaysTraced: number;
  readonly totalMatches: number;
  readonly uniqueLemmas: readonly DecryptedLemmaMatch[];
  readonly sampleWords: readonly string[];
}

/**
 * Prophetic and thematic semantic word clusters discovered across the D_4 symmetry orbit:
 * - ezekiel9Redemption: The scribe's inkhorn, linen garment, redemption, and immediate fulfillment ("left-R0").
 * - judgment: Cutting off, bitterness, and callousness/folly ("left-R90").
 * - templeLight: Divine light, stringing together / order, and ordained decree ("left-R180").
 * - praise: Song/melody of praise and fervent cry of prayer ("left-D1").
 */
export interface D4SemanticClusters {
  readonly ezekiel9Redemption: readonly string[];
  readonly judgment: readonly string[];
  readonly templeLight: readonly string[];
  readonly praise: readonly string[];
}

/**
 * Input parameter contract for cataloging lemmas across all D_4 matrix orientations.
 */
export interface CatalogAllD4LemmasParams {
  readonly batchResult?: BatchMultiplyMatrixD4Result;
  readonly matricesToScan?: readonly string[];
  readonly minWordLength?: number;
  readonly maxWordLength?: number;
}

/**
 * Result contract returned by catalogAllD4Lemmas.
 * Encapsulates the per-matrix catalog entries, a dictionary lookup keyed by matrixId,
 * the aggregate count of unique lemmas across all scanned grids, and semantic thematic clusters.
 */
export interface CatalogAllD4LemmasResult {
  readonly entries: readonly D4LemmaCatalogEntry[];
  readonly entryMap: Readonly<Record<string, D4LemmaCatalogEntry>>;
  readonly totalUniqueLemmasAcrossAllGrids: number;
  readonly clusters: D4SemanticClusters;
}
