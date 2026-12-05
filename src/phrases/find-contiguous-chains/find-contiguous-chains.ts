/**
 * Universal Linguistic Matrix Model (ULMM) - Dynamic Contiguous Chaining Engine
 *
 * Searches and constructs contiguous multi-word chains where consecutive words
 * satisfy Chebyshev distance ||c_end - c_start||_∞ ≤ maxDistance (default: 1).
 *
 * In accordance with the Matrix Multiplication Paradigm:
 * - Word transitions form directed edges on the matrix coordinate lattice.
 * - Total gematria sum across each chain is calculated via the bilinear sum operator (1^T · M · 1).
 * - Distances are evaluated strictly via the Chebyshev metric (calculateCoordinateDistance).
 */

import { calculateCoordinateDistance } from "../calculate-coordinate-distance/index.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import type {
  MatrixCoordinate,
  ContiguousTransition,
  ContiguousChain,
  ContiguousChainOptions,
  WordPathLike,
  FindContiguousChainsParams,
} from "./find-contiguous-chains.types.ts";

/**
 * Hebrew standard gematria valuation table for fallback calculation.
 */
const STANDARD_HEBREW_GEMATRIA: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9,
  "י": 10, "כ": 20, "ך": 500, "ל": 30, "מ": 40, "ם": 600, "נ": 50, "ן": 700,
  "ס": 60, "ע": 70, "פ": 80, "ף": 800, "צ": 90, "ץ": 900, "ק": 100, "ר": 200,
  "ש": 300, "ת": 400,
});

/**
 * Resolves the numeric gematria value for a word path.
 */
function resolveWordGematria(w: WordPathLike): number {
  if (typeof w.gematriaSum === "number") return w.gematriaSum;
  if (typeof w.gematria === "number") return w.gematria;
  let sum = 0;
  for (const ch of w.word) {
    sum += STANDARD_HEBREW_GEMATRIA[ch] ?? 0;
  }
  return sum;
}

/**
 * Type guard for FindContiguousChainsParams.
 */
function isFindContiguousChainsParams(
  input: unknown
): input is FindContiguousChainsParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "wordPaths" in input
  );
}

interface PathSearchState {
  readonly indices: readonly number[];
  readonly transitions: readonly ContiguousTransition[];
}

/**
 * Searches and constructs contiguous multi-word chains where consecutive words
 * satisfy Chebyshev distance <= maxDistance (default: 1).
 *
 * Supports dual invocation styles:
 * - Positional arguments: `findContiguousChains(wordPaths, options?)`
 * - Parameter object: `findContiguousChains({ wordPaths, options? })`
 *
 * @param wordPathsOrParams Array of word paths or parameter object
 * @param maybeOptions Configuration options if using positional arguments
 * @returns Immutable array of contiguous chains
 */
export function findContiguousChains(
  wordPaths: readonly WordPathLike[],
  options?: ContiguousChainOptions
): readonly ContiguousChain[];
export function findContiguousChains(
  params: FindContiguousChainsParams
): readonly ContiguousChain[];
export function findContiguousChains(
  wordPathsOrParams: readonly WordPathLike[] | FindContiguousChainsParams,
  maybeOptions?: ContiguousChainOptions
): readonly ContiguousChain[] {
  let paths: readonly WordPathLike[];
  let opts: ContiguousChainOptions | undefined;

  if (isFindContiguousChainsParams(wordPathsOrParams)) {
    paths = wordPathsOrParams.wordPaths;
    opts = wordPathsOrParams.options;
  } else {
    paths = wordPathsOrParams;
    opts = maybeOptions;
  }

  const minChainLength = opts?.minChainLength ?? 2;
  const maxChainLength = opts?.maxChainLength ?? 2;
  const maxDistance = opts?.maxDistance ?? 1;
  const mustIntersect = opts?.mustIntersect;
  const allowedOrientations = opts?.allowedOrientations;

  if (!paths || paths.length < minChainLength) {
    return Object.freeze([]);
  }

  // Filter paths if allowedOrientations is specified
  const eligiblePaths =
    allowedOrientations && allowedOrientations.length > 0
      ? paths.filter(
          (w) => !w.direction || allowedOrientations.includes(w.direction)
        )
      : paths;

  if (eligiblePaths.length < minChainLength) {
    return Object.freeze([]);
  }

  const results: ContiguousChain[] = [];

  const stack: PathSearchState[] = [];
  for (let i = 0; i < eligiblePaths.length; i++) {
    stack.push({ indices: [i], transitions: [] });
  }

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) break;

    const lastIndex = current.indices[current.indices.length - 1];
    if (lastIndex === undefined) continue;

    const lastWord = eligiblePaths[lastIndex];
    if (!lastWord || lastWord.coordinates.length === 0) continue;

    const lastEndCoord = lastWord.coordinates[lastWord.coordinates.length - 1];
    if (!lastEndCoord) continue;

    if (current.indices.length >= minChainLength) {
      const words: string[] = [];
      const wordGematrias: number[] = [];
      const fullPath: MatrixCoordinate[] = [];
      const hebrewWords: string[] = [];

      let validChain = true;
      for (const idx of current.indices) {
        const item = eligiblePaths[idx];
        if (!item) {
          validChain = false;
          break;
        }
        words.push(item.word);
        wordGematrias.push(resolveWordGematria(item));
        fullPath.push(...item.coordinates);
        hebrewWords.push(item.orthographicWord ?? item.word);
      }

      if (validChain) {
        let intersects = true;
        if (mustIntersect) {
          intersects = fullPath.some(
            (c) =>
              c.row === mustIntersect.row && c.col === mustIntersect.col
          );
        }

        if (intersects) {
          // Execute gematria summation via bilinear sum (1^T · M · 1) adhering to Matrix Multiplication Paradigm
          const gematriaMatrix: readonly (readonly number[])[] = [
            Object.freeze(wordGematrias),
          ];
          const totalGematria = bilinearSum({ matrix: gematriaMatrix }).total;

          results.push(
            Object.freeze({
              words: Object.freeze(words),
              totalGematria,
              path: Object.freeze(fullPath),
              transitions: Object.freeze([...current.transitions]),
              phraseHebrew: hebrewWords.join(" "),
            })
          );
        }
      }
    }

    if (current.indices.length < maxChainLength) {
      for (let nextIdx = 0; nextIdx < eligiblePaths.length; nextIdx++) {
        if (current.indices.includes(nextIdx)) continue;
        const nextWord = eligiblePaths[nextIdx];
        if (!nextWord || nextWord.coordinates.length === 0) continue;

        const nextStartCoord = nextWord.coordinates[0];
        if (!nextStartCoord) continue;

        const distance = calculateCoordinateDistance(
          lastEndCoord,
          nextStartCoord
        );

        if (distance <= maxDistance) {
          const nextTransition: ContiguousTransition = Object.freeze({
            fromWord: lastWord.word,
            toWord: nextWord.word,
            distance,
            fromCoord: lastEndCoord,
            toCoord: nextStartCoord,
          });

          stack.push({
            indices: [...current.indices, nextIdx],
            transitions: [...current.transitions, nextTransition],
          });
        }
      }
    }
  }

  return Object.freeze(results);
}
