/**
 * Individual substitution record for a Qeri-Ketiv branch.
 *
 * Captures whether a word at a specific position was retained in its written
 * parchment form (Ketiv) or substituted with its liturgical reading (Qeri).
 */
export interface QeriKetivSubstitution {
  /** 0-based word index in the phrase. */
  readonly wordIndex: number;
  /** The written parchment form (Ketiv). */
  readonly ketiv: string;
  /** The liturgical spoken reading (Qeri). */
  readonly qeri: string;
  /** Which reading was applied in this branch hypothesis. */
  readonly applied: "ketiv" | "qeri";
}

/**
 * A branched candidate phrase hypothesis resulting from scribal variance.
 *
 * Represents an immutable textual candidate sequence derived from combinatorial
 * evaluation of Masoretic Ketiv/Qeri variants across the phrase.
 */
export interface BranchingHypothesis {
  /** Unique deterministic identifier for this branch (e.g. "branch-ketiv", "branch-qeri-w2"). */
  readonly branchId: string;
  /** Array of words constituting this phrase variation. */
  readonly words: readonly string[];
  /** Substitutions applied to form this branch. */
  readonly substitutions: readonly QeriKetivSubstitution[];
}

/**
 * Configuration options for Qeri-Ketiv branching evaluation.
 */
export interface QeriKetivOptions {
  /** Optional custom scribal dictionary mapping Ketiv -> Qeri. */
  readonly customDictionary?: ReadonlyMap<string, string>;
  /** Maximum number of hypothesis branches to generate (default: 32). */
  readonly maxBranches?: number;
}

/**
 * Pure functional contract for evaluating Qeri-Ketiv textual branches across a phrase.
 *
 * @param words Sequence of Hebrew words to evaluate for scribal variants.
 * @param options Optional configuration parameters controlling substitution dictionary and branch limits.
 * @returns An immutable array of branched phrase hypotheses.
 */
export type EvaluateQeriKetivFn = (
  words: readonly string[],
  options?: QeriKetivOptions
) => readonly BranchingHypothesis[];
