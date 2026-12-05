/**
 * Turing Banburismus Crib Dragging & Key Recovery
 * Step 27: Implied Key Regularity Scorer
 *
 * Evaluates candidate keystream vectors extracted by sliding-window crib dragging
 * to detect algebraic structure: constant Caesar shifts, linear stepping progressions
 * (Trithemius Tabula Recta or mechanical rotor disks), periodic keyword sequences,
 * or unstructured high-entropy noise in Ring Z/mZ (canonical Hebrew Z/22Z).
 *
 * Mathematical Foundations:
 * 1. First-Order Modular Differences:
 *    For key vector $\mathbf{k} = (k_0, k_1, \dots, k_{n-1})$ over quotient ring $\mathbb{Z}/m\mathbb{Z}$:
 *    $$d_i \equiv (k_{i+1} - k_i) \pmod m \iff d_i = ((k_{i+1} - k_i) \pmod m + m) \pmod m$$
 *    for all $i \in [0, n - 2]$.
 *
 * 2. Regularity Classification Hierarchy:
 *    - Constant Shift (Caesar / Avgad):
 *      $$d_0 = d_1 = \dots = d_{n-2} = 0 \iff k_0 = k_1 = \dots = k_{n-1} \implies \text{Score} = 1.0$$
 *    - Linear Stepping Progression (Rotor / Trithemius):
 *      $$\exists \delta \in [0, m - 1] \text{ s.t. } d_0 = d_1 = \dots = d_{n-2} = \delta \implies \text{Score} = 0.95$$
 *    - Periodic Keyword Sequence ($n \ge 4$):
 *      $$\exists p \in [2, \lfloor n / 2 \rfloor] \text{ s.t. } k_{i+p} \equiv k_i \pmod m \implies \text{Score} = 0.90$$
 *    - Partial Linear Progression ($n \ge 4$):
 *      $$\text{matchRatio} = \frac{\sum_{i=0}^{n-2} \mathbb{I}(d_i = \delta^*)}{n - 1} \ge 0.75 \implies \text{Score} = 0.80 \cdot \text{matchRatio}$$
 *    - Noise:
 *      No dominant algebraic structure $\implies \text{Score} < 0.30$.
 */

import type {
  RegularityClassification,
  RegularityOptions,
  ImpliedKeyRegularityProfileInterface,
} from "./implied-key-regularity.types.ts";

/**
 * Standard Classical Hebrew 22-letter consonantal alphabet mapping residues 0..21.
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
 * Static lookup map from Hebrew characters to canonical ordinal residues in [0, 21].
 */
const HEBREW_CHAR_MAP: ReadonlyMap<string, number> = new Map([
  ["א", 0], ["ב", 1], ["ג", 2], ["ד", 3], ["ה", 4],
  ["ו", 5], ["ז", 6], ["ח", 7], ["ט", 8], ["י", 9],
  ["כ", 10], ["ל", 11], ["מ", 12], ["נ", 13], ["ס", 14],
  ["ע", 15], ["פ", 16], ["צ", 17], ["ק", 18], ["ר", 19],
  ["ש", 20], ["ת", 21],
  ["ך", 10], ["ם", 12], ["ן", 13], ["ף", 16], ["ץ", 17],
]);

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
 * General safe Euclidean modulo helper for modular Ring Z/mZ.
 * Computes ((n % modulus) + modulus) % modulus to ensure non-negative residues.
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
 * safeMod(15, 0); // 0
 * ```
 */
export function safeMod(n: number, modulus = 22): number {
  if (modulus <= 0) {
    return 0;
  }
  return ((n % modulus) + modulus) % modulus;
}

/**
 * Normalizes a single character symbol into a numerical residue within Ring Z/mZ.
 *
 * Complexity:
 * - Time: O(1)
 * - Space: O(1)
 *
 * @param char Character symbol.
 * @param modulus Order of the quotient ring.
 * @returns Non-negative residue in [0, modulus - 1].
 */
function charToResidue(char: string, modulus: number): number {
  const hebrewVal = HEBREW_CHAR_MAP.get(char);
  if (hebrewVal !== undefined) {
    return safeMod(hebrewVal, modulus);
  }
  const code = char.charCodeAt(0);
  if (code >= 65 && code <= 90) {
    // Uppercase Latin 'A' - 'Z'
    return safeMod(code - 65, modulus);
  }
  if (code >= 97 && code <= 122) {
    // Lowercase Latin 'a' - 'z'
    return safeMod(code - 97, modulus);
  }
  if (code >= 48 && code <= 57) {
    // Digits '0' - '9'
    return safeMod(code - 48, modulus);
  }
  return safeMod(code, modulus);
}

/**
 * Normalizes an input string or numerical array into a canonical residue vector in Ring Z/mZ.
 *
 * Complexity:
 * - Time: O(n) where n is input length.
 * - Space: O(n) allocating output array.
 *
 * @param input Raw input text string or numerical residue tokens.
 * @param modulus Order of the modular quotient ring Z/mZ.
 * @returns Deeply frozen immutable array of integer residues in [0, modulus - 1].
 */
function textOrVectorToIndices(
  input: readonly number[] | string,
  modulus: number
): readonly number[] {
  if (typeof input === "string") {
    const len = input.length;
    const residues: number[] = new Array(len);
    for (let i = 0; i < len; i++) {
      const char = input[i] ?? "";
      residues[i] = charToResidue(char, modulus);
    }
    return Object.freeze(residues);
  }

  const len = input.length;
  const residues: number[] = new Array(len);
  for (let i = 0; i < len; i++) {
    const val = input[i] ?? 0;
    residues[i] = safeMod(val, modulus);
  }
  return Object.freeze(residues);
}

/**
 * Immutable evaluation profile representing the algebraic regularity of an implied key vector.
 *
 * Mathematical Guarantees:
 * - Conforms to Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean arithmetic bounds.
 * - Deeply immutable: all public properties and arrays are frozen with `Object.freeze()`.
 * - Provides native iterability over first-order modular differences $d_i$.
 */
export class ImpliedKeyRegularityProfile implements ImpliedKeyRegularityProfileInterface {
  /**
   * Confidence score $S \in [0.0, 1.0]$ quantifying the degree of algebraic regularity.
   */
  readonly score: number;

  /**
   * Categorical classification of the evaluated key structure.
   */
  readonly classification: RegularityClassification;

  /**
   * The constant modular step difference $\delta \in [0, m - 1]$ if classified as
   * `linear-progression` or `constant`, or `undefined` otherwise.
   */
  readonly stepDelta?: number;

  /**
   * The uniform scalar shift value $c \in [0, m - 1]$ if classified as `constant`,
   * or `undefined` otherwise.
   */
  readonly constantValue?: number;

  /**
   * Deeply frozen array of first-order modular differences:
   * $d_i = ((k_{i+1} - k_i) \pmod m + m) \pmod m \quad \text{for } i \in [0, n - 2]$
   */
  readonly differences: readonly number[];

  /**
   * Total number of elements $n$ in the evaluated candidate key vector.
   */
  readonly keyLength: number;

  /**
   * Cardinality of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ used for evaluation.
   */
  readonly modulus: number;

  /**
   * Internal cached canonical key residues used for diagnostic table formatting.
   */
  private readonly _keyValues: readonly number[];

  /**
   * Constructs an evaluated regularity profile for a candidate key vector.
   *
   * Mathematical Invariants:
   * - Enforces modular reduction $k_i \in [0, m - 1]$ over Ring $\mathbb{Z}/m\mathbb{Z}$.
   * - Short vectors ($n < 2$) yield neutral score `0.0` and `'noise'` classification without throwing.
   *
   * Complexity:
   * - Time: O(n) where n is key vector length.
   * - Space: O(n) storing differences and residues.
   *
   * @param key Raw numerical residue tokens or text string.
   * @param options Configuration options specifying ring modulus or numeric modulus directly.
   *
   * @example
   * ```typescript
   * const profile = new ImpliedKeyRegularityProfile([4, 4, 4, 4], { modulus: 22 });
   * profile.isConstant(); // true
   * profile.score; // 1.0
   * ```
   */
  constructor(
    key: readonly number[] | string,
    options?: RegularityOptions | number
  ) {
    const rawModulus = typeof options === "number" ? options : options?.modulus ?? 22;
    const effectiveModulus = rawModulus > 0 ? rawModulus : 22;
    this.modulus = effectiveModulus;

    const normalizedKey = textOrVectorToIndices(key, effectiveModulus);
    this._keyValues = normalizedKey;
    const n = normalizedKey.length;
    this.keyLength = n;

    if (n < 2) {
      this.differences = Object.freeze([]);
      this.score = 0.0;
      this.classification = "noise";
      this.stepDelta = undefined;
      this.constantValue = undefined;
      Object.freeze(this);
      return;
    }

    const diffsCount = n - 1;
    const diffs: number[] = new Array(diffsCount);
    for (let i = 0; i < diffsCount; i++) {
      const current = normalizedKey[i] ?? 0;
      const next = normalizedKey[i + 1] ?? 0;
      diffs[i] = safeMod(next - current, effectiveModulus);
    }
    this.differences = Object.freeze(diffs);

    // Rule 1: Constant Key Check (Caesar / Avgad)
    let isAllZero = true;
    for (let i = 0; i < diffsCount; i++) {
      if (diffs[i] !== 0) {
        isAllZero = false;
        break;
      }
    }

    if (isAllZero) {
      this.classification = "constant";
      this.score = 1.0;
      this.constantValue = normalizedKey[0] ?? 0;
      this.stepDelta = 0;
      Object.freeze(this);
      return;
    }

    // Rule 2: Linear Arithmetic Progression Check (Stepping Rotor / Trithemius)
    const firstDelta = diffs[0] ?? 0;
    let isAllIdentical = true;
    for (let i = 1; i < diffsCount; i++) {
      if (diffs[i] !== firstDelta) {
        isAllIdentical = false;
        break;
      }
    }

    if (isAllIdentical) {
      this.classification = "linear-progression";
      this.score = 0.95;
      this.stepDelta = firstDelta;
      this.constantValue = undefined;
      Object.freeze(this);
      return;
    }

    // Rule 3: Exact Periodic Sequence Check (Vigenere keyword repetitions)
    let detectedPeriod: number | undefined;
    const maxPeriod = Math.floor(n / 2);
    for (let p = 2; p <= maxPeriod; p++) {
      let isPeriodicMatch = true;
      for (let i = 0; i < n - p; i++) {
        if (normalizedKey[i + p] !== normalizedKey[i]) {
          isPeriodicMatch = false;
          break;
        }
      }
      if (isPeriodicMatch) {
        detectedPeriod = p;
        break;
      }
    }

    if (detectedPeriod !== undefined) {
      this.classification = "periodic";
      this.score = 0.90;
      this.stepDelta = undefined;
      this.constantValue = undefined;
      Object.freeze(this);
      return;
    }

    // Frequency analysis of difference deltas
    const freqMap = new Map<number, number>();
    let modeDelta = diffs[0] ?? 0;
    let maxCount = 0;

    for (let i = 0; i < diffsCount; i++) {
      const d = diffs[i] ?? 0;
      const count = (freqMap.get(d) ?? 0) + 1;
      freqMap.set(d, count);
      if (count > maxCount) {
        maxCount = count;
        modeDelta = d;
      }
    }

    const matchRatio = diffsCount > 0 ? maxCount / diffsCount : 0;

    // Rule 4: Partial Linear Progression (n >= 4 with matchRatio >= 0.75)
    if (n >= 4 && matchRatio >= 0.75) {
      this.classification = "linear-progression";
      this.score = Math.round(0.80 * matchRatio * 1000) / 1000;
      this.stepDelta = modeDelta;
      this.constantValue = undefined;
      Object.freeze(this);
      return;
    }

    // Rule 5: Partial Periodic Check (n >= 6 with matchRatio >= 0.75)
    if (n >= 6) {
      for (let p = 2; p <= maxPeriod; p++) {
        let matches = 0;
        const total = n - p;
        for (let i = 0; i < total; i++) {
          if (normalizedKey[i + p] === normalizedKey[i]) {
            matches++;
          }
        }
        const periodRatio = total > 0 ? matches / total : 0;
        if (periodRatio >= 0.75) {
          this.classification = "periodic";
          this.score = Math.round(0.75 * periodRatio * 1000) / 1000;
          this.stepDelta = undefined;
          this.constantValue = undefined;
          Object.freeze(this);
          return;
        }
      }
    }

    // Rule 6: Unstructured Noise
    this.classification = "noise";
    this.stepDelta = undefined;
    this.constantValue = undefined;
    this.score = Math.min(0.25, Math.round(matchRatio * 0.25 * 1000) / 1000);
    Object.freeze(this);
  }

  /**
   * Static factory instantiating an `ImpliedKeyRegularityProfile` from a numerical residue vector or text.
   *
   * Algorithmic Complexity:
   * - Time: O(n) where n is key vector length.
   * - Space: O(n) allocating evaluation profile.
   *
   * @param key Candidate key vector or string.
   * @param modulus Order of the modular quotient ring (default 22).
   * @returns Evaluated and deeply frozen regularity profile.
   *
   * @example
   * ```typescript
   * const profile = ImpliedKeyRegularityProfile.fromVector([20, 21, 0, 1], 22);
   * profile.isLinearProgression(); // true
   * profile.stepDelta; // 1
   * ```
   */
  static fromVector(
    key: readonly number[] | string,
    modulus = 22
  ): ImpliedKeyRegularityProfile {
    return new ImpliedKeyRegularityProfile(key, { modulus });
  }

  /**
   * Safely accesses the first-order modular difference at the specified index.
   * Supports negative indexing where `-1` retrieves the last difference.
   *
   * Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @param index Zero-based or negative index into the differences sequence.
   * @returns The difference value $d_i \in [0, m - 1]$, or `undefined` if out of bounds.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([2, 5, 9], { modulus: 22 });
   * profile.at(0);  // 3
   * profile.at(-1); // 4
   * ```
   */
  at(index: number): number | undefined {
    if (index < 0) {
      return this.differences[this.differences.length + index];
    }
    return this.differences[index];
  }

  /**
   * Predicate asserting whether the candidate key is a constant Caesar shift.
   *
   * @returns `true` if classification is `'constant'`; `false` otherwise.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([4, 4, 4, 4]);
   * profile.isConstant(); // true
   * ```
   */
  isConstant(): boolean {
    return this.classification === "constant";
  }

  /**
   * Predicate asserting whether the candidate key forms an arithmetic stepping progression.
   *
   * @returns `true` if classification is `'linear-progression'`; `false` otherwise.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([20, 21, 0, 1], { modulus: 22 });
   * profile.isLinearProgression(); // true
   * ```
   */
  isLinearProgression(): boolean {
    return this.classification === "linear-progression";
  }

  /**
   * Predicate asserting whether the candidate key exhibits repeating periodic structure.
   *
   * @returns `true` if classification is `'periodic'`; `false` otherwise.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([3, 7, 3, 7, 3, 7]);
   * profile.isPeriodic(); // true
   * ```
   */
  isPeriodic(): boolean {
    return this.classification === "periodic";
  }

  /**
   * Predicate asserting whether the candidate key lacks recognizable algebraic regularity.
   *
   * @returns `true` if classification is `'noise'`; `false` otherwise.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([3, 17, 2, 19, 8]);
   * profile.isNoise(); // true
   * ```
   */
  isNoise(): boolean {
    return this.classification === "noise";
  }

  /**
   * Native iterable ergonomics: yields each first-order modular difference $d_i \in [0, m - 1]$.
   *
   * Complexity:
   * - Time: O(n) full traversal where n is differences count.
   * - Space: O(1) generator state.
   *
   * @yields Numerical step deltas across the candidate key sequence.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([10, 12, 14, 16]);
   * for (const delta of profile) {
   *   console.log(delta); // 2, 2, 2
   * }
   * ```
   */
  *[Symbol.iterator](): Iterator<number> {
    for (const diff of this.differences) {
      yield diff;
    }
  }

  /**
   * Formats a concise single-line diagnostic summary string.
   *
   * Complexity:
   * - Time: O(1)
   * - Space: O(1)
   *
   * @returns Diagnostic string formatted as `KeyRegularityProfile(class=..., score=...)`.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([3, 3, 3, 3]);
   * console.log(profile.toString());
   * // "KeyRegularityProfile(class=constant, score=1.00, constantValue=3)"
   * ```
   */
  toString(): string {
    let extra = "";
    if (this.classification === "constant" && this.constantValue !== undefined) {
      extra = `, constantValue=${this.constantValue}`;
    } else if (
      this.classification === "linear-progression" &&
      this.stepDelta !== undefined
    ) {
      extra = `, stepDelta=${this.stepDelta}`;
    }
    return `KeyRegularityProfile(class=${this.classification}, score=${this.score.toFixed(2)}${extra})`;
  }

  /**
   * Formats a multi-line ASCII breakdown table displaying the input key residues,
   * step deltas, and algebraic transitions across all alignment indices.
   *
   * Complexity:
   * - Time: O(n) where n is key vector length.
   * - Space: O(n) string allocation.
   *
   * @returns Formatted multi-line ASCII table string.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([20, 21, 0, 1], { modulus: 22 });
   * console.log(profile.toDebugTable());
   * ```
   */
  toDebugTable(): string {
    if (this.keyLength === 0) {
      return "(empty key vector)";
    }

    const lines: string[] = [];
    lines.push("+-------+-----------+-------+");
    lines.push("| Index | Key Value | Delta |");
    lines.push("+-------+-----------+-------+");

    for (let i = 0; i < this.keyLength; i++) {
      const idxStr = String(i).padEnd(5, " ");
      const valStr = String(this._keyValues[i] ?? 0).padEnd(9, " ");
      const deltaVal = i < this.differences.length ? this.differences[i] : undefined;
      const deltaStr =
        deltaVal !== undefined ? `+${deltaVal}`.padEnd(5, " ") : "-    ";
      lines.push(`| ${idxStr} | ${valStr} | ${deltaStr} |`);
    }

    lines.push("+-------+-----------+-------+");
    return lines.join("\n");
  }

  /**
   * Serializes the evaluation profile into a plain JSON-compatible dictionary.
   *
   * Complexity:
   * - Time: O(n) where n is key vector length.
   * - Space: O(n) plain dictionary allocation.
   *
   * @returns JSON-serializable representation of the regularity profile.
   *
   * @example
   * ```typescript
   * const profile = scoreImpliedKeyRegularity([4, 4, 4]);
   * const json = profile.toJSON();
   * ```
   */
  toJSON(): Record<string, unknown> {
    return {
      score: this.score,
      classification: this.classification,
      stepDelta: this.stepDelta,
      constantValue: this.constantValue,
      differences: [...this.differences],
      keyLength: this.keyLength,
      modulus: this.modulus,
    };
  }
}

/**
 * Functional factory evaluating algebraic regularity across a candidate implied key vector.
 *
 * Mathematical Invariants:
 * - Operates over Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Enforces modular non-negative Euclidean differences $((k_{i+1} - k_i) \pmod m + m) \pmod m$.
 * - Returns deeply frozen immutable `ImpliedKeyRegularityProfile`.
 *
 * Algorithmic Complexity:
 * - Time: O(n) where n is candidate key vector length.
 * - Space: O(n) allocating regularity profile and difference vectors.
 *
 * @param key Candidate key vector residues or string representation.
 * @param options Regularity configuration options specifying ring modulus, or numeric modulus.
 * @returns Evaluated immutable `ImpliedKeyRegularityProfile`.
 *
 * @example
 * ```typescript
 * const profile = scoreImpliedKeyRegularity([20, 21, 0, 1], { modulus: 22 });
 * console.log(profile.classification); // "linear-progression"
 * console.log(profile.score); // 0.95
 * console.log(profile.stepDelta); // 1
 * ```
 */
export function scoreImpliedKeyRegularity(
  key: readonly number[] | string,
  options?: RegularityOptions | number
): ImpliedKeyRegularityProfile {
  return new ImpliedKeyRegularityProfile(key, options);
}
