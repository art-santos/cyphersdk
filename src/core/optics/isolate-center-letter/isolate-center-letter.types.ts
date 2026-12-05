import type { WordGroup } from "../../word-group/index.ts";

/**
 * Options configuring center letter (Toch Tevot) optic extraction.
 */
export interface CenterLetterOptions {
  /** If true, uses lower median for even lengths: floor((L-1)/2). Default false (upper median: floor(L/2)). */
  readonly lowerMedian?: boolean;
  /** If true, skips empty rows instead of yielding undefined. Default false. */
  readonly skipEmptyRows?: boolean;
}

/**
 * Pure functional contract for isolating the center/median element of every row.
 */
export type IsolateCenterLetterFn = <T = number>(
  matrix: readonly (readonly T[])[] | WordGroup,
  options?: CenterLetterOptions
) => readonly (T | undefined)[];
