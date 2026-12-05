/**
 * @file morphology.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Linguistic Paleography & Morphology and Removal of Biblical-Only Filter Restrictions
 * across Lexicon Services (TB-162) in Ring Z/22Z.
 *
 * Rules:
 * - Zero runtime code.
 * - Zero imports from runtime libraries.
 * - Zero external dependencies.
 * - Zero `: any` types.
 * - Zero type-checking suppressions.
 */

/**
 * Historical eras represented in the expanded ancient Semitic corpus.
 */
export type CorpusEra =
  | "biblical"
  | "mishnaic"
  | "talmudic"
  | "midrashic"
  | "aramaic"
  | "medieval"
  | "post-biblical";

/**
 * Full corpus classification tag, including unrestricted and unknown.
 */
export type CorpusClassification = CorpusEra | "unrestricted" | "unknown";

/**
 * Ancient Semitic languages sharing the 22-letter consonantal alphabet in Ring Z/22Z.
 */
export type SemiticLanguage = "hebrew" | "aramaic";

/**
 * Physiological speech organ codes based on classical Sefer Yetzirah taxonomy (2:3).
 * G: Gutturals (גרוניות, Throat)
 * P: Palatals (חיכיות, Palate)
 * L: Linguals (לשוניות, Tongue)
 * D: Dentals (שיניות, Teeth)
 * B: Labials (שפתיות, Lips)
 */
export type SpeechOrganCode = "G" | "P" | "L" | "D" | "B";

/**
 * English names of the 5 anatomical speech organs.
 */
export type SpeechOrganName =
  | "Guttural"
  | "Palatal"
  | "Lingual"
  | "Dental"
  | "Labial";

/**
 * Badge descriptor for anatomical speech organ visualizers.
 */
export interface SpeechOrganBadge {
  /** Single-character organ identifier ('G', 'P', 'L', 'D', 'B'). */
  readonly code: SpeechOrganCode;
  /** English anatomical designation. */
  readonly name: SpeechOrganName;
  /** Classical Hebrew anatomical name. */
  readonly hebrewName: string;
  /** Physiological site of articulation. */
  readonly anatomicalSite: string;
  /** Consonant graphemes belonging to this organ. */
  readonly letters: readonly string[];
}

/**
 * Classification of spelling variation between plene and defective forms.
 */
export type SpellingVariantKind = "original" | "defective" | "plene";

/**
 * Configuration options for generating plene (Ktiv Male) and defective (Ktiv Kaser) spelling variants.
 */
export interface SpellingVariantOptions {
  /** If true, expands defective words by inserting medial matres lectionis (ו, י). */
  readonly expandMale?: boolean;
  /** If true, reduces plene words by stripping medial matres lectionis. */
  readonly reduceKaser?: boolean;
  /** Maximum number of combinatorial variations to emit. */
  readonly maxVariants?: number;
}

/**
 * Configuration options for padding or reducing words to fit a target matrix dimension.
 */
export interface TargetPadderOptions extends SpellingVariantOptions {
  /** If true, falls back to raw truncation or padding if no morphological variant matches. */
  readonly allowFallback?: boolean;
}

/**
 * Represents a single Qeri-Ketiv scribal substitution within a verse or candidate sequence.
 */
export interface QeriKetivSubstitution {
  /** Zero-based word index in the candidate sequence. */
  readonly wordIndex: number;
  /** The written form preserved in the Masoretic / scribal text. */
  readonly ketiv: string;
  /** The liturgical / vocalized form read aloud. */
  readonly qeri: string;
  /** Which reading hypothesis was applied in this branch. */
  readonly applied: "ketiv" | "qeri";
  /** Historical era classification of the substitution. */
  readonly era?: CorpusEra;
  /** Linguistic category (e.g. 'epicene-archaism', 'perpetual-qeri', 'euphemism'). */
  readonly category?: string;
}

/**
 * A branch in the Qeri-Ketiv hypothesis DAG.
 */
export interface BranchingHypothesis {
  /** Unique hypothesis identifier. */
  readonly branchId: string;
  /** Word tokens corresponding to this reading branch. */
  readonly words: readonly string[];
  /** Applied scribal substitutions. */
  readonly substitutions: readonly QeriKetivSubstitution[];
}

/**
 * Configuration options for Masoretic Qeri-Ketiv evaluation.
 */
export interface QeriKetivOptions {
  /** Maximum combinatorial reading branches to generate. */
  readonly maxBranches?: number;
  /** If true, includes expanded Talmudic and Aramaic scribal variants. */
  readonly includeTalmudic?: boolean;
  /** Custom dictionary mapping Ketiv forms to Qeri forms. */
  readonly customDict?: ReadonlyMap<string, string>;
}

/**
 * The tier at which a candidate word successfully cleared the linguistic sieve.
 */
export type AdmittedTier =
  | "exact"
  | "spelling-variant"
  | "qeri-ketiv"
  | "phonetic"
  | "ai"
  | "none";

/**
 * Metadata record for an entry in the ancient Semitic lexicon corpus.
 */
export interface LexiconCorpusEntry {
  /** Historical era/period of the lemma. */
  readonly era: CorpusEra;
  /** Semitic language classification. */
  readonly language: SemiticLanguage;
  /** Optional concise definition or gloss. */
  readonly definition?: string;
}

/**
 * Individual evaluation result for a candidate token filtered through the sieve.
 */
export interface CandidateEvaluationResult {
  /** Raw candidate input token. */
  readonly word: string;
  /** Consonantal normalized representation (stripped of niqqud and punctuation). */
  readonly normalized: string;
  /** Additive gematria value in classical Hebrew computation. */
  readonly gematria: number;
  /** Closed Euclidean modular residue in Ring Z/22Z [0, 21]. */
  readonly ringOrdinal: number;
  /** 4-character anatomical speech organ soundex signature (e.g. 'DLB0'). */
  readonly soundex: string;
  /** Constituent speech organ codes in sequence. */
  readonly speechOrgans: readonly SpeechOrganCode[];
  /** Whether the candidate satisfied the active filtration criteria. */
  readonly isValid: boolean;
  /** Winning tier in the cascade ('exact', 'spelling-variant', 'phonetic', etc.). */
  readonly admittedTier: AdmittedTier;
  /** Corpus era or origin of the admitted lemma. */
  readonly corpusClassification: CorpusClassification;
  /** Language classification of the lemma. */
  readonly language: SemiticLanguage;
  /** All morphological spelling variants generated for this token. */
  readonly variants: readonly string[];
  /** True if the lemma originates in the canonical biblical corpus. */
  readonly isBiblical: boolean;
  /**
   * True if this candidate was admitted specifically because biblical-only filter
   * restrictions were lifted under TB-162 (e.g., Talmudic, Mishnaic, or Aramaic lemma).
   */
  readonly admittedDueToLiftingRestrictions: boolean;
}

/**
 * Options configuring the unrestricted corpus sieve pipeline (Step 42).
 */
export interface UnrestrictedSieveOptions {
  /**
   * Under TB-162, defaults to true. When true, admits non-biblical ancient Semitic
   * vocabulary (Talmudic, Mishnaic, Midrashic, Aramaic). When false, enforces legacy
   * biblical-only filtration.
   */
  readonly liftBiblicalRestrictions?: boolean;
  /** Filter candidate words to specific historical eras or 'all'. */
  readonly allowedEras?: readonly CorpusEra[] | "all";
  /** Filter candidate words to specific Semitic languages or 'all'. */
  readonly allowedLanguages?: readonly SemiticLanguage[] | "all";
  /** If true, enables Tier 4 phonetic soundex organ clustering. */
  readonly allowPhonetic?: boolean;
  /** If true, enables Tier 2 plene/defective spelling variant matching. */
  readonly allowSpellingVariants?: boolean;
  /** If true, enables Tier 3 Qeri-Ketiv scribal reading substitution matching. */
  readonly allowQeriKetiv?: boolean;
  /** Threshold score for local AI semantic evaluation [0.0, 1.0]. */
  readonly minAIScore?: number;
  /** Optional target word length for matrix dimensional constraints. */
  readonly targetLength?: number;
  /** Custom lexicon corpus dictionary for offline evaluation. */
  readonly lexiconCorpus?: ReadonlyMap<string, LexiconCorpusEntry>;
}

/**
 * DevEx inspection summary for unrestricted linguistic morphology sieve execution.
 */
export interface UnrestrictedSieveSummary {
  /** Total number of candidate tokens evaluated. */
  readonly totalCandidates: number;
  /** Number of candidates meeting active admission criteria. */
  readonly admittedCount: number;
  /** Number of candidates rejected. */
  readonly rejectedCount: number;
  /** Count of admitted words originating in the biblical corpus. */
  readonly biblicalCount: number;
  /** Count of admitted words originating outside the biblical corpus (TB-162). */
  readonly nonBiblicalCount: number;
  /** Distribution of winning tiers across admitted candidates. */
  readonly tierBreakdown: Readonly<Record<AdmittedTier, number>>;
  /** Distribution of initial consonant speech organs across candidates. */
  readonly speechOrganDistribution: Readonly<Record<SpeechOrganCode, number>>;
  /** Per-candidate detailed evaluation results. */
  readonly results: readonly CandidateEvaluationResult[];
  /** Formats a human-readable ASCII inspection block. */
  toString(): string;
  /** Serializes the summary to a pure JSON-compatible object. */
  toJSON(): Record<string, unknown>;
  /** Generates an ASCII visual table for debugging and logging. */
  toDebugTable(): string;
  /**
   * Generates a Plene vs. Defective Branching Tree diagram with dimension fit
   * and the 5 anatomical speech organ soundex badges.
   */
  renderBranchingTree(): string;
}

/**
 * Configuration options for consonantal normalization in morphology services.
 */
export interface MorphologyNormalizationOptions {
  /** If true, maps final forms (ך, ם, ן, ף, ץ) to medial forms (כ, מ, נ, פ, צ). */
  readonly normalizeSofit?: boolean;
  /** If true, removes whitespace and non-consonantal punctuation. */
  readonly stripPunctuation?: boolean;
}
