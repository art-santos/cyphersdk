import {
  batchMultiplyMatrixD4,
  type BatchMultiplyMatrixD4Result,
  type D4DecryptedMatrix,
} from "../batch-multiply-matrix-d4/index.ts";
import { traceAllGeometricPaths } from "../../ray-tracing-2d/trace-all-geometric-paths/index.ts";
import { extractRayWordPaths } from "../../ray-tracing-2d/extract-ray-word-paths/index.ts";
import type {
  CatalogAllD4LemmasParams,
  CatalogAllD4LemmasResult,
  D4LemmaCatalogEntry,
  D4SemanticClusters,
  DecryptedLemmaMatch,
  Matrix2D,
} from "./catalog-all-d4-lemmas.types.ts";

/**
 * Prophetic and thematic semantic word clusters discovered across the D_4 symmetry orbit.
 */
export const D4_CANONICAL_CLUSTERS: D4SemanticClusters = Object.freeze({
  ezekiel9Redemption: Object.freeze(["קֶסֶת", "בַּד", "פָּדָה", "עַתָּה"]),
  judgment: Object.freeze(["צָמַת", "מָרָא", "טֶפֶשׁ"]),
  templeLight: Object.freeze(["אוֹר", "חָרַז", "חֹק"]),
  praise: Object.freeze(["זֶמֶר", "צָעַק"]),
});

/**
 * Pure helper to recursively deeply freeze any object or array hierarchy.
 */
function deepFreeze<T>(obj: T, seen = new WeakSet<object>()): T {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  if (seen.has(obj as object)) {
    return obj;
  }
  seen.add(obj as object);

  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      deepFreeze(obj[i], seen);
    }
  } else {
    for (const key of Object.keys(obj)) {
      deepFreeze((obj as Record<string, unknown>)[key], seen);
    }
  }
  return Object.freeze(obj);
}

/**
 * Pure helper to defensively clone and freeze a 2D string matrix.
 */
function freezeCharacterMatrix(matrix: Matrix2D<string>): Matrix2D<string> {
  return Object.freeze(matrix.map((row) => Object.freeze([...row])));
}

/**
 * Catalogs root lemmas and prophetic semantic clusters across the entire D_4 symmetry orbit
 * (both left and right modular multiplication maps).
 *
 * For each matrix in the D_4 dihedral group orbit:
 * 1. Traces all 3,180 geometric rays across all linear and polygon trajectories.
 * 2. Extracts ray word paths within word length boundaries [minWordLength, maxWordLength].
 * 3. Validates against Hebrew and Aramaic biblical lexicons.
 * 4. Deduplicates unique lemmas and maps them to clean DecryptedLemmaMatch cards.
 * 5. Aggregates entries, maps matrix identifiers (with alias support for left-D1),
 *    and produces frozen thematic word clusters.
 *
 * Master Invariants:
 * - Pure, deterministic function with zero mutable global state or side effects.
 * - Deeply frozen, immutable output contracts across all nested levels.
 *
 * @param params Optional scan parameters: batchResult, minWordLength, maxWordLength, matricesToScan.
 * @returns Deeply frozen CatalogAllD4LemmasResult.
 */
export function catalogAllD4Lemmas(
  params?: CatalogAllD4LemmasParams
): CatalogAllD4LemmasResult {
  // 1. Validate batchResult if supplied
  if (params?.batchResult !== undefined) {
    if (
      !params.batchResult ||
      typeof params.batchResult !== "object" ||
      !Array.isArray(params.batchResult.allMatrices) ||
      !params.batchResult.matrixMap ||
      typeof params.batchResult.matrixMap !== "object"
    ) {
      throw new Error(
        "Invalid batchResult: batchResult must contain allMatrices array and matrixMap object."
      );
    }
  }

  const batchResult = params?.batchResult ?? batchMultiplyMatrixD4();

  // 2. Validate minWordLength
  const minWordLength = params?.minWordLength ?? 2;
  if (
    typeof minWordLength !== "number" ||
    !Number.isFinite(minWordLength) ||
    !Number.isInteger(minWordLength) ||
    minWordLength <= 0
  ) {
    throw new Error(
      `Invalid minWordLength: minWordLength must be a positive finite integer, received ${minWordLength}.`
    );
  }

  // 3. Validate maxWordLength
  const maxWordLength = params?.maxWordLength ?? 4;
  if (
    typeof maxWordLength !== "number" ||
    !Number.isFinite(maxWordLength) ||
    !Number.isInteger(maxWordLength) ||
    maxWordLength <= 0
  ) {
    throw new Error(
      `Invalid maxWordLength: maxWordLength must be a positive finite integer, received ${maxWordLength}.`
    );
  }

  // 4. Validate word length range
  if (minWordLength > maxWordLength) {
    throw new Error(
      `Invalid word length range: minWordLength (${minWordLength}) cannot be greater than maxWordLength (${maxWordLength}).`
    );
  }

  // 5. Determine target matrices to scan
  let targetMatrices: readonly D4DecryptedMatrix[];

  if (params?.matricesToScan !== undefined) {
    if (!Array.isArray(params.matricesToScan)) {
      throw new Error(
        "Invalid matricesToScan: matricesToScan must be an array of matrix identifiers."
      );
    }

    const resolvedList: D4DecryptedMatrix[] = [];
    for (const id of params.matricesToScan) {
      if (typeof id !== "string") {
        throw new Error(
          `Invalid matrix ID: expected string, received ${typeof id}.`
        );
      }
      const resolvedId = id === "left-D1" ? "left-FA" : id;
      const mat = batchResult.matrixMap[resolvedId];
      if (!mat) {
        throw new Error(
          `Matrix ID "${id}" is unknown or not found in batchResult.`
        );
      }
      resolvedList.push(mat);
    }
    targetMatrices = resolvedList;
  } else {
    targetMatrices = batchResult.allMatrices;
  }

  // 6. Scan each target matrix
  const entries: D4LemmaCatalogEntry[] = [];
  const allScannedSurfaceWords = new Set<string>();

  for (const matrix of targetMatrices) {
    const characterGrid = freezeCharacterMatrix(matrix.characterMatrix);

    // Trace all 3,180 geometric paths
    const rays = traceAllGeometricPaths(characterGrid, {}, "hebrew");

    // Extract ray word paths with dictionary validation
    const wordPaths = extractRayWordPaths(rays, minWordLength, maxWordLength, {
      language: "hebrew",
      lookupLexicon: true,
    });

    const matches = wordPaths.filter((wp) => wp.hasDictionaryMatch);

    // Build unique lemmas deduplicated by surface word
    const uniqueLemmasMap = new Map<string, DecryptedLemmaMatch>();
    for (const wp of matches) {
      if (!uniqueLemmasMap.has(wp.word)) {
        const match = wp.hebrewMatches[0] ?? wp.aramaicMatches[0];
        if (match) {
          uniqueLemmasMap.set(wp.word, {
            lemma: match.lemma,
            vocalization: match.lemma,
            strongNumber: match.strongNumber || "",
            trajectory: wp.rayName,
            coordinates: wp.coordinates.map((c) => ({
              row: c.row,
              col: c.col,
            })),
            definition: match.definition || "",
          });
        }
      }
    }

    const sampleWords = Array.from(uniqueLemmasMap.keys());
    const uniqueLemmas = Array.from(uniqueLemmasMap.values());

    for (const word of sampleWords) {
      allScannedSurfaceWords.add(word);
    }

    entries.push({
      matrixId: matrix.id,
      symmetry: matrix.symmetry,
      direction: matrix.direction,
      characterGrid,
      totalRaysTraced: rays.length,
      totalMatches: matches.length,
      uniqueLemmas,
      sampleWords,
    });
  }

  // 7. Build entryMap with alias support
  const entryMap: Record<string, D4LemmaCatalogEntry> = {};
  for (const entry of entries) {
    entryMap[entry.matrixId] = entry;
  }
  if (entryMap["left-FA"] !== undefined) {
    entryMap["left-D1"] = entryMap["left-FA"];
  }

  const result: CatalogAllD4LemmasResult = {
    entries,
    entryMap,
    totalUniqueLemmasAcrossAllGrids: allScannedSurfaceWords.size,
    clusters: D4_CANONICAL_CLUSTERS,
  };

  return deepFreeze(result);
}
