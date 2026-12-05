/**
 * @file fractal-history-repo.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-history-repo
 * @description
 * Strict TypeScript type definitions and contracts for the SQLite Fractal Run & Branch
 * History Repository Quad, operating at Step 38o of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Relational Architecture & Complexity:
 * Defines the 3-tier relational schema contracts:
 * 1. `fractal_run`: Master search execution records, target convergence keys, and metrics.
 * 2. `fractal_branch_node`: Directed Acyclic Graph (DAG) branch nodes with Cantor ternary
 *    addresses, parent pointers, matrix hashes, and sterile memoization status.
 * 3. `fractal_word_sequence`: Discovered Hebrew lexical sequences along geodesic rays.
 *
 * Query Complexity:
 * - Lineage traversal: $O(\text{depth})$ via recursive Common Table Expression (CTE).
 * - Sterile memoization lookup: $O(1)$ via index on `matrixHash`.
 */

import type { Client } from "@libsql/client";

/**
 * Master execution record for a goal-directed fractal convergence run.
 */
export interface FractalRunRecord {
  /** Unique UUID identifier of the fractal run. */
  readonly id: string;
  /** Target Hebrew key words being sought in sequence (e.g. `["ברא", "שית"]`). */
  readonly targetKeys: readonly string[];
  /** Search termination status: actively running, converged on target keys, or exhausted. */
  readonly status: "running" | "converged" | "exhausted";
  /** Maximum recursion depth configured for fractal branch expansion. */
  readonly maxDepthConfigured: number;
  /** UUID of the branch node where target sequence converged, if successful. */
  readonly winningNodeId?: string;
  /** Total count of branch nodes evaluated throughout this run. */
  readonly totalNodesEvaluated: number;
  /** Total count of Hebrew words cataloged across all discovered rays. */
  readonly totalWordsCataloged: number;
  /** Total execution wall-clock time in milliseconds. */
  readonly executionTimeMs?: number;
  /** ISO-8601 creation timestamp. */
  readonly createdAt: string;
}

/**
 * Directed Acyclic Graph (DAG) branch node recording an IFS expansion state.
 */
export interface BranchNodeRecord {
  /** Unique UUID identifier of this branch node. */
  readonly id: string;
  /** Foreign key UUID referencing the parent `fractal_run`. */
  readonly runId: string;
  /** Self-referential UUID pointing to the parent branch node in the DAG, or undefined for root. */
  readonly parentNodeId?: string;
  /** Expansion depth level of this branch ($d \in [0..\text{maxDepth}]$). */
  readonly depth: number;
  /** Cantor ternary address coordinate string (e.g. `"0"`, `"01"`, `"012"`). */
  readonly cantorAddress: string;
  /** Primary Hebrew seed word that generated this branch canvas. */
  readonly seedWord1: string;
  /** Secondary Hebrew seed word (for dual-word tensor expansions), if applicable. */
  readonly seedWord2?: string;
  /** Lurianic Tetragrammaton avatar expansion (e.g. `"SAG"`, `"AV"`, `"MAH"`, `"BAN"`). */
  readonly seedAvatar: string;
  /** Permutation index of the seed triad ($p \in [0..5]$). */
  readonly seedPermutationIndex: number;
  /** Deterministic SHA-256 or structural hash of the resulting matrix state. */
  readonly matrixHash: string;
  /** Whether this branch was determined to be void of valid words (sterile) for memoized pruning. */
  readonly isSterile: boolean;
  /** ISO-8601 creation timestamp. */
  readonly createdAt: string;
}

/**
 * Record of a single Hebrew word discovered along a continuous geodesic ray within a branch.
 */
export interface WordSequenceRecord {
  /** Unique UUID identifier of this word sequence entry. */
  readonly id: string;
  /** Foreign key UUID referencing the enclosing `fractal_branch_node`. */
  readonly nodeId: string;
  /** Deterministic ray identifier (e.g. `"horizontal-0"`, `"main-diagonal-0"`). */
  readonly rayId: string;
  /** 0-indexed position of this word within the linear phrase along the ray. */
  readonly stepIndex: number;
  /** Surface Hebrew word text discovered. */
  readonly wordHebrew: string;
  /** Canonical dictionary lemma. */
  readonly lemma: string;
  /** Strong's Hebrew Concordance number (e.g. `"H1254"`), if available. */
  readonly strongsNumber?: string;
  /** English lexical definition or gloss. */
  readonly definition?: string;
  /** Standard Hebrew gematria numerical value. */
  readonly gematria: number;
  /** Whether this word participates in a coherent multi-word phrase along the ray. */
  readonly isCoherentPhrase: boolean;
}

/**
 * Single genealogical step in a lineage trace from root seed to leaf node.
 */
export interface LineageStep {
  /** 0-indexed sequential generation step along the causal lineage path from root to leaf. */
  readonly generationStep: number;
  /** UUID of the branch node at this step. */
  readonly nodeId: string;
  /** Fractal recursion depth level at this step. */
  readonly depth: number;
  /** Cantor ternary address coordinate at this step. */
  readonly cantorAddress: string;
  /** Tetragrammaton avatar expansion active at this step. */
  readonly seedAvatar: string;
  /** Ordered collection of words discovered on the matrix canvas at this step. */
  readonly words: readonly WordSequenceRecord[];
}

/**
 * Parameters for creating a new fractal run record.
 */
export interface CreateRunParams {
  /** Target Hebrew keys sought in sequence. */
  readonly targetKeys: readonly string[];
  /** Maximum recursion depth configured. */
  readonly maxDepthConfigured: number;
  /** Optional explicit UUID (generated if omitted). */
  readonly id?: string;
  /** Initial status (defaults to `"running"`). */
  readonly status?: "running" | "converged" | "exhausted";
  /** Optional winning node ID if run converged immediately. */
  readonly winningNodeId?: string;
  /** Initial node count (defaults to 0). */
  readonly totalNodesEvaluated?: number;
  /** Initial word count (defaults to 0). */
  readonly totalWordsCataloged?: number;
  /** Wall-clock execution time in milliseconds. */
  readonly executionTimeMs?: number;
  /** Optional ISO timestamp (defaults to current time). */
  readonly createdAt?: string;
}

/**
 * Parameters for updating an existing fractal run record.
 */
export interface UpdateRunParams {
  /** Updated status. */
  readonly status?: "running" | "converged" | "exhausted";
  /** Winning node ID if converged. */
  readonly winningNodeId?: string;
  /** Updated count of evaluated branch nodes. */
  readonly totalNodesEvaluated?: number;
  /** Updated count of cataloged words. */
  readonly totalWordsCataloged?: number;
  /** Final execution time in milliseconds. */
  readonly executionTimeMs?: number;
}

/**
 * Parameters for inserting a new branch node into the DAG.
 */
export interface InsertBranchNodeParams {
  /** Foreign key referencing the parent `fractal_run`. */
  readonly runId: string;
  /** Optional UUID referencing the parent node in the DAG. */
  readonly parentNodeId?: string;
  /** Expansion depth level. */
  readonly depth: number;
  /** Cantor ternary address coordinate. */
  readonly cantorAddress: string;
  /** Primary Hebrew seed word. */
  readonly seedWord1: string;
  /** Secondary Hebrew seed word. */
  readonly seedWord2?: string;
  /** Tetragrammaton avatar expansion. */
  readonly seedAvatar: string;
  /** Permutation index of seed triad. */
  readonly seedPermutationIndex: number;
  /** Deterministic matrix state hash. */
  readonly matrixHash: string;
  /** Whether this branch is sterile. */
  readonly isSterile: boolean;
  /** Optional explicit UUID. */
  readonly id?: string;
  /** Optional ISO timestamp. */
  readonly createdAt?: string;
}

/**
 * Parameters for recording a discovered word sequence.
 */
export interface RecordWordSequenceParams {
  /** Foreign key referencing the enclosing branch node. */
  readonly nodeId: string;
  /** Ray identifier. */
  readonly rayId: string;
  /** 0-indexed position within the ray sequence. */
  readonly stepIndex: number;
  /** Surface Hebrew word text. */
  readonly wordHebrew: string;
  /** Dictionary lemma. */
  readonly lemma: string;
  /** Strong's Concordance number. */
  readonly strongsNumber?: string;
  /** English definition. */
  readonly definition?: string;
  /** Gematria numerical value. */
  readonly gematria: number;
  /** Coherence flag. */
  readonly isCoherentPhrase: boolean;
  /** Optional explicit UUID. */
  readonly id?: string;
}

/**
 * Configuration options for initializing the Fractal History Repository.
 */
export interface FractalHistoryRepositoryOptions {
  /**
   * SQLite database path or URI.
   * Use `":memory:"` for ephemeral in-memory storage (default).
   * Use filesystem paths (e.g. `"./data/fractal.db"`) for persistent storage.
   * @default ":memory:"
   */
  readonly dbPath?: string;

  /**
   * Pre-configured LibSQL SQLite client instance.
   * If provided, overrides `dbPath`.
   */
  readonly client?: Client;
}

/**
 * Formal service interface contract for the SQLite Fractal Run & Branch History Repository.
 */
export interface FractalHistoryRepoInterface {
  /**
   * Bootstraps the SQLite relational schema and indexes idempotently.
   */
  initialize(): Promise<void>;

  /**
   * Records the inception of a new fractal search run.
   */
  createRun(params: CreateRunParams): Promise<FractalRunRecord>;

  /**
   * Retrieves a run record by its unique ID, or null if not found.
   */
  getRun(id: string): Promise<FractalRunRecord | null>;

  /**
   * Retrieves a run record by its unique ID (alias).
   */
  getRunById(id: string): Promise<FractalRunRecord | null>;

  /**
   * Updates status and metrics for an existing run record.
   */
  updateRun(id: string, updates: UpdateRunParams): Promise<FractalRunRecord | null>;

  /**
   * Inserts an evaluated branch node into the DAG.
   */
  insertBranchNode(node: InsertBranchNodeParams): Promise<BranchNodeRecord>;

  /**
   * Retrieves a branch node by its unique ID, or null if not found.
   */
  getBranchNode(id: string): Promise<BranchNodeRecord | null>;

  /**
   * Retrieves all branch nodes associated with a specific run ID.
   */
  getBranchNodesByRunId(runId: string): Promise<readonly BranchNodeRecord[]>;

  /**
   * Inserts a batch of discovered Hebrew word sequences.
   */
  recordWordSequences(words: readonly RecordWordSequenceParams[]): Promise<void>;

  /**
   * Retrieves all word sequences discovered under a specific branch node.
   */
  getWordSequences(nodeId: string): Promise<readonly WordSequenceRecord[]>;

  /**
   * Executes a recursive Common Table Expression (CTE) query walking from a target leaf node
   * back up to the root ancestor, returning the complete chronological lineage.
   *
   * @param nodeId Unique identifier of the starting node (usually the winning leaf node).
   * @returns Chronologically ordered sequence of lineage steps from root to target leaf.
   */
  getLineageHistory(nodeId: string): Promise<readonly LineageStep[]>;

  /**
   * Checks whether a branch matching the given matrix state hash is known to be sterile ($O(1)$ pruning).
   *
   * @param matrixHash Deterministic state hash of the matrix.
   * @returns True if branch has been marked sterile, false otherwise.
   */
  isBranchSterile(matrixHash: string): Promise<boolean>;

  /**
   * Explicitly marks a branch state hash as sterile in the memoization registry.
   */
  markBranchSterile(matrixHash: string): Promise<void>;

  /**
   * Deletes a run record and cascades deletion to all associated branch nodes and word sequences.
   *
   * @param id Unique identifier of the run to delete.
   * @returns True if a record was deleted, false otherwise.
   */
  deleteRun(id: string): Promise<boolean>;

  /**
   * Closes the underlying database connection pool.
   */
  close(): Promise<void>;

  /**
   * Formats the repository descriptor for DevEx inspection.
   */
  toString(): string;

  /**
   * Serializes repository diagnostic metadata to JSON.
   */
  toJSON(): Record<string, unknown>;
}
