/**
 * Universal Linguistic Matrix Model (ULMM) & Cryptanalytic Profiling
 * Step 21: Kasiski Key Length Examination Engine
 *
 * Implements pure functional Kasiski examination, sliding n-gram distance indexing,
 * pairwise interval factorization, divisor hit tallying, and keyword period ranking
 * over Ring Z/22Z and general alphabet rings Z/mZ.
 *
 * Mathematical Principles:
 * 1. Let C = (c_0, c_1, ..., c_{N-1}) be ciphertext symbols.
 * 2. When polyalphabetic substitution (e.g. Vigenère) with period L encrypts identical
 *    plaintext n-grams at identical phase positions (mod L), identical ciphertext
 *    n-grams are produced.
 * 3. Pairwise position distances Delta_{j, k} = p_k - p_j are multiples of L:
 *    Delta_{j, k} = 0 (mod L).
 * 4. By factoring intervals across all repeated n-grams of lengths k in [minGram, maxGram],
 *    the true period L emerges as the predominant common divisor.
 */

import type {
  KasiskiExaminationResultInterface,
  KasiskiOptions,
  NGramRepeat,
  PeriodCandidate,
} from "./calculate-kasiski-key-length.types.ts";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet mapping ring residues 0..21.
 * Order: א (0) to ת (21).
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
]);

/**
 * Mapping table from Hebrew final letters (sofiot: ך, ם, ן, ף, ץ) to canonical base letters (כ, מ, נ, פ, צ).
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Safe modulo helper for modular Ring Z/22Z.
 * Computes ((n % 22) + 22) % 22 to guarantee non-negative residue in [0, 21].
 *
 * Mathematical Invariants:
 * - Output is an integer in [0, 21] for any finite integer input n.
 * - Periodic with period 22: safeMod22(n + 22) === safeMod22(n).
 *
 * Algorithmic Complexity:
 * - Time: O(1)
 * - Space: O(1)
 *
 * @param n Arbitrary integer.
 * @returns Non-negative residue in [0, 21].
 *
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * safeMod22(23); // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * General safe modulo helper for modular Ring Z/mZ.
 * Computes ((n % modulus) + modulus) % modulus.
 *
 * Mathematical Invariants:
 * - For modulus > 0, output is in [0, modulus - 1].
 * - For modulus <= 0, returns 0 defensively.
 *
 * Algorithmic Complexity:
 * - Time: O(1)
 * - Space: O(1)
 *
 * @param n Arbitrary integer.
 * @param modulus Ring modulus cardinality m > 0.
 * @returns Non-negative residue in [0, modulus - 1].
 *
 * @example
 * ```typescript
 * safeMod(-1, 26); // 25
 * safeMod(27, 26); // 1
 * ```
 */
export function safeMod(n: number, modulus: number): number {
  if (modulus <= 0) {
    return 0;
  }
  return ((n % modulus) + modulus) % modulus;
}

/**
 * Immutable domain entity profile encapsulating Friedrich Kasiski's repeated n-gram
 * examination results, pairwise distance intervals, divisor score tallies,
 * and ranked candidate keyword periods.
 *
 * Implements native Iterable<NGramRepeat> interface for seamless integration with
 * modern TypeScript ergonomics (for...of, spread, destructuring).
 */
export class KasiskiExaminationResult implements KasiskiExaminationResultInterface {
  /**
   * Discovered repeated n-grams and their pairwise distance intervals,
   * sorted descending by occurrence frequency, then length, then initial position.
   */
  readonly repeats: readonly NGramRepeat[];

  /**
   * Evaluated candidate keyword periods L in [2, maxKeyLength] ranked descending
   * by divisor hit count and confidence score.
   */
  readonly candidatePeriods: readonly PeriodCandidate[];

  /**
   * The highest-ranked candidate period, or undefined if no repeats or candidate divisors exist.
   */
  readonly bestCandidate?: PeriodCandidate;

  /**
   * Total count of unique repeated n-grams detected.
   */
  readonly totalRepeats: number;

  /**
   * Constructs an immutable KasiskiExaminationResult from raw text or numerical vector.
   *
   * Algorithmic Steps:
   * 1. Ingestion & Normalization:
   *    - Strips whitespace (if configured) and normalizes sofit letters (if configured).
   *    - For numerical vector tokens, applies safe modular residue mapping in Ring Z/mZ.
   * 2. Boundary Check:
   *    - If text length N < 2 * minGramLength, returns empty repeats and candidates.
   * 3. Sliding Window Indexing:
   *    - For each n-gram size k in [minGramLength, maxGramLength], slides across text.
   *    - Records starting position indices for each observed substring.
   * 4. Interval Extraction:
   *    - For substrings occurring m >= 2 times, computes pairwise differences:
   *      Delta_{j, k} = p_k - p_j (for all k > j).
   * 5. Divisor Scoring & Confidence:
   *    - For candidate periods L in [2, maxKeyLength], tallies intervals divisible by L:
   *      Score(L) = sum_{Delta} I(Delta = 0 mod L).
   *    - Normalizes scores into confidence: Confidence(L) = Score(L) / sum Score(d).
   * 6. Deep Immutability:
   *    - Deeply freezes all internal arrays and records with Object.freeze().
   *
   * Algorithmic Complexity:
   * - Time: O(N * K + R * M^2 * L) where N is text length, K = maxGram - minGram,
   *   R is unique repeated n-grams, M is occurrences per n-gram, and L is maxKeyLength.
   * - Space: O(N * K) to store sliding window occurrences and intervals.
   *
   * @param input Ciphertext character string or numerical token vector in Ring Z/mZ.
   * @param options Configuration options governing scan parameters and normalization.
   *
   * @example
   * ```typescript
   * const result = new KasiskiExaminationResult("ABCDEFXYZABCDEF", { minGramLength: 3 });
   * console.log(result.bestCandidate?.period);
   * ```
   */
  constructor(
    input: string | readonly (string | number)[],
    options?: KasiskiOptions
  ) {
    const rawMin = options?.minGramLength;
    const rawMax = options?.maxGramLength;

    if (rawMin !== undefined && rawMax !== undefined && rawMin > rawMax) {
      this.repeats = Object.freeze([]);
      this.candidatePeriods = Object.freeze([]);
      this.bestCandidate = undefined;
      this.totalRepeats = 0;
      Object.freeze(this);
      return;
    }

    const minGramLength = Math.max(1, options?.minGramLength ?? 3);
    const maxGramLength = Math.max(minGramLength, options?.maxGramLength ?? 6);
    const maxKeyLength = Math.max(2, options?.maxKeyLength ?? 20);
    const alphabetSize = options?.alphabetSize ?? 22;
    const ignoreWhitespace = options?.ignoreWhitespace ?? true;
    const normalizeSofit = options?.normalizeSofit ?? false;
    const customAlphabet = options?.alphabet ?? (alphabetSize === 22 ? STANDARD_HEBREW_ALPHABET_22 : undefined);

    let normalizedText = "";

    if (typeof input === "string") {
      let filtered = input;
      if (ignoreWhitespace) {
        filtered = filtered.replace(/\s+/g, "");
      }
      if (normalizeSofit) {
        let mapped = "";
        for (const ch of filtered) {
          mapped += SOFIT_TO_BASE_MAP[ch] ?? ch;
        }
        filtered = mapped;
      }
      normalizedText = filtered;
    } else if (Array.isArray(input)) {
      const chars: string[] = [];
      for (const item of input) {
        if (typeof item === "number") {
          const residue = safeMod(item, alphabetSize);
          if (customAlphabet && residue < customAlphabet.length) {
            chars.push(customAlphabet[residue] ?? String(residue));
          } else if (alphabetSize === 26) {
            chars.push(String.fromCharCode(65 + safeMod(residue, 26)));
          } else {
            chars.push(String(residue));
          }
        } else if (typeof item === "string") {
          if (ignoreWhitespace && /^\s+$/.test(item)) {
            continue;
          }
          let ch = item;
          if (normalizeSofit && SOFIT_TO_BASE_MAP[ch]) {
            ch = SOFIT_TO_BASE_MAP[ch] ?? ch;
          }
          chars.push(ch);
        }
      }
      normalizedText = chars.join("");
    }

    const textLen = normalizedText.length;

    // Graceful boundary safety: if sample size is insufficient for repeats
    if (minGramLength > maxGramLength || textLen < minGramLength * 2) {
      this.repeats = Object.freeze([]);
      this.candidatePeriods = Object.freeze([]);
      this.bestCandidate = undefined;
      this.totalRepeats = 0;
      Object.freeze(this);
      return;
    }

    // Sliding window n-gram extraction
    const ngramPositionsMap = new Map<string, number[]>();
    const effectiveMaxGram = Math.min(maxGramLength, textLen);

    for (let k = minGramLength; k <= effectiveMaxGram; k++) {
      for (let i = 0; i <= textLen - k; i++) {
        const gram = normalizedText.slice(i, i + k);
        const existing = ngramPositionsMap.get(gram);
        if (existing !== undefined) {
          existing.push(i);
        } else {
          ngramPositionsMap.set(gram, [i]);
        }
      }
    }

    // Filter repeats (positions.length >= 2) and compute pairwise intervals
    const repeatsList: NGramRepeat[] = [];

    for (const [gram, positions] of ngramPositionsMap.entries()) {
      if (positions.length < 2) {
        continue;
      }

      const intervals: number[] = [];
      const m = positions.length;
      for (let i = 0; i < m - 1; i++) {
        const p1 = positions[i]!;
        for (let j = i + 1; j < m; j++) {
          const p2 = positions[j]!;
          intervals.push(p2 - p1);
        }
      }

      repeatsList.push(
        Object.freeze({
          ngram: gram,
          positions: Object.freeze([...positions]),
          intervals: Object.freeze(intervals),
        })
      );
    }

    // Sort repeats: highest occurrence count first, then longest n-gram, then earliest appearance
    repeatsList.sort((a, b) => {
      if (b.positions.length !== a.positions.length) {
        return b.positions.length - a.positions.length;
      }
      if (b.ngram.length !== a.ngram.length) {
        return b.ngram.length - a.ngram.length;
      }
      const posA = a.positions[0] ?? 0;
      const posB = b.positions[0] ?? 0;
      if (posA !== posB) {
        return posA - posB;
      }
      return a.ngram.localeCompare(b.ngram);
    });

    this.repeats = Object.freeze(repeatsList);
    this.totalRepeats = repeatsList.length;

    // Divisor scoring across all pairwise intervals
    const hitCounts = new Map<number, number>();
    for (let period = 2; period <= maxKeyLength; period++) {
      hitCounts.set(period, 0);
    }

    for (const repeat of repeatsList) {
      for (const delta of repeat.intervals) {
        for (let period = 2; period <= maxKeyLength; period++) {
          if (delta % period === 0) {
            hitCounts.set(period, (hitCounts.get(period) ?? 0) + 1);
          }
        }
      }
    }

    let totalHits = 0;
    for (const count of hitCounts.values()) {
      totalHits += count;
    }

    const candidateList: PeriodCandidate[] = [];
    if (totalHits > 0) {
      for (let period = 2; period <= maxKeyLength; period++) {
        const hits = hitCounts.get(period) ?? 0;
        if (hits > 0) {
          candidateList.push(
            Object.freeze({
              period,
              hitCount: hits,
              confidence: hits / totalHits,
            })
          );
        }
      }

      // Rank descending by hit count, then ascending by period
      candidateList.sort((a, b) => {
        if (b.hitCount !== a.hitCount) {
          return b.hitCount - a.hitCount;
        }
        return a.period - b.period;
      });
    }

    this.candidatePeriods = Object.freeze(candidateList);
    this.bestCandidate = candidateList.length > 0 ? candidateList[0] : undefined;

    Object.freeze(this);
  }

  /**
   * Static factory method constructing a KasiskiExaminationResult from a numerical vector in Ring Z/mZ.
   *
   * @param vector Array of numerical ring tokens.
   * @param options Configuration options.
   * @returns Immutable KasiskiExaminationResult instance.
   *
   * @example
   * ```typescript
   * const result = KasiskiExaminationResult.fromVector([1, 19, 0, 21, 9, 21, 1, 19, 0, 21, 9, 21]);
   * console.log(result.topKeyLengths(3));
   * ```
   */
  static fromVector(
    vector: readonly (string | number)[],
    options?: KasiskiOptions
  ): KasiskiExaminationResult {
    return new KasiskiExaminationResult(vector, options);
  }

  /**
   * Static factory method constructing a KasiskiExaminationResult from a character string.
   *
   * @param text Ciphertext string to examine.
   * @param options Configuration options.
   * @returns Immutable KasiskiExaminationResult instance.
   *
   * @example
   * ```typescript
   * const result = KasiskiExaminationResult.fromString("בראשיתבראאלהיםבראשיתבראאלהיםבראשית");
   * console.log(result.bestCandidate?.period);
   * ```
   */
  static fromString(
    text: string,
    options?: KasiskiOptions
  ): KasiskiExaminationResult {
    return new KasiskiExaminationResult(text, options);
  }

  /**
   * Retrieves the repeated n-gram record at the given index.
   * Supports negative indexing (e.g. -1 for the last repeat).
   *
   * Algorithmic Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @param index Array index (positive or negative).
   * @returns NGramRepeat or undefined if index is out of bounds.
   *
   * @example
   * ```typescript
   * const first = result.at(0);
   * const last = result.at(-1);
   * ```
   */
  at(index: number): NGramRepeat | undefined {
    const idx = index < 0 ? this.repeats.length + index : index;
    return this.repeats[idx];
  }

  /**
   * Returns the top candidate period lengths up to the specified limit.
   *
   * Algorithmic Complexity:
   * - Time: O(min(limit, C)) where C is number of candidates.
   * - Space: O(min(limit, C))
   *
   * @param limit Maximum number of period lengths to return (default 10).
   * @returns Array of integer period lengths sorted descending by hit count.
   *
   * @example
   * ```typescript
   * const top = result.topKeyLengths(3); // [5, 10, 15]
   * ```
   */
  topKeyLengths(limit: number = 10): readonly number[] {
    const safeLimit = Math.max(0, limit);
    return Object.freeze(this.candidatePeriods.slice(0, safeLimit).map((c) => c.period));
  }

  /**
   * Checks whether a specific period length is present among valid candidates with hitCount > 0.
   *
   * Algorithmic Complexity:
   * - Time: O(C) where C is number of candidates.
   * - Space: O(1)
   *
   * @param period Integer period to search for.
   * @returns True if period is an active candidate, false otherwise.
   *
   * @example
   * ```typescript
   * if (result.hasPeriod(5)) {
   *   console.log("Period 5 is a valid candidate divisor");
   * }
   * ```
   */
  hasPeriod(period: number): boolean {
    return this.candidatePeriods.some((c) => c.period === period);
  }

  /**
   * Native Iterable implementation yielding discovered repeating n-grams.
   * Enables for...of iteration, spread syntax [...result], and destructuring.
   *
   * @returns Iterator over NGramRepeat records.
   *
   * @example
   * ```typescript
   * for (const repeat of result) {
   *   console.log(`${repeat.ngram}: [${repeat.intervals.join(", ")}]`);
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<NGramRepeat> {
    return this.repeats[Symbol.iterator]();
  }

  /**
   * Formats a concise single-line diagnostic summary string.
   * Format: "KasiskiResult(repeats=4, bestPeriod=5, confidence=0.82)"
   *
   * @returns Formatted summary string.
   *
   * @example
   * ```typescript
   * console.log(result.toString());
   * ```
   */
  toString(): string {
    const best = this.bestCandidate;
    const bestPeriodStr = best !== undefined ? String(best.period) : "none";
    const confStr = best !== undefined ? best.confidence.toFixed(2) : "0.00";
    return `KasiskiResult(repeats=${this.repeats.length}, bestPeriod=${bestPeriodStr}, confidence=${confStr})`;
  }

  /**
   * Formats an ASCII table displaying discovered repeating n-grams,
   * pairwise intervals, and divisor frequency rankings for terminal inspection.
   *
   * @returns Aligned tabular diagnostic string.
   *
   * @example
   * ```typescript
   * console.log(result.toDebugTable());
   * ```
   */
  toDebugTable(): string {
    const lines: string[] = [];
    const best = this.bestCandidate;
    const bestPeriodStr = best !== undefined ? String(best.period) : "none";
    const confStr = best !== undefined ? (best.confidence * 100).toFixed(1) + "%" : "0.0%";

    lines.push(
      `Kasiski Examination Result (repeats=${this.repeats.length}, bestPeriod=${bestPeriodStr}, confidence=${confStr})`
    );
    lines.push("----------------------------------------------------------------------");
    lines.push("N-Gram     | Length | Occurrences | Positions        | Intervals");
    lines.push("----------------------------------------------------------------------");

    if (this.repeats.length === 0) {
      lines.push("No repeated n-grams detected.");
    } else {
      for (const repeat of this.repeats) {
        const gramStr = repeat.ngram.padEnd(10, " ");
        const lenStr = String(repeat.ngram.length).padStart(6, " ");
        const occStr = String(repeat.positions.length).padStart(11, " ");
        const posStr = `[${repeat.positions.slice(0, 4).join(", ")}${repeat.positions.length > 4 ? "..." : ""}]`.padEnd(16, " ");
        const intStr = `[${repeat.intervals.slice(0, 4).join(", ")}${repeat.intervals.length > 4 ? "..." : ""}]`;
        lines.push(`${gramStr} | ${lenStr} | ${occStr} | ${posStr} | ${intStr}`);
      }
    }

    lines.push("----------------------------------------------------------------------");
    lines.push("Candidate Periods (Ranked by Common Divisor Hits):");
    lines.push("Period | Hit Count | Confidence");
    lines.push("----------------------------------------------------------------------");

    if (this.candidatePeriods.length === 0) {
      lines.push("No candidate periods found.");
    } else {
      for (const candidate of this.candidatePeriods) {
        const periodStr = String(candidate.period).padEnd(6, " ");
        const hitStr = String(candidate.hitCount).padStart(9, " ");
        const confPct = `${(candidate.confidence * 100).toFixed(2)}%`.padStart(10, " ");
        lines.push(`${periodStr} | ${hitStr} | ${confPct}`);
      }
    }

    lines.push("----------------------------------------------------------------------");
    if (best !== undefined) {
      lines.push(`Best Candidate: period=${best.period} (hits=${best.hitCount}, confidence=${confStr})`);
    }

    return lines.join("\n");
  }

  /**
   * Exports a plain JSON-serializable representation of the examination result.
   *
   * @returns Plain JSON-safe object.
   *
   * @example
   * ```typescript
   * const json = result.toJSON();
   * console.log(JSON.stringify(json, null, 2));
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      repeats: this.repeats.map((r) => ({
        ngram: r.ngram,
        positions: [...r.positions],
        intervals: [...r.intervals],
      })),
      candidatePeriods: this.candidatePeriods.map((c) => ({
        period: c.period,
        hitCount: c.hitCount,
        confidence: c.confidence,
      })),
      bestCandidate: this.bestCandidate !== undefined
        ? {
            period: this.bestCandidate.period,
            hitCount: this.bestCandidate.hitCount,
            confidence: this.bestCandidate.confidence,
          }
        : undefined,
      totalRepeats: this.totalRepeats,
    };
  }
}

/**
 * Executes Friedrich Kasiski's repeated n-gram distance analysis to evaluate candidate keyword periods.
 *
 * Mathematical Invariants:
 * - Scans n-grams in range [minGramLength, maxGramLength].
 * - Computes pairwise position distance intervals Delta = p_k - p_j.
 * - Tallies period divisors L in [2, maxKeyLength] where Delta = 0 mod L.
 * - Deeply freezes returned result and all sub-arrays.
 *
 * Algorithmic Complexity:
 * - Time: O(N * K + R * M^2 * L) where N is text length, K is gram size range,
 *   R is repeated n-grams, M is occurrences per repeat, and L is maxKeyLength.
 * - Space: O(N * K)
 *
 * @param input Ciphertext character string or numerical token vector in Ring Z/mZ.
 * @param options Scan configuration options (gram sizes, max key length, normalization).
 * @returns Immutable KasiskiExaminationResult instance.
 *
 * @example
 * ```typescript
 * import { calculateKasiskiKeyLength } from "./calculate-kasiski-key-length.ts";
 *
 * const result = calculateKasiskiKeyLength("בראשיתבראאלהיםבראשיתבראאלהיםבראשית", {
 *   minGramLength: 3,
 *   maxGramLength: 6,
 *   maxKeyLength: 20
 * });
 * console.log(result.topKeyLengths(3));
 * ```
 */
export function calculateKasiskiKeyLength(
  input: string | readonly (string | number)[],
  options?: KasiskiOptions
): KasiskiExaminationResult {
  return new KasiskiExaminationResult(input, options);
}
