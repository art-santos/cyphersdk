import type { WordGroup } from "../../word-group/index.ts";

/**
 * Configuration options for letter isolation optics.
 */
export interface IsolateLetterOptions {
  /** If true, rows with length 0 are skipped rather than returning undefined. Default false. */
  readonly skipEmptyRows?: boolean;
}

/**
 * Generic functional contract for isolating the terminal column/character (Sofei Tevot) across matrix rows.
 */
export type IsolateLastLetterFn = <T = number>(
  matrix: readonly (readonly T[])[] | WordGroup,
  options?: IsolateLetterOptions
) => readonly (T | undefined)[];
