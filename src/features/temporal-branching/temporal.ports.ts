/**
 * @file temporal.ports.ts
 * @description Dependency port contracts for the Temporal Branching subsystem.
 *
 * Formal interfaces defining storage and database requirements for the history DAG.
 * Zero runtime code.
 */

import type {
  TransformationEventRecord,
  BranchRecord,
  LibSqlSession,
  SessionProvisionOptions,
} from "./temporal.models.ts";

/**
 * Port contract for persisting and retrieving events and branch pointers.
 */
export interface TemporalHistoryRepoPort {
  /** Saves a newly recorded transformation event. */
  saveEvent(event: TransformationEventRecord): Promise<void>;

  /** Retrieves an event by its unique ID. */
  findEventById(id: string): Promise<TransformationEventRecord | null>;

  /** Retrieves the head event of a branch. */
  findHeadEvent(cipherId: string, branchName: string): Promise<TransformationEventRecord | null>;

  /** Saves or updates a branch record pointer. */
  saveBranch(branch: BranchRecord): Promise<void>;

  /** Retrieves all branches for a cipher artifact. */
  listBranches(cipherId: string): Promise<readonly BranchRecord[]>;
}

/**
 * Port contract for database session allocation.
 */
export interface LibSqlSessionPort {
  /** Allocates and bootstraps an isolated database session. */
  provisionSession(options: SessionProvisionOptions): Promise<LibSqlSession>;
}
