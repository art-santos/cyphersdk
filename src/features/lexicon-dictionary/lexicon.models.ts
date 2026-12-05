/**
 * @file lexicon.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic')).
 *
 * Rules:
 * - Zero runtime code.
 * - Zero imports from runtime libraries.
 * - Zero external dependencies.
 * - Zero `: any` types.
 */

/**
 * Semitic languages that share the canonical 22-letter consonantal alphabet in Ring Z/22Z.
 */
export type SemiticLanguage = "hebrew" | "aramaic";

/**
 * Ancient language classifications supported in historical matrix lexicons.
 */
export type AncientLanguage = "hebrew" | "aramaic" | "greek" | "latin";

/**
 * Canonical sources for lexical entries.
 */
export type LexiconSource = "strongs" | "jastrow" | "middle-liddell" | "lewis";

/**
 * Metadata descriptor for an ancient Semitic consonant in Ring Z/22Z.
 */
export interface SemiticConsonant {
  /** Visual consonant symbol (e.g. 'א'). */
  readonly symbol: string;
  /** Transliterated name of the consonant (e.g. 'Alef'). */
  readonly name: string;
  /** Closed modular coordinate in [0, 21]. */
  readonly ordinal: number;
  /** Classical Gematria numerical value (1 to 400). */
  readonly gematria: number;
  /** Whether the letter is a final/sofit form. */
  readonly isSofit: boolean;
  /** Base consonant symbol if this is a final form, or final glyph if base. */
  readonly finalForm: string | null;
}

/**
 * Immutable Semitic consonantal dictionary entry matching the unified SQLite schema.
 */
export interface SemiticConsonantalEntry {
  /** Unique primary key identifier. */
  readonly id: number | string;
  /** Strong's Concordance identifier (e.g. 'H7965', 'H8001') or null. */
  readonly strongNumber?: string | null;
  /** Language identifier strictly bounded to Semitic tongues. */
  readonly language: SemiticLanguage;
  /** Source dictionary provenance (e.g. 'strongs', 'jastrow'). */
  readonly source: string;
  /** Historical era/period ('biblical', 'talmudic', etc.) or null. */
  readonly period?: string | null;
  /** Attributed authors or manuscript sources or null. */
  readonly authors?: string | null;
  /** Original unpointed or pointed lemma text. */
  readonly lemma: string;
  /** Normalized consonantal root without vowels or diacritics. */
  readonly lemmaNormalized: string;
  /** Latin script transliteration or null. */
  readonly transliteration?: string | null;
  /** Normalized Latin script transliteration or null. */
  readonly transliterationNormalized?: string | null;
  /** Phonetic pronunciation guide or null. */
  readonly pronunciation?: string | null;
  /** Morphological part of speech or null. */
  readonly partOfSpeech?: string | null;
  /** Primary English definition and gloss. */
  readonly definition: string;
  /** King James Version translation occurrences or null. */
  readonly kjvTranslations?: string | null;
  /** Triliteral or quadriliteral consonantal root or null. */
  readonly root?: string | null;
  /** Standard additive gematria value or null. */
  readonly gematriaValue?: number | null;
  /** Initial letter residue in Ring Z/22Z [0, 21] or null. */
  readonly ringOrdinal?: number | null;
  /** Total count of consonants in normalized lemma. */
  readonly consonantCount?: number;
}

/**
 * Query filter parameters for unified Semitic lexicon searches.
 */
export interface SemiticQueryFilter {
  /** Language filter: 'hebrew', 'aramaic', or 'all' (default: both). */
  readonly language?: SemiticLanguage | "all";
  /** Exact match on original lemma. */
  readonly exactLemma?: string;
  /** Exact match on normalized consonantal lemma. */
  readonly normalizedLemma?: string;
  /** Prefix consonant filter. */
  readonly startsWith?: string;
  /** Suffix consonant filter. */
  readonly endsWith?: string;
  /** Consonants that must appear in the lemma. */
  readonly contains?: string | readonly string[];
  /** Consonants that must NOT appear in the lemma. */
  readonly notContains?: string | readonly string[];
  /** Exact numerical gematria value. */
  readonly gematria?: number;
  /** Exact initial letter Ring Z/22Z residue in [0, 21]. */
  readonly ringOrdinal?: number;
  /** Maximum number of records to return. */
  readonly limit?: number;
  /** Pagination offset. */
  readonly offset?: number;
}

/**
 * Options configuring consonantal normalization.
 */
export interface SemiticNormalizationOptions {
  /** If true, maps final forms (ך, ם, ן, ף, ץ) to medial forms (כ, מ, נ, פ, צ). */
  readonly normalizeSofit?: boolean;
  /** If true, removes non-Hebrew/Aramaic whitespace and punctuation. */
  readonly stripPunctuation?: boolean;
}

/**
 * Structural DDL package for unified Semitic SQLite schema provisioning.
 */
export interface UnifiedSemiticSchemaDDL {
  /** DDL statements creating required tables. */
  readonly tables: readonly string[];
  /** DDL statements creating performance-critical indexes. */
  readonly indexes: readonly string[];
  /** DDL statement creating the unified Semitic query view. */
  readonly view: string;
}

/**
 * Summary statistics and DevEx inspection methods for a Semitic query result.
 */
export interface SemiticQuerySummary {
  /** Total matching entries returned. */
  readonly totalMatches: number;
  /** Count of Hebrew entries. */
  readonly hebrewCount: number;
  /** Count of Aramaic entries. */
  readonly aramaicCount: number;
  /** Immutable list of matched entries. */
  readonly entries: readonly SemiticConsonantalEntry[];
  /** Frequency of initial consonants across results. */
  readonly letterDistribution: Readonly<Record<string, number>>;
  /** Distribution of initial letter ordinals across Ring Z/22Z [0, 21]. */
  readonly moduloRingCounts: Readonly<Record<number, number>>;
  /** Formats a human-readable text inspection block. */
  toString(): string;
  /** Serializes to plain JSON record. */
  toJSON(): Record<string, unknown>;
  /** Generates an ASCII visual table for debugging. */
  toDebugTable(): string;
}

/**
 * Database row representation from the SQLite entries table.
 */
export interface RawDbEntryRow {
  readonly id: number | string;
  readonly strong_number: string | null;
  readonly language: string;
  readonly source: string;
  readonly period: string | null;
  readonly authors: string | null;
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
  readonly ring_ordinal?: number | null;
  readonly consonant_count?: number | null;
}
