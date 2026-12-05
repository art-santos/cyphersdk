/**
 * @file lexicon.repo.ts
 * @description The Storage Infrastructure Proof: SQLite repository implementation
 * for Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic')).
 *
 * Implements pure database adapter functions satisfying SemiticLexiconRepoPort.
 * Repositories explicitly take the DB client as a parameter (zero global mutable state).
 */

import type { SQLQueryBindings } from "bun:sqlite";
import type { DatabaseClientPort, SemiticLexiconRepoPort } from "./lexicon.ports.ts";
import type {
  RawDbEntryRow,
  SemiticConsonantalEntry,
  SemiticLanguage,
  SemiticQueryFilter,
} from "./lexicon.models.ts";
import {
  buildUnifiedSemiticQuery,
  getUnifiedSemiticSchemaDDL,
} from "./lexicon.service.ts";

/**
 * Transforms a raw SQLite database row into an immutable SemiticConsonantalEntry model.
 *
 * @param row Raw database row from `entries` table.
 * @returns Strongly typed SemiticConsonantalEntry.
 */
function mapRowToEntry(row: RawDbEntryRow): SemiticConsonantalEntry {
  return {
    id: row.id,
    strongNumber: row.strong_number,
    language: row.language as SemiticLanguage,
    source: row.source,
    period: row.period,
    authors: row.authors,
    lemma: row.lemma,
    lemmaNormalized: row.lemma_normalized,
    transliteration: row.transliteration,
    transliterationNormalized: row.transliteration_normalized,
    pronunciation: row.pronunciation,
    partOfSpeech: row.part_of_speech,
    definition: row.definition,
    kjvTranslations: row.kjv_translations,
    root: row.root,
    gematriaValue: row.gematria_value,
    ringOrdinal: row.ring_ordinal ?? null,
    consonantCount: row.consonant_count ?? undefined,
  };
}

/**
 * Instantiates a concrete SQLite Semitic lexicon repository satisfying SemiticLexiconRepoPort.
 *
 * @param db Explicit database client instance.
 * @returns Initialized SemiticLexiconRepoPort implementation.
 *
 * @example
 * ```typescript
 * import { Database } from "bun:sqlite";
 * import { createSemiticLexiconRepo } from "./lexicon.repo.ts";
 *
 * const db = new Database(":memory:");
 * const repo = createSemiticLexiconRepo(db);
 * repo.initializeSchema();
 * ```
 */
export function createSemiticLexiconRepo(db: DatabaseClientPort): SemiticLexiconRepoPort {
  const insertSql = `
    INSERT INTO entries (
      id, strong_number, language, source, period, authors,
      lemma, lemma_normalized, transliteration, transliteration_normalized,
      pronunciation, part_of_speech, definition, kjv_translations,
      root, gematria_value, ring_ordinal, consonant_count
    ) VALUES (
      $id, $strong_number, $language, $source, $period, $authors,
      $lemma, $lemma_normalized, $transliteration, $transliteration_normalized,
      $pronunciation, $part_of_speech, $definition, $kjv_translations,
      $root, $gematria_value, $ring_ordinal, $consonant_count
    )
  `;

  return {
    /**
     * Provisions the required tables, indexes, and unified view.
     */
    initializeSchema(): void {
      const ddl = getUnifiedSemiticSchemaDDL();
      for (const tableSql of ddl.tables) {
        db.run(tableSql);
      }
      for (const indexSql of ddl.indexes) {
        db.run(indexSql);
      }
      db.run(ddl.view);
    },

    /**
     * Persists a single Semitic entry.
     */
    insertEntry(entry: SemiticConsonantalEntry): void {
      const stmt = db.prepare(insertSql);
      const params: Record<string, string | number | null> = {
        $id: typeof entry.id === "number" ? entry.id : Number(entry.id) || 0,
        $strong_number: entry.strongNumber ?? null,
        $language: entry.language,
        $source: entry.source,
        $period: entry.period ?? null,
        $authors: entry.authors ?? null,
        $lemma: entry.lemma,
        $lemma_normalized: entry.lemmaNormalized,
        $transliteration: entry.transliteration ?? null,
        $transliteration_normalized: entry.transliterationNormalized ?? null,
        $pronunciation: entry.pronunciation ?? null,
        $part_of_speech: entry.partOfSpeech ?? null,
        $definition: entry.definition,
        $kjv_translations: entry.kjvTranslations ?? null,
        $root: entry.root ?? null,
        $gematria_value: entry.gematriaValue ?? null,
        $ring_ordinal: entry.ringOrdinal ?? null,
        $consonant_count: entry.consonantCount ?? null,
      };
      stmt.run(params);
    },

    /**
     * Inserts an array of Semitic entries.
     */
    insertBatch(entries: readonly SemiticConsonantalEntry[]): number {
      let count = 0;
      for (const entry of entries) {
        this.insertEntry(entry);
        count++;
      }
      return count;
    },

    /**
     * Finds exact matches by normalized lemma across Hebrew and Aramaic.
     */
    findExact(lemma: string): readonly SemiticConsonantalEntry[] {
      const sql = `
        SELECT * FROM entries
        WHERE lemma_normalized = $lemma
          AND language IN ('hebrew', 'aramaic')
        ORDER BY id ASC
      `;
      const stmt = db.query<RawDbEntryRow, SQLQueryBindings>(sql);
      const rows = stmt.all({ $lemma: lemma });
      return rows.map(mapRowToEntry);
    },

    /**
     * Executes queries enforcing unified Semitic scope (`language IN ('hebrew', 'aramaic')`).
     */
    querySemitic(filter: SemiticQueryFilter): readonly SemiticConsonantalEntry[] {
      const { sql, params } = buildUnifiedSemiticQuery(filter);
      const stmt = db.query<RawDbEntryRow, SQLQueryBindings>(sql);
      const rows = stmt.all(params as Record<string, string | number | null>);
      return rows.map(mapRowToEntry);
    },

    /**
     * Counts the total number of matching Semitic entries.
     */
    countSemitic(filter: SemiticQueryFilter = {}): number {
      const { sql, params } = buildUnifiedSemiticQuery(filter);
      const countSql = `SELECT COUNT(*) as c FROM (${sql})`;
      const stmt = db.query<{ c: number }, SQLQueryBindings>(countSql);
      const row = stmt.get(params as Record<string, string | number | null>);
      return row?.c ?? 0;
    },
  };
}
