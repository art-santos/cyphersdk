/**
 * @file lexicon-table.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB).
 *
 * Rules:
 * - Zero runtime code.
 * - Zero imports from runtime libraries.
 * - Zero external dependencies.
 * - Zero `: any` types.
 * - Zero type-checking suppressions.
 */

/**
 * Reading direction relative to matrix discovery path:
 * - "direct": Left-to-right western order ($ABC$).
 * - "hebrew_reverse": Right-to-left Semitic order ($CBA$).
 * - "anagram": Combinatorial anagrammatic permutation ($CAB$, $BCA$, etc.).
 */
export type ReadingDirection = "direct" | "hebrew_reverse" | "anagram";

/**
 * 0-indexed Cartesian coordinate [row, col] on a cipher matrix grid.
 */
export type Coordinate = readonly [row: number, col: number];

/**
 * Metadata descriptor for a Semitic consonant in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface ConsonantInfo {
  /** Visual Hebrew/Semitic character (e.g. 'א'). */
  readonly symbol: string;
  /** Transliterated name in English (e.g. 'Alef'). */
  readonly name: string;
  /** Closed residue in Ring $\mathbb{Z}/22\mathbb{Z}$ [0, 21]. */
  readonly ordinal: number;
  /** Classical Gematria numerical value (1 to 400). */
  readonly gematria: number;
  /** Latin letter transliteration representation. */
  readonly transliteration: string;
  /** English phonetic pronunciation syllable. */
  readonly pronunciation: string;
  /** Whether the consonant is in final / sofit form. */
  readonly isSofit: boolean;
  /** Final form symbol if base form exists, or null. */
  readonly finalForm: string | null;
  /** Medial base symbol if this is a final form, or null. */
  readonly medialForm: string | null;
}

/**
 * Ancient language classification.
 */
export type AncientLanguage = "hebrew" | "aramaic" | "unknown";

/**
 * Reference entry from ancient Semitic lexicon database.
 */
export interface LexiconEntryReference {
  /** Original lemma spelling. */
  readonly lemma: string;
  /** Normalized consonantal root. */
  readonly lemmaNormalized: string;
  /** Latin script transliteration. */
  readonly transliteration: string;
  /** Phonetic pronunciation guide. */
  readonly pronunciation: string;
  /** Primary English definition or gloss. */
  readonly definition: string;
  /** Semitic tongue classification. */
  readonly language: "hebrew" | "aramaic";
  /** Lexical source provenance (e.g. 'strongs', 'jastrow'). */
  readonly source: string;
  /** Historical era/period ('biblical', 'talmudic') or null. */
  readonly period?: string | null;
  /** Strong's Concordance reference (e.g. 'H7965') or null. */
  readonly strongNumber?: string | null;
}

/**
 * Granular breakdown of an individual letter within a specific permutation row.
 */
export interface PermutationLetterDetail {
  /** Visual consonant symbol in this position. */
  readonly letter: string;
  /** Normalized medial letter symbol. */
  readonly normalizedLetter: string;
  /** Complete consonant metadata. */
  readonly info: ConsonantInfo;
  /** Matrix coordinate if path coordinates were supplied. */
  readonly coordinate: Coordinate | null;
  /** Original 0-based index in the input sequence. */
  readonly originalIndex: number;
}

/**
 * Single rendered row in the Non-Hebrew Speaker Permutation Table.
 */
export interface PermutationTableRow {
  /** 0-based sequence index of the permutation. */
  readonly permutationIndex: number;
  /** Alphabetic order label (e.g. 'ABC', 'CBA', 'CAB'). */
  readonly orderLabel: string;
  /** Reading direction classification. */
  readonly direction: ReadingDirection;
  /** Index mapping from input positions to output positions. */
  readonly indices: readonly number[];
  /** Ordered list of consonant glyphs in this permutation. */
  readonly letters: readonly string[];
  /** Detailed metadata for each consonant position. */
  readonly letterDetails: readonly PermutationLetterDetail[];
  /** Assembled word string. */
  readonly word: string;
  /** Normalized word string with sofit forms normalized. */
  readonly normalizedWord: string;
  /** Hyphenated Latin transliteration for non-Hebrew readers. */
  readonly transliteration: string;
  /** Syllabic phonetic pronunciation guide. */
  readonly pronunciation: string;
  /** Additive gematria value across consonants. */
  readonly gematria: number;
  /** Word gematria residue in Ring $\mathbb{Z}/22\mathbb{Z}$ [0, 21]. */
  readonly ringMod22: number;
  /** Individual letter ordinals in Ring $\mathbb{Z}/22\mathbb{Z}$. */
  readonly letterOrdinals: readonly number[];
  /** Permuted coordinate path if coordinates were provided. */
  readonly coordinates: readonly Coordinate[] | null;
  /** Matched lexical dictionary record if found. */
  readonly matchedEntry: LexiconEntryReference | null;
  /** Whether this permutation forms a recognized ancient Semitic lemma. */
  readonly isValidWord: boolean;
  /** English definition or gloss. */
  readonly definition: string;
  /** Historical period provenance. */
  readonly era: string;
  /** Identified language classification. */
  readonly language: AncientLanguage;
}

/**
 * Configuration options for generating the permutation table.
 */
export interface PermutationTableConfig {
  /** Whether to include the Hebrew reverse order CBA (default: true). */
  readonly includeReverse?: boolean;
  /** Whether to generate anagram permutations CAB, BCA, etc. (default: true). */
  readonly includeAnagrams?: boolean;
  /** Maximum number of permutations to return. */
  readonly limit?: number;
  /** If true, filters table to only include permutations matching valid lemmas. */
  readonly filterValidOnly?: boolean;
  /** If true, replaces final sofit letters with medial counterparts. */
  readonly normalizeSofit?: boolean;
  /** Matrix grid coordinates corresponding to input letters. */
  readonly coordinates?: readonly Coordinate[];
  /** Custom dictionary entries to supplement or override built-in lexicon. */
  readonly customLexicon?: readonly LexiconEntryReference[];
  /** Custom lookup function resolving words to lexicon entries. */
  readonly lexiconLookup?: (word: string) => LexiconEntryReference | null | undefined;
}

/**
 * Structured summary and DevEx inspection methods for a permutation table result.
 */
export interface PermutationTableSummary {
  /** Input letters in direct discovery order. */
  readonly inputLetters: readonly string[];
  /** Direct input word. */
  readonly inputWord: string;
  /** Total count of unique permutations produced. */
  readonly totalPermutations: number;
  /** Count of permutations matching recognized ancient lemmas. */
  readonly validWordCount: number;
  /** All generated permutation table rows. */
  readonly rows: readonly PermutationTableRow[];
  /** The direct $ABC$ row if generated, or null. */
  readonly directRow: PermutationTableRow | null;
  /** The Hebrew reverse $CBA$ row if generated, or null. */
  readonly reverseRow: PermutationTableRow | null;
  /** All anagrammatic permutation rows ($CAB$, etc.). */
  readonly anagramRows: readonly PermutationTableRow[];
  /** Additive gematria invariant across permutations. */
  readonly gematria: number;
  /** Ring $\mathbb{Z}/22\mathbb{Z}$ residue invariant across permutations. */
  readonly ringMod22: number;

  /** Formats a human-readable text inspection block. */
  toString(): string;
  /** Serializes summary to a plain JSON object. */
  toJSON(): Record<string, unknown>;
  /** Generates an aligned ASCII table for terminal DevEx debugging. */
  toDebugTable(): string;
}

/**
 * Flexible input parameter for generating the permutation table.
 */
export type PermutationTableInput =
  | string
  | readonly string[]
  | {
      readonly letters: string | readonly string[];
      readonly coordinates?: readonly Coordinate[];
    };
