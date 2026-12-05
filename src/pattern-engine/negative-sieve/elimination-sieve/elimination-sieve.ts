import type {
  EliminationSieveInterface,
  LemmaCard,
  TrashDumpRequest,
  TrashItem,
} from "./elimination-sieve.types.ts";

/**
 * Computes canonical positive residue in the modulo ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Properties:
 * - Maps any integer $n \in \mathbb{Z}$ to its unique residue $r \in [0, 21]$ such that:
 *   $$r \equiv n \pmod{22}, \quad 0 \le r < 22$$
 * - Handles negative integers accurately via standard offset arithmetic:
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param n - Arbitrary integer value
 * @returns Non-negative residue in range $[0, 21]$
 *
 * @example
 * ```typescript
 * safeMod22(-1);  // 21
 * safeMod22(23);  // 1
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Creates an immutable, deep-frozen clone of a LemmaCard.
 *
 * @param card - Source lemma card
 * @returns Deeply frozen copy of the card and coordinate arrays
 */
function cloneAndFreezeCard(card: LemmaCard): Readonly<LemmaCard> {
  const clonedCoordinates = card.coordinates.map((coord) =>
    Object.freeze([coord[0], coord[1]] as const)
  );
  return Object.freeze({
    id: card.id,
    word: card.word,
    coordinates: Object.freeze(clonedCoordinates),
    gematria: card.gematria,
    tier: card.tier,
  });
}

/**
 * Creates an immutable, deep-frozen clone of a TrashItem audit record.
 *
 * @param item - Source trash item
 * @returns Deeply frozen copy of the audit record
 */
function cloneAndFreezeTrashItem(item: TrashItem): Readonly<TrashItem> {
  return Object.freeze({
    card: cloneAndFreezeCard(item.card),
    reason: item.reason,
    timestamp: item.timestamp,
  });
}

/**
 * Stateful candidate lemma card elimination sieve and noise discard manager.
 * Operating at Step 43 of the 50-step deciphering lifecycle.
 *
 * Algorithmic Architecture:
 * The elimination sieve maintains a partitioned state space over all candidate cards:
 * $$C = S \sqcup T, \quad S \cap T = \emptyset$$
 * where:
 * - $S$ is the active surviving partition (`_surviving`), indexed by unique card ID.
 * - $T$ is the discarded trash partition (`_trash`), indexed by unique card ID with audit metadata.
 *
 * Invariants & Guarantees:
 * 1. $O(1)$ Hash Map Lookups: Both active and discarded items are stored in native `Map` structures.
 * 2. Audit Trail Preservation: Every discarded item encapsulates its elimination reason and creation timestamp.
 * 3. Idempotent Ingestion: Re-ingesting an existing card ID deterministically updates card metadata without
 *    inflating the total cardinality.
 * 4. Deep Immutability: Query snapshots (`getSurvivingCards()`, `getTrashDump()`) are deeply frozen via `Object.freeze()`
 *    to preserve encapsulation and prevent external mutations.
 *
 * @example
 * ```typescript
 * import { EliminationSieve } from "./elimination-sieve.ts";
 *
 * const sieve = new EliminationSieve([
 *   { id: "c1", word: "ברא", coordinates: [[0, 0], [0, 1]], gematria: 203, tier: 1 }
 * ]);
 *
 * sieve.dumpTrash([{ id: "c1", reason: "Orthographic duplicate" }]);
 * console.log(sieve.survivingCount); // 0
 * console.log(sieve.trashCount);     // 1
 *
 * sieve.restore(["c1"]);
 * console.log(sieve.survivingCount); // 1
 * ```
 */
export class EliminationSieve implements EliminationSieveInterface {
  /**
   * Internal hash map indexing active surviving candidate cards ($S$).
   */
  private readonly _surviving: Map<string, LemmaCard> = new Map();

  /**
   * Internal hash map indexing discarded candidate cards and audit records ($T$).
   */
  private readonly _trash: Map<string, TrashItem> = new Map();

  /**
   * Constructs a new EliminationSieve instance with optional initial candidate cards.
   *
   * @param initialCards - Optional initial sequence of candidate lemma cards to load
   */
  constructor(initialCards: readonly LemmaCard[] = []) {
    if (initialCards.length > 0) {
      this.loadCandidates(initialCards);
    }
  }

  /**
   * Total number of unique candidate cards tracked across both active and discarded partitions ($|S| + |T|$).
   *
   * @returns Cardinality of all unique loaded candidates
   */
  public get totalLoadedCount(): number {
    return this._surviving.size + this._trash.size;
  }

  /**
   * Cardinality of the active surviving candidate collection ($|S|$).
   *
   * @returns Total number of surviving candidate cards
   */
  public get survivingCount(): number {
    return this._surviving.size;
  }

  /**
   * Cardinality of the discarded trash candidate collection ($|T|$).
   *
   * @returns Total number of discarded trash records
   */
  public get trashCount(): number {
    return this._trash.size;
  }

  /**
   * Ingests candidate lemma cards into the active surviving partition ($S$).
   * Idempotently updates existing candidate cards by ID. If a card previously resided in trash ($T$),
   * it is promoted back to surviving ($S$).
   *
   * Time Complexity: $O(k)$ where $k$ is cards length ($O(1)$ per card).
   *
   * @param cards - Array of candidate lemma cards to ingest
   * @returns Current sieve instance for method chaining
   */
  public loadCandidates(cards: readonly LemmaCard[]): this {
    for (const card of cards) {
      if (this._trash.has(card.id)) {
        this._trash.delete(card.id);
      }
      this._surviving.set(card.id, cloneAndFreezeCard(card));
    }
    return this;
  }

  /**
   * Moves specified candidate cards from surviving partition ($S$) to trash partition ($T$).
   * Records forensic reason and creation timestamp.
   * If a card ID does not exist in $S$, it is safely ignored without throwing.
   *
   * Time Complexity: $O(m)$ where $m$ is requests length ($O(1)$ per request).
   *
   * @param requests - Array of trash dump requests specifying card ID and elimination reason
   * @returns Current sieve instance for method chaining
   */
  public dumpTrash(requests: readonly TrashDumpRequest[]): this {
    for (const request of requests) {
      const card = this._surviving.get(request.id);
      if (card !== undefined) {
        this._surviving.delete(request.id);
        const trashItem: TrashItem = {
          card,
          reason: request.reason,
          timestamp: Date.now(),
        };
        this._trash.set(request.id, cloneAndFreezeTrashItem(trashItem));
      }
    }
    return this;
  }

  /**
   * Restores designated discarded cards from trash partition ($T$) back to surviving partition ($S$).
   * If an ID does not exist in $T$, it is safely ignored without throwing.
   *
   * Time Complexity: $O(r)$ where $r$ is IDs length ($O(1)$ per ID).
   *
   * @param ids - Array of unique candidate card IDs to restore
   * @returns Current sieve instance for method chaining
   */
  public restore(ids: readonly string[]): this {
    for (const id of ids) {
      const trashItem = this._trash.get(id);
      if (trashItem !== undefined) {
        this._trash.delete(id);
        this._surviving.set(id, trashItem.card);
      }
    }
    return this;
  }

  /**
   * Queries the active surviving candidate cards ($S$) as a deep-frozen snapshot.
   *
   * Time Complexity: $O(|S|)$.
   *
   * @returns Deep-frozen array of surviving {@link LemmaCard} entries
   */
  public getSurvivingCards(): readonly LemmaCard[] {
    const cards = Array.from(this._surviving.values()).map((card) =>
      cloneAndFreezeCard(card)
    );
    return Object.freeze(cards);
  }

  /**
   * Queries the discarded audit records ($T$) as a deep-frozen snapshot.
   *
   * Time Complexity: $O(|T|)$.
   *
   * @returns Deep-frozen array of {@link TrashItem} audit records
   */
  public getTrashDump(): readonly TrashItem[] {
    const items = Array.from(this._trash.values()).map((item) =>
      cloneAndFreezeTrashItem(item)
    );
    return Object.freeze(items);
  }

  /**
   * Evaluates whether a candidate card with the specified ID resides in the active surviving partition ($S$).
   *
   * Time Complexity: $O(1)$.
   *
   * @param id - Unique card ID to check
   * @returns True if card exists in active surviving partition, false otherwise
   */
  public hasSurviving(id: string): boolean {
    return this._surviving.has(id);
  }
}
