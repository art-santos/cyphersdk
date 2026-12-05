import { createClient, type Client } from "@libsql/client";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { SQLITE_MIGRATION_DDL } from "../prisma-schema/index.ts";
import {
  SessionProvisionError,
  type LibSqlSession,
  type ProvisionLibSqlSessionFn,
  type SessionProvisionOptions,
} from "./libsql-session-provisioner.types.ts";

/**
 * SQLite DDL statements establishing SQL views and triggers for transparent interoperability
 * between canonical Prisma table names (`TransformationEventRecord`, `BranchRecord`)
 * and legacy snake_case descriptors (`transformation_events`, `cipher_branches`).
 */
export const SQLITE_COMPATIBILITY_DDL: string = `
CREATE VIEW IF NOT EXISTS transformation_events AS SELECT * FROM TransformationEventRecord;
CREATE VIEW IF NOT EXISTS cipher_branches AS SELECT * FROM BranchRecord;

CREATE TRIGGER IF NOT EXISTS trg_insert_transformation_events
INSTEAD OF INSERT ON transformation_events
BEGIN
  INSERT INTO TransformationEventRecord (
    id, cipherId, branchName, parentEventId, stateId, sequenceNumber, scopeType, transformationName, matrixPayload, metadata, createdAt
  ) VALUES (
    NEW.id, NEW.cipherId, NEW.branchName, NEW.parentEventId, NEW.stateId, NEW.sequenceNumber, NEW.scopeType, NEW.transformationName, NEW.matrixPayload, NEW.metadata, NEW.createdAt
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_insert_cipher_branches
INSTEAD OF INSERT ON cipher_branches
BEGIN
  INSERT INTO BranchRecord (
    id, cipherId, name, headEventId, createdAt
  ) VALUES (
    NEW.id, NEW.cipherId, NEW.name, NEW.headEventId, NEW.createdAt
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_update_cipher_branches
INSTEAD OF UPDATE ON cipher_branches
BEGIN
  UPDATE BranchRecord SET headEventId = NEW.headEventId WHERE id = NEW.id;
END;
`.trim();

/**
 * Canonical modulo reduction over the 22-letter Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 * Ensures that all numerical residues remain bounded in $[0, 21]$.
 *
 * Mathematical Definition:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param n Any integer coordinate or scalar value.
 * @returns Bounded residue in $\{0, 1, \dots, 21\}$.
 *
 * @example
 * ```typescript
 * const residue = mod22(-5); // 17
 * const wrapped = mod22(22); // 0
 * ```
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Dynamically provisions an isolated LibSQL database session for a cipher artifact.
 *
 * Mathematical & Relational Architecture:
 * Allocates and initializes the physical SQLite relational container for the
 * branching hypothesis event sourcing DAG $G = (V, E)$ over the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 * - Filesystem Isolation: Allocates dedicated SQLite database file `${baseDir}/cipher-${cipherId}.db`
 *   or an in-memory database `:memory:`.
 * - Automatic DDL Bootstrap: Immediately executes `SQLITE_MIGRATION_DDL` and compatibility views
 *   upon connection establishment, guaranteeing that tables (`TransformationEventRecord`, `BranchRecord`)
 *   and views (`transformation_events`, `cipher_branches`) are immediately queryable.
 * - Resource Management: Provides an idempotent `.close()` handle that cleanly closes client connection pools.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ client instantiation and directory creation.
 * - Space Complexity: $O(1)$ connection descriptor handle.
 *
 * @param options Provisioning options including cipherId, baseDir, and inMemory flag.
 * @throws {SessionProvisionError} If cipherId is invalid, directory creation fails, or DDL execution errors.
 * @returns Fully provisioned, deeply frozen `LibSqlSession` handle.
 *
 * @example
 * ```typescript
 * // File-backed session
 * const session = await provisionLibSqlSession({
 *   cipherId: "isaiah-scroll-44",
 *   baseDir: "./data/ciphers",
 * });
 * console.log(session.cipherId); // "isaiah-scroll-44"
 * console.log(session.dbPath); // "./data/ciphers/cipher-isaiah-scroll-44.db"
 * console.log(session.isInMemory); // false
 *
 * // Query immediately
 * const result = await session.client.execute("SELECT count(*) as count FROM transformation_events");
 * console.log(result.rows[0]?.count); // 0
 *
 * await session.close();
 * ```
 */
export const provisionLibSqlSession: ProvisionLibSqlSessionFn = async (
  options: SessionProvisionOptions
): Promise<LibSqlSession> => {
  if (!options || typeof options.cipherId !== "string" || options.cipherId.trim().length === 0) {
    throw new SessionProvisionError({
      cipherId: options?.cipherId ?? "unknown",
      message: "Invalid session options: cipherId must be a non-empty string",
    });
  }

  const cipherId = options.cipherId.trim();
  const inMemory = Boolean(options.inMemory);

  try {
    let dbPath: string;
    let url: string;

    if (inMemory) {
      dbPath = ":memory:";
      url = ":memory:";
    } else {
      const baseDir = options.baseDir !== undefined && options.baseDir.trim().length > 0
        ? options.baseDir.trim()
        : "./data/ciphers";
      const normalizedBase = baseDir.replace(/\/+$/, "");
      dbPath = `${normalizedBase}/cipher-${cipherId}.db`;
      const dir = dirname(dbPath);

      await mkdir(dir, { recursive: true });
      url = `file:${dbPath}`;
    }

    const client: Client = createClient({ url });

    try {
      await client.executeMultiple(SQLITE_MIGRATION_DDL);
      await client.executeMultiple(SQLITE_COMPATIBILITY_DDL);
    } catch (bootstrapErr) {
      client.close();
      throw bootstrapErr;
    }

    let isClosed = false;
    const close = async (): Promise<void> => {
      if (!isClosed) {
        isClosed = true;
        client.close();
      }
    };

    const session: LibSqlSession = Object.freeze({
      cipherId,
      dbPath,
      isInMemory: inMemory,
      client,
      close,
    });

    return session;
  } catch (err) {
    if (err instanceof SessionProvisionError) {
      throw err;
    }
    throw new SessionProvisionError({
      cipherId,
      message: `Failed to provision LibSQL session for cipher '${cipherId}': ${err instanceof Error ? err.message : String(err)}`,
      cause: err,
    });
  }
};
