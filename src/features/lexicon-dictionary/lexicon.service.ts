/**
 * @file lexicon.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical algorithms
 * for Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic')).
 */

import type {
  SemiticConsonant,
  SemiticConsonantalEntry,
  SemiticNormalizationOptions,
  SemiticQueryFilter,
  SemiticQuerySummary,
  UnifiedSemiticSchemaDDL,
} from "./lexicon.models.ts";

const NIQQUD_CANTILLATION_REGEX = /[\u0591-\u05C7]/g;

/**
 * 22 canonical Semitic consonants ordered from Alef (0) to Tav (21) in Ring Z/22Z.
 */
export const SEMITIC_CONSONANTS: readonly SemiticConsonant[] = Object.freeze([
  { symbol: "א", name: "Alef", ordinal: 0, gematria: 1, isSofit: false, finalForm: null },
  { symbol: "ב", name: "Bet", ordinal: 1, gematria: 2, isSofit: false, finalForm: null },
  { symbol: "ג", name: "Gimel", ordinal: 2, gematria: 3, isSofit: false, finalForm: null },
  { symbol: "ד", name: "Dalet", ordinal: 3, gematria: 4, isSofit: false, finalForm: null },
  { symbol: "ה", name: "He", ordinal: 4, gematria: 5, isSofit: false, finalForm: null },
  { symbol: "ו", name: "Vav", ordinal: 5, gematria: 6, isSofit: false, finalForm: null },
  { symbol: "ז", name: "Zayin", ordinal: 6, gematria: 7, isSofit: false, finalForm: null },
  { symbol: "ח", name: "Het", ordinal: 7, gematria: 8, isSofit: false, finalForm: null },
  { symbol: "ט", name: "Tet", ordinal: 8, gematria: 9, isSofit: false, finalForm: null },
  { symbol: "י", name: "Yod", ordinal: 9, gematria: 10, isSofit: false, finalForm: null },
  { symbol: "כ", name: "Kaf", ordinal: 10, gematria: 20, isSofit: false, finalForm: "ך" },
  { symbol: "ל", name: "Lamed", ordinal: 11, gematria: 30, isSofit: false, finalForm: null },
  { symbol: "מ", name: "Mem", ordinal: 12, gematria: 40, isSofit: false, finalForm: "ם" },
  { symbol: "נ", name: "Nun", ordinal: 13, gematria: 50, isSofit: false, finalForm: "ן" },
  { symbol: "ס", name: "Samekh", ordinal: 14, gematria: 60, isSofit: false, finalForm: null },
  { symbol: "ע", name: "Ayin", ordinal: 15, gematria: 70, isSofit: false, finalForm: null },
  { symbol: "פ", name: "Pe", ordinal: 16, gematria: 80, isSofit: false, finalForm: "ף" },
  { symbol: "צ", name: "Tsadi", ordinal: 17, gematria: 90, isSofit: false, finalForm: "ץ" },
  { symbol: "ק", name: "Qof", ordinal: 18, gematria: 100, isSofit: false, finalForm: null },
  { symbol: "ר", name: "Resh", ordinal: 19, gematria: 200, isSofit: false, finalForm: null },
  { symbol: "ש", name: "Shin", ordinal: 20, gematria: 300, isSofit: false, finalForm: null },
  { symbol: "ת", name: "Tav", ordinal: 21, gematria: 400, isSofit: false, finalForm: null },
]);

const SOFIT_TO_MEDIAL: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ",
});

const CHAR_TO_ORDINAL = new Map<string, number>();
const GEMATRIA_TABLE = new Map<string, number>();
for (const c of SEMITIC_CONSONANTS) {
  CHAR_TO_ORDINAL.set(c.symbol, c.ordinal);
  GEMATRIA_TABLE.set(c.symbol, c.gematria);
  if (c.finalForm) {
    CHAR_TO_ORDINAL.set(c.finalForm, c.ordinal);
    GEMATRIA_TABLE.set(c.finalForm, c.gematria);
  }
}

/**
 * Computes canonical Euclidean modulo residue in Ring Z/22Z: ((n % 22) + 22) % 22.
 *
 * @param n Arbitrary integer coordinate or offset.
 * @returns Non-negative residue in [0, 21].
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { safeMod22 } from "./lexicon.service.ts";
 * console.log(safeMod22(-1)); // 21
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Normalizes Semitic consonantal text by stripping niqqud and cantillation marks.
 *
 * @param text Raw Hebrew or Aramaic text with optional diacritics.
 * @param options Optional configuration for sofit normalization.
 * @returns Cleaned consonantal string.
 * @complexity $O(N)$ where $N$ is text length.
 * @example
 * ```typescript
 * import { normalizeSemiticConsonants } from "./lexicon.service.ts";
 * console.log(normalizeSemiticConsonants("שָׁלוֹם")); // "שלום"
 * ```
 */
export function normalizeSemiticConsonants(
  text: string,
  options?: SemiticNormalizationOptions
): string {
  if (!text) return "";
  const stripped = text.normalize("NFD").replace(NIQQUD_CANTILLATION_REGEX, "").trim();
  if (!stripped) return "";
  if (options?.normalizeSofit) {
    return stripped.split("").map((ch) => SOFIT_TO_MEDIAL[ch] ?? ch).join("");
  }
  return stripped;
}

/**
 * Calculates classical additive gematria value for Hebrew and Aramaic consonantal text.
 *
 * @param text Input Semitic word or phrase.
 * @returns Integer gematria sum.
 * @complexity $O(N)$ where $N$ is text length.
 * @example
 * ```typescript
 * import { calculateSemiticGematria } from "./lexicon.service.ts";
 * console.log(calculateSemiticGematria("אור")); // 207
 * ```
 */
export function calculateSemiticGematria(text: string): number {
  let sum = 0;
  for (const char of text) {
    const val = GEMATRIA_TABLE.get(char);
    if (val !== undefined) sum += val;
  }
  return sum;
}

/**
 * Retrieves the closed Ring Z/22Z ordinal [0, 21] for a Semitic consonant.
 *
 * @param char Single Hebrew or Aramaic consonant character.
 * @returns Ordinal residue in [0, 21].
 * @complexity $O(1)$ lookup.
 * @example
 * ```typescript
 * import { getConsonantOrdinal } from "./lexicon.service.ts";
 * console.log(getConsonantOrdinal("א")); // 0
 * ```
 */
export function getConsonantOrdinal(char: string): number {
  const ord = CHAR_TO_ORDINAL.get(char);
  if (ord === undefined) throw new Error(`Invalid Semitic consonant: "${char}"`);
  return ord;
}

/**
 * Retrieves the canonical consonant symbol corresponding to an ordinal in [0, 21].
 *
 * @param ordinal Non-negative ordinal residue in [0, 21].
 * @returns Primary consonant glyph.
 * @complexity $O(1)$ lookup.
 * @example
 * ```typescript
 * import { getOrdinalConsonant } from "./lexicon.service.ts";
 * console.log(getOrdinalConsonant(0)); // "א"
 * ```
 */
export function getOrdinalConsonant(ordinal: number): string {
  const entry = SEMITIC_CONSONANTS[safeMod22(ordinal)];
  if (!entry) throw new Error(`No consonant for ordinal: ${ordinal}`);
  return entry.symbol;
}

/**
 * Constructs a parameterized SQL query enforcing `language IN ('hebrew', 'aramaic')`.
 *
 * @param filter Search filters including lemma, affix, gematria, and ring bounds.
 * @returns Parameterized SQL query string and parameter map.
 * @complexity $O(1)$ assembly.
 * @example
 * ```typescript
 * import { buildUnifiedSemiticQuery } from "./lexicon.service.ts";
 * const { sql } = buildUnifiedSemiticQuery({});
 * ```
 */
export function buildUnifiedSemiticQuery(filter: SemiticQueryFilter): {
  sql: string;
  params: Record<string, unknown>;
} {
  const conditions: string[] = [];
  const params: Record<string, unknown> = {};

  if (filter.language && filter.language !== "all") {
    conditions.push("language = $language");
    params.$language = filter.language;
  } else {
    conditions.push("language IN ('hebrew', 'aramaic')");
  }

  if (filter.exactLemma) {
    conditions.push("lemma_normalized = $exactLemma");
    params.$exactLemma = filter.exactLemma;
  }
  if (filter.normalizedLemma) {
    conditions.push("lemma_normalized = $normalizedLemma");
    params.$normalizedLemma = filter.normalizedLemma;
  }
  if (filter.startsWith) {
    conditions.push("lemma_normalized LIKE $startsWith");
    params.$startsWith = `${filter.startsWith}%`;
  }
  if (filter.endsWith) {
    conditions.push("lemma_normalized LIKE $endsWith");
    params.$endsWith = `%${filter.endsWith}`;
  }
  if (filter.contains) {
    const letters = Array.isArray(filter.contains) ? filter.contains : [filter.contains];
    letters.forEach((char, i) => {
      if (char) {
        conditions.push(`lemma_normalized LIKE $contains_${i}`);
        params[`$contains_${i}`] = `%${char}%`;
      }
    });
  }
  if (filter.notContains) {
    const letters = Array.isArray(filter.notContains) ? filter.notContains : [filter.notContains];
    letters.forEach((char, i) => {
      if (char) {
        conditions.push(`lemma_normalized NOT LIKE $notContains_${i}`);
        params[`$notContains_${i}`] = `%${char}%`;
      }
    });
  }
  if (typeof filter.gematria === "number") {
    conditions.push("gematria_value = $gematria");
    params.$gematria = filter.gematria;
  }
  if (typeof filter.ringOrdinal === "number") {
    conditions.push("ring_ordinal = $ringOrdinal");
    params.$ringOrdinal = filter.ringOrdinal;
  }

  let sql = `SELECT * FROM entries WHERE ${conditions.join(" AND ")} ORDER BY id ASC`;
  if (typeof filter.limit === "number") {
    sql += " LIMIT $limit";
    params.$limit = filter.limit;
    if (typeof filter.offset === "number") {
      sql += " OFFSET $offset";
      params.$offset = filter.offset;
    }
  }
  return { sql, params };
}

/**
 * Generates DDL statements for the unified Semitic schema, indexes, and view.
 *
 * @returns Structured DDL containing tables, indexes, and unified view.
 * @complexity $O(1)$ constant definition.
 * @example
 * ```typescript
 * import { getUnifiedSemiticSchemaDDL } from "./lexicon.service.ts";
 * const ddl = getUnifiedSemiticSchemaDDL();
 * ```
 */
export function getUnifiedSemiticSchemaDDL(): UnifiedSemiticSchemaDDL {
  const tableSql = [
    "CREATE TABLE IF NOT EXISTS entries (",
    "  id INTEGER PRIMARY KEY AUTOINCREMENT,",
    "  strong_number TEXT, language TEXT NOT NULL, source TEXT NOT NULL,",
    "  period TEXT, authors TEXT, lemma TEXT NOT NULL, lemma_normalized TEXT NOT NULL,",
    "  transliteration TEXT, transliteration_normalized TEXT, pronunciation TEXT,",
    "  part_of_speech TEXT, definition TEXT NOT NULL, kjv_translations TEXT,",
    "  root TEXT, gematria_value INTEGER, ring_ordinal INTEGER, consonant_count INTEGER",
    ");",
  ].join("\n");

  const indexSqls = [
    "CREATE INDEX IF NOT EXISTS idx_semitic_lang_normalized ON entries(language, lemma_normalized);",
    "CREATE INDEX IF NOT EXISTS idx_semitic_gematria ON entries(language, gematria_value);",
    "CREATE INDEX IF NOT EXISTS idx_semitic_ring_ordinal ON entries(ring_ordinal);",
    "CREATE INDEX IF NOT EXISTS idx_semitic_root ON entries(root);",
    "CREATE INDEX IF NOT EXISTS idx_semitic_source ON entries(source);",
  ];

  const viewSql = "CREATE VIEW IF NOT EXISTS unified_semitic_entries AS SELECT * FROM entries WHERE language IN ('hebrew', 'aramaic');";

  return {
    tables: Object.freeze([tableSql]),
    indexes: Object.freeze(indexSqls),
    view: viewSql,
  };
}

/**
 * Constructs a query summary with DevEx inspection methods (.toString(), .toJSON(), .toDebugTable()).
 *
 * @param entries Readonly array of retrieved Semitic entries.
 * @param query Optional original query filter.
 * @returns Immutable SemiticQuerySummary object.
 * @complexity $O(N)$ where $N$ is entries count.
 * @example
 * ```typescript
 * import { createSemiticSummary } from "./lexicon.service.ts";
 * const summary = createSemiticSummary(entries);
 * ```
 */
export function createSemiticSummary(
  entries: readonly SemiticConsonantalEntry[],
  query?: SemiticQueryFilter
): SemiticQuerySummary {
  let hebrewCount = 0;
  let aramaicCount = 0;
  const letterDist: Record<string, number> = {};
  const ringDist: Record<number, number> = {};

  for (const e of entries) {
    if (e.language === "hebrew") hebrewCount++;
    else if (e.language === "aramaic") aramaicCount++;
    const firstChar = e.lemmaNormalized[0];
    if (firstChar) letterDist[firstChar] = (letterDist[firstChar] ?? 0) + 1;
    if (typeof e.ringOrdinal === "number") {
      ringDist[e.ringOrdinal] = (ringDist[e.ringOrdinal] ?? 0) + 1;
    }
  }

  const frozenEntries = Object.freeze([...entries]);
  const frozenLetterDist = Object.freeze(letterDist);
  const frozenRingDist = Object.freeze(ringDist);

  return {
    totalMatches: entries.length,
    hebrewCount,
    aramaicCount,
    entries: frozenEntries,
    letterDistribution: frozenLetterDist,
    moduloRingCounts: frozenRingDist,

    toString(): string {
      return [
        "=== Unified Semitic Query Summary ===",
        `Total Matches: ${entries.length}`,
        `Hebrew: ${hebrewCount}`,
        `Aramaic: ${aramaicCount}`,
        `Distinct Initial Letters: ${Object.keys(letterDist).length}`,
      ].join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        totalMatches: entries.length,
        hebrewCount,
        aramaicCount,
        query: query ?? {},
        entries: frozenEntries,
        letterDistribution: frozenLetterDist,
        moduloRingCounts: frozenRingDist,
      };
    },

    toDebugTable(): string {
      const header = "┌─────┬─────────┬──────────────┬──────────────┬──────────┬────────┐\n│ ID  │ Lang    │ Lemma        │ Normalized   │ Gematria │ RingOrd│\n├─────┼─────────┼──────────────┼──────────────┼──────────┼────────┤";
      const rows = entries.slice(0, 10).map((e) => {
        const id = String(e.id).padEnd(3);
        const lang = e.language.padEnd(7);
        const lemma = e.lemma.padEnd(12);
        const norm = e.lemmaNormalized.padEnd(12);
        const gem = String(e.gematriaValue ?? 0).padEnd(8);
        const ring = String(e.ringOrdinal ?? 0).padEnd(6);
        return `│ ${id} │ ${lang} │ ${lemma} │ ${norm} │ ${gem} │ ${ring} │`;
      });
      const footer = "└─────┴─────────┴──────────────┴──────────────┴──────────┴────────┘";
      return [header, ...rows, footer].join("\n");
    },
  };
}
