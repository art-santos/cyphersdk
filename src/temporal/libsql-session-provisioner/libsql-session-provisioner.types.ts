import { Schema } from "effect";
import type { Client } from "@libsql/client";

/**
 * Thrown when session database provisioning, filesystem directory creation, or DDL bootstrap fails.
 *
 * Mathematical & Persistence Semantics:
 * Encapsulates failures during the instantiation of the physical storage layer for the
 * transformation DAG $G = (V, E)$ over the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{Error}(c) \iff \text{ProvisionFailure}(c) \lor \text{DDLBootstrapFailure}(c)$$
 *
 * @example
 * ```typescript
 * throw new SessionProvisionError({
 *   cipherId: "qumran-scroll-04",
 *   message: "Failed to create directory ./data/ciphers: EACCES permission denied",
 *   cause: originalError,
 * });
 * ```
 */
export class SessionProvisionError extends Schema.TaggedError<SessionProvisionError>()(
  "SessionProvisionError",
  {
    cipherId: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Configuration options for dynamically provisioning a LibSQL session.
 *
 * Configures the physical SQLite storage environment for isolated cipher artifact analysis.
 */
export interface SessionProvisionOptions {
  /**
   * Unique identifier of the cipher artifact under cryptanalysis.
   * Used to derive the isolated database filename: `cipher-${cipherId}.db`.
   */
  readonly cipherId: string;

  /**
   * Directory path where file-backed SQLite databases are stored.
   * Defaults to `"./data/ciphers"` if omitted.
   * Directories are created recursively if absent.
   */
  readonly baseDir?: string;

  /**
   * If true, provisions an ephemeral, in-memory SQLite database (`:memory:`).
   * File paths are ignored and memory is released on session close.
   * Defaults to `false`.
   */
  readonly inMemory?: boolean;
}

/**
 * Handle representing an active, provisioned LibSQL database session.
 *
 * Encapsulates the initialized `@libsql/client` `Client` instance, file location metadata,
 * and an idempotent resource teardown hook.
 *
 * Mathematical & Structural Invariants:
 * - Direct DAG foreign key integrity: Event vertices $v \in V$ persist causal edges $(v_{\text{parent}}, v) \in E$.
 * - Ring Preservation: Matrix cell residues remain bounded in Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 * - Deep Immutability: The session descriptor is frozen via `Object.freeze()`.
 */
export interface LibSqlSession {
  /**
   * Identifier of the cipher artifact under analysis.
   */
  readonly cipherId: string;

  /**
   * Filesystem path or in-memory URI of the underlying SQLite database.
   * Equals `":memory:"` for ephemeral in-memory sessions, or `${baseDir}/cipher-${cipherId}.db` for file sessions.
   */
  readonly dbPath: string;

  /**
   * True if the session operates purely in volatile memory without disk writes.
   */
  readonly isInMemory: boolean;

  /**
   * Active, connected LibSQL client instance ready for SQL execution.
   */
  readonly client: Client;

  /**
   * Closes the LibSQL client connection, terminating active queries and flushing write-ahead logs.
   * Idempotent: invoking multiple times succeeds without error.
   */
  readonly close: () => Promise<void>;
}

/**
 * Dynamic session provisioning function signature.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ client instantiation and schema bootstrap execution.
 * - Space Complexity: $O(1)$ session handle allocation.
 *
 * @param options Configuration options specifying cipher identity and storage mode.
 * @throws {SessionProvisionError} When filesystem creation, database connection, or DDL execution fails.
 * @returns Fully initialized, deeply frozen `LibSqlSession` handle.
 */
export type ProvisionLibSqlSessionFn = (
  options: SessionProvisionOptions
) => Promise<LibSqlSession>;
