/**
 * @file jastrow-ingestion.models.ts
 * @description The Axioms: Pure TypeScript domain models, interfaces, and algebraic types
 * for Jastrow Part 2 Ingestion and Second-Half Alphabet Population (Nun to Tav).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Metadata descriptor for an ancient Semitic Hebrew / Aramaic consonant in Ring Z/22Z.
 */
export interface HebrewConsonant {
  readonly symbol: string;
  readonly name: string;
  readonly ordinal: number; // 0..21
  readonly isSecondHalf: boolean; // ordinals 13..21 (Nun to Tav)
  readonly gematria: number;
}

/**
 * Definition sense element inside a raw Jastrow dictionary entry.
 */
export interface JastrowSense {
  readonly d?: string;
  readonly [key: string]: unknown;
}

/**
 * Content container inside a raw Jastrow JSON entry.
 */
export interface JastrowContent {
  readonly s?: readonly JastrowSense[];
  readonly [key: string]: unknown;
}

/**
 * Raw input entry structure deserialized from jastrow JSONL files.
 */
export interface JastrowRawEntry {
  readonly id?: string | number;
  readonly hw: string;
  readonly c?: JastrowContent;
  readonly [key: string]: unknown;
}

/**
 * Normalized and validated Jastrow entry populated with Ring Z/22Z mathematical properties.
 */
export interface JastrowParsedEntry {
  readonly id: string;
  readonly hw: string;
  readonly lemma: string;
  readonly definition: string;
  readonly gematria: number;
  readonly ringOrdinal: number;
  readonly isSecondHalf: boolean;
  readonly initialConsonant: string;
  readonly initialOrdinal: number;
}

/**
 * Options configuring the ingestion and filtering behavior of Jastrow entries.
 */
export interface JastrowOptions {
  readonly deduplicate?: boolean;
  readonly partitionSecondHalf?: boolean;
  readonly minGematria?: number;
  readonly maxGematria?: number;
}

/**
 * Result of partitioning Jastrow entries into Part 1 (Alef to Mem) and Part 2 (Nun to Tav).
 */
export interface JastrowPartitionResult {
  readonly part1FirstHalf: readonly JastrowParsedEntry[];
  readonly part2SecondHalf: readonly JastrowParsedEntry[];
  readonly unclassified: readonly JastrowParsedEntry[];
  readonly totalCount: number;
  readonly part1Count: number;
  readonly part2Count: number;
}

/**
 * Summary statistics and DevEx inspection methods for an ingestion run.
 */
export interface JastrowIngestionSummary {
  readonly totalProcessed: number;
  readonly part1Count: number;
  readonly part2Count: number;
  readonly letterDistribution: Readonly<Record<string, number>>;
  readonly moduloRingCounts: Readonly<Record<number, number>>;
  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Database record matching the SQLite entries table schema.
 */
export interface JastrowDbRow {
  readonly strong_number: string;
  readonly language: "aramaic" | "hebrew";
  readonly source: string;
  readonly period: string;
  readonly authors: string;
  readonly lemma: string;
  readonly lemma_normalized: string;
  readonly transliteration: string | null;
  readonly transliteration_normalized: string | null;
  readonly pronunciation: string | null;
  readonly part_of_speech: string | null;
  readonly definition: string;
  readonly kjv_translations: string | null;
  readonly root: string | null;
  readonly gematria_value: number | null;
}
