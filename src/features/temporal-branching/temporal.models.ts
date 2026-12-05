/**
 * @file temporal.models.ts
 * @description Axiomatic type definitions for the Temporal Branching subsystem.
 *
 * Models an immutable Directed Acyclic Graph (DAG) $G = (V, E)$ for hypothesis branching,
 * transformation event sourcing, and lineage tracking over Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Zero runtime code. Zero external dependencies.
 */

/**
 * Scope category of a recorded cipher transformation.
 */
export type TransformationScope = "matrix" | "phrase" | "word";

/**
 * Vertex $v \in V$ representing an immutable transformation event in the history DAG.
 */
export interface TransformationEventRecord {
  /** Unique UUID identifier of the event. */
  readonly id: string;
  /** Cipher artifact identifier. */
  readonly cipherId: string;
  /** Name of the branch containing this event. */
  readonly branchName: string;
  /** Parent event UUID in DAG lineage, or null for root event. */
  readonly parentEventId: string | null;
  /** Hash or unique state identifier of the resulting matrix state. */
  readonly stateId: string;
  /** Monotonically increasing sequence number ($d = \text{depth}$). */
  readonly sequenceNumber: number;
  /** Operational scope of the transformation. */
  readonly scopeType: TransformationScope;
  /** Canonical name of the cipher operation executed. */
  readonly transformationName: string;
  /** Snapshot of the 2D numerical matrix in Ring $\mathbb{Z}/22\mathbb{Z}$. */
  readonly matrixPayload: readonly (readonly number[])[];
  /** Arbitrary cryptographic parameters, keys, and metrics. */
  readonly metadata: Readonly<Record<string, unknown>>;
  /** Timestamp when the event was created. */
  readonly createdAt: Date;
}

/**
 * Persistent branch pointer entity in the DAG.
 */
export interface BranchRecord {
  /** Unique UUID identifier of the branch. */
  readonly id: string;
  /** Cipher artifact identifier. */
  readonly cipherId: string;
  /** Unique name of the branch within the cipher workspace. */
  readonly name: string;
  /** UUID of the active head event, or null if empty. */
  readonly headEventId: string | null;
  /** Timestamp when the branch was created. */
  readonly createdAt: Date;
}

/**
 * Public descriptor summarizing a branch and its lineage position.
 */
export interface BranchInfo {
  /** Unique branch name. */
  readonly name: string;
  /** Current terminal head event UUID, or null. */
  readonly headEventId: string | null;
  /** Originating root event UUID, or null. */
  readonly rootEventId: string | null;
  /** Total number of transformation events on this branch lineage. */
  readonly eventCount: number;
  /** Branch creation timestamp. */
  readonly createdAt: Date;
}

/**
 * Parameter payload for recording a new transformation event.
 */
export interface TransformationEventInput {
  /** State hash or unique identifier of the resulting matrix. */
  readonly stateId: string;
  /** Scope category: matrix, phrase, or word. */
  readonly scopeType: TransformationScope;
  /** Descriptive name of the applied cipher transform. */
  readonly transformationName: string;
  /** Numerical matrix snapshot in Ring $\mathbb{Z}/22\mathbb{Z}$. */
  readonly matrixPayload: readonly (readonly number[])[];
  /** Arbitrary cryptographic parameters, keys, and metrics. */
  readonly metadata: Readonly<Record<string, unknown>>;
}

/**
 * Constructor options for initializing the BranchingHistoryEngine.
 */
export interface BranchingHistoryEngineOptions {
  /** Identifier of the cipher artifact under analysis. */
  readonly cipherId: string;
  /** Initial branch name to create (defaults to "main"). */
  readonly initialBranch?: string;
}

/**
 * Options for provisioning an isolated LibSQL SQLite session.
 */
export interface SessionProvisionOptions {
  /** Cipher artifact identifier. */
  readonly cipherId: string;
  /** Optional base filesystem directory for SQLite files. */
  readonly baseDir?: string;
  /** If true, creates an ephemeral in-memory database `:memory:`. */
  readonly inMemory?: boolean;
}

/**
 * Represents an active, isolated LibSQL database connection session.
 */
export interface LibSqlSession {
  /** Cipher artifact identifier. */
  readonly cipherId: string;
  /** Filesystem path or `:memory:` indicator. */
  readonly dbPath: string;
  /** Whether the database is in-memory. */
  readonly isInMemory: boolean;
  /** Underlying LibSQL client connection. */
  readonly client: unknown;
  /** Gracefully closes the database connection. */
  close(): Promise<void>;
}
