/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-history-repo
 * @description
 * Public exports for the SQLite Fractal Run & Branch History Repository Quad (Step 38o, Paradigm 8).
 */

export {
  FractalHistoryRepository,
  fractalHistoryRepo,
  FRACTAL_HISTORY_DDL,
} from "./fractal-history-repo.ts";

export type {
  FractalRunRecord,
  BranchNodeRecord,
  WordSequenceRecord,
  LineageStep,
  CreateRunParams,
  UpdateRunParams,
  InsertBranchNodeParams,
  RecordWordSequenceParams,
  FractalHistoryRepositoryOptions,
  FractalHistoryRepoInterface,
} from "./fractal-history-repo.types.ts";
