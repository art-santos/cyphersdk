import type {
  BranchingHypothesis,
  QeriKetivOptions,
  QeriKetivSubstitution,
} from "./qeri-ketiv-branching.types.ts";

/**
 * Canonical dictionary of historical Masoretic Ketiv-Qeri substitutions.
 *
 * Captures well-attested scribal reading variants in biblical codices, including
 * Pentateuchal epicene archaisms (נער -> נערה, הוא -> היא), perpetual substitutions,
 * and scribal euphemisms.
 */
export const CANONICAL_QERI_KETIV_DICT: ReadonlyMap<string, string> = new Map([
  // Pentateuchal archaism: epicene נער (Ketiv) vocalized as נערה (Qeri)
  ["נער", "נערה"],
  ["הנער", "הנערה"],

  // Pentateuchal archaism: epicene הוא (Ketiv) vocalized as היא (Qeri)
  ["הוא", "היא"],
  ["והוא", "והיא"],

  // Canonical name vocalization: יששכר (Ketiv) read as ישכר (Qeri)
  ["יששכר", "ישכר"],

  // Euphemistic scribal substitutions
  ["עפולים", "טחורים"],
  ["שגל", "ישכבנה"],

  // Homophonic perpetual variants: לא (Ketiv) vs. לו (Qeri)
  ["לא", "לו"],
  ["ולא", "ולו"],

  // Directional he suffixes and orthographic contractions
  ["שם", "שמה"],
  ["צאים", "יוצאים"],
  ["חורים", "יונים"],
  ["בגידים", "בגדים"],
]);

/**
 * Computes canonical residue in Ring Z/22Z ensuring positive non-negative values.
 *
 * Mathematical Formula:
 * $$r = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Maps any arbitrary integer coordinate or modular difference onto the 22-letter
 * Hebrew consonant ring $\mathbb{Z}/22\mathbb{Z} = \{0, 1, \dots, 21\}$.
 *
 * @param n Arbitrary integer value (positive, zero, or negative).
 * @returns Canonical residue in the interval $[0, 21]$.
 *
 * @example
 * ```typescript
 * import { safeModuloRing22 } from "./qeri-ketiv-branching.ts";
 *
 * const residue = safeModuloRing22(-2); // 20 (Resh)
 * ```
 */
export function safeModuloRing22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Resolves whether a Hebrew word matches a Ketiv reading in the active dictionary,
 * either via direct key lookup or through valid morphological prefix attachment.
 *
 * Note: Non-Qeri words (such as masculine demonstrative "ההוא") are preserved
 * without false-positive decomposition.
 *
 * @param word Input Hebrew word.
 * @param dict Active scribal dictionary mapping Ketiv -> Qeri.
 * @returns The liturgical Qeri form if a substitution exists, or undefined.
 */
function resolveQeri(
  word: string,
  dict: ReadonlyMap<string, string>
): string | undefined {
  // Direct dictionary match takes top priority
  if (dict.has(word)) {
    return dict.get(word);
  }

  // Guard against decomposing masculine demonstrative ההוא into ה + הוא
  if (word === "ההוא" || word === "וההוא") {
    return undefined;
  }

  // Definite article ה- prefix
  if (word.startsWith("ה") && word.length > 2) {
    const base = word.slice(1);
    const qeriBase = dict.get(base);
    if (qeriBase !== undefined) {
      return "ה" + qeriBase;
    }
  }

  // Conjunction + definite article וה- prefix
  if (word.startsWith("וה") && word.length > 3) {
    const base = word.slice(2);
    const qeriBase = dict.get(base);
    if (qeriBase !== undefined) {
      return "וה" + qeriBase;
    }
  }

  // Conjunction ו- prefix
  if (word.startsWith("ו") && word.length > 2) {
    const base = word.slice(1);
    const qeriBase = dict.get(base);
    if (qeriBase !== undefined) {
      return "ו" + qeriBase;
    }
  }

  return undefined;
}

/**
 * Candidate position metadata identified within a phrase.
 */
interface CandidatePosition {
  readonly wordIndex: number;
  readonly ketiv: string;
  readonly qeri: string;
}

/**
 * Evaluates Masoretic scribal textual variance (Ketiv vs. Qeri) across a sequence
 * of Hebrew words, generating combinatorial hypothesis branches for cryptanalysis.
 *
 * Mathematical & Paleographic Algorithm:
 * - In ancient Hebrew manuscript transmission, scribes recorded dual readings:
 *   the *Ketiv* (כתיב, what is written on parchment) and the *Qeri* (קרי, what is recited).
 * - For a phrase with $K$ candidate words admitting scribal variance, the hypothesis space
 *   forms a combinatorial product:
 *   $$\prod_{i=1}^{K} (1 + k_i) = 2^K \quad \text{where } k_i \in \{0, 1\}$$
 * - Combinatorial expansion is generated deterministically via binary masks $m \in [0, 2^K - 1]$.
 * - The baseline mask $m = 0$ corresponds to the unperturbed Ketiv branch (`"branch-ketiv"`).
 * - Higher masks apply Qeri readings to subset combinations, labeled with deterministic
 *   identifiers indicating affected word positions (e.g. `"branch-qeri-w2"`, `"branch-qeri-w0-w2"`).
 *
 * Complexity:
 * - Time Complexity: $O(\min(2^K, \text{maxBranches}) \cdot N)$ where $K$ is the number of
 *   Qeri-Ketiv candidates and $N$ is the total number of words in the phrase.
 * - Space Complexity: $O(\min(2^K, \text{maxBranches}) \cdot N)$ for deeply frozen hypothesis records.
 *
 * Invariants & Guarantees:
 * - Deep Immutability: All returned arrays, objects, and nested substitutions are deeply frozen.
 * - Deterministic Ordering: Hypothesis 0 is guaranteed to be the baseline Ketiv reading.
 * - Truncation Safety: Result length is strictly bounded by `maxBranches` (default: 32).
 *
 * @param words Sequence of Hebrew words to evaluate.
 * @param options Configuration options controlling custom dictionary overrides and branch limits.
 * @returns A deeply frozen array of branched candidate phrase hypotheses.
 *
 * @example
 * ```typescript
 * import { evaluateQeriKetiv } from "./qeri-ketiv-branching.ts";
 *
 * const words = ["וירא", "את", "הנער", "ההוא"];
 * const hypotheses = evaluateQeriKetiv(words);
 *
 * console.log(hypotheses.length); // 2
 * console.log(hypotheses[0].branchId); // "branch-ketiv"
 * console.log(hypotheses[1].branchId); // "branch-qeri-w2"
 * console.log(hypotheses[1].words); // ["וירא", "את", "הנערה", "ההוא"]
 * ```
 */
export function evaluateQeriKetiv(
  words: readonly string[],
  options?: QeriKetivOptions
): readonly BranchingHypothesis[] {
  if (!Array.isArray(words)) {
    return Object.freeze([]);
  }

  const maxBranches = options?.maxBranches ?? 32;
  if (maxBranches <= 0) {
    return Object.freeze([]);
  }

  // Merge canonical scribal dictionary with user-supplied custom dictionary
  const activeDict: ReadonlyMap<string, string> = options?.customDictionary
    ? new Map([...CANONICAL_QERI_KETIV_DICT, ...options.customDictionary])
    : CANONICAL_QERI_KETIV_DICT;

  // Identify candidate positions in the phrase
  const candidates: CandidatePosition[] = [];
  for (let i = 0; i < words.length; i++) {
    const currentWord = words[i]!;
    const qeri = resolveQeri(currentWord, activeDict);
    if (qeri !== undefined) {
      candidates.push({
        wordIndex: i,
        ketiv: currentWord,
        qeri,
      });
    }
  }

  // If no scribal variants exist, return the baseline phrase hypothesis
  if (candidates.length === 0) {
    const baseHypothesis: BranchingHypothesis = Object.freeze({
      branchId: "branch-ketiv",
      words: Object.freeze([...words]),
      substitutions: Object.freeze([]),
    });
    return Object.freeze([baseHypothesis]);
  }

  // Bound combinatorial combinations to avoid overflow
  const k = candidates.length;
  const totalCombinations = k < 30 ? 1 << k : Number.MAX_SAFE_INTEGER;
  const branchCount = Math.min(totalCombinations, maxBranches);

  const hypotheses: BranchingHypothesis[] = [];

  for (let mask = 0; mask < branchCount; mask++) {
    const branchWords = [...words];
    const branchSubstitutions: QeriKetivSubstitution[] = [];
    const qeriIndices: string[] = [];

    for (let c = 0; c < k; c++) {
      const candidate = candidates[c]!;
      const isQeriApplied = Boolean(mask & (1 << c));

      if (isQeriApplied) {
        branchWords[candidate.wordIndex] = candidate.qeri;
        branchSubstitutions.push(
          Object.freeze({
            wordIndex: candidate.wordIndex,
            ketiv: candidate.ketiv,
            qeri: candidate.qeri,
            applied: "qeri" as const,
          })
        );
        qeriIndices.push(`w${candidate.wordIndex}`);
      } else {
        branchWords[candidate.wordIndex] = candidate.ketiv;
        branchSubstitutions.push(
          Object.freeze({
            wordIndex: candidate.wordIndex,
            ketiv: candidate.ketiv,
            qeri: candidate.qeri,
            applied: "ketiv" as const,
          })
        );
      }
    }

    const branchId =
      qeriIndices.length === 0
        ? "branch-ketiv"
        : `branch-qeri-${qeriIndices.join("-")}`;

    hypotheses.push(
      Object.freeze({
        branchId,
        words: Object.freeze(branchWords),
        substitutions: Object.freeze(branchSubstitutions),
      })
    );
  }

  return Object.freeze(hypotheses);
}
