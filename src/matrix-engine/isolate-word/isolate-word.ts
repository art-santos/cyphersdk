/**
 * @file isolate-word.ts
 * @description Dynamic word isolation, trajectory extraction, and gematria computation
 * within arbitrary 2D linguistic matrices.
 *
 * Rules: Zero hardcoded constants. Zero `any`. Fully deterministic.
 */

import type {
  IsolatedWordPath,
  IsolateWordParams,
  IsolateWordResult,
  MatrixCoordinate,
} from "./isolate-word.types.ts";

const STANDARD_HEBREW_GEMATRIA: Readonly<Record<string, number>> = Object.freeze({
  א: 1,
  ב: 2,
  ג: 3,
  ד: 4,
  ה: 5,
  ו: 6,
  ז: 7,
  ח: 8,
  ט: 9,
  י: 10,
  כ: 20,
  ך: 20,
  ל: 30,
  מ: 40,
  ם: 40,
  נ: 50,
  ן: 50,
  ס: 60,
  ע: 70,
  פ: 80,
  ף: 80,
  צ: 90,
  ץ: 90,
  ק: 100,
  ר: 200,
  ש: 300,
  ת: 400,
});

/**
 * Calculates standard Hebrew gematria dynamically from letter string.
 */
export function computeStringGematria(text: string): number {
  let sum = 0;
  for (const ch of text) {
    sum += STANDARD_HEBREW_GEMATRIA[ch] ?? 0;
  }
  return sum;
}

function normalizeBaseLetter(c: string): string {
  switch (c) {
    case "ך":
      return "כ";
    case "ם":
      return "מ";
    case "ן":
      return "נ";
    case "ף":
      return "פ";
    case "ץ":
      return "צ";
    default:
      return c;
  }
}

function lettersMatch(a: string, b: string): boolean {
  return a === b || normalizeBaseLetter(a) === normalizeBaseLetter(b);
}

/**
 * Classifies geometric trajectory type based on coordinate steps.
 */
function classifyGeometryType(coords: readonly MatrixCoordinate[]): string {
  if (coords.length <= 1) return "Single Cell Point";

  const isSameRow = coords.every((c) => c.row === coords[0]?.row);
  if (isSameRow) return "Linear Row (Horizontal)";

  const isSameCol = coords.every((c) => c.col === coords[0]?.col);
  if (isSameCol) return "Linear Column (Vertical)";

  const isDiagonal = coords.every((c, idx) => {
    if (idx === 0) return true;
    const prev = coords[idx - 1]!;
    return Math.abs(c.row - prev.row) === 1 && Math.abs(c.col - prev.col) === 1;
  });
  if (isDiagonal) return "Linear Diagonal";

  // Check Knight's Leap
  const isKnightsLeap = coords.some((c, idx) => {
    if (idx === 0) return false;
    const prev = coords[idx - 1]!;
    const dr = Math.abs(c.row - prev.row);
    const dc = Math.abs(c.col - prev.col);
    return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
  });
  if (isKnightsLeap) return "Knight's Leap Trajectory";

  if (coords.length === 3) return "Triangle / Chevron";

  return "Planar Geometric Ray";
}

/**
 * Pure deterministic function isolating target word within a 2D matrix.
 */
export function isolateWord(params: IsolateWordParams): IsolateWordResult {
  const { matrix, word, numericalGrid, maxStepDistance } = params;
  const numRows = matrix.length;
  if (numRows === 0 || word.length === 0) {
    return Object.freeze({
      word,
      gematria: 0,
      paths: Object.freeze([]),
      primaryPath: null,
      isContiguousWith: () => false,
    });
  }

  const numCols = matrix[0]?.length ?? 0;
  const letters = word.split("");
  const firstChar = letters[0]!;

  // Locate all starting cell coordinates matching first character
  let currentPaths: MatrixCoordinate[][] = [];
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      if (lettersMatch(matrix[r]?.[c] ?? "", firstChar)) {
        currentPaths.push([{ row: r, col: c }]);
      }
    }
  }

  // Extend paths for each subsequent character
  for (let idx = 1; idx < letters.length; idx++) {
    const nextChar = letters[idx]!;
    const nextPaths: MatrixCoordinate[][] = [];

    for (const path of currentPaths) {
      const lastCoord = path[path.length - 1]!;

      for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < numCols; c++) {
          if (lettersMatch(matrix[r]?.[c] ?? "", nextChar)) {
            if (maxStepDistance !== undefined) {
              const chebyshevDist = Math.max(
                Math.abs(r - lastCoord.row),
                Math.abs(c - lastCoord.col)
              );
              if (chebyshevDist > maxStepDistance) continue;
            }
            nextPaths.push([...path, { row: r, col: c }]);
          }
        }
      }
    }

    currentPaths = nextPaths;
  }

  const wordGematria = computeStringGematria(word);

  const formattedPaths: IsolatedWordPath[] = currentPaths.map((coords) => {
    const frozenCoords = Object.freeze(coords.map((c) => Object.freeze({ ...c })));
    const cellVals = coords.map((c) => numericalGrid?.[c.row]?.[c.col] ?? STANDARD_HEBREW_GEMATRIA[matrix[c.row]?.[c.col] ?? ""] ?? 0);
    const pathSum = cellVals.reduce((acc, v) => acc + v, 0);

    const deltas: [number, number][] = [];
    let isContig = true;
    for (let i = 1; i < coords.length; i++) {
      const curr = coords[i]!;
      const prev = coords[i - 1]!;
      const dr = curr.row - prev.row;
      const dc = curr.col - prev.col;
      deltas.push([dr, dc]);
      if (Math.max(Math.abs(dr), Math.abs(dc)) > 1) {
        isContig = false;
      }
    }

    const start = frozenCoords[0]!;
    const end = frozenCoords[frozenCoords.length - 1]!;

    return Object.freeze({
      word,
      coordinates: frozenCoords,
      cellValues: Object.freeze(cellVals),
      gematria: pathSum > 0 ? pathSum : wordGematria,
      startCoordinate: start,
      endCoordinate: end,
      trajectoryDeltas: Object.freeze(deltas.map((d) => Object.freeze(d))),
      geometryType: classifyGeometryType(frozenCoords),
      isContiguous: isContig,
    });
  });

  // Prefer path whose extracted cell sum matches the standard word gematria
  const primaryPath =
    formattedPaths.find((p) => p.gematria === wordGematria) ??
    formattedPaths[0] ??
    null;

  return Object.freeze({
    word,
    gematria: wordGematria,
    paths: Object.freeze(formattedPaths),
    primaryPath,
    isContiguousWith: (next: IsolatedWordPath | IsolateWordResult) => {
      if (!primaryPath) return false;
      const nextStart =
        "primaryPath" in next
          ? next.primaryPath?.startCoordinate
          : next.startCoordinate;
      if (!nextStart) return false;
      const dr = Math.abs(primaryPath.endCoordinate.row - nextStart.row);
      const dc = Math.abs(primaryPath.endCoordinate.col - nextStart.col);
      return Math.max(dr, dc) <= 1;
    },
  });
}
