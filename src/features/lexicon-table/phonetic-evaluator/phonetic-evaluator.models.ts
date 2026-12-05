/**
 * @file phonetic-evaluator.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for TB-165: Hebrew Phonetic AI Agent Specification & Evaluator Bridge.
 *
 * Rules:
 * - Zero runtime code.
 * - Zero imports from runtime libraries.
 * - Zero external dependencies.
 * - Zero `: any` types.
 * - Zero type-checking suppressions.
 */

/**
 * Anatomical speech organ code according to Sefer Yetzirah (ספר יצירה 2:3):
 * - `G`: Guttural (Throat / בית הבליעה: א, ה, ח, ע)
 * - `P`: Palatal (Palate / חך: ג, י, כ, ך, ק)
 * - `L`: Lingual (Tongue / לשון: ד, ט, ל, נ, ן, ת)
 * - `D`: Dental (Teeth / שיניים: ז, ס, צ, ץ, ר, ש)
 * - `B`: Labial (Lips / שפתיים: ב, ו, מ, ם, פ, ף)
 */
export type SpeechOrganCode = "G" | "P" | "L" | "D" | "B";

/**
 * Descriptive anatomical category of the speech organ.
 */
export type SpeechOrganCategory =
  | "Guttural"
  | "Palatal"
  | "Lingual"
  | "Dental"
  | "Labial";

/**
 * Metadata descriptor for an anatomical speech organ classification.
 */
export interface SpeechOrganInfo {
  /** Single letter organ code (G, P, L, D, B). */
  readonly code: SpeechOrganCode;
  /** Anatomical English category. */
  readonly category: SpeechOrganCategory;
  /** Physical biological articulation site. */
  readonly anatomicalSite: string;
  /** Classical Hebrew anatomical name from Sefer Yetzirah. */
  readonly hebrewName: string;
}

/**
 * Confidence level of a phonetic match:
 * - `exact`: Distance 0 (score 1.0)
 * - `high`: Distance 1 (score 0.75)
 * - `medium`: Distance 2 (score 0.50)
 * - `low`: Distance 3 (score 0.25)
 * - `none`: Distance 4 (score 0.0)
 */
export type PhoneticMatchConfidence = "exact" | "high" | "medium" | "low" | "none";

/**
 * Detailed phonetic and mathematical analysis of a single Hebrew consonant.
 */
export interface PhoneticGraphemeAnalysis {
  /** Consonant symbol (e.g. 'א'). */
  readonly letter: string;
  /** Speech organ code (G, P, L, D, B). */
  readonly organCode: SpeechOrganCode;
  /** Speech organ category. */
  readonly organCategory: SpeechOrganCategory;
  /** Closed residue in Ring $\mathbb{Z}/22\mathbb{Z}$ [0, 21]. */
  readonly ordinal: number;
  /** Standard additive gematria value (1 to 400). */
  readonly gematria: number;
  /** Whether the consonant is in final / sofit form. */
  readonly isSofit: boolean;
  /** Residue in Ring $\mathbb{Z}/22\mathbb{Z}$ [0, 21]. */
  readonly ringMod22: number;
}

/**
 * Complete phonetic soundex profile for an analyzed Hebrew word.
 */
export interface PhoneticSoundexProfile {
  /** Original input word. */
  readonly word: string;
  /** Normalized consonantal string. */
  readonly normalizedWord: string;
  /** Sequential speech organ codes prior to duplicate collapse. */
  readonly rawCodes: readonly SpeechOrganCode[];
  /** Collapsed speech organ codes (adjacent duplicates removed). */
  readonly collapsedCodes: readonly SpeechOrganCode[];
  /** Canonical 4-character uppercase soundex code (e.g. 'DLB0'). */
  readonly soundex: string;
  /** Frequency distribution of speech organs in the word. */
  readonly organCounts: Readonly<Record<SpeechOrganCode, number>>;
}

/**
 * Result of comparing two phonetic soundex signatures.
 */
export interface PhoneticSimilarityResult {
  /** Integer Hamming distance [0, 4]. */
  readonly distance: number;
  /** Normalized similarity metric [0.0, 1.0]. */
  readonly score: number;
  /** Categorical confidence classification. */
  readonly confidence: PhoneticMatchConfidence;
  /** True if Hamming distance is 0 (homophone match). */
  readonly isHomophone: boolean;
}

/**
 * Lexical match against an ancient Semitic dictionary entry.
 */
export interface PhoneticMatchResult {
  /** Target dictionary lemma. */
  readonly targetLemma: string;
  /** Transliterated name in Latin characters. */
  readonly transliteration?: string;
  /** Primary English definition or gloss. */
  readonly definition?: string;
  /** Integer Hamming distance [0, 4]. */
  readonly distance: number;
  /** Normalized similarity score [0.0, 1.0]. */
  readonly score: number;
  /** Categorical confidence classification. */
  readonly confidence: PhoneticMatchConfidence;
  /** True if distance is 0. */
  readonly isHomophone: boolean;
  /** Semitic language classification ('hebrew' | 'aramaic'). */
  readonly language?: string;
}

/**
 * Configuration options for phonetic evaluation.
 */
export interface PhoneticEvaluationConfig {
  /** Target lemma to compare against. */
  readonly targetLemma?: string;
  /** Maximum allowable Hamming distance [0, 4]. */
  readonly maxDistance?: number;
  /** Minimum similarity score threshold [0.0, 1.0]. */
  readonly minSimilarityScore?: number;
  /** Whether to include detailed per-grapheme breakdown. */
  readonly includeOrganBreakdown?: boolean;
  /** Custom lexicon entries to enrich or supplement matching. */
  readonly customLexicon?: readonly {
    readonly lemma: string;
    readonly transliteration?: string;
    readonly definition?: string;
    readonly language?: "hebrew" | "aramaic";
  }[];
  /** Whether sofit forms are treated as phonetically equivalent (default: true). */
  readonly allowSofitEquivalence?: boolean;
  /** Whether to normalize sofit forms to medial forms (default: false). */
  readonly normalizeSofit?: boolean;
}

/**
 * AI Agent prompt synthesis payload for `hebrew-phonetic-agent`.
 */
export interface PhoneticAgentPromptPayload {
  /** Target agent identifier. */
  readonly role: "hebrew-phonetic-agent";
  /** Agent role and lifecycle operational context. */
  readonly systemInstructions: string;
  /** Specific analysis task prompt. */
  readonly task: string;
  /** Structured input data and phonetic metrics. */
  readonly inputData: Record<string, unknown>;
  /** Deterministic suggested scoring and linguistic interpretation rationale. */
  readonly suggestedScoring: {
    readonly confidence: PhoneticMatchConfidence;
    readonly rationale: string;
    readonly phoneticScore: number;
  };
  /** Guarantees 100% offline determinism with zero network calls. */
  readonly isOfflineDeterministic: boolean;
}

/**
 * Structured report for a single evaluated Hebrew word.
 */
export interface PhoneticEvaluationReport {
  /** Original input word. */
  readonly word: string;
  /** Normalized consonantal string. */
  readonly normalizedWord: string;
  /** 4-character soundex signature. */
  readonly soundex: string;
  /** Additive gematria value. */
  readonly gematria: number;
  /** Residue in Ring $\mathbb{Z}/22\mathbb{Z}$ [0, 21]. */
  readonly ringMod22: number;
  /** Granular per-consonant phonetic analysis. */
  readonly graphemeDetails: readonly PhoneticGraphemeAnalysis[];
  /** Speech organ distribution counts. */
  readonly organDistribution: Readonly<Record<SpeechOrganCode, number>>;
  /** Ranked list of candidate lexicon matches. */
  readonly matches: readonly PhoneticMatchResult[];
  /** Top-ranked closest candidate match, or null. */
  readonly bestMatch: PhoneticMatchResult | null;
  /** True if at least one match has distance 0. */
  readonly isRecognizedHomophone: boolean;
  /** Synthesized payload ready for `hebrew-phonetic-agent`. */
  readonly agentPromptPayload: PhoneticAgentPromptPayload;

  /** Human-readable text inspection block. */
  toString(): string;
  /** Plain serializable JSON object. */
  toJSON(): Record<string, unknown>;
  /** Aligned ASCII table for terminal DevEx debugging. */
  toDebugTable(): string;
}

/**
 * Aggregate report for a batch of evaluated Hebrew words.
 */
export interface BatchPhoneticEvaluationReport {
  /** Total count of words evaluated. */
  readonly totalEvaluated: number;
  /** Individual evaluation reports. */
  readonly reports: readonly PhoneticEvaluationReport[];
  /** Count of words matching at least one homophone. */
  readonly homophoneCount: number;
  /** Average similarity score across all evaluated words. */
  readonly averageSimilarity: number;

  /** Formats a batch summary inspection block. */
  toString(): string;
  /** Serializes the batch report to JSON. */
  toJSON(): Record<string, unknown>;
  /** Generates an aligned terminal ASCII table for all batch items. */
  toDebugTable(): string;
}

/**
 * Flexible input parameter for phonetic evaluation functions.
 */
export type PhoneticEvaluationInput =
  | string
  | readonly string[]
  | {
      readonly words: readonly string[];
    };
