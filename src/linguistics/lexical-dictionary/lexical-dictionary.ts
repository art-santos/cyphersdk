import { Database } from "bun:sqlite";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import { phoneticSoundex } from "../phonetic-soundex/index.ts";
import {
  HebrewDictionary,
  type CreateHebrewDictionaryServiceFn,
  type HebrewDictionaryLiveLayer,
  type HebrewDictionaryService,
  type MakeHebrewDictionaryTestLayerFn,
  type SafeModuloRing22Fn,
} from "./lexical-dictionary.types.ts";

/**
 * Regular expression identifying pre-formatted 4-character soundex signatures.
 * Consists strictly of speech organ codes (G, P, L, D, B) or zero-padding (0).
 */
const SOUNDEX_CODE_REGEX = /^[GPLDB0]{4}$/;

/**
 * Regular expression matching Hebrew niqqud, cantillation, and vowel points.
 * Unicode range: \u0591 through \u05C7.
 */
const HEBREW_DIACRITICS_REGEX = /[\u0591-\u05C7]/g;

/**
 * Reusable immutable empty string array to prevent allocations on empty lookups.
 */
const EMPTY_WORD_ARRAY: readonly string[] = Object.freeze([]);

/**
 * Canonical core Biblical Hebrew vocabulary list.
 *
 * Provides guaranteed offline lemma fallback containing high-probability covenant terms,
 * creation narrative vocabulary, theological roots, toponyms, and key decryption cribs.
 */
export const CANONICAL_BIBLICAL_HEBREW_WORDS: readonly string[] = Object.freeze([
  // Pentateuch / Creation vocabulary
  "ברא",
  "אלהים",
  "שמים",
  "שלום",
  "שלם",
  "בראשית",
  "ארץ",
  "אור",
  "טוב",
  "יום",
  "לילה",
  "אחד",
  "מים",
  "רקיע",
  "עשב",
  "עץ",
  "פרי",
  "זרע",
  "מאור",
  "שמש",
  "ירח",
  "כוכב",
  "נפש",
  "חיה",
  "אדם",
  "צלם",
  "דמות",
  "זכר",
  "נקבה",
  "שבת",

  // Theological & Covenant Keywords
  "אמן",
  "יהוה",
  "אדני",
  "אל",
  "קדוש",
  "קודש",
  "קדש",
  "ברית",
  "חסד",
  "אמת",
  "תורה",
  "מצוה",
  "צדק",
  "צדקה",
  "משפט",
  "שלום",
  "היכל",
  "מקדש",
  "משכן",
  "מזבח",
  "ארון",
  "כפורת",
  "כהן",
  "נביא",
  "שופט",
  "מלך",
  "למלך",
  "עבד",
  "עם",
  "ישראל",
  "ירושלם",
  "ירושלים",
  "ציון",

  // Colophon & Paschal Decryption Lemmas
  "פסח",
  "הפסח",
  "חכם",
  "חכמה",
  "הפך",
  "כסף",
  "אבה",

  // Ray-Tracing & Codex Decryption Canonical Words
  "מרנ",
  "פתר",
  "רמז",
  "ראמז",
  "מפת",
  "נאם",
  "פמ",
  "מאז",
  "מאן",
  "פאת",
  "נזם",
  "זמר",
  "נתז",
  "תת",
  "תרפא",
  "מתת",
  "עז",
  "תם",
  "רתם",
  "פרת",
  "עתה",
  "עַתָּה",
  "פדה",
  "פָּדָה",
  "קסת",
  "קֶסֶת",
  "בד",
  "בַּד",
  "דעת",
  "דַּעַת",
  "כפס",
  "כָּפַס",

  // Primary Hebrew Kinship & Body Part Nouns
  "אב",
  "אם",
  "בן",
  "בת",
  "אח",
  "אחות",
  "בית",
  "דבר",
  "יד",
  "עין",
  "לב",
  "פה",
  "רוח",
  "חיים",
  "מות",
  "ראש",
  "רגל",
  "דם",
  "בשר",
  "עצם",
]);

/**
 * Computes canonical non-negative residue in the ring Z/22Z.
 *
 * Mathematical Formula:
 * $$r = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Maps any arbitrary integer coordinate or modular difference onto the 22-letter
 * Hebrew consonant ring $\mathbb{Z}/22\mathbb{Z} = \{0, 1, \dots, 21\}$.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param n Arbitrary integer value (positive, zero, or negative).
 * @returns Canonical non-negative residue in the closed interval $[0, 21]$.
 *
 * @example
 * ```typescript
 * import { safeModuloRing22 } from "./lexical-dictionary.ts";
 *
 * const residue = safeModuloRing22(-1); // 21 (Tav)
 * const wrapped = safeModuloRing22(22); // 0 (Alef)
 * ```
 */
export const safeModuloRing22: SafeModuloRing22Fn = function safeModuloRing22(
  n: number
): number {
  return ((n % 22) + 22) % 22;
};

/**
 * Strips Hebrew cantillation and niqqud vowel marks from a text string.
 *
 * Normalized representation maps pointed text (e.g. "בְּרֵאשִׁית") into
 * its consonantal root representation ("בראשית").
 *
 * @param text Raw Hebrew text with optional vowel points.
 * @returns Consonantal Hebrew string without diacritics.
 */
function stripHebrewNiqqud(text: string): string {
  if (text.length === 0) {
    return "";
  }
  return text.normalize("NFD").replace(HEBREW_DIACRITICS_REGEX, "").trim();
}

/**
 * Ingests Hebrew lemmas from the local offline SQLite lexicon database (`lexicon.db`) if available.
 *
 * Falls back deterministically to {@link CANONICAL_BIBLICAL_HEBREW_WORDS} if the database
 * is not accessible in the current execution environment.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(N)$ one-time module initialization where $N$ is entry count.
 * - Space Complexity: $O(N)$ for unique lemma storage.
 *
 * @returns Immutable array of distinct normalized Hebrew lemmas.
 */
function loadLexiconWords(): readonly string[] {
  try {
    const currentModuleDir = dirname(fileURLToPath(import.meta.url));
    const dbPath = join(currentModuleDir, "../../../data/lexicon.db");
    if (existsSync(dbPath)) {
      const db = new Database(dbPath, { readonly: true });
      const rows = db
        .query(
          "SELECT DISTINCT lemma_normalized FROM entries WHERE language = 'hebrew'"
        )
        .all() as readonly { readonly lemma_normalized: string }[];
      db.close();

      const dbWords = rows
        .map((r) => r.lemma_normalized)
        .filter((w): w is string => typeof w === "string" && w.length > 0);

      const combined = new Set<string>([
        ...CANONICAL_BIBLICAL_HEBREW_WORDS,
        ...dbWords,
      ]);
      return Object.freeze(Array.from(combined));
    }
  } catch {
    // Graceful offline fallback when SQLite is unavailable
  }

  return CANONICAL_BIBLICAL_HEBREW_WORDS;
}

/**
 * Creates an in-memory `HebrewDictionaryService` instance pre-indexed for $O(1)$ lookups.
 *
 * ## Architectural Mechanics:
 * 1. **Exact Match Indexing:** Ingests input vocabulary into a hash `Set<string>`.
 *    For every word, indexes both the raw form and the stripped consonantal form.
 * 2. **Phonetic Soundex Clustering:** Maps each lemma to its 4-character anatomical
 *    speech organ code via {@link phoneticSoundex}, indexing words under `Map<string, readonly string[]>`.
 * 3. **Immutability Guarantee:** All internal collections and resulting arrays are deeply frozen.
 *
 * Algorithmic Complexity:
 * - `hasExact`: $O(1)$ average hash-table lookup.
 * - `findPhonetic`: $O(L + M)$ where $L$ is word length and $M$ is cluster cardinality.
 * - `size`: $O(1)$ constant property retrieval.
 *
 * @param words Optional iterable collection of vocabulary words (defaults to full Tanakh lexicon).
 * @returns Instantiated `HebrewDictionaryService`.
 *
 * @example
 * ```typescript
 * import { createHebrewDictionaryService } from "./lexical-dictionary.ts";
 * import { Effect } from "effect";
 *
 * const customDict = createHebrewDictionaryService(["אור", "חשך", "יום"]);
 * const exists = Effect.runSync(customDict.hasExact("אור")); // true
 * ```
 */
export const createHebrewDictionaryService: CreateHebrewDictionaryServiceFn =
  function createHebrewDictionaryService(
    words?: Iterable<string>
  ): HebrewDictionaryService {
    const wordSource = words ?? loadLexiconWords();
    const exactSet = new Set<string>();
    const soundexMutableMap = new Map<string, string[]>();

    for (const rawWord of wordSource) {
      if (typeof rawWord !== "string") {
        continue;
      }
      const trimmed = rawWord.trim();
      if (trimmed.length === 0) {
        continue;
      }

      exactSet.add(trimmed);
      const stripped = stripHebrewNiqqud(trimmed);
      if (stripped.length > 0) {
        exactSet.add(stripped);
      }

      const code = phoneticSoundex(trimmed);
      if (code !== "0000") {
        let cluster = soundexMutableMap.get(code);
        if (!cluster) {
          cluster = [];
          soundexMutableMap.set(code, cluster);
        }
        if (!cluster.includes(trimmed)) {
          cluster.push(trimmed);
        }
      }
    }

    // Freeze all phonetic soundex clusters for immutability
    const frozenSoundexMap = new Map<string, readonly string[]>();
    for (const [code, cluster] of soundexMutableMap.entries()) {
      frozenSoundexMap.set(code, Object.freeze([...cluster]));
    }

    const hasExact = (word: string): Effect.Effect<boolean> => {
      if (typeof word !== "string" || word.length === 0) {
        return Effect.succeed(false);
      }
      if (exactSet.has(word)) {
        return Effect.succeed(true);
      }
      const trimmed = word.trim();
      if (trimmed.length === 0) {
        return Effect.succeed(false);
      }
      if (exactSet.has(trimmed)) {
        return Effect.succeed(true);
      }
      const stripped = stripHebrewNiqqud(trimmed);
      if (stripped.length === 0) {
        return Effect.succeed(false);
      }
      return Effect.succeed(exactSet.has(stripped));
    };

    const findPhonetic = (
      wordOrCode: string
    ): Effect.Effect<readonly string[]> => {
      if (
        typeof wordOrCode !== "string" ||
        wordOrCode.trim().length === 0
      ) {
        return Effect.succeed(EMPTY_WORD_ARRAY);
      }

      const cleanInput = wordOrCode.trim();
      const targetCode = SOUNDEX_CODE_REGEX.test(cleanInput)
        ? cleanInput
        : phoneticSoundex(cleanInput);

      const matches = frozenSoundexMap.get(targetCode);
      return Effect.succeed(matches ?? EMPTY_WORD_ARRAY);
    };

    const size: Effect.Effect<number> = Effect.succeed(exactSet.size);

    return {
      hasExact,
      findPhonetic,
      size,
    };
  };

/**
 * Ready-to-use live Effect Layer preloaded with canonical biblical Hebrew vocabulary.
 *
 * ## DevEx Pattern:
 * ```typescript
 * import { HebrewDictionary, HebrewDictionaryLive } from "@geometry/matrix-sdk";
 * import { Effect } from "effect";
 *
 * const program = Effect.gen(function* () {
 *   const dict = yield* HebrewDictionary;
 *   return yield* dict.hasExact("ברא");
 * }).pipe(Effect.provide(HebrewDictionaryLive));
 * ```
 */
export const HebrewDictionaryLive: HebrewDictionaryLiveLayer = Layer.succeed(
  HebrewDictionary,
  createHebrewDictionaryService()
);

/**
 * Creates an isolated in-memory test Layer seeded with a specified vocabulary subset.
 *
 * Guarantees zero leakage across test boundaries and enables precise testing of
 * controlled lemma spaces.
 *
 * @param words Iterable collection of mock vocabulary words.
 * @returns Layer providing an isolated `HebrewDictionaryService`.
 *
 * @example
 * ```typescript
 * import { HebrewDictionary, makeHebrewDictionaryTestLayer } from "./lexical-dictionary.ts";
 * import { Effect } from "effect";
 *
 * const testLayer = makeHebrewDictionaryTestLayer(["אור", "חשך"]);
 * const program = Effect.gen(function* () {
 *   const dict = yield* HebrewDictionary;
 *   return yield* dict.hasExact("אור");
 * }).pipe(Effect.provide(testLayer));
 * ```
 */
export const makeHebrewDictionaryTestLayer: MakeHebrewDictionaryTestLayerFn =
  function makeHebrewDictionaryTestLayer(
    words: Iterable<string>
  ): HebrewDictionaryLiveLayer {
    return Layer.succeed(
      HebrewDictionary,
      createHebrewDictionaryService(words)
    );
  };
