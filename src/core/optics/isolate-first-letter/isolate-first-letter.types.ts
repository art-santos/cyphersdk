import type { WordGroup } from "../../word-group/index.ts";

/**
 * Options configuring first letter (Rashei Tevot) optic extraction.
 */
export interface IsolateLetterOptions {
  /** If true, skips rows that are empty instead of returning undefined. Default false. */
  readonly skipEmptyRows?: boolean;
}

/**
 * Generic functional contract for isolating the initial column/character across matrix rows.
 */
export type IsolateFirstLetterFn = <T = number>(
  matrix: readonly (readonly T[])[] | WordGroup,
  options?: IsolateLetterOptions
) => readonly (T | undefined)[];
