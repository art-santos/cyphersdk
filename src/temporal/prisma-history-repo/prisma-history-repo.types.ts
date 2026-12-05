import { type Layer, Schema } from "effect";
import type { HistoryRepo } from "../in-memory-history-repo/in-memory-history-repo.types.ts";

/**
 * Thrown when persistent database I/O, connection pooling, or query execution fails.
 *
 * Mathematical & DAG Semantics:
 * Encapsulates persistent storage failures over the relational DAG state repository $\mathcal{S}_{DB}$:
 * $$s \in \mathcal{S}_{DB}, \quad \text{exec}(s) \to \bot \implies \text{PersistenceStorageError}(\text{op}, \text{msg})$$
 * Maps LibSQL SQLite runtime exceptions to typed Effect failure channels without throwing unhandled defects.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ object instantiation.
 * - Space Complexity: $O(1)$ allocation.
 *
 * @example
 * ```typescript
 * throw new PersistenceStorageError({
 *   operation: "initializeDatabase",
 *   message: "Failed to connect to SQLite database at 'file:./data/cipher.db'",
 * });
 * ```
 */
export class PersistenceStorageError extends Schema.TaggedError<PersistenceStorageError>()(
  "PersistenceStorageError",
  {
    operation: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Configuration options for persistent LibSQL / SQLite repository.
 *
 * Mathematical & Architectural Semantics:
 * Configures the persistent relational storage engine $\mathcal{S}_{DB}$ operating on Ring $\mathbb{Z}/22\mathbb{Z}$.
 * - `databaseUrl`: Connection URI (e.g. `"file:./data/ciphers/cipher-01.db"` or `"file::memory:?cache=shared"`).
 * - `cipherId`: Optional scope partition ensuring multi-tenant isolation across cryptographic artifacts.
 */
export interface PrismaHistoryRepoConfig {
  /** Database URL: "file:./data/ciphers/cipher-01.db" or "file::memory:?cache=shared". */
  readonly databaseUrl: string;
  /** Optional custom cipher identifier scope. */
  readonly cipherId?: string;
}

/**
 * Factory function creating an Effect-TS Layer providing `HistoryRepo` backed by LibSQL SQLite.
 *
 * Mathematical Guarantees:
 * Binds the abstract `HistoryRepo` service to a persistent SQLite relational store maintaining DAG $G=(V, E)$:
 * $$\text{Layer} \implies \text{HistoryRepo}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ to instantiate the Layer descriptor.
 * - Space Complexity: $O(1)$.
 *
 * @param config Configuration specifying database URL and optional cipher scope.
 * @returns Layer yielding HistoryRepo service or failing with PersistenceStorageError.
 *
 * @example
 * ```typescript
 * const layer = createPrismaHistoryRepoLayer({
 *   databaseUrl: "file::memory:?cache=shared",
 * });
 * ```
 */
export type CreatePrismaHistoryRepoLayerFn = (
  config: PrismaHistoryRepoConfig
) => Layer.Layer<HistoryRepo, PersistenceStorageError>;
