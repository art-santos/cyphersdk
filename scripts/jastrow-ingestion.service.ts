/**
 * @file jastrow-ingestion.service.ts
 * @description The Constructive Proof: Functional implementation of Jastrow Part 2 ingestion,
 * second-half alphabet isolation (Nun to Tav), Ring Z/22Z invariants, and SQLite persistence.
 *
 * Mathematical Invariant:
 * Ring Z/22Z Euclidean Reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 */

import { Database } from "bun:sqlite";
import { fromHebrew } from "../calculator.ts";
import type {
  JastrowParsedEntry,
  JastrowPartitionResult,
  JastrowIngestionSummary,
  JastrowDbRow,
  JastrowRawEntry,
  JastrowSense
} from "./jastrow-ingestion.models.ts";

/**
 * Standard 13-letter first half of the Semitic Hebrew/Aramaic alphabet (Alef to Mem).
 * Represents residues 0 to 12 in Ring Z/22Z.
 */
export const FIRST_HALF_LETTERS: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ", "ל", "מ"
]);

/**
 * Standard 9-letter second half of the Semitic Hebrew/Aramaic alphabet (Nun to Tav).
 * Represents residues 13 to 21 in Ring Z/22Z.
 */
export const SECOND_HALF_LETTERS: readonly string[] = Object.freeze([
  "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"
]);

/**
 * Full 22-consonant ordered canonical Hebrew alphabet defining Ring Z/22Z.
 */
export const HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  ...FIRST_HALF_LETTERS,
  ...SECOND_HALF_LETTERS
]);

/**
 * Mapping of terminal sofit letter variants to their base canonical consonant forms.
 */
const SOFIT_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ"
});

/**
 * Standard ancient gematria values for Hebrew consonants.
 */
const CONSONANT_GEMATRIA: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10,
  "כ": 20, "ל": 30, "מ": 40, "נ": 50, "ס": 60, "ע": 70, "פ": 80, "צ": 90,
  "ק": 100, "ר": 200, "ש": 300, "ת": 400,
  "ך": 20, "ם": 40, "ן": 50, "ף": 80, "ץ": 90
});

/**
 * Computes the Euclidean modulo residue of an integer in Ring Z/22Z.
 *
 * Implements the Euclidean reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Any signed integer dividend.
 * @returns Non-negative residue in the interval [0, 21].
 *
 * @complexity O(1) constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { safeMod22 } from "./jastrow-ingestion.service.ts";
 *
 * const residue = safeMod22(-1); // returns 21
 * const zeroResidue = safeMod22(44); // returns 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Resolves the 0-indexed ring ordinal of a Hebrew consonant within Ring Z/22Z [0, 21].
 * Automatically canonicalizes terminal sofit forms (e.g. ן -> נ = 13).
 *
 * @param char Single Hebrew consonant character.
 * @returns Ordinal index in range [0, 21], or -1 if character is not a recognized Hebrew consonant.
 *
 * @complexity O(1) constant time map lookup.
 *
 * @example
 * ```typescript
 * import { getHebrewLetterOrdinal } from "./jastrow-ingestion.service.ts";
 *
 * const nunOrd = getHebrewLetterOrdinal("נ"); // returns 13
 * const sofitOrd = getHebrewLetterOrdinal("ן"); // returns 13
 * const memOrd = getHebrewLetterOrdinal("מ"); // returns 12
 * ```
 */
export function getHebrewLetterOrdinal(char: string): number {
  const canonical = SOFIT_MAP[char] ?? char;
  const idx = HEBREW_ALPHABET_22.indexOf(canonical);
  return idx;
}

/**
 * Checks whether a given Hebrew character belongs to the second-half alphabet (Nun to Tav).
 * Nun (13) through Tav (21) constitute the second half of Ring Z/22Z.
 *
 * @param char Single Hebrew consonant character.
 * @returns True if character ordinal is in [13, 21], false otherwise.
 *
 * @complexity O(1) constant time.
 *
 * @example
 * ```typescript
 * import { isSecondHalfLetter } from "./jastrow-ingestion.service.ts";
 *
 * isSecondHalfLetter("נ"); // true
 * isSecondHalfLetter("ת"); // true
 * isSecondHalfLetter("א"); // false
 * ```
 */
export function isSecondHalfLetter(char: string): boolean {
  const ord = getHebrewLetterOrdinal(char);
  return ord >= 13 && ord <= 21;
}

/**
 * Determines whether a word or lemma begins with a second-half alphabet consonant (Nun to Tav).
 *
 * Strips Hebrew cantillation and vowel points (nikud) before extracting the primary consonant.
 *
 * @param lemma Raw or vocalized Hebrew lemma string.
 * @returns True if the first consonant is in Nun to Tav, false if first half or non-Hebrew.
 *
 * @complexity O(K) where K is the string length.
 *
 * @example
 * ```typescript
 * import { isSecondHalfLemma } from "./jastrow-ingestion.service.ts";
 *
 * isSecondHalfLemma("נַעַר"); // true (starts with Nun)
 * isSecondHalfLemma("אָב"); // false (starts with Alef)
 * ```
 */
export function isSecondHalfLemma(lemma: string): boolean {
  if (!lemma) return false;
  const stripped = lemma.normalize("NFD").replace(/[\u0591-\u05C7]/g, "");
  const match = stripped.match(/[\u05D0-\u05EA]/);
  if (!match) return false;
  const firstLetter = match[0];
  if (!firstLetter) return false;
  return isSecondHalfLetter(firstLetter);
}

/**
 * Cleans and sanitizes raw Jastrow dictionary definition strings or sense lists.
 * Strips HTML tags, collapses redundant whitespace, and joins distinct senses with semicolons.
 *
 * @param raw HTML string, array of sense objects containing `d`, or undefined.
 * @returns Clean, plain text definition string.
 *
 * @complexity O(N) where N is total character length of the definition text.
 *
 * @example
 * ```typescript
 * import { cleanJastrowDefinition } from "./jastrow-ingestion.service.ts";
 *
 * const clean = cleanJastrowDefinition("<i>m.</i> <b>1)</b> a boy.");
 * // returns "m. 1) a boy."
 * ```
 */
export function cleanJastrowDefinition(raw: string | readonly { readonly d?: string }[] | undefined): string {
  if (!raw) return "";

  if (Array.isArray(raw)) {
    return raw
      .map((s) => (s.d ? s.d.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : ""))
      .filter((text) => text.length > 0)
      .join("; ");
  }

  if (typeof raw === "string") {
    return raw.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  }

  return "";
}

/**
 * Extracts normalized Hebrew consonants only from a raw vocalized headword.
 *
 * @param text Raw Hebrew text with possible nikud and non-Hebrew punctuation.
 * @returns Normalized consonantal Hebrew string.
 *
 * @complexity O(N) where N is the character count.
 */
function extractHebrewConsonants(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[^\u05D0-\u05EA]/g, "")
    .trim();
}

/**
 * Purely computes ancient gematria for a normalized Hebrew string.
 *
 * @param consonants Hebrew consonantal string.
 * @returns Numerical sum of ancient letter values.
 *
 * @complexity O(N) where N is length of consonantal string.
 */
function computeGematria(consonants: string): number {
  try {
    const val = fromHebrew(consonants);
    if (val > 0) return val;
  } catch {
    // Fallback to table sum
  }

  let total = 0;
  for (const ch of consonants) {
    total += CONSONANT_GEMATRIA[ch] ?? 0;
  }
  return total;
}

/**
 * Deserializes and validates a single JSONL line into a structured JastrowParsedEntry.
 *
 * Preserves the Ring Z/22Z invariant:
 * $$\text{ringOrdinal} = \text{safeMod22}(\text{gematria})$$
 *
 * @param line Raw single JSON string from a Jastrow dataset line.
 * @returns Fully populated JastrowParsedEntry, or null if line is blank or invalid.
 *
 * @complexity O(L) where L is the line length in characters.
 *
 * @example
 * ```typescript
 * import { parseJastrowLine } from "./jastrow-ingestion.service.ts";
 *
 * const line = '{"id":"24501","hw":"נַעַר","c":{"s":[{"d":"boy, youth"}]}}';
 * const parsed = parseJastrowLine(line);
 * ```
 */
export function parseJastrowLine(line: string): JastrowParsedEntry | null {
  if (!line || !line.trim()) return null;

  try {
    const raw = JSON.parse(line) as JastrowRawEntry;
    if (!raw || typeof raw !== "object" || !raw.hw || typeof raw.hw !== "string" || !raw.hw.trim()) {
      return null;
    }

    const hw = raw.hw.trim();
    const lemma = extractHebrewConsonants(hw);
    if (!lemma) return null;

    const initialConsonant = lemma[0];
    if (!initialConsonant) return null;

    const initialOrdinal = getHebrewLetterOrdinal(initialConsonant);
    const isSecondHalf = initialOrdinal >= 13 && initialOrdinal <= 21;
    const gematria = computeGematria(lemma);
    const ringOrdinal = safeMod22(gematria);

    let definition = "";
    if (raw.c?.s && Array.isArray(raw.c.s)) {
      definition = cleanJastrowDefinition(raw.c.s);
    } else if (typeof raw.c === "string") {
      definition = cleanJastrowDefinition(raw.c);
    } else if (typeof raw["def"] === "string") {
      definition = cleanJastrowDefinition(raw["def"]);
    }

    const id = raw.id !== undefined && raw.id !== null ? String(raw.id) : "";

    return {
      id,
      hw,
      lemma,
      definition,
      gematria,
      ringOrdinal,
      isSecondHalf,
      initialConsonant,
      initialOrdinal
    };
  } catch {
    return null;
  }
}

/**
 * Parses multiple Jastrow JSON lines from a string content buffer or array of lines.
 *
 * @param lines Array of line strings or multi-line string document.
 * @returns Array of valid parsed Jastrow entries.
 *
 * @complexity O(N * L) where N is number of lines and L is average line length.
 *
 * @example
 * ```typescript
 * import { parseJastrowLines } from "./jastrow-ingestion.service.ts";
 *
 * const entries = parseJastrowLines('{"hw":"אָב"}\n{"hw":"נֵר"}');
 * console.log(entries.length); // 2
 * ```
 */
export function parseJastrowLines(lines: readonly string[] | string): readonly JastrowParsedEntry[] {
  const lineArray = typeof lines === "string" ? lines.split("\n") : lines;
  const result: JastrowParsedEntry[] = [];
  for (const line of lineArray) {
    const entry = parseJastrowLine(line);
    if (entry) {
      result.push(entry);
    }
  }
  return result;
}

/**
 * Partitions parsed Jastrow entries into Part 1 (Alef to Mem) and Part 2 (Nun to Tav).
 *
 * Mathematical Separation:
 * Part 1: Initial consonant residue $r \in [0, 12]$ (Alef through Mem)
 * Part 2: Initial consonant residue $r \in [13, 21]$ (Nun through Tav)
 *
 * @param entries Readonly collection of parsed Jastrow dictionary entries.
 * @returns Immutable JastrowPartitionResult containing disjoint segments.
 *
 * @complexity O(N) where N is number of entries.
 *
 * @example
 * ```typescript
 * import { partitionJastrowEntries } from "./jastrow-ingestion.service.ts";
 *
 * const partitioned = partitionJastrowEntries(entries);
 * console.log(partitioned.part2SecondHalf.length);
 * ```
 */
export function partitionJastrowEntries(entries: readonly JastrowParsedEntry[]): JastrowPartitionResult {
  const part1: JastrowParsedEntry[] = [];
  const part2: JastrowParsedEntry[] = [];
  const unclassified: JastrowParsedEntry[] = [];

  for (const entry of entries) {
    if (entry.initialOrdinal >= 0 && entry.initialOrdinal <= 12) {
      part1.push(entry);
    } else if (entry.initialOrdinal >= 13 && entry.initialOrdinal <= 21) {
      part2.push(entry);
    } else {
      unclassified.push(entry);
    }
  }

  return Object.freeze({
    part1FirstHalf: Object.freeze(part1),
    part2SecondHalf: Object.freeze(part2),
    unclassified: Object.freeze(unclassified),
    totalCount: entries.length,
    part1Count: part1.length,
    part2Count: part2.length
  });
}

/**
 * Constructs an inspection summary and DevEx diagnostic reporter for an ingestion run.
 *
 * @param entries Ingested Jastrow entries.
 * @returns JastrowIngestionSummary with toString, toJSON, and toDebugTable methods.
 *
 * @complexity O(N) aggregation scan.
 *
 * @example
 * ```typescript
 * import { createJastrowSummary } from "./jastrow-ingestion.service.ts";
 *
 * const summary = createJastrowSummary(entries);
 * console.log(summary.toDebugTable());
 * ```
 */
export function createJastrowSummary(entries: readonly JastrowParsedEntry[]): JastrowIngestionSummary {
  let part1Count = 0;
  let part2Count = 0;
  const letterDist: Record<string, number> = {};
  const moduloCounts: Record<number, number> = {};

  for (const entry of entries) {
    if (entry.initialOrdinal >= 0 && entry.initialOrdinal <= 12) {
      part1Count++;
    } else if (entry.initialOrdinal >= 13 && entry.initialOrdinal <= 21) {
      part2Count++;
    }

    const char = entry.initialConsonant;
    letterDist[char] = (letterDist[char] ?? 0) + 1;

    const residue = entry.ringOrdinal;
    moduloCounts[residue] = (moduloCounts[residue] ?? 0) + 1;
  }

  const frozenDist = Object.freeze({ ...letterDist });
  const frozenModulo = Object.freeze({ ...moduloCounts });
  const total = entries.length;

  return {
    totalProcessed: total,
    part1Count,
    part2Count,
    letterDistribution: frozenDist,
    moduloRingCounts: frozenModulo,

    toString(): string {
      return [
        "=== JASTROW INGESTION SUMMARY ===",
        `Total Processed: ${total}`,
        `Part 1 (Alef to Mem): ${part1Count}`,
        `Part 2 (Nun to Tav): ${part2Count}`,
        `Unique Initial Letters: ${Object.keys(frozenDist).length}`
      ].join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        totalProcessed: total,
        part1Count,
        part2Count,
        letterDistribution: frozenDist,
        moduloRingCounts: frozenModulo
      };
    },

    toDebugTable(): string {
      const colLetter = 8;
      const colCount = 8;
      const colOrdinal = 10;
      const colPart = 8;

      const header = `| ${"LETTER".padEnd(colLetter)} | ${"COUNT".padEnd(colCount)} | ${"ORDINAL".padEnd(colOrdinal)} | ${"PART".padEnd(colPart)} |`;
      const sep = `|${"-".repeat(colLetter + 2)}|${"-".repeat(colCount + 2)}|${"-".repeat(colOrdinal + 2)}|${"-".repeat(colPart + 2)}|`;

      const rows = HEBREW_ALPHABET_22.map((ch, idx) => {
        const count = String(frozenDist[ch] ?? 0);
        const ord = String(idx);
        const partStr = idx <= 12 ? "Part 1" : "Part 2";
        return `| ${ch.padEnd(colLetter)} | ${count.padEnd(colCount)} | ${ord.padEnd(colOrdinal)} | ${partStr.padEnd(colPart)} |`;
      });

      return [sep, header, sep, ...rows, sep].join("\n");
    }
  };
}

/**
 * Transforms a parsed Jastrow entry into a row conforming to the SQLite entries table schema.
 *
 * @param entry Parsed and normalized Jastrow entry.
 * @param part Jastrow source part (1 or 2). Defaults to 2.
 * @returns Strongly-typed JastrowDbRow record.
 *
 * @complexity O(1) constant time transform.
 *
 * @example
 * ```typescript
 * import { toDatabaseEntry } from "./jastrow-ingestion.service.ts";
 *
 * const row = toDatabaseEntry(entry, 2);
 * console.log(row.strong_number); // "JAS2_24501"
 * ```
 */
export function toDatabaseEntry(entry: JastrowParsedEntry, part: 1 | 2 = 2): JastrowDbRow {
  const prefix = part === 2 ? "JAS2_" : "JAS_";
  return {
    strong_number: `${prefix}${entry.id}`,
    language: "aramaic",
    source: "jastrow",
    period: "Targumic & Talmudic Aramaic (~1st - 5th c. AD)",
    authors: "Targum Onkelos, Talmud, Midrash",
    lemma: entry.hw,
    lemma_normalized: entry.lemma,
    transliteration: null,
    transliteration_normalized: null,
    pronunciation: null,
    part_of_speech: null,
    definition: entry.definition,
    kjv_translations: null,
    root: null,
    gematria_value: entry.gematria > 0 ? entry.gematria : null
  };
}

/**
 * Ingests a collection of parsed Jastrow entries into the SQLite lexicon database within an atomic transaction.
 *
 * @param db Active Bun SQLite Database instance.
 * @param entries Readonly array of parsed Jastrow entries to persist.
 * @param part Jastrow dictionary part identifier (1 or 2). Defaults to 2.
 * @returns Total number of rows successfully inserted.
 *
 * @complexity O(N) database operations inside a single atomic transaction.
 *
 * @example
 * ```typescript
 * import { Database } from "bun:sqlite";
 * import { ingestJastrowBatch } from "./jastrow-ingestion.service.ts";
 *
 * const db = new Database(":memory:");
 * const count = ingestJastrowBatch(db, entries, 2);
 * ```
 */
export function ingestJastrowBatch(
  db: Database,
  entries: readonly JastrowParsedEntry[],
  part: 1 | 2 = 2
): number {
  if (entries.length === 0) return 0;

  const insertStmt = db.prepare(`
    INSERT INTO entries (
      strong_number, language, source, period, authors,
      lemma, lemma_normalized, transliteration, transliteration_normalized,
      pronunciation, part_of_speech, definition, kjv_translations,
      root, gematria_value
    ) VALUES (
      $strong_number, $language, $source, $period, $authors,
      $lemma, $lemma_normalized, $transliteration, $transliteration_normalized,
      $pronunciation, $part_of_speech, $definition, $kjv_translations,
      $root, $gematria_value
    )
  `);

  const tx = db.transaction((rows: readonly JastrowParsedEntry[]) => {
    let count = 0;
    for (const entry of rows) {
      const dbRow = toDatabaseEntry(entry, part);
      insertStmt.run({
        $strong_number: dbRow.strong_number,
        $language: dbRow.language,
        $source: dbRow.source,
        $period: dbRow.period,
        $authors: dbRow.authors,
        $lemma: dbRow.lemma,
        $lemma_normalized: dbRow.lemma_normalized,
        $transliteration: dbRow.transliteration,
        $transliteration_normalized: dbRow.transliteration_normalized,
        $pronunciation: dbRow.pronunciation,
        $part_of_speech: dbRow.part_of_speech,
        $definition: dbRow.definition,
        $kjv_translations: dbRow.kjv_translations,
        $root: dbRow.root,
        $gematria_value: dbRow.gematria_value
      });
      count++;
    }
    return count;
  });

  return tx(entries);
}
