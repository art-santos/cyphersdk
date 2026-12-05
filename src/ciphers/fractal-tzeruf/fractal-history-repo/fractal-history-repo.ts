/**
 * @file fractal-history-repo.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-history-repo
 * @description
 * Constructive proof and deterministic implementation of the SQLite Fractal Run & Branch
 * History Repository Quad (Step 38o, Paradigm 8).
 *
 * Mathematical & Relational Architecture:
 * Implements a 3-tier normalized relational schema over SQLite for goal-directed fractal searches:
 * 1. `fractal_run`: Master run records tracking target Hebrew keys, depth, and convergence status.
 * 2. `fractal_branch_node`: Directed Acyclic Graph (DAG) branch nodes with Cantor ternary
 *    addresses, parent pointers, matrix hashes, and sterile memoization status.
 * 3. `fractal_word_sequence`: Discovered Hebrew lexical sequences along geodesic rays.
 *
 * Lineage Traversal:
 * Uses a recursive Common Table Expression (CTE) query to walk from any target leaf node
 * up to the root ancestor, ordering results chronologically in $O(\text{depth})$ time.
 *
 * Memoization:
 * Prunes sterile branches in $O(1)$ constant time by querying indexed matrix hashes.
 */

import { createClient, type Client } from "@libsql/client";
import type {
  BranchNodeRecord,
  CreateRunParams,
  FractalHistoryRepoInterface,
  FractalHistoryRepositoryOptions,
  FractalRunRecord,
  InsertBranchNodeParams,
  LineageStep,
  RecordWordSequenceParams,
  UpdateRunParams,
  WordSequenceRecord,
} from "./fractal-history-repo.types.ts";

/**
 * SQLite DDL schema establishing the 3-tier fractal relational model, sterile memoization table, and indexes.
 */
export const FRACTAL_HISTORY_DDL: string = `
CREATE TABLE IF NOT EXISTS fractal_run (
  id TEXT PRIMARY KEY,
  targetKeys TEXT NOT NULL,
  status TEXT NOT NULL,
  maxDepthConfigured INTEGER NOT NULL,
  winningNodeId TEXT,
  totalNodesEvaluated INTEGER NOT NULL DEFAULT 0,
  totalWordsCataloged INTEGER NOT NULL DEFAULT 0,
  executionTimeMs REAL,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fractal_branch_node (
  id TEXT PRIMARY KEY,
  runId TEXT NOT NULL,
  parentNodeId TEXT,
  depth INTEGER NOT NULL,
  cantorAddress TEXT NOT NULL,
  seedWord1 TEXT NOT NULL,
  seedWord2 TEXT,
  seedAvatar TEXT NOT NULL,
  seedPermutationIndex INTEGER NOT NULL,
  matrixHash TEXT NOT NULL,
  isSterile INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (runId) REFERENCES fractal_run(id) ON DELETE CASCADE,
  FOREIGN KEY (parentNodeId) REFERENCES fractal_branch_node(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS fractal_word_sequence (
  id TEXT PRIMARY KEY,
  nodeId TEXT NOT NULL,
  rayId TEXT NOT NULL,
  stepIndex INTEGER NOT NULL,
  wordHebrew TEXT NOT NULL,
  lemma TEXT NOT NULL,
  strongsNumber TEXT,
  definition TEXT,
  gematria INTEGER NOT NULL,
  isCoherentPhrase INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (nodeId) REFERENCES fractal_branch_node(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fractal_sterile_memo (
  matrixHash TEXT PRIMARY KEY,
  createdAt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_branch_node_run_id ON fractal_branch_node(runId);
CREATE INDEX IF NOT EXISTS idx_branch_node_parent ON fractal_branch_node(parentNodeId);
CREATE INDEX IF NOT EXISTS idx_branch_node_matrix_hash ON fractal_branch_node(matrixHash);
CREATE INDEX IF NOT EXISTS idx_word_seq_node_id ON fractal_word_sequence(nodeId);
CREATE INDEX IF NOT EXISTS idx_sterile_memo_hash ON fractal_sterile_memo(matrixHash);
`.trim();

/**
 * Deserializes a raw SQLite row into an immutable, frozen FractalRunRecord.
 */
function parseRunRow(row: Record<string, unknown>): FractalRunRecord {
  let targetKeys: readonly string[];
  try {
    const parsed: unknown = JSON.parse(String(row["targetKeys"]));
    targetKeys = Object.freeze(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    targetKeys = Object.freeze([]);
  }

  const winningVal = row["winningNodeId"];
  const execTimeVal = row["executionTimeMs"];
  const statusStr = String(row["status"]);
  const status: "running" | "converged" | "exhausted" =
    statusStr === "converged" || statusStr === "exhausted" ? statusStr : "running";

  const record: FractalRunRecord = {
    id: String(row["id"]),
    targetKeys,
    status,
    maxDepthConfigured: Number(row["maxDepthConfigured"]),
    winningNodeId: typeof winningVal === "string" && winningVal.length > 0 ? winningVal : undefined,
    totalNodesEvaluated: Number(row["totalNodesEvaluated"] ?? 0),
    totalWordsCataloged: Number(row["totalWordsCataloged"] ?? 0),
    executionTimeMs: execTimeVal !== null && execTimeVal !== undefined ? Number(execTimeVal) : undefined,
    createdAt: String(row["createdAt"]),
  };
  return Object.freeze(record);
}

/**
 * Deserializes a raw SQLite row into an immutable, frozen BranchNodeRecord.
 */
function parseBranchNodeRow(row: Record<string, unknown>): BranchNodeRecord {
  const parentVal = row["parentNodeId"];
  const seed2Val = row["seedWord2"];
  const record: BranchNodeRecord = {
    id: String(row["id"]),
    runId: String(row["runId"]),
    parentNodeId: typeof parentVal === "string" && parentVal.length > 0 ? parentVal : undefined,
    depth: Number(row["depth"]),
    cantorAddress: String(row["cantorAddress"]),
    seedWord1: String(row["seedWord1"]),
    seedWord2: typeof seed2Val === "string" && seed2Val.length > 0 ? seed2Val : undefined,
    seedAvatar: String(row["seedAvatar"]),
    seedPermutationIndex: Number(row["seedPermutationIndex"]),
    matrixHash: String(row["matrixHash"]),
    isSterile: Number(row["isSterile"]) === 1,
    createdAt: String(row["createdAt"]),
  };
  return Object.freeze(record);
}

/**
 * Deserializes a raw SQLite row into an immutable, frozen WordSequenceRecord.
 */
function parseWordSequenceRow(row: Record<string, unknown>): WordSequenceRecord {
  const strongsVal = row["strongsNumber"];
  const defVal = row["definition"];
  const record: WordSequenceRecord = {
    id: String(row["id"]),
    nodeId: String(row["nodeId"]),
    rayId: String(row["rayId"]),
    stepIndex: Number(row["stepIndex"]),
    wordHebrew: String(row["wordHebrew"]),
    lemma: String(row["lemma"]),
    strongsNumber: typeof strongsVal === "string" && strongsVal.length > 0 ? strongsVal : undefined,
    definition: typeof defVal === "string" && defVal.length > 0 ? defVal : undefined,
    gematria: Number(row["gematria"]),
    isCoherentPhrase: Number(row["isCoherentPhrase"]) === 1,
  };
  return Object.freeze(record);
}

/**
 * SQLite Fractal Run & Branch History Repository.
 * Provides isolated local relational persistence for fractal runs, DAG branch nodes, and discovered word sequences.
 *
 * Complexity:
 * - Lineage traversal: $O(\text{depth})$ via recursive Common Table Expression (CTE).
 * - Sterile memoization lookup: $O(1)$ via index on `matrixHash`.
 *
 * @example
 * ```typescript
 * import { FractalHistoryRepository } from "@geometry/matrix-sdk";
 *
 * const repo = new FractalHistoryRepository({ dbPath: ":memory:" });
 * await repo.initialize();
 *
 * const run = await repo.createRun({
 *   targetKeys: ["ברא", "שית"],
 *   maxDepthConfigured: 3,
 * });
 *
 * const isDead = await repo.isBranchSterile(matrixHash);
 * await repo.close();
 * ```
 */
export class FractalHistoryRepository implements FractalHistoryRepoInterface {
  private readonly client: Client;
  private readonly ownsClient: boolean;
  private readonly dbPath: string;
  private isInitialized = false;
  private isClosed = false;

  constructor(options: FractalHistoryRepositoryOptions = {}) {
    this.dbPath = options.dbPath ?? ":memory:";
    if (options.client) {
      this.client = options.client;
      this.ownsClient = false;
    } else {
      const url = this.dbPath === ":memory:" || this.dbPath.startsWith("file:")
        ? this.dbPath
        : `file:${this.dbPath}`;
      this.client = createClient({ url });
      this.ownsClient = true;
    }
  }

  /**
   * Whether the repository connection pool is actively open.
   */
  get isOpen(): boolean {
    return !this.isClosed;
  }

  /**
   * Ensures the relational schema has been bootstrapped prior to queries.
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  /**
   * Bootstraps the SQLite relational schema and activates foreign key constraints.
   */
  async initialize(): Promise<void> {
    if (this.isClosed) {
      throw new Error("Cannot initialize closed FractalHistoryRepository");
    }
    await this.client.execute("PRAGMA foreign_keys = ON;");
    await this.client.executeMultiple(FRACTAL_HISTORY_DDL);
    this.isInitialized = true;
  }

  /**
   * Records the inception of a new fractal search run.
   */
  async createRun(params: CreateRunParams): Promise<FractalRunRecord> {
    await this.ensureInitialized();
    const id = params.id ?? crypto.randomUUID();
    const createdAt = params.createdAt ?? new Date().toISOString();
    const status = params.status ?? "running";
    const totalNodesEvaluated = params.totalNodesEvaluated ?? 0;
    const totalWordsCataloged = params.totalWordsCataloged ?? 0;
    const executionTimeMs = params.executionTimeMs ?? null;
    const winningNodeId = params.winningNodeId ?? null;
    const serializedTargetKeys = JSON.stringify(params.targetKeys);

    await this.client.execute({
      sql: `INSERT INTO fractal_run (
        id, targetKeys, status, maxDepthConfigured, winningNodeId, totalNodesEvaluated, totalWordsCataloged, executionTimeMs, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      args: [
        id,
        serializedTargetKeys,
        status,
        params.maxDepthConfigured,
        winningNodeId,
        totalNodesEvaluated,
        totalWordsCataloged,
        executionTimeMs,
        createdAt,
      ],
    });

    const run: FractalRunRecord = {
      id,
      targetKeys: Object.freeze([...params.targetKeys]),
      status,
      maxDepthConfigured: params.maxDepthConfigured,
      winningNodeId: winningNodeId !== null ? winningNodeId : undefined,
      totalNodesEvaluated,
      totalWordsCataloged,
      executionTimeMs: executionTimeMs !== null ? executionTimeMs : undefined,
      createdAt,
    };
    return Object.freeze(run);
  }

  /**
   * Retrieves a run record by its unique ID.
   */
  async getRun(id: string): Promise<FractalRunRecord | null> {
    await this.ensureInitialized();
    const res = await this.client.execute({
      sql: `SELECT * FROM fractal_run WHERE id = ?;`,
      args: [id],
    });
    if (res.rows.length === 0 || !res.rows[0]) {
      return null;
    }
    return parseRunRow(res.rows[0] as Record<string, unknown>);
  }

  /**
   * Retrieves a run record by its unique ID (alias for getRun).
   */
  async getRunById(id: string): Promise<FractalRunRecord | null> {
    return this.getRun(id);
  }

  /**
   * Updates status and metrics for an existing run record.
   */
  async updateRun(id: string, updates: UpdateRunParams): Promise<FractalRunRecord | null> {
    await this.ensureInitialized();
    const existing = await this.getRun(id);
    if (!existing) {
      return null;
    }

    const status = updates.status ?? existing.status;
    const winningNodeId = updates.winningNodeId !== undefined ? updates.winningNodeId : (existing.winningNodeId ?? null);
    const totalNodesEvaluated = updates.totalNodesEvaluated ?? existing.totalNodesEvaluated;
    const totalWordsCataloged = updates.totalWordsCataloged ?? existing.totalWordsCataloged;
    const executionTimeMs = updates.executionTimeMs !== undefined ? updates.executionTimeMs : (existing.executionTimeMs ?? null);

    await this.client.execute({
      sql: `UPDATE fractal_run SET
        status = ?,
        winningNodeId = ?,
        totalNodesEvaluated = ?,
        totalWordsCataloged = ?,
        executionTimeMs = ?
      WHERE id = ?;`,
      args: [status, winningNodeId, totalNodesEvaluated, totalWordsCataloged, executionTimeMs, id],
    });

    return this.getRun(id);
  }

  /**
   * Inserts an evaluated branch node into the DAG.
   */
  async insertBranchNode(node: InsertBranchNodeParams): Promise<BranchNodeRecord> {
    await this.ensureInitialized();
    await this.client.execute("PRAGMA foreign_keys = ON;");
    const id = node.id ?? crypto.randomUUID();
    const createdAt = node.createdAt ?? new Date().toISOString();
    const parentNodeId = node.parentNodeId ?? null;
    const seedWord2 = node.seedWord2 ?? null;
    const isSterileInt = node.isSterile ? 1 : 0;

    await this.client.execute({
      sql: `INSERT INTO fractal_branch_node (
        id, runId, parentNodeId, depth, cantorAddress, seedWord1, seedWord2,
        seedAvatar, seedPermutationIndex, matrixHash, isSterile, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      args: [
        id,
        node.runId,
        parentNodeId,
        node.depth,
        node.cantorAddress,
        node.seedWord1,
        seedWord2,
        node.seedAvatar,
        node.seedPermutationIndex,
        node.matrixHash,
        isSterileInt,
        createdAt,
      ],
    });

    if (node.isSterile) {
      await this.client.execute({
        sql: `INSERT OR IGNORE INTO fractal_sterile_memo (matrixHash, createdAt) VALUES (?, ?);`,
        args: [node.matrixHash, createdAt],
      });
    }

    const record: BranchNodeRecord = {
      id,
      runId: node.runId,
      parentNodeId: parentNodeId !== null ? parentNodeId : undefined,
      depth: node.depth,
      cantorAddress: node.cantorAddress,
      seedWord1: node.seedWord1,
      seedWord2: seedWord2 !== null ? seedWord2 : undefined,
      seedAvatar: node.seedAvatar,
      seedPermutationIndex: node.seedPermutationIndex,
      matrixHash: node.matrixHash,
      isSterile: node.isSterile,
      createdAt,
    };
    return Object.freeze(record);
  }

  /**
   * Retrieves a branch node by its unique ID.
   */
  async getBranchNode(id: string): Promise<BranchNodeRecord | null> {
    await this.ensureInitialized();
    const res = await this.client.execute({
      sql: `SELECT * FROM fractal_branch_node WHERE id = ?;`,
      args: [id],
    });
    if (res.rows.length === 0 || !res.rows[0]) {
      return null;
    }
    return parseBranchNodeRow(res.rows[0] as Record<string, unknown>);
  }

  /**
   * Retrieves all branch nodes associated with a specific run ID.
   */
  async getBranchNodesByRunId(runId: string): Promise<readonly BranchNodeRecord[]> {
    await this.ensureInitialized();
    const res = await this.client.execute({
      sql: `SELECT * FROM fractal_branch_node WHERE runId = ? ORDER BY depth ASC, createdAt ASC;`,
      args: [runId],
    });
    return Object.freeze(
      res.rows.map((r) => parseBranchNodeRow(r as Record<string, unknown>))
    );
  }

  /**
   * Inserts a batch of discovered Hebrew word sequences.
   */
  async recordWordSequences(words: readonly RecordWordSequenceParams[]): Promise<void> {
    if (words.length === 0) {
      return;
    }
    await this.ensureInitialized();
    await this.client.execute("PRAGMA foreign_keys = ON;");

    for (const word of words) {
      const id = word.id ?? crypto.randomUUID();
      await this.client.execute({
        sql: `INSERT INTO fractal_word_sequence (
          id, nodeId, rayId, stepIndex, wordHebrew, lemma, strongsNumber, definition, gematria, isCoherentPhrase
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        args: [
          id,
          word.nodeId,
          word.rayId,
          word.stepIndex,
          word.wordHebrew,
          word.lemma,
          word.strongsNumber ?? null,
          word.definition ?? null,
          word.gematria,
          word.isCoherentPhrase ? 1 : 0,
        ],
      });
    }
  }

  /**
   * Retrieves all word sequences discovered under a specific branch node.
   */
  async getWordSequences(nodeId: string): Promise<readonly WordSequenceRecord[]> {
    await this.ensureInitialized();
    const res = await this.client.execute({
      sql: `SELECT * FROM fractal_word_sequence WHERE nodeId = ? ORDER BY stepIndex ASC;`,
      args: [nodeId],
    });
    return Object.freeze(
      res.rows.map((r) => parseWordSequenceRow(r as Record<string, unknown>))
    );
  }

  /**
   * Executes a recursive Common Table Expression (CTE) query walking from a target leaf node
   * back up to the root ancestor, returning the complete chronological lineage.
   *
   * @param nodeId Unique identifier of the starting node (usually the winning leaf node).
   * @returns Chronologically ordered sequence of lineage steps from root to target leaf.
   */
  async getLineageHistory(nodeId: string): Promise<readonly LineageStep[]> {
    await this.ensureInitialized();
    const cteRes = await this.client.execute({
      sql: `
        WITH RECURSIVE lineage(
          id, runId, parentNodeId, depth, cantorAddress, seedWord1, seedWord2,
          seedAvatar, seedPermutationIndex, matrixHash, isSterile, createdAt
        ) AS (
          SELECT
            id, runId, parentNodeId, depth, cantorAddress, seedWord1, seedWord2,
            seedAvatar, seedPermutationIndex, matrixHash, isSterile, createdAt
          FROM fractal_branch_node
          WHERE id = ?
          UNION ALL
          SELECT
            p.id, p.runId, p.parentNodeId, p.depth, p.cantorAddress, p.seedWord1, p.seedWord2,
            p.seedAvatar, p.seedPermutationIndex, p.matrixHash, p.isSterile, p.createdAt
          FROM fractal_branch_node p
          INNER JOIN lineage l ON p.id = l.parentNodeId
        )
        SELECT * FROM lineage ORDER BY depth ASC;
      `,
      args: [nodeId],
    });

    if (cteRes.rows.length === 0) {
      return Object.freeze([]);
    }

    const steps: LineageStep[] = [];
    for (let idx = 0; idx < cteRes.rows.length; idx++) {
      const row = cteRes.rows[idx] as Record<string, unknown>;
      const currentNodeId = String(row["id"]);
      const words = await this.getWordSequences(currentNodeId);

      const step: LineageStep = {
        generationStep: idx,
        nodeId: currentNodeId,
        depth: Number(row["depth"]),
        cantorAddress: String(row["cantorAddress"]),
        seedAvatar: String(row["seedAvatar"]),
        words,
      };
      steps.push(Object.freeze(step));
    }

    return Object.freeze(steps);
  }

  /**
   * Checks whether a branch matching the given matrix state hash is known to be sterile ($O(1)$ pruning).
   *
   * @param matrixHash Deterministic state hash of the matrix.
   * @returns True if branch has been marked sterile, false otherwise.
   */
  async isBranchSterile(matrixHash: string): Promise<boolean> {
    await this.ensureInitialized();
    const res = await this.client.execute({
      sql: `
        SELECT 1 FROM fractal_sterile_memo WHERE matrixHash = ?
        UNION
        SELECT 1 FROM fractal_branch_node WHERE matrixHash = ? AND isSterile = 1
        LIMIT 1;
      `,
      args: [matrixHash, matrixHash],
    });
    return res.rows.length > 0;
  }

  /**
   * Explicitly marks a branch state hash as sterile in the memoization registry.
   */
  async markBranchSterile(matrixHash: string): Promise<void> {
    await this.ensureInitialized();
    const now = new Date().toISOString();
    await this.client.execute({
      sql: `INSERT OR IGNORE INTO fractal_sterile_memo (matrixHash, createdAt) VALUES (?, ?);`,
      args: [matrixHash, now],
    });
    await this.client.execute({
      sql: `UPDATE fractal_branch_node SET isSterile = 1 WHERE matrixHash = ?;`,
      args: [matrixHash],
    });
  }

  /**
   * Deletes a run record and cascades deletion to all associated branch nodes and word sequences.
   *
   * @param id Unique identifier of the run to delete.
   * @returns True if a record was deleted, false otherwise.
   */
  async deleteRun(id: string): Promise<boolean> {
    await this.ensureInitialized();
    await this.client.execute("PRAGMA foreign_keys = ON;");
    const res = await this.client.execute({
      sql: `DELETE FROM fractal_run WHERE id = ?;`,
      args: [id],
    });
    return res.rowsAffected > 0;
  }

  /**
   * Closes the underlying database connection pool.
   */
  async close(): Promise<void> {
    if (!this.isClosed) {
      this.isClosed = true;
      if (this.ownsClient) {
        this.client.close();
      }
    }
  }

  /**
   * Formats the repository descriptor for DevEx inspection.
   */
  toString(): string {
    return `FractalHistoryRepository(dbPath=${this.dbPath}, isOpen=${this.isOpen})`;
  }

  /**
   * Serializes repository diagnostic metadata to JSON.
   */
  toJSON(): Record<string, unknown> {
    return {
      dbPath: this.dbPath,
      isOpen: this.isOpen,
    };
  }
}

/**
 * Functional factory instantiating a new FractalHistoryRepository.
 *
 * @param options Optional configuration parameters.
 * @returns Initialized FractalHistoryRepository instance.
 */
export function fractalHistoryRepo(
  options?: FractalHistoryRepositoryOptions
): FractalHistoryRepository {
  return new FractalHistoryRepository(options);
}
