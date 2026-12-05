/**
 * Turing Banburismus Crib Dragging & Differential Key Extraction
 * Step 26: Sliding Window Differential Key Extractor Engine
 *
 * Implements Alan Turing's Banburismus sliding-window differential key extraction
 * over modular Ring Z/mZ (canonical Hebrew Z/22Z and general quotient rings).
 * Slides a known or hypothesized plaintext crib across ciphertext windows to
 * compute candidate key segments and eliminate placements causing cryptographic collisions.
 *
 * Mathematical Foundations:
 * 1. Sliding Window Formulation:
 *    Let ciphertext $\mathbf{c} = (c_0, c_1, \dots, c_{L-1})$ and crib $\mathbf{p} = (p_0, p_1, \dots, p_{k-1})$ with $k \le L$.
 *    For offset $j \in [0, L - k]$, the window slice is:
 *    $$\mathbf{w}^{(j)} = (c_j, c_{j+1}, \dots, c_{j+k-1})$$
 *
 * 2. Differential Keystream Inversion (Ring $\mathbb{Z}/m\mathbb{Z}$):
 *    - Additive (Vigenère model):
 *      $$c_i \equiv (p_i + k_i) \pmod m \implies k^{(j)}_i = ((w^{(j)}_i - p_i) \pmod m + m) \pmod m$$
 *    - Subtractive (Beaufort model):
 *      $$c_i \equiv (k_i - p_i) \pmod m \implies k^{(j)}_i = ((w^{(j)}_i + p_i) \pmod m + m) \pmod m$$
 *    - Reverse Subtractive (Variant Beaufort):
 *      $$c_i \equiv (p_i - k_i) \pmod m \implies k^{(j)}_i = ((p_i - w^{(j)}_i) \pmod m + m) \pmod m$$
 *
 * 3. Turing Banburismus Contradiction Rules:
 *    - Non-Self-Encryption Crash: If `allowSelfEncryption === false` and $\exists i : w^{(j)}_i = p_i$,
 *      flags `hasContradiction = true`.
 *    - Modulus Bounds: $\forall i : k^{(j)}_i \in [0, m - 1]$.
 */

import type {
  CipherModel,
  CribDragOptions,
  CribDragWindowResult,
  CribDraggingEngineInterface,
} from "./crib-dragging-engine.types.ts";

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
 * Static lookup map from Hebrew characters to canonical ordinal residues 0..21.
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
 * - Time: O(N) where N is input length.
 * - Space: O(N) allocating output array.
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
 * Alan Turing Banburismus sliding-window differential key extraction engine.
 * Computes candidate keystreams and flags cryptographic contradictions across ciphertext windows.
 *
 * Mathematical Invariants:
 * - Operates over Ring $\mathbb{Z}/m\mathbb{Z}$ with safe residue mapping.
 * - Non-Self-Encryption: If `allowSelfEncryption === false`, identical character alignments
 *   $w^{(j)}_i = p_i$ are flagged as Banburismus crash contradictions.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O((L - k + 1) \cdot k)$ for complete sliding sweeps.
 * - Space Complexity: $O((L - k + 1) \cdot k)$ allocating frozen window result objects.
 *
 * @example
 * ```typescript
 * import { CribDraggingEngine } from "./crib-dragging-engine.ts";
 *
 * const engine = new CribDraggingEngine("אבגדהוזחטיכלמנסעפצקרשת", { modulus: 22 });
 * const results = engine.drag("אמת");
 * console.log(engine.toString()); // "CribDraggingEngine(L=22, modulus=22)"
 * ```
 */
export class CribDraggingEngine implements CribDraggingEngineInterface {
  /**
   * Length of the normalized numerical ciphertext vector $L$.
   */
  readonly ciphertextLength: number;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly modulus: number;

  /**
   * Preserved raw input for dynamic modulus re-evaluation.
   */
  private readonly rawCiphertext: readonly number[] | string;

  /**
   * Deeply frozen normalized numerical ciphertext tokens under default modulus.
   */
  readonly ciphertext: readonly number[];

  /**
   * Immutable configuration options established at construction.
   */
  private readonly options: CribDragOptions;

  /**
   * Constructs a new CribDraggingEngine instance from ciphertext text or numerical vector.
   *
   * Algorithmic Steps:
   * 1. Ingests raw ciphertext and resolves default ring modulus (default 22).
   * 2. Normalizes input symbols into Ring $\mathbb{Z}/m\mathbb{Z}$ residues.
   * 3. Deeply freezes state arrays and options records.
   *
   * @param ciphertext Raw ciphertext string or numerical array.
   * @param options Configuration options governing modulus, inversion model, and crash rules.
   *
   * @example
   * ```typescript
   * const engine = new CribDraggingEngine("אבגדה", { modulus: 22 });
   * ```
   */
  constructor(
    ciphertext: readonly number[] | string,
    options?: CribDragOptions
  ) {
    this.options = Object.freeze({ ...(options ?? {}) });
    this.modulus = options?.modulus ?? 22;
    this.rawCiphertext =
      typeof ciphertext === "string"
        ? ciphertext
        : Object.freeze([...ciphertext]);
    this.ciphertext = textOrVectorToIndices(this.rawCiphertext, this.modulus);
    this.ciphertextLength = this.ciphertext.length;
  }

  /**
   * Computes the differential key and contradiction status for a single window offset.
   *
   * Complexity:
   * - Time: O(k)
   * - Space: O(k)
   *
   * @param offset Alignment offset position $j$.
   * @param cTokens Ciphertext residue vector.
   * @param pTokens Plaintext crib residue vector.
   * @param modulus Modular ring cardinality $m$.
   * @param model Cryptographic differential inversion model.
   * @param allowSelfEncryption Whether character collisions are permitted.
   * @returns Deeply frozen CribDragWindowResult record.
   */
  private computeWindow(
    offset: number,
    cTokens: readonly number[],
    pTokens: readonly number[],
    modulus: number,
    model: CipherModel,
    allowSelfEncryption: boolean
  ): CribDragWindowResult {
    const k = pTokens.length;
    const windowCiphertext: number[] = new Array(k);
    const impliedKey: number[] = new Array(k);

    let hasContradiction = false;
    let contradictionReason: string | undefined = undefined;

    for (let i = 0; i < k; i++) {
      const c = cTokens[offset + i] ?? 0;
      const p = pTokens[i] ?? 0;
      windowCiphertext[i] = c;

      if (!allowSelfEncryption && !hasContradiction && c === p) {
        hasContradiction = true;
        contradictionReason = `Self-encryption collision at offset ${offset}, index ${i}: ciphertext symbol ${c} equals crib symbol ${p}`;
      }

      switch (model) {
        case "additive":
          impliedKey[i] = safeMod(c - p, modulus);
          break;
        case "beaufort":
          impliedKey[i] = safeMod(c + p, modulus);
          break;
        case "variant-beaufort":
          impliedKey[i] = safeMod(p - c, modulus);
          break;
      }
    }

    return Object.freeze({
      offset,
      impliedKey: Object.freeze(impliedKey),
      hasContradiction,
      contradictionReason,
      windowCiphertext: Object.freeze(windowCiphertext),
      cribValues: pTokens,
    });
  }

  /**
   * Slides a known or hypothesized crib across all valid offsets $[0, L - k]$,
   * extracting candidate key vectors and testing for Banburismus contradictions.
   *
   * Complexity:
   * - Time Complexity: $O((L - k + 1) \cdot k)$ where $L$ is ciphertext length and $k$ is crib length.
   * - Space Complexity: $O((L - k + 1) \cdot k)$ allocating frozen window result objects.
   *
   * @param crib Plaintext crib string or numerical vector in Ring $\mathbb{Z}/m\mathbb{Z}$.
   * @param options Optional overrides for ring modulus, cipher model, or self-encryption policy.
   * @returns Deeply frozen array of sliding window results across valid offsets.
   *
   * @example
   * ```typescript
   * const results = engine.drag("אמת", { allowSelfEncryption: false });
   * ```
   */
  drag(
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): readonly CribDragWindowResult[] {
    const effectiveModulus = options?.modulus ?? this.modulus;
    const effectiveModel = options?.model ?? this.options.model ?? "additive";
    const effectiveAllowSelfEncryption =
      options?.allowSelfEncryption ??
      this.options.allowSelfEncryption ??
      true;

    const cTokens =
      effectiveModulus === this.modulus
        ? this.ciphertext
        : textOrVectorToIndices(this.rawCiphertext, effectiveModulus);
    const pTokens = textOrVectorToIndices(crib, effectiveModulus);

    const L = cTokens.length;
    const k = pTokens.length;

    if (k === 0 || L === 0 || k > L) {
      return Object.freeze([]);
    }

    const numWindows = L - k + 1;
    const results: CribDragWindowResult[] = new Array(numWindows);

    for (let offset = 0; offset < numWindows; offset++) {
      results[offset] = this.computeWindow(
        offset,
        cTokens,
        pTokens,
        effectiveModulus,
        effectiveModel,
        effectiveAllowSelfEncryption
      );
    }

    return Object.freeze(results);
  }

  /**
   * Evaluates differential key extraction at a specific zero-indexed offset $j$.
   *
   * Complexity:
   * - Time Complexity: $O(k)$ where $k$ is crib length.
   * - Space Complexity: $O(k)$ for result object allocation.
   *
   * @param offset Candidate zero-indexed alignment offset $j$.
   * @param crib Plaintext crib string or numerical vector.
   * @param options Optional overrides for execution parameters.
   * @returns Window result if $0 \le offset \le L - k$, otherwise `undefined`.
   *
   * @example
   * ```typescript
   * const win = engine.atOffset(2, "אמת");
   * ```
   */
  atOffset(
    offset: number,
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): CribDragWindowResult | undefined {
    const effectiveModulus = options?.modulus ?? this.modulus;
    const effectiveModel = options?.model ?? this.options.model ?? "additive";
    const effectiveAllowSelfEncryption =
      options?.allowSelfEncryption ??
      this.options.allowSelfEncryption ??
      true;

    const cTokens =
      effectiveModulus === this.modulus
        ? this.ciphertext
        : textOrVectorToIndices(this.rawCiphertext, effectiveModulus);
    const pTokens = textOrVectorToIndices(crib, effectiveModulus);

    const L = cTokens.length;
    const k = pTokens.length;

    if (k === 0 || L === 0 || k > L || offset < 0 || offset > L - k) {
      return undefined;
    }

    return this.computeWindow(
      offset,
      cTokens,
      pTokens,
      effectiveModulus,
      effectiveModel,
      effectiveAllowSelfEncryption
    );
  }

  /**
   * Returns an iterable generator yielding window results across sliding offsets $[0, L - k]$.
   *
   * Complexity:
   * - Time Complexity: $O(k)$ per yielded iteration.
   * - Space Complexity: $O(k)$ active window buffer.
   *
   * @param crib Plaintext crib string or numerical vector.
   * @param options Optional overrides for execution parameters.
   * @returns Iterable yielding `CribDragWindowResult` at each sequential offset.
   *
   * @example
   * ```typescript
   * for (const win of engine.iterate("אמת")) {
   *   console.log(win.offset, win.impliedKey);
   * }
   * ```
   */
  *iterate(
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): Iterable<CribDragWindowResult> {
    const effectiveModulus = options?.modulus ?? this.modulus;
    const effectiveModel = options?.model ?? this.options.model ?? "additive";
    const effectiveAllowSelfEncryption =
      options?.allowSelfEncryption ??
      this.options.allowSelfEncryption ??
      true;

    const cTokens =
      effectiveModulus === this.modulus
        ? this.ciphertext
        : textOrVectorToIndices(this.rawCiphertext, effectiveModulus);
    const pTokens = textOrVectorToIndices(crib, effectiveModulus);

    const L = cTokens.length;
    const k = pTokens.length;

    if (k === 0 || L === 0 || k > L) {
      return;
    }

    for (let offset = 0; offset <= L - k; offset++) {
      yield this.computeWindow(
        offset,
        cTokens,
        pTokens,
        effectiveModulus,
        effectiveModel,
        effectiveAllowSelfEncryption
      );
    }
  }

  /**
   * Formats the engine instance into a diagnostic string representation.
   *
   * @returns String formatted as `CribDraggingEngine(L=<len>, modulus=<mod>)`.
   *
   * @example
   * ```typescript
   * console.log(engine.toString()); // "CribDraggingEngine(L=22, modulus=22)"
   * ```
   */
  toString(): string {
    return `CribDraggingEngine(L=${this.ciphertextLength}, modulus=${this.modulus})`;
  }

  /**
   * Generates a multi-line ASCII alignment table displaying ciphertext, crib,
   * candidate implied keys, and Banburismus contradiction status per offset.
   *
   * Complexity:
   * - Time Complexity: $O((L - k + 1) \cdot k)$
   * - Space Complexity: $O((L - k + 1) \cdot k)$ string buffer.
   *
   * @param crib Plaintext crib string or numerical vector.
   * @param options Optional overrides for execution parameters.
   * @returns Aligned multi-line ASCII string table.
   *
   * @example
   * ```typescript
   * console.log(engine.toDebugTable("אמת"));
   * ```
   */
  toDebugTable(
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): string {
    const effectiveModulus = options?.modulus ?? this.modulus;
    const effectiveModel = options?.model ?? this.options.model ?? "additive";
    const results = this.drag(crib, options);
    const pTokens = textOrVectorToIndices(crib, effectiveModulus);

    const header = `Crib Dragging Alignment Table (L=${this.ciphertextLength}, cribLen=${pTokens.length}, modulus=${effectiveModulus}, model=${effectiveModel})`;

    if (results.length === 0) {
      return `${header}\n(No valid sliding windows: crib length exceeds ciphertext length or zero length)`;
    }

    const lines: string[] = [
      header,
      "Offset | Window Ciphertext | Crib Values | Implied Key | Crash? | Contradiction Reason",
      "-------+-------------------+-------------+-------------+--------+---------------------",
    ];

    for (const win of results) {
      const offCol = win.offset.toString().padEnd(6, " ");
      const winCol = `[${win.windowCiphertext.join(", ")}]`.padEnd(17, " ");
      const cribCol = `[${win.cribValues.join(", ")}]`.padEnd(11, " ");
      const keyCol = `[${win.impliedKey.join(", ")}]`.padEnd(11, " ");
      const crashCol = (win.hasContradiction ? "YES" : "NO").padEnd(6, " ");
      const reasonCol = win.contradictionReason ?? "-";
      lines.push(`${offCol} | ${winCol} | ${cribCol} | ${keyCol} | ${crashCol} | ${reasonCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Serializes sliding window extraction results into plain JSON-serializable records.
   *
   * @param crib Plaintext crib string or numerical vector.
   * @param options Optional overrides for execution parameters.
   * @returns Deeply frozen array of plain JSON objects.
   *
   * @example
   * ```typescript
   * const json = engine.toJSON("אמת");
   * ```
   */
  toJSON(
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): readonly Record<string, unknown>[] {
    const results = this.drag(crib, options);
    const records: Record<string, unknown>[] = results.map((w) =>
      Object.freeze({
        offset: w.offset,
        impliedKey: Object.freeze([...w.impliedKey]),
        hasContradiction: w.hasContradiction,
        contradictionReason: w.contradictionReason,
        windowCiphertext: Object.freeze([...w.windowCiphertext]),
        cribValues: Object.freeze([...w.cribValues]),
      })
    );
    return Object.freeze(records);
  }
}

/**
 * Functional sliding-window differential key extraction entry point.
 * Slides a known or hypothesized plaintext crib across a ciphertext vector in Ring Z/mZ,
 * computing candidate key vectors and checking for Turing Banburismus collisions.
 *
 * Mathematical Properties:
 * - Operates over Ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Implements Vigenère, Beaufort, and Variant Beaufort keystream inversion models.
 * - Applies Alan Turing's Banburismus crash rule when `allowSelfEncryption === false`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O((L - k + 1) \cdot k)$ where $L$ is ciphertext length and $k$ is crib length.
 * - Space Complexity: $O((L - k + 1) \cdot k)$ allocating frozen window result objects.
 *
 * @param ciphertext Ciphertext string or numerical array.
 * @param crib Plaintext crib string or numerical array.
 * @param options Configuration options governing ring modulus, inversion model, and self-encryption.
 * @returns Deeply frozen array of sliding window results.
 *
 * @example
 * ```typescript
 * import { dragCrib } from "./crib-dragging-engine.ts";
 *
 * const results = dragCrib("אבגדה", "אמת", { modulus: 22, allowSelfEncryption: false });
 * ```
 */
export function dragCrib(
  ciphertext: readonly number[] | string,
  crib: readonly number[] | string,
  options?: CribDragOptions
): readonly CribDragWindowResult[] {
  const engine = new CribDraggingEngine(ciphertext, options);
  return engine.drag(crib, options);
}
