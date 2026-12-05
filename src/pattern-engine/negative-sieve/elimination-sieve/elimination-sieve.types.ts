import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Geometric word candidate card tracked across the deciphering lifecycle.
 * Represents a verified or speculative word trace extracted across the 4x4 matrix grid.
 *
 * Mathematical Properties:
 * - Each card records an immutable textual lemma `word`.
 * - `coordinates` tracks the ordered sequence of 0-indexed Cartesian coordinates $(r, c)$ in $[0, 3] \times [0, 3]$.
 * - `gematria` stores the numerical isopsephy / Mispar Gadol valuation sum.
 * - `tier` designates the four-tier cryptographic confidence hierarchy (1: Linear Rays, 2: Serpent Ribbon, 3: Symmetrical Polygons, 4: ELS Skips).
 *
 * @example
 * ```typescript
 * const card: LemmaCard = {
 *   id: "card-01",
 *   word: "ברא",
 *   coordinates: [[0, 0], [0, 1], [0, 2]],
 *   gematria: 203,
 *   tier: 1,
 * };
 * ```
 */
export interface LemmaCard {
  /**
   * Unique deterministic identifier for the lemma card.
   */
  readonly id: string;

  /**
   * Extracted Hebrew or Greek textual word token.
   */
  readonly word: string;

  /**
   * Ordered sequence of 0-indexed Cartesian coordinates $[row, col]$ in grid geometry.
   */
  readonly coordinates: readonly Coordinate[];

  /**
   * Cumulative isopsephy or Mispar Gadol valuation sum of the lemma.
   */
  readonly gematria: number;

  /**
   * Cryptographic rigor confidence tier:
   * - Tier 1: Primary Linear Rays (unbroken rows, columns, corner diagonals).
   * - Tier 2: Continuous 16-Cell Serpent Ribbon (Hamiltonian path).
   * - Tier 3: Symmetrical Geometric Polygons (chevrons, triangles, diamonds).
   * - Tier 4: Equidistant Letter Sequences (ELS interval skips).
   */
  readonly tier?: 1 | 2 | 3 | 4;
}

/**
 * Audit record of an eliminated lemma card discarded into trash storage.
 * Retains complete cryptographic lineage and forensic justification.
 *
 * Mathematical & Audit Invariants:
 * - Retains full snapshot of the discarded {@link LemmaCard}.
 * - Preserves the contextual rationale for elimination (`reason`).
 * - Encapsulates high-resolution creation timestamp (epoch milliseconds) for verifiable audit trails.
 *
 * @example
 * ```typescript
 * const trashItem: TrashItem = {
 *   card: sampleCard,
 *   reason: "Failed phonetic Soundex verification",
 *   timestamp: Date.now(),
 * };
 * ```
 */
export interface TrashItem {
  /**
   * Deep snapshot of the discarded lemma candidate card.
   */
  readonly card: LemmaCard;

  /**
   * Rationale and forensic context documenting why the card was eliminated.
   */
  readonly reason: string;

  /**
   * Epoch timestamp (in milliseconds) at which elimination occurred.
   */
  readonly timestamp: number;
}

/**
 * Request payload for eliminating a candidate card into trash storage.
 *
 * @example
 * ```typescript
 * const request: TrashDumpRequest = {
 *   id: "card-02",
 *   reason: "Phonetically meaningless consonant cluster",
 * };
 * ```
 */
export interface TrashDumpRequest {
  /**
   * Unique identifier of candidate card to eliminate.
   */
  readonly id: string;

  /**
   * Forensic justification documenting the elimination decision.
   */
  readonly reason: string;
}

/**
 * Public interface defining the stateful candidate elimination sieve contract.
 * Partitions candidate lemma cards into active surviving and discarded trash collections.
 *
 * Mathematical & Algorithmic Foundations:
 * Let $C$ represent the universe of loaded candidate lemma cards.
 * The sieve maintains a disjoint partition:
 * $$C = S \sqcup T, \quad S \cap T = \emptyset$$
 * where $S$ is the surviving active partition and $T$ is the discarded trash partition.
 *
 * All lookups, insertions, dumps, and restorations operate in strict $O(1)$ time complexity
 * via underlying hash map indexing.
 *
 * Immutability Guarantees:
 * All exported query snapshots (`getSurvivingCards()`, `getTrashDump()`) are deeply frozen
 * via `Object.freeze()` to prevent mutation of internal state by downstream consumers.
 */
export interface EliminationSieveInterface {
  /**
   * Total number of unique candidate cards tracked across both active and discarded partitions ($|S| + |T|$).
   */
  readonly totalLoadedCount: number;

  /**
   * Cardinality of the active surviving candidate collection ($|S|$).
   */
  readonly survivingCount: number;

  /**
   * Cardinality of the discarded trash candidate collection ($|T|$).
   */
  readonly trashCount: number;

  /**
   * Ingests candidate lemma cards into the active partition ($S$).
   * Updates existing entries idempotently by unique card ID without duplicating elements.
   * If a card was previously in the trash partition ($T$), it is promoted back to surviving ($S$).
   *
   * Time Complexity: $O(k)$ where $k$ is the number of ingested cards ($O(1)$ per card).
   *
   * @param cards - Array of candidate lemma cards to load
   * @returns Current sieve instance for fluent method chaining
   *
   * @example
   * ```typescript
   * sieve.loadCandidates([cardA, cardB]);
   * ```
   */
  loadCandidates(cards: readonly LemmaCard[]): this;

  /**
   * Moves designated candidate cards from surviving partition ($S$) to discarded trash partition ($T$).
   * Records elimination rationale and timestamp for forensic auditability.
   * If a specified ID does not exist in $S$, the operation proceeds safely and idempotently without throwing.
   *
   * Time Complexity: $O(m)$ where $m$ is the number of dump requests ($O(1)$ per request).
   *
   * @param requests - Array of trash dump requests specifying card IDs and elimination reasons
   * @returns Current sieve instance for fluent method chaining
   *
   * @example
   * ```typescript
   * sieve.dumpTrash([{ id: "card-01", reason: "Gematria sum mismatch" }]);
   * ```
   */
  dumpTrash(requests: readonly TrashDumpRequest[]): this;

  /**
   * Restores designated discarded cards from trash partition ($T$) back to active surviving partition ($S$).
   * If a specified ID does not exist in $T$, the operation proceeds safely and idempotently without throwing.
   *
   * Time Complexity: $O(r)$ where $r$ is the number of IDs to restore ($O(1)$ per ID).
   *
   * @param ids - Array of unique candidate card IDs to restore
   * @returns Current sieve instance for fluent method chaining
   *
   * @example
   * ```typescript
   * sieve.restore(["card-01"]);
   * ```
   */
  restore(ids: readonly string[]): this;

  /**
   * Queries the active surviving candidate cards ($S$) as an immutable snapshot.
   *
   * Time Complexity: $O(|S|)$ to construct and deep-freeze the snapshot array.
   *
   * @returns Deep-frozen array of surviving {@link LemmaCard} objects
   *
   * @example
   * ```typescript
   * const surviving = sieve.getSurvivingCards();
   * console.log(surviving.length);
   * ```
   */
  getSurvivingCards(): readonly LemmaCard[];

  /**
   * Queries the discarded audit records ($T$) as an immutable snapshot.
   *
   * Time Complexity: $O(|T|)$ to construct and deep-freeze the snapshot array.
   *
   * @returns Deep-frozen array of {@link TrashItem} audit records
   *
   * @example
   * ```typescript
   * const trashDump = sieve.getTrashDump();
   * console.log(trashDump[0]?.reason);
   * ```
   */
  getTrashDump(): readonly TrashItem[];

  /**
   * Evaluates whether a candidate card with the specified ID resides in the active surviving partition ($S$).
   *
   * Time Complexity: $O(1)$.
   *
   * @param id - Unique identifier to inspect
   * @returns True if card exists in active surviving partition, false otherwise
   *
   * @example
   * ```typescript
   * if (sieve.hasSurviving("card-01")) {
   *   // Proceed with keystone analysis
   * }
   * ```
   */
  hasSurviving(id: string): boolean;
}
