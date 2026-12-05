/**
 * @file ray-tracing.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical
 * algorithms for 2D Ray Tracing & Geometric Optics (TB-177).
 *
 * Implements:
 * 1. Ring Z/22Z Euclidean safe modulo reduction.
 * 2. Positional Hebrew orthography normalization.
 * 3. 3-point triangle geometry classification.
 * 4. Straight geometric ray tracing (36 rays for 4x4 matrices).
 * 5. Boustrophedon serpent ribbons.
 * 6. Spiral perimeter and concentric traversals.
 * 7. Equidistant letter sequences (ELS skips).
 * 8. Diamond & rhombus midpoint symmetries.
 * 9. 516 non-collinear discrete triangles (3,096 directed paths).
 * 10. Master multi-algorithm geometric trajectory dispatcher.
 * 11. Word path extraction, semantic clustering, and lexicon resolution.
 * 12. Full end-to-end square geometric cipher pipeline.
 * 13. DevEx inspection entity (RayTraceCollection).
 */

import { classifyTriangleGeometry as baseClassifyTriangle } from "../../ray-tracing-2d/classify-triangle-geometry/classify-triangle-geometry.ts";
import { normalizeHebrewOrthography as baseNormalizeOrthography } from "../../ray-tracing-2d/normalize-hebrew-orthography/normalize-hebrew-orthography.ts";
import {
  buildRay as baseBuildRay,
  traceGeometricRays as baseTraceGeometricRays,
} from "../../ray-tracing-2d/trace-geometric-rays/trace-geometric-rays.ts";
import {
  EUCLIDEAN_PERFECT_NUMBER_3 as BASE_EUCLIDEAN_PERFECT_NUMBER_3,
  COL_1_BIDIRECTIONAL_SUM as BASE_COL_1_BIDIRECTIONAL_SUM,
} from "../../ray-tracing-2d/trace-geometric-rays/trace-geometric-rays.types.ts";
import { traceBoustrophedonRibbons as baseTraceBoustrophedon } from "../../ray-tracing-2d/trace-boustrophedon-ribbons/trace-boustrophedon-ribbons.ts";
import { traceSpiralPerimeterPaths as baseTraceSpiral } from "../../ray-tracing-2d/trace-spiral-perimeter-paths/trace-spiral-perimeter-paths.ts";
import { traceEquidistantLetterSequences as baseTraceEls } from "../../ray-tracing-2d/trace-equidistant-letter-sequences/trace-equidistant-letter-sequences.ts";
import { traceDiamondSymmetries as baseTraceDiamond } from "../../ray-tracing-2d/trace-diamond-symmetries/trace-diamond-symmetries.ts";
import { traceAllDiscreteTriangles as baseTraceTriangles } from "../../ray-tracing-2d/trace-all-discrete-triangles/trace-all-discrete-triangles.ts";
import {
  TOTAL_DISCRETE_TRIANGLES_4X4 as BASE_TOTAL_DISCRETE_TRIANGLES_4X4,
  TOTAL_DIRECTED_TRIANGLE_PATHS_4X4 as BASE_TOTAL_DIRECTED_TRIANGLE_PATHS_4X4,
} from "../../ray-tracing-2d/trace-all-discrete-triangles/trace-all-discrete-triangles.types.ts";
import { traceAllGeometricPaths as baseTraceAllPaths } from "../../ray-tracing-2d/trace-all-geometric-paths/trace-all-geometric-paths.ts";
import {
  extractRayWordPaths as baseExtractWordPaths,
  resolveAndCleanDefinition as baseResolveDef,
  lookupDirectGreekLexicon as baseLookupGreek,
  getSemanticCluster as baseGetCluster,
  lookupDirectLexicon as baseLookupLexicon,
} from "../../ray-tracing-2d/extract-ray-word-paths/extract-ray-word-paths.ts";
import { runSquareGeometricCipher as baseRunCipher } from "../../ray-tracing-2d/run-square-geometric-cipher/run-square-geometric-cipher.ts";
import { safeMod22 } from "../../shared/ring-z22z.ts";

import type {
  MatrixCoordinate,
  TriangleGeometry,
  ClassifyTriangleGeometryParams,
  NormalizeHebrewOrthographyParams,
  NormalizeHebrewOrthographyResult,
  AlgorithmType,
  RayDirection,
  GeometricRay,
  TraceGeometricRaysParams,
  TraceBoustrophedonRibbonsParams,
  TraceSpiralPerimeterPathsParams,
  TraceEquidistantLetterSequencesParams,
  TraceDiamondSymmetriesParams,
  TraceAllDiscreteTrianglesParams,
  CipherOptions,
  TraceAllGeometricPathsParams,
  LexiconMatchSummary,
  ExtractedWordPath,
  ExtractRayWordPathsOptions,
  ExtractRayWordPathsParams,
  CipherPipelineResult,
  RunSquareGeometricCipherParams,
  RayTraceCollection,
} from "./ray-tracing.models.ts";
import type { Lexicon } from "../../../dictionary.ts";

/**
 * Third Euclidean perfect number: $2^{3-1}(2^3 - 1) = 4 \times 7 = 28$ (2nd) -> $2^{5-1}(2^5-1) = 496$.
 */
export const EUCLIDEAN_PERFECT_NUMBER_3: number = BASE_EUCLIDEAN_PERFECT_NUMBER_3;

/**
 * Bidirectional sum invariant across Column 1 of the canonical decrypted matrix: 496.
 */
export const COL_1_BIDIRECTIONAL_SUM: number = BASE_COL_1_BIDIRECTIONAL_SUM;

/**
 * Total discrete non-collinear triangles on a 4x4 planar matrix: 516.
 */
export const TOTAL_DISCRETE_TRIANGLES_4X4: number = BASE_TOTAL_DISCRETE_TRIANGLES_4X4;

/**
 * Total directed triangle trajectory paths on a 4x4 matrix ($516 \times 6 = 3096$).
 */
export const TOTAL_DIRECTED_TRIANGLE_PATHS_4X4: number = BASE_TOTAL_DIRECTED_TRIANGLE_PATHS_4X4;

/**
 * Computes canonical Euclidean non-negative modulo reduction in Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Formula: `((n % 22) + 22) % 22`
 *
 * @param n Arbitrary integer dividend.
 * @returns Non-negative residue in $[0, 21]$.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { mod22 } from "./ray-tracing.service.ts";
 * console.log(mod22(-1)); // 21
 * console.log(mod22(23)); // 1
 * ```
 */
export function mod22(n: number): number {
  return safeMod22(n);
}

export { safeMod22 };

/**
 * Geometrically classifies a 3-point directed trajectory $(v_1 \to v_2 \to v_3)$ where $v_2$ is the apex.
 *
 * Categories:
 * - RIGHT_ANGLED_CHEVRON: Legs meet at an exact 90° angle.
 * - KNIGHTS_LEAP_TRIANGLE: One leg is a chess Knight's leap ($|\Delta r|=2, |\Delta c|=1$ or $|\Delta r|=1, |\Delta c|=2$).
 * - ISOSCELES_TRIANGLE: Both legs have equal Euclidean length.
 * - SCALENE_TRIANGLE: General non-collinear triangle.
 *
 * @param params Coordinates or parameter record.
 * @returns Classified TriangleGeometry object.
 *
 * @complexity $O(1)$ constant time.
 *
 * @example
 * ```typescript
 * import { classifyTriangleGeometry } from "./ray-tracing.service.ts";
 * const tri = classifyTriangleGeometry({ row: 0, col: 0 }, { row: 0, col: 2 }, { row: 2, col: 2 });
 * console.log(tri.type); // "RIGHT_ANGLED_CHEVRON"
 * ```
 */
export function classifyTriangleGeometry(
  params: ClassifyTriangleGeometryParams
): TriangleGeometry;
export function classifyTriangleGeometry(
  v1: MatrixCoordinate,
  v2: MatrixCoordinate,
  v3: MatrixCoordinate
): TriangleGeometry;
export function classifyTriangleGeometry(
  v1OrParams: MatrixCoordinate | ClassifyTriangleGeometryParams,
  maybeV2?: MatrixCoordinate,
  maybeV3?: MatrixCoordinate
): TriangleGeometry {
  if (maybeV2 && maybeV3) {
    return baseClassifyTriangle(v1OrParams as MatrixCoordinate, maybeV2, maybeV3);
  }
  return baseClassifyTriangle(v1OrParams as ClassifyTriangleGeometryParams);
}

/**
 * Normalizes Hebrew positional letter orthography (medial vs final/sofit forms):
 * - Internal characters (indices $0 \le i < \text{len} - 1$) map to medial forms.
 * - Terminal characters (index $\text{len} - 1$) map to final/sofit forms.
 *
 * @param wordOrParams Input Hebrew string or parameter record.
 * @returns Positionally normalized Hebrew word.
 *
 * @complexity $O(N)$ linear time where $N$ is word length.
 *
 * @example
 * ```typescript
 * import { normalizeHebrewOrthography } from "./ray-tracing.service.ts";
 * console.log(normalizeHebrewOrthography("שלמ")); // "שלם"
 * console.log(normalizeHebrewOrthography("םלכ")); // "מלך"
 * ```
 */
export function normalizeHebrewOrthography(
  params: NormalizeHebrewOrthographyParams
): NormalizeHebrewOrthographyResult;
export function normalizeHebrewOrthography(
  word: string
): NormalizeHebrewOrthographyResult;
export function normalizeHebrewOrthography(
  wordOrParams: string | NormalizeHebrewOrthographyParams
): NormalizeHebrewOrthographyResult {
  return baseNormalizeOrthography(wordOrParams as string);
}

/**
 * Constructs a single directed GeometricRay from coordinates, characters, and gematria accumulation.
 *
 * @param id Unique ray identifier.
 * @param name Human-readable name.
 * @param direction Direction category.
 * @param algorithmType Algorithmic category.
 * @param coords Ordered coordinate trajectory.
 * @param matrix Planar grid characters.
 * @param language Orthographic language system ("hebrew" | "greek").
 * @param triangleGeometry Optional classified triangle geometry.
 * @returns Fully populated GeometricRay object.
 *
 * @complexity $O(K)$ where $K$ is trajectory length.
 *
 * @example
 * ```typescript
 * import { buildRay } from "./ray-tracing.service.ts";
 * const ray = buildRay("R1", "Row 0", "HORIZONTAL_LTR", "STRAIGHT_RAY", [{ row: 0, col: 0 }], [["א"]]);
 * console.log(ray.gematriaSum);
 * ```
 */
export function buildRay(
  id: string,
  name: string,
  direction: RayDirection,
  algorithmType: AlgorithmType,
  coords: readonly MatrixCoordinate[],
  matrix: readonly (readonly string[])[],
  language: "hebrew" | "greek" = "hebrew",
  triangleGeometry?: TriangleGeometry
): GeometricRay {
  return baseBuildRay(
    id,
    name,
    direction,
    algorithmType,
    coords,
    matrix,
    language,
    triangleGeometry
  );
}

/**
 * Traces straight geometric rays across a square matrix:
 * - 8 Horizontals (LTR & RTL)
 * - 8 Verticals (TTB & BTT)
 * - 4 Primary Diagonals (Main & Anti)
 * - 16 Offset Diagonals
 * Total: Exactly 36 straight rays for a 4x4 matrix.
 *
 * @param matrixOrParams Input 2D matrix or parameter record.
 * @param maybeLang Language for gematria calculation.
 * @returns Array of 36 traced GeometricRays.
 *
 * @complexity $O(N^2)$ where $N$ is matrix dimension.
 *
 * @example
 * ```typescript
 * import { traceGeometricRays } from "./ray-tracing.service.ts";
 * const rays = traceGeometricRays([["Μ","Ε"],["Τ","Α"]], "greek");
 * console.log(rays.length);
 * ```
 */
export function traceGeometricRays(
  params: TraceGeometricRaysParams
): GeometricRay[];
export function traceGeometricRays(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceGeometricRays(
  matrixOrParams: readonly (readonly string[])[] | TraceGeometricRaysParams,
  maybeLang?: "hebrew" | "greek"
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceGeometricRays(matrixOrParams, maybeLang);
  }
  return baseTraceGeometricRays(matrixOrParams as TraceGeometricRaysParams);
}

/**
 * Traces Boustrophedon Serpent Ribbons traversing across matrix rows, columns, and central core.
 *
 * @param matrixOrParams Input matrix or parameter record.
 * @param maybeLang Language for gematria calculation.
 * @returns Array of Boustrophedon serpent rays.
 *
 * @complexity $O(N^2)$ where $N$ is matrix dimension.
 *
 * @example
 * ```typescript
 * import { traceBoustrophedonRibbons } from "./ray-tracing.service.ts";
 * const ribbons = traceBoustrophedonRibbons([["א","ב"],["ג","ד"]]);
 * console.log(ribbons.length);
 * ```
 */
export function traceBoustrophedonRibbons(
  params: TraceBoustrophedonRibbonsParams
): GeometricRay[];
export function traceBoustrophedonRibbons(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceBoustrophedonRibbons(
  matrixOrParams: readonly (readonly string[])[] | TraceBoustrophedonRibbonsParams,
  maybeLang?: "hebrew" | "greek"
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceBoustrophedon(matrixOrParams, maybeLang);
  }
  return baseTraceBoustrophedon(matrixOrParams as TraceBoustrophedonRibbonsParams);
}

/**
 * Traces outer perimeter and concentric spiral trajectories across square matrices.
 *
 * @param matrixOrParams Input matrix or parameter record.
 * @param maybeLang Language for gematria calculation.
 * @returns Array of spiral and perimeter rays.
 *
 * @complexity $O(N^2)$ where $N$ is matrix dimension.
 *
 * @example
 * ```typescript
 * import { traceSpiralPerimeterPaths } from "./ray-tracing.service.ts";
 * const spirals = traceSpiralPerimeterPaths([["א","ב"],["ג","ד"]]);
 * console.log(spirals.length);
 * ```
 */
export function traceSpiralPerimeterPaths(
  params: TraceSpiralPerimeterPathsParams
): GeometricRay[];
export function traceSpiralPerimeterPaths(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceSpiralPerimeterPaths(
  matrixOrParams: readonly (readonly string[])[] | TraceSpiralPerimeterPathsParams,
  maybeLang?: "hebrew" | "greek"
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceSpiral(matrixOrParams, maybeLang);
  }
  return baseTraceSpiral(matrixOrParams as TraceSpiralPerimeterPathsParams);
}

/**
 * Traces equidistant letter sequence (ELS) skips across the linearized matrix space.
 *
 * @param matrixOrParams Input matrix or parameter record.
 * @param maybeLang Language for gematria calculation.
 * @param maybeSkips Optional custom skip steps.
 * @returns Array of ELS skip rays.
 *
 * @complexity $O(N^2)$ where $N$ is matrix dimension.
 *
 * @example
 * ```typescript
 * import { traceEquidistantLetterSequences } from "./ray-tracing.service.ts";
 * const els = traceEquidistantLetterSequences([["א","ב"],["ג","ד"]]);
 * console.log(els.length);
 * ```
 */
export function traceEquidistantLetterSequences(
  params: TraceEquidistantLetterSequencesParams
): GeometricRay[];
export function traceEquidistantLetterSequences(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek",
  skips?: readonly number[]
): GeometricRay[];
export function traceEquidistantLetterSequences(
  matrixOrParams: readonly (readonly string[])[] | TraceEquidistantLetterSequencesParams,
  maybeLang?: "hebrew" | "greek",
  maybeSkips?: readonly number[]
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceEls(matrixOrParams, maybeLang, maybeSkips);
  }
  return baseTraceEls(matrixOrParams as TraceEquidistantLetterSequencesParams);
}

/**
 * Traces diamond and rhombus symmetries connecting edge midpoints and diagonal crossings.
 *
 * @param matrixOrParams Input matrix or parameter record.
 * @param maybeLang Language for gematria calculation.
 * @returns Array of diamond rhombus rays.
 *
 * @complexity $O(N)$ where $N$ is matrix dimension.
 *
 * @example
 * ```typescript
 * import { traceDiamondSymmetries } from "./ray-tracing.service.ts";
 * const diamonds = traceDiamondSymmetries([["א","ב","ג","ד"],["ה","ו","ז","ח"],["ט","י","כ","ל"],["מ","נ","ס","ע"]]);
 * console.log(diamonds.length);
 * ```
 */
export function traceDiamondSymmetries(
  params: TraceDiamondSymmetriesParams
): GeometricRay[];
export function traceDiamondSymmetries(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceDiamondSymmetries(
  matrixOrParams: readonly (readonly string[])[] | TraceDiamondSymmetriesParams,
  maybeLang?: "hebrew" | "greek"
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceDiamond(matrixOrParams, maybeLang);
  }
  return baseTraceDiamond(matrixOrParams as TraceDiamondSymmetriesParams);
}

/**
 * Enumerates all 516 discrete non-collinear triangles on the 4x4 matrix grid,
 * generating all 3,096 directed paths (3 apex choices $\times$ 2 directions = 6 paths per triangle).
 *
 * @param matrixOrParams Input matrix or parameter record.
 * @param maybeLang Language for gematria calculation.
 * @returns Array of 3,096 directed triangle rays.
 *
 * @complexity $O(N^6)$ triangle enumeration on $N \times N$ grid.
 *
 * @example
 * ```typescript
 * import { traceAllDiscreteTriangles } from "./ray-tracing.service.ts";
 * const tris = traceAllDiscreteTriangles([["א","ב","ג","ד"],["ה","ו","ז","ח"],["ט","י","כ","ל"],["מ","נ","ס","ע"]]);
 * console.log(tris.length); // 3096
 * ```
 */
export function traceAllDiscreteTriangles(
  params: TraceAllDiscreteTrianglesParams
): GeometricRay[];
export function traceAllDiscreteTriangles(
  matrix: readonly (readonly string[])[],
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceAllDiscreteTriangles(
  matrixOrParams: readonly (readonly string[])[] | TraceAllDiscreteTrianglesParams,
  maybeLang?: "hebrew" | "greek"
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceTriangles(matrixOrParams, maybeLang);
  }
  return baseTraceTriangles(matrixOrParams as TraceAllDiscreteTrianglesParams);
}

/**
 * Master multi-algorithm trajectory dispatcher combining Straight Rays, Boustrophedon Ribbons,
 * Spirals, ELS Skips, Diamond Symmetries, and 516 Discrete Triangles.
 *
 * @param matrixOrParams Input matrix or parameter record.
 * @param maybeOptions Cipher options to include/exclude trajectory families.
 * @param maybeLanguage Language for gematria calculation.
 * @returns Combined array of all traced geometric rays.
 *
 * @complexity $O(N^6)$ when triangles included, $O(N^2)$ otherwise.
 *
 * @example
 * ```typescript
 * import { traceAllGeometricPaths } from "./ray-tracing.service.ts";
 * const paths = traceAllGeometricPaths([["א","ב"],["ג","ד"]], { includeTriangles: false });
 * console.log(paths.length);
 * ```
 */
export function traceAllGeometricPaths(
  params: TraceAllGeometricPathsParams
): GeometricRay[];
export function traceAllGeometricPaths(
  matrix: readonly (readonly string[])[],
  options?: CipherOptions,
  language?: "hebrew" | "greek"
): GeometricRay[];
export function traceAllGeometricPaths(
  matrixOrParams: readonly (readonly string[])[] | TraceAllGeometricPathsParams,
  maybeOptions?: CipherOptions,
  maybeLanguage?: "hebrew" | "greek"
): GeometricRay[] {
  if (Array.isArray(matrixOrParams)) {
    return baseTraceAllPaths(matrixOrParams, maybeOptions, maybeLanguage);
  }
  return baseTraceAllPaths(matrixOrParams as TraceAllGeometricPathsParams);
}

/**
 * Resolves lexicon cross-references and strips Latin grammatical prefixes.
 *
 * @param rawDef Raw definition string from dictionary.
 * @param lexInstance Optional Lexicon instance for cross-reference resolution.
 * @returns Cleaned, immediate English definition.
 *
 * @complexity $O(L)$ where $L$ is string length.
 *
 * @example
 * ```typescript
 * import { resolveAndCleanDefinition } from "./ray-tracing.service.ts";
 * console.log(resolveAndCleanDefinition("c. pl. holy thing")); // "holy thing"
 * ```
 */
export function resolveAndCleanDefinition(
  rawDef: string,
  lexInstance?: unknown
): string {
  return baseResolveDef(rawDef, lexInstance as Lexicon | undefined);
}

/**
 * Directly looks up a word in Greek lexicons (Middle Liddell & Strong's Greek).
 *
 * @param rawWord Input Greek word.
 * @param lexiconInstance Optional Lexicon instance.
 * @returns Array of lexicon match summaries.
 *
 * @complexity $O(1)$ amortized cached lookup.
 *
 * @example
 * ```typescript
 * import { lookupDirectGreekLexicon } from "./ray-tracing.service.ts";
 * const matches = lookupDirectGreekLexicon("ΑΓΙΩΝ");
 * console.log(matches.length);
 * ```
 */
export function lookupDirectGreekLexicon(
  rawWord: string,
  lexiconInstance?: unknown
): LexiconMatchSummary[] {
  return baseLookupGreek(rawWord, lexiconInstance as Lexicon | undefined);
}

/**
 * Assigns an extracted word to a thematic/semantic family.
 *
 * @param word Extracted word text.
 * @param lemma Optional canonical lemma.
 * @param definition Optional definition text.
 * @returns Thematic category label.
 *
 * @complexity $O(K)$ regex match.
 *
 * @example
 * ```typescript
 * import { getSemanticCluster } from "./ray-tracing.service.ts";
 * console.log(getSemanticCluster("רמז", "רמז", "secret"));
 * ```
 */
export function getSemanticCluster(
  word: string,
  lemma = "",
  definition = ""
): string {
  return baseGetCluster(word, lemma, definition);
}

/**
 * Directly looks up a word in Hebrew and/or Aramaic lexicons without fuzzy approximation.
 *
 * @param rawWord Input word string.
 * @param language Target language ("hebrew" | "aramaic").
 * @param lexiconInstance Optional Lexicon instance.
 * @returns Array of lexicon match summaries.
 *
 * @complexity $O(1)$ amortized cached lookup.
 *
 * @example
 * ```typescript
 * import { lookupDirectLexicon } from "./ray-tracing.service.ts";
 * const matches = lookupDirectLexicon("שלום", "hebrew");
 * console.log(matches.length);
 * ```
 */
export function lookupDirectLexicon(
  rawWord: string,
  language: "hebrew" | "aramaic",
  lexiconInstance?: unknown
): LexiconMatchSummary[] {
  return baseLookupLexicon(rawWord, language, lexiconInstance as Lexicon | undefined);
}

/**
 * Extracts candidate word paths from traced rays with length bounds and lexicon validation.
 *
 * @param raysOrParams Input rays or parameter record.
 * @param maybeMinLen Minimum word length.
 * @param maybeMaxLen Maximum word length.
 * @param maybeOptions Extraction options.
 * @returns Array of extracted word paths.
 *
 * @complexity $O(R \times L)$ where $R$ is ray count and $L$ is max word length.
 *
 * @example
 * ```typescript
 * import { extractRayWordPaths } from "./ray-tracing.service.ts";
 * const paths = extractRayWordPaths(rays, 2, 4);
 * console.log(paths.length);
 * ```
 */
export function extractRayWordPaths(
  params: ExtractRayWordPathsParams
): ExtractedWordPath[];
export function extractRayWordPaths(
  rays: readonly GeometricRay[],
  minLen?: number,
  maxLen?: number,
  options?: ExtractRayWordPathsOptions
): ExtractedWordPath[];
export function extractRayWordPaths(
  raysOrParams: readonly GeometricRay[] | ExtractRayWordPathsParams,
  maybeMinLen?: number,
  maybeMaxLen?: number,
  maybeOptions?: ExtractRayWordPathsOptions
): ExtractedWordPath[] {
  if (Array.isArray(raysOrParams)) {
    return baseExtractWordPaths(
      raysOrParams,
      maybeMinLen,
      maybeMaxLen,
      maybeOptions as { lookupLexicon?: boolean; lexiconInstance?: Lexicon; language?: "hebrew" | "greek" }
    );
  }
  return baseExtractWordPaths(
    raysOrParams as ExtractRayWordPathsParams & { options?: { lookupLexicon?: boolean; lexiconInstance?: Lexicon; language?: "hebrew" | "greek" } }
  );
}

/**
 * Executes the complete geometric matrix cipher pipeline:
 * 1. Uncializes Greek text and extracts square coordinate grid.
 * 2. Scans Greek Plaintext Matrix across multi-algorithm trajectories.
 * 3. Applies Greek Atbash reflection and mirrors grid.
 * 4. Transposes to Hebrew Mispar Gadol and executes all search algorithms.
 * 5. Executes Direct Branch (without Atbash) across all search algorithms.
 * 6. Classifies word paths with numerical sequences, clusters, and lexicon matches.
 *
 * @param textOrParams Input raw text or parameter record.
 * @param maybeOptions Cipher options.
 * @returns Complete CipherPipelineResult.
 *
 * @complexity $O(N^6)$ if triangles enabled, $O(N^2)$ otherwise.
 *
 * @example
 * ```typescript
 * import { runSquareGeometricCipher } from "./ray-tracing.service.ts";
 * const result = runSquareGeometricCipher("ΜΕΤΑ ΠΑΝΤΩΝ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ", { dimension: 4, includeTriangles: false });
 * console.log(result.dimension); // 4
 * ```
 */
export function runSquareGeometricCipher(
  params: RunSquareGeometricCipherParams
): CipherPipelineResult;
export function runSquareGeometricCipher(
  rawText: string,
  options?: CipherOptions
): CipherPipelineResult;
export function runSquareGeometricCipher(
  textOrParams: string | RunSquareGeometricCipherParams,
  maybeOptions?: CipherOptions
): CipherPipelineResult {
  if (typeof textOrParams === "string") {
    return baseRunCipher(textOrParams, maybeOptions);
  }
  return baseRunCipher(textOrParams as RunSquareGeometricCipherParams);
}

/**
 * Concrete implementation of the DevEx RayTraceCollection interface.
 */
class RayTraceCollectionImpl implements RayTraceCollection {
  constructor(public readonly rays: readonly GeometricRay[]) {}

  get count(): number {
    return this.rays.length;
  }

  get totalGematria(): number {
    return this.rays.reduce((sum, r) => sum + r.gematriaSum, 0);
  }

  byDirection(direction: RayDirection): readonly GeometricRay[] {
    return this.rays.filter(r => r.direction === direction);
  }

  byAlgorithm(algorithm: AlgorithmType): readonly GeometricRay[] {
    return this.rays.filter(r => r.algorithmType === algorithm);
  }

  filter(predicate: (ray: GeometricRay) => boolean): RayTraceCollection {
    return new RayTraceCollectionImpl(this.rays.filter(predicate));
  }

  toString(): string {
    return `RayTraceCollection(count=${this.count}, totalGematria=${this.totalGematria})`;
  }

  toJSON(): readonly GeometricRay[] {
    return this.rays;
  }

  toDebugTable(): string {
    const lines = [
      "| ID | Direction | Algorithm | Text | Gematria | Mod22 |",
      "|---|---|---|---|---|---|",
    ];
    for (const r of this.rays) {
      lines.push(
        `| ${r.id} | ${r.direction} | ${r.algorithmType} | ${r.text} | ${r.gematriaSum} | ${safeMod22(r.gematriaSum)} |`
      );
    }
    return lines.join("\n");
  }
}

/**
 * Factory creating a DevEx inspection collection from an array of GeometricRay objects.
 *
 * @param rays Array of traced geometric rays.
 * @returns DevEx RayTraceCollection entity.
 *
 * @complexity $O(1)$ creation.
 *
 * @example
 * ```typescript
 * import { createRayTraceCollection, traceGeometricRays } from "./ray-tracing.service.ts";
 * const rays = traceGeometricRays([["א","ב"],["ג","ד"]]);
 * const col = createRayTraceCollection(rays);
 * console.log(col.toDebugTable());
 * ```
 */
export function createRayTraceCollection(
  rays: readonly GeometricRay[]
): RayTraceCollection {
  return new RayTraceCollectionImpl(rays);
}
