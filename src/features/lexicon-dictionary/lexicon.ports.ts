/**
 * @file lexicon.ports.ts
 * @description The Dependency Propositions: Formal interfaces defining contracts for external
 * database clients and storage repositories for Unified Semitic Lexicon data.
 *
 * Rules: Zero runtime code. Zero external dependencies. Zero `: any` types.
 */

import type { Database } from "bun:sqlite";
import type {
  SemiticConsonantalEntry,
  SemiticQueryFilter,
} from "./lexicon.models.ts";

/**
 * Port contract representing the underlying SQLite database connection instance.
 */
export type DatabaseClientPort = Database;

/**
 * Port contract for unified Semitic lexicon storage and query retrieval.
 */
export interface SemiticLexiconRepoPort {
  /** Provisions tables, indexes, and views for the unified Semitic schema. */
  initializeSchema(): void;

  /** Persists a single Semitic consonantal entry. */
  insertEntry(entry: SemiticConsonantalEntry): void;

  /** Persists an immutable batch of Semitic consonantal entries within a transaction. */
  insertBatch(entries: readonly SemiticConsonantalEntry[]): number;

  /** Looks up exact lemma matches in both Hebrew and Aramaic corpora. */
  findExact(lemma: string): readonly SemiticConsonantalEntry[];

  /** Executes unified Semitic queries enforcing `language IN ('hebrew', 'aramaic')`. */
  querySemitic(filter: SemiticQueryFilter): readonly SemiticConsonantalEntry[];

  /** Returns the total count of Semitic entries matching filter criteria. */
  countSemitic(filter?: SemiticQueryFilter): number;
}
