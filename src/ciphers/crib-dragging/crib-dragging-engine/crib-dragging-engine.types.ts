/**
 * Turing Banburismus Crib Dragging & Differential Key Extraction
 * Step 26: Sliding Window Differential Key Extractor Types
 *
 * Formalizes algebraic types, ring constraints, configuration options,
 * and interface contracts for Alan Turing's sliding-window differential
 * key extraction in modular Ring Z/mZ (canonical Hebrew Z/22Z).
 */

/**
 * Algebraic model governing the differential keystream inversion.
 *
 * - `additive`: Vigenère cipher model where $c \equiv (p + k) \pmod m \implies k \equiv (c - p) \pmod m$.
 * - `beaufort`: Classical Beaufort cipher model where $c \equiv (k - p) \pmod m \implies k \equiv (c + p) \pmod m$.
 * - `variant-beaufort`: Variant Beaufort cipher model where $c \equiv (p - k) \pmod m \implies k \equiv (p - c) \pmod m$.
 */
export type CipherModel = "additive" | "beaufort" | "variant-beaufort";

/**
 * Configuration options governing sliding-window differential crib dragging.
 *
 * Mathematical Properties:
 * - Operates over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$).
 * - Implements Alan Turing's Banburismus crash rule prohibiting identical plaintext
 *   and ciphertext characters at the same alignment position when self-encryption is disallowed.
 */
export interface CribDragOptions {
  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Defaults to 22 (canonical Hebrew alphabet space).
   *
   * @default 22
   */
  readonly modulus?: number;

  /**
   * Cryptographic differential model applied during keystream inversion.
   *
   * @default "additive"
   */
  readonly model?: CipherModel;

  /**
   * Flag determining whether identical character alignments ($c_i = p_i$) are permitted.
   * When `false`, enforces Turing's Banburismus crash rule flagging contradictions.
   *
   * @default true
   */
  readonly allowSelfEncryption?: boolean;
}

/**
 * Immutable evaluation result for an individual sliding window alignment offset $j \in [0, L - k]$.
 *
 * Mathematical Guarantees:
 * - Offset index $j$ corresponds to ciphertext window $\mathbf{w}^{(j)} = (c_j, \dots, c_{j+k-1})$.
 * - Implied key $\mathbf{k}^{(j)}$ elements strictly reside in $[0, m - 1]$.
 * - `hasContradiction` is set to `true` if Banburismus crash rules or ring bounds are violated.
 */
export interface CribDragWindowResult {
  /**
   * Zero-indexed offset position of the window alignment in the ciphertext.
   */
  readonly offset: number;

  /**
   * Deeply frozen numerical candidate key vector $\mathbf{k}^{(j)}$ implied by the alignment.
   * Length equals crib length $k$.
   */
  readonly impliedKey: readonly number[];

  /**
   * True if the alignment produces a cryptographic contradiction (e.g. self-encryption collision).
   */
  readonly hasContradiction: boolean;

  /**
   * Human-readable diagnostic description of the detected contradiction, or `undefined` if valid.
   */
  readonly contradictionReason?: string;

  /**
   * Deeply frozen numerical ciphertext window slice $\mathbf{w}^{(j)}$ at this offset.
   */
  readonly windowCiphertext: readonly number[];

  /**
   * Deeply frozen numerical crib vector $\mathbf{p}$ aligned against this window.
   */
  readonly cribValues: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of CribDraggingEngine.
 *
 * Provides fluent, immutable sliding-window differential key extraction over
 * Ring $\mathbb{Z}/m\mathbb{Z}$ with native iterable ergonomics, offset lookups,
 * and diagnostic ASCII inspection.
 */
export interface CribDraggingEngineInterface {
  /**
   * Length of the normalized numerical ciphertext vector $L$.
   */
  readonly ciphertextLength: number;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (default 22).
   */
  readonly modulus: number;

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
   * const engine = new CribDraggingEngine("אבגדהוזחטיכלמנסעפצקרשת", { modulus: 22 });
   * const results = engine.drag("אמת");
   * ```
   */
  drag(
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): readonly CribDragWindowResult[];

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
   * const result = engine.atOffset(5, "אמת");
   * ```
   */
  atOffset(
    offset: number,
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): CribDragWindowResult | undefined;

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
  iterate(
    crib: readonly number[] | string,
    options?: CribDragOptions
  ): Iterable<CribDragWindowResult>;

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
  toString(): string;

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
  ): string;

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
  ): readonly Record<string, unknown>[];
}
