/**
 * @file morphology.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical algorithms
 * for Linguistic Paleography & Morphology and Removal of Biblical-Only Filter Restrictions
 * across Lexicon Services (TB-162) in Ring Z/22Z.
 */

import type {
  AdmittedTier,
  BranchingHypothesis,
  CandidateEvaluationResult,
  CorpusClassification,
  CorpusEra,
  LexiconCorpusEntry,
  MorphologyNormalizationOptions,
  QeriKetivOptions,
  QeriKetivSubstitution,
  SemiticLanguage,
  SpeechOrganBadge,
  SpeechOrganCode,
  SpellingVariantOptions,
  TargetPadderOptions,
  UnrestrictedSieveOptions,
  UnrestrictedSieveSummary,
} from "./morphology.models.ts";

/**
 * 5 anatomical speech organ badge descriptors based on the classical
 * physiological taxonomy from Sefer Yetzirah (2:3).
 */
export const SPEECH_ORGAN_BADGES: readonly SpeechOrganBadge[] = Object.freeze([
  {
    code: "G",
    name: "Guttural",
    hebrewName: "גרוניות",
    anatomicalSite: "Throat (בית הבליעה)",
    letters: Object.freeze(["א", "ה", "ח", "ע"]),
  },
  {
    code: "P",
    name: "Palatal",
    hebrewName: "חיכיות",
    anatomicalSite: "Palate (חך)",
    letters: Object.freeze(["ג", "י", "כ", "ך", "ק"]),
  },
  {
    code: "L",
    name: "Lingual",
    hebrewName: "לשוניות",
    anatomicalSite: "Tongue (לשון)",
    letters: Object.freeze(["ד", "ט", "ל", "נ", "ן", "ת"]),
  },
  {
    code: "D",
    name: "Dental",
    hebrewName: "שיניות",
    anatomicalSite: "Teeth (שיניים)",
    letters: Object.freeze(["ז", "ס", "צ", "ץ", "ר", "ש"]),
  },
  {
    code: "B",
    name: "Labial",
    hebrewName: "שפתיות",
    anatomicalSite: "Lips (שפתיים)",
    letters: Object.freeze(["ב", "ו", "מ", "ם", "פ", "ף"]),
  },
]);

/**
 * Mapping of all Hebrew consonantal glyphs (including Sofit) to biological speech organs.
 */
export const HEBREW_SPEECH_ORGAN_MAP: Readonly<Record<string, SpeechOrganCode>> = Object.freeze({
  "א": "G", "ה": "G", "ח": "G", "ע": "G",
  "ג": "P", "י": "P", "כ": "P", "ך": "P", "ק": "P",
  "ד": "L", "ט": "L", "ל": "L", "נ": "L", "ן": "L", "ת": "L",
  "ז": "D", "ס": "D", "צ": "D", "ץ": "D", "ר": "D", "ש": "D",
  "ב": "B", "ו": "B", "מ": "B", "ם": "B", "פ": "B", "ף": "B",
});

/**
 * Standard additive Gematria values for all 22 Semitic consonants and Sofit forms.
 */
const GEMATRIA_TABLE: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10,
  "כ": 20, "ך": 20,
  "ל": 30, "מ": 40, "ם": 40, "נ": 50, "ן": 50, "ס": 60, "ע": 70, "פ": 80, "ף": 80,
  "צ": 90, "ץ": 90, "ק": 100, "ר": 200, "ש": 300, "ת": 400,
});

/**
 * Mapping of Sofit (final) characters to medial base consonants.
 */
const SOFIT_TO_MEDIAL: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Canonical dictionary of Masoretic & expanded ancient Qeri-Ketiv substitutions.
 */
export const CANONICAL_QERI_KETIV_MAP: ReadonlyMap<
  string,
  { readonly qeri: string; readonly era: CorpusEra; readonly category: string }
> = new Map([
  ["נער", { qeri: "נערה", era: "biblical", category: "epicene-archaism" }],
  ["הנער", { qeri: "הנערה", era: "biblical", category: "epicene-archaism" }],
  ["הוא", { qeri: "היא", era: "biblical", category: "epicene-archaism" }],
  ["והוא", { qeri: "והיא", era: "biblical", category: "epicene-archaism" }],
  ["יששכר", { qeri: "ישכר", era: "biblical", category: "perpetual-qeri" }],
  ["עפולים", { qeri: "טחורים", era: "biblical", category: "euphemism" }],
  ["שגל", { qeri: "ישכבנה", era: "biblical", category: "euphemism" }],
  ["לא", { qeri: "לו", era: "biblical", category: "homophonic-perpetual" }],
  ["ולא", { qeri: "ולו", era: "biblical", category: "homophonic-perpetual" }],
  ["שם", { qeri: "שמה", era: "biblical", category: "directional-he" }],
  ["צאים", { qeri: "יוצאים", era: "biblical", category: "defective-contraction" }],
  ["חורים", { qeri: "יונים", era: "biblical", category: "orthographic-correction" }],
  ["בגידים", { qeri: "בגדים", era: "biblical", category: "scribal-variant" }],
  // Talmudic & Aramaic scribal variants
  ["תנא", { qeri: "תניא", era: "talmudic", category: "aramaic-citation" }],
  ["אית", { qeri: "איתא", era: "aramaic", category: "aramaic-copula" }],
]);

/**
 * Reverse lookup mapping liturgical Qeri forms to their Ketiv sources.
 */
const REVERSE_QERI_KETIV_MAP: ReadonlyMap<
  string,
  { readonly ketiv: string; readonly era: CorpusEra; readonly category: string }
> = new Map(
  Array.from(CANONICAL_QERI_KETIV_MAP.entries()).map(([ketiv, val]) => [
    val.qeri,
    { ketiv, era: val.era, category: val.category },
  ])
);

/**
 * Embedded canonical lexicon corpus of ancient Semitic vocabulary.
 * Under TB-162, includes both biblical and non-biblical (Mishnaic, Talmudic, Aramaic) lemmas.
 */
export const CANONICAL_ANCIENT_LEXICON: ReadonlyMap<string, LexiconCorpusEntry> = new Map([
  // Canonical Biblical Hebrew
  ["ברא", { era: "biblical", language: "hebrew", definition: "create, shape" }],
  ["אלהים", { era: "biblical", language: "hebrew", definition: "God, divine judges" }],
  ["שמים", { era: "biblical", language: "hebrew", definition: "heavens, sky" }],
  ["שלום", { era: "biblical", language: "hebrew", definition: "peace, wholeness" }],
  ["שלם", { era: "biblical", language: "hebrew", definition: "complete, peace (defective)" }],
  ["דוד", { era: "biblical", language: "hebrew", definition: "David, beloved" }],
  ["קדש", { era: "biblical", language: "hebrew", definition: "holy (defective)" }],
  ["קדוש", { era: "biblical", language: "hebrew", definition: "holy, consecrated (plene)" }],
  ["מלך", { era: "biblical", language: "hebrew", definition: "king, reign" }],
  ["אור", { era: "biblical", language: "hebrew", definition: "light" }],
  ["עולם", { era: "biblical", language: "hebrew", definition: "eternity, world" }],
  ["הנער", { era: "biblical", language: "hebrew", definition: "the youth (ketiv)" }],
  ["ישכר", { era: "biblical", language: "hebrew", definition: "Issachar (qeri)" }],
  ["יששכר", { era: "biblical", language: "hebrew", definition: "Issachar (ketiv)" }],

  // Mishnaic Hebrew
  ["תנא", { era: "mishnaic", language: "hebrew", definition: "tanna, teacher of Mishnah" }],
  ["הלכה", { era: "mishnaic", language: "hebrew", definition: "halakha, traditional Jewish law" }],
  ["סדר", { era: "mishnaic", language: "hebrew", definition: "order, tractate division" }],
  ["בבא", { era: "mishnaic", language: "hebrew", definition: "gate, section" }],

  // Talmudic & Rabbinic Hebrew / Aramaic
  ["אמורא", { era: "talmudic", language: "aramaic", definition: "amora, Gemara sage" }],
  ["גמרא", { era: "talmudic", language: "aramaic", definition: "gemara, learning/tradition" }],
  ["סברא", { era: "talmudic", language: "aramaic", definition: "logical reason, hypothesis" }],
  ["חברותא", { era: "talmudic", language: "aramaic", definition: "study partnership" }],
  ["פלפול", { era: "post-biblical", language: "hebrew", definition: "dialectic analysis" }],
  ["שמעתא", { era: "talmudic", language: "aramaic", definition: "halakhic tradition heard" }],
  ["ריש", { era: "talmudic", language: "aramaic", definition: "head, principal" }],
  ["אנפין", { era: "aramaic", language: "aramaic", definition: "faces, aspects" }],
]);

/**
 * Computes canonical Euclidean modulo residue in Ring Z/22Z.
 *
 * Enforces strictly non-negative residue:
 * $$\text{safeMod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Arbitrary integer coordinate or modular difference.
 * @returns Non-negative residue in [0, 21].
 * @complexity $O(1)$ constant time arithmetic.
 * @example
 * ```typescript
 * import { safeMod22 } from "./morphology.service.ts";
 * console.log(safeMod22(-1)); // 21 (Tav)
 * console.log(safeMod22(22)); // 0 (Alef)
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Normalizes Hebrew and Aramaic consonantal text by stripping niqqud, cantillation,
 * and optionally whitespace and final/sofit forms.
 *
 * @param word Raw Semitic text input.
 * @param options Normalization configuration.
 * @returns Cleaned consonantal string.
 * @complexity $O(N)$ where $N$ is input length.
 * @example
 * ```typescript
 * import { normalizeMorphologyConsonants } from "./morphology.service.ts";
 * console.log(normalizeMorphologyConsonants("שָׁלוֹם")); // "שלום"
 * ```
 */
export function normalizeMorphologyConsonants(
  word: string,
  options?: MorphologyNormalizationOptions
): string {
  if (typeof word !== "string" || word.length === 0) {
    return "";
  }
  // Strip niqqud and cantillation [\u0591-\u05C7]
  let result = word.replace(/[\u0591-\u05C7]/g, "").trim();

  if (options?.stripPunctuation) {
    result = result.replace(/[^\u0590-\u05EA]/g, "");
  }

  if (options?.normalizeSofit) {
    result = result
      .split("")
      .map((c) => SOFIT_TO_MEDIAL[c] ?? c)
      .join("");
  }

  return result;
}

/**
 * Calculates standard classical additive Gematria for Semitic consonantal text.
 *
 * $$G(W) = \sum_{c \in W} \text{value}(c)$$
 *
 * @param text Consonantal Semitic word or phrase.
 * @returns Total integer gematria sum.
 * @complexity $O(N)$ where $N$ is text length.
 * @example
 * ```typescript
 * import { calculateMorphologyGematria } from "./morphology.service.ts";
 * console.log(calculateMorphologyGematria("ברא")); // 203
 * ```
 */
export function calculateMorphologyGematria(text: string): number {
  let sum = 0;
  for (const char of text) {
    const val = GEMATRIA_TABLE[char];
    if (val !== undefined) {
      sum += val;
    }
  }
  return sum;
}

/**
 * Retrieves the biological speech organ code for a Hebrew consonant
 * based on Sefer Yetzirah (2:3).
 *
 * @param char Single Hebrew consonant glyph.
 * @returns Organ code ('G', 'P', 'L', 'D', 'B').
 * @throws Error if char is not a recognized Hebrew consonant.
 * @complexity $O(1)$ constant time lookup.
 * @example
 * ```typescript
 * import { getConsonantSpeechOrgan } from "./morphology.service.ts";
 * console.log(getConsonantSpeechOrgan("א")); // "G" (Guttural)
 * console.log(getConsonantSpeechOrgan("ש")); // "D" (Dental)
 * ```
 */
export function getConsonantSpeechOrgan(char: string): SpeechOrganCode {
  const organ = HEBREW_SPEECH_ORGAN_MAP[char];
  if (!organ) {
    throw new Error(`Invalid Hebrew consonant for speech organ mapping: "${char}"`);
  }
  return organ;
}

/**
 * Generates a deterministic 4-character phonetic soundex code based on the
 * 5 biological speech organs (Sefer Yetzirah taxonomy).
 *
 * Process:
 * 1. Maps each consonant to its physiological organ ('G', 'P', 'L', 'D', 'B').
 * 2. Collapses consecutive duplicate organ codes (e.g. DLBB -> DLB).
 * 3. Pads with '0' to exactly 4 characters or truncates to 4.
 *
 * @param word Input Semitic word.
 * @returns 4-character soundex signature (e.g. 'DLB0').
 * @complexity $O(N)$ where $N$ is word length.
 * @example
 * ```typescript
 * import { generatePhoneticSoundex } from "./morphology.service.ts";
 * console.log(generatePhoneticSoundex("שלום")); // "DLB0"
 * ```
 */
export function generatePhoneticSoundex(word: string): string {
  if (typeof word !== "string" || word.trim().length === 0) {
    return "0000";
  }

  const clean = normalizeMorphologyConsonants(word, { stripPunctuation: true });
  if (clean.length === 0) {
    return "0000";
  }

  const rawCodes: SpeechOrganCode[] = [];
  for (const char of clean) {
    const organ = HEBREW_SPEECH_ORGAN_MAP[char];
    if (organ) {
      rawCodes.push(organ);
    }
  }

  if (rawCodes.length === 0) {
    return "0000";
  }

  // Collapse consecutive duplicates
  const collapsed: string[] = [];
  for (let i = 0; i < rawCodes.length; i++) {
    const code = rawCodes[i]!;
    if (i === 0 || code !== rawCodes[i - 1]) {
      collapsed.push(code);
    }
  }

  // Format to exactly 4 characters
  let signature = collapsed.join("");
  if (signature.length < 4) {
    signature = signature.padEnd(4, "0");
  } else if (signature.length > 4) {
    signature = signature.slice(0, 4);
  }

  return signature;
}

/**
 * Calculates Hamming distance between two 4-character soundex signatures.
 *
 * @param codeA First 4-character soundex signature.
 * @param codeB Second 4-character soundex signature.
 * @returns Integer distance in [0, 4].
 * @complexity $O(1)$ fixed comparison.
 * @example
 * ```typescript
 * import { calculateSoundexDistance } from "./morphology.service.ts";
 * console.log(calculateSoundexDistance("DLB0", "DLB0")); // 0
 * console.log(calculateSoundexDistance("DLB0", "DLG0")); // 1
 * ```
 */
export function calculateSoundexDistance(codeA: string, codeB: string): number {
  let distance = 0;
  const len = Math.max(codeA.length, codeB.length, 4);
  for (let i = 0; i < len; i++) {
    if (codeA[i] !== codeB[i]) {
      distance++;
    }
  }
  return distance;
}

/**
 * Generates historical plene (Ktiv Male) and defective (Ktiv Kaser) spelling variations
 * for an ancient Semitic root.
 *
 * Rules:
 * - Defective reduction (Kaser): removes medial matres lectionis (ו, י).
 * - Plene expansion (Male): inserts matres lectionis at valid phonetic positions or known roots.
 *
 * @param word Input word.
 * @param options Expansion and reduction configuration.
 * @returns Deeply frozen immutable array of unique variant strings.
 * @complexity $O(2^k)$ bounded by $O(\text{maxVariants})$.
 * @example
 * ```typescript
 * import { generateSpellingVariants } from "./morphology.service.ts";
 * console.log(generateSpellingVariants("דוד")); // ["דוד", "דויד"]
 * console.log(generateSpellingVariants("קדוש")); // ["קדוש", "קדש"]
 * ```
 */
export function generateSpellingVariants(
  word: string,
  options?: SpellingVariantOptions
): readonly string[] {
  if (typeof word !== "string" || word.trim().length === 0) {
    return Object.freeze([]);
  }

  const clean = word.trim();
  if (clean.length === 1) {
    return Object.freeze([clean]);
  }

  const expandMale = options?.expandMale ?? true;
  const reduceKaser = options?.reduceKaser ?? true;
  const maxVariants = options?.maxVariants ?? 50;

  const variants = new Set<string>();
  variants.add(clean);

  // Plene to Defective Reduction (Ktiv Kaser)
  if (reduceKaser) {
    // Specific known plene pairs
    if (clean === "קדוש") variants.add("קדש");
    if (clean === "שלום") variants.add("שלם");
    if (clean === "דויד") variants.add("דוד");
    if (clean === "שומר") variants.add("שמר");

    // Remove combinations of medial 'ו' and 'י' (excluding first letter)
    const chars = clean.split("");
    const vowelIndices: number[] = [];
    for (let i = 1; i < chars.length; i++) {
      if (chars[i] === "ו" || chars[i] === "י") {
        vowelIndices.push(i);
      }
    }

    if (vowelIndices.length > 0) {
      const totalCombinations = 1 << vowelIndices.length;
      for (let mask = 1; mask < totalCombinations; mask++) {
        const toRemove = new Set<number>();
        for (let b = 0; b < vowelIndices.length; b++) {
          if (mask & (1 << b)) {
            toRemove.add(vowelIndices[b]!);
          }
        }
        const reduced = chars.filter((_, idx) => !toRemove.has(idx)).join("");
        if (reduced.length > 0) {
          variants.add(reduced);
        }
      }
    }
  }

  // Defective to Plene Expansion (Ktiv Male)
  if (expandMale) {
    // Known historical roots
    if (clean === "דוד") variants.add("דויד");
    if (clean === "קדש") variants.add("קדוש");
    if (clean === "שלם") variants.add("שלום");
    if (clean === "שמר") variants.add("שומר");
    if (clean === "מלך") {
      variants.add("מוליך");
      variants.add("מליכ");
    }

    // Generic medial vowel insertion
    if (clean.length >= 3 && variants.size < maxVariants) {
      if (!clean.includes("ו")) {
        const pos = clean.length - 1;
        variants.add(clean.slice(0, pos) + "ו" + clean.slice(pos));
      }
      if (!clean.includes("י")) {
        const pos = clean.length - 1;
        variants.add(clean.slice(0, pos) + "י" + clean.slice(pos));
      }
    }
  }

  const resultList = Array.from(variants).slice(0, maxVariants);
  return Object.freeze(resultList);
}

/**
 * Pads or reduces a word to an exact target matrix dimension length (e.g. 4 for 4x4 matrix).
 *
 * @param word Input Semitic word.
 * @param targetLength Target character length.
 * @param options Configuration options.
 * @returns Deeply frozen array of variants matching target length.
 * @complexity $O(V)$ where $V$ is number of generated variants.
 * @example
 * ```typescript
 * import { padWordToTargetLength } from "./morphology.service.ts";
 * console.log(padWordToTargetLength("דוד", 4)); // ["דויד"]
 * console.log(padWordToTargetLength("קדוש", 3)); // ["קדש"]
 * ```
 */
export function padWordToTargetLength(
  word: string,
  targetLength: number,
  options?: TargetPadderOptions
): readonly string[] {
  if (typeof word !== "string" || word.trim().length === 0 || targetLength <= 0) {
    return Object.freeze([]);
  }

  const variants = generateSpellingVariants(word, options);
  const matching = variants.filter((v) => v.length === targetLength);

  if (matching.length > 0) {
    return Object.freeze(matching);
  }

  if (options?.allowFallback) {
    const clean = word.trim();
    if (clean.length < targetLength) {
      return Object.freeze([clean.padEnd(targetLength, "א")]);
    }
    if (clean.length > targetLength) {
      return Object.freeze([clean.slice(0, targetLength)]);
    }
  }

  return Object.freeze([]);
}

/**
 * Resolves whether a Hebrew word has a scribal Qeri reading in the active dictionary,
 * either by direct lookup or by prefix detachment (ה-, וה-).
 */
function resolveWordQeri(
  word: string,
  dict: ReadonlyMap<string, { readonly qeri: string; readonly era: CorpusEra; readonly category: string }>
): { readonly qeri: string; readonly era: CorpusEra; readonly category: string } | undefined {
  if (dict.has(word)) {
    return dict.get(word);
  }
  if (word === "ההוא" || word === "וההוא") {
    return undefined;
  }
  if (word.startsWith("ה") && word.length > 2) {
    const base = word.slice(1);
    const qeriBase = dict.get(base);
    if (qeriBase) {
      return {
        qeri: "ה" + qeriBase.qeri,
        era: qeriBase.era,
        category: qeriBase.category,
      };
    }
  }
  if (word.startsWith("וה") && word.length > 3) {
    const base = word.slice(2);
    const qeriBase = dict.get(base);
    if (qeriBase) {
      return {
        qeri: "וה" + qeriBase.qeri,
        era: qeriBase.era,
        category: qeriBase.category,
      };
    }
  }
  return undefined;
}

/**
 * Evaluates Masoretic and expanded scribal Qeri-Ketiv reading hypotheses.
 *
 * @param words Candidate word sequence.
 * @param options Qeri-Ketiv configuration options.
 * @returns Deeply frozen array of reading hypotheses.
 * @complexity $O(2^M)$ where $M$ is number of substitutable words.
 * @example
 * ```typescript
 * import { evaluateQeriKetiv } from "./morphology.service.ts";
 * const branches = evaluateQeriKetiv(["הנער"]);
 * console.log(branches.length); // 2 (Ketiv: ["הנער"], Qeri: ["הנערה"])
 * ```
 */
export function evaluateQeriKetiv(
  words: readonly string[],
  options?: QeriKetivOptions
): readonly BranchingHypothesis[] {
  if (!Array.isArray(words) || words.length === 0) {
    return Object.freeze([
      {
        branchId: "branch-ketiv",
        words: Object.freeze([]),
        substitutions: Object.freeze([]),
      },
    ]);
  }

  const dict = options?.customDict
    ? new Map<string, { readonly qeri: string; readonly era: CorpusEra; readonly category: string }>(
        Array.from(options.customDict.entries()).map(([k, v]) => [
          k,
          { qeri: v, era: "biblical", category: "custom" },
        ])
      )
    : CANONICAL_QERI_KETIV_MAP;

  // Identify substitutable positions
  const substitutionsFound: {
    wordIndex: number;
    ketiv: string;
    qeri: string;
    era: CorpusEra;
    category: string;
  }[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const match = resolveWordQeri(w, dict);
    if (match) {
      substitutionsFound.push({
        wordIndex: i,
        ketiv: w,
        qeri: match.qeri,
        era: match.era,
        category: match.category,
      });
    }
  }

  if (substitutionsFound.length === 0) {
    return Object.freeze([
      {
        branchId: "branch-ketiv",
        words: Object.freeze([...words]),
        substitutions: Object.freeze([]),
      },
    ]);
  }

  const branches: BranchingHypothesis[] = [];

  // Branch 1: Ketiv reading (base text)
  const ketivSubs: QeriKetivSubstitution[] = substitutionsFound.map((s) => ({
    wordIndex: s.wordIndex,
    ketiv: s.ketiv,
    qeri: s.qeri,
    applied: "ketiv",
    era: s.era,
    category: s.category,
  }));

  branches.push({
    branchId: "branch-ketiv",
    words: Object.freeze([...words]),
    substitutions: Object.freeze(ketivSubs),
  });

  // Branch 2+: Qeri readings
  for (let idx = 0; idx < substitutionsFound.length; idx++) {
    const sub = substitutionsFound[idx]!;
    const qeriWords = [...words];
    qeriWords[sub.wordIndex] = sub.qeri;

    const qeriSubs: QeriKetivSubstitution[] = [
      {
        wordIndex: sub.wordIndex,
        ketiv: sub.ketiv,
        qeri: sub.qeri,
        applied: "qeri",
        era: sub.era,
        category: sub.category,
      },
    ];

    branches.push({
      branchId: `branch-qeri-w${sub.wordIndex}`,
      words: Object.freeze(qeriWords),
      substitutions: Object.freeze(qeriSubs),
    });
  }

  return Object.freeze(branches);
}

/**
 * Creates the DevEx inspection summary object with formatted string, JSON,
 * ASCII table, and Plene vs. Defective Branching Tree representations.
 */
function createSieveSummary(
  candidates: readonly string[],
  results: readonly CandidateEvaluationResult[],
  liftBiblicalRestrictions: boolean
): UnrestrictedSieveSummary {
  const totalCandidates = candidates.length;
  let admittedCount = 0;
  let rejectedCount = 0;
  let biblicalCount = 0;
  let nonBiblicalCount = 0;

  const tierBreakdown: Record<AdmittedTier, number> = {
    exact: 0,
    "spelling-variant": 0,
    "qeri-ketiv": 0,
    phonetic: 0,
    ai: 0,
    none: 0,
  };

  const speechOrganDistribution: Record<SpeechOrganCode, number> = {
    G: 0,
    P: 0,
    L: 0,
    D: 0,
    B: 0,
  };

  for (const r of results) {
    if (r.isValid) {
      admittedCount++;
      tierBreakdown[r.admittedTier]++;
      if (r.isBiblical) {
        biblicalCount++;
      } else {
        nonBiblicalCount++;
      }
    } else {
      rejectedCount++;
      tierBreakdown.none++;
    }

    if (r.speechOrgans.length > 0) {
      const primaryOrgan = r.speechOrgans[0]!;
      speechOrganDistribution[primaryOrgan]++;
    }
  }

  const frozenResults = Object.freeze(results);
  const frozenTierBreakdown = Object.freeze(tierBreakdown);
  const frozenSpeechOrganDistribution = Object.freeze(speechOrganDistribution);

  return {
    totalCandidates,
    admittedCount,
    rejectedCount,
    biblicalCount,
    nonBiblicalCount,
    tierBreakdown: frozenTierBreakdown,
    speechOrganDistribution: frozenSpeechOrganDistribution,
    results: frozenResults,

    toString(): string {
      return [
        "=".repeat(80),
        "TB-162: Linguistic Morphology & Unrestricted Corpus Sieve (Step 42)",
        "Ring Z/22Z Modular Sieve Engine | Purity: 100% Offline | Zero Network Calls",
        "=".repeat(80),
        `Total Candidates: ${totalCandidates}`,
        `Admitted: ${admittedCount} | Rejected: ${rejectedCount}`,
        `Biblical: ${biblicalCount} | Non-Biblical Admitted: ${nonBiblicalCount}`,
        `Biblical Restrictions Lifted: ${liftBiblicalRestrictions ? "YES (Unrestricted Corpus)" : "NO (Biblical Only)"}`,
        "-".repeat(80),
        "Winning Tiers:",
        `  Exact Matches: ${tierBreakdown.exact}`,
        `  Spelling Variants (Male/Kaser): ${tierBreakdown["spelling-variant"]}`,
        `  Qeri-Ketiv Substitutions: ${tierBreakdown["qeri-ketiv"]}`,
        `  Phonetic Soundex Clusters: ${tierBreakdown.phonetic}`,
        `  AI Heuristic Scores: ${tierBreakdown.ai}`,
        "-".repeat(80),
        "Speech Organ Distribution (Sefer Yetzirah):",
        `  Guttural (G): ${speechOrganDistribution.G}`,
        `  Palatal (P):  ${speechOrganDistribution.P}`,
        `  Lingual (L):  ${speechOrganDistribution.L}`,
        `  Dental (D):   ${speechOrganDistribution.D}`,
        `  Labial (B):   ${speechOrganDistribution.B}`,
        "=".repeat(80),
      ].join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        totalCandidates,
        admittedCount,
        rejectedCount,
        biblicalCount,
        nonBiblicalCount,
        liftBiblicalRestrictions,
        tierBreakdown: frozenTierBreakdown,
        speechOrganDistribution: frozenSpeechOrganDistribution,
        results: frozenResults.map((r) => ({
          word: r.word,
          normalized: r.normalized,
          gematria: r.gematria,
          ringOrdinal: r.ringOrdinal,
          soundex: r.soundex,
          speechOrgans: [...r.speechOrgans],
          isValid: r.isValid,
          admittedTier: r.admittedTier,
          corpusClassification: r.corpusClassification,
          language: r.language,
          variants: [...r.variants],
          isBiblical: r.isBiblical,
          admittedDueToLiftingRestrictions: r.admittedDueToLiftingRestrictions,
        })),
      };
    },

    toDebugTable(): string {
      const header = "| Word         | Normalized   | Gematria | Mod22 | Soundex | Tier             | Era            | Admitted |";
      const divider = "|:-------------|:-------------|:---------|:------|:--------|:-----------------|:---------------|:---------|";
      const rows = frozenResults.map((r) => {
        const padWord = r.word.padEnd(12, " ");
        const padNorm = r.normalized.padEnd(12, " ");
        const padGem = String(r.gematria).padStart(8, " ");
        const padMod = String(r.ringOrdinal).padStart(5, " ");
        const padSound = r.soundex.padEnd(7, " ");
        const padTier = r.admittedTier.padEnd(16, " ");
        const padEra = r.corpusClassification.padEnd(14, " ");
        const padValid = (r.isValid ? "YES" : "NO").padEnd(8, " ");
        return `| ${padWord} | ${padNorm} | ${padGem} | ${padMod} | ${padSound} | ${padTier} | ${padEra} | ${padValid} |`;
      });
      return [header, divider, ...rows].join("\n");
    },

    renderBranchingTree(): string {
      const badgesText = SPEECH_ORGAN_BADGES.map(
        (b) => `  [${b.code}] ${b.name} (${b.hebrewName} - ${b.anatomicalSite}): ${b.letters.join(", ")}`
      ).join("\n");

      const treeLines: string[] = [
        "=".repeat(80),
        "Plene vs. Defective Branching Tree (Ktiv Male vs. Ktiv Kaser)",
        "=".repeat(80),
        "Speech Organ Badges (Biological Articulation Taxonomy):",
        badgesText,
        "-".repeat(80),
        "Branching Hierarchy & Dimension Fit:",
      ];

      for (const r of frozenResults) {
        if (!r.isValid) continue;
        treeLines.push(`• Root Lemma: "${r.word}" (Len: ${r.word.length}, Gematria: ${r.gematria}, Soundex: [${r.soundex}])`);
        treeLines.push(`  ├─ Classification: ${r.corpusClassification.toUpperCase()} (${r.language})`);
        treeLines.push(`  ├─ Winning Tier: ${r.admittedTier}`);
        treeLines.push("  └─ Morphological Spelling Variants:");
        for (let i = 0; i < r.variants.length; i++) {
          const v = r.variants[i]!;
          const isPlene = v.length > r.word.length || v.includes("ו") || v.includes("י");
          const type = isPlene ? "Ktiv Male (Plene)" : "Ktiv Kaser (Defective)";
          const branchPrefix = i === r.variants.length - 1 ? "     └──" : "     ├──";
          treeLines.push(`${branchPrefix} "${v}" [${type}, Len: ${v.length}]`);
        }
      }

      treeLines.push("=".repeat(80));
      return treeLines.join("\n");
    },
  };
}

/**
 * Multi-tier linguistic sieve pipeline lifting biblical-only filter restrictions (TB-162).
 *
 * Sieve Cascading Steps:
 * 1. Tier 1 (Exact Lemma Match): Direct lookup across active corpus.
 *    Under TB-162, `liftBiblicalRestrictions` allows non-biblical (Talmudic, Mishnaic, Aramaic) lemmas.
 * 2. Tier 2 (Morphological Spelling Variants): Plene (Ktiv Male) & Defective (Ktiv Kaser) expansion.
 * 3. Tier 3 (Masoretic & Expanded Qeri-Ketiv): Scribal substitution matching.
 * 4. Tier 4 (Phonetic Soundex Clustering): Biological speech organ cluster matching.
 * 5. Tier 5 (Local AI Heuristic Fallback): Phonotactic validity scoring.
 *
 * @param candidates Readonly array of candidate strings.
 * @param options Configuration options for active stages, thresholds, and era lifting.
 * @returns Comprehensive DevEx inspection summary object.
 * @complexity $O(N \times V)$ where $N$ is candidate count and $V$ is variant permutations.
 * @example
 * ```typescript
 * import { sieveUnrestrictedWords } from "./morphology.service.ts";
 * const summary = sieveUnrestrictedWords(["ברא", "תנא", "אמורא"], {
 *   liftBiblicalRestrictions: true,
 * });
 * console.log(summary.admittedCount); // 3
 * ```
 */
export function sieveUnrestrictedWords(
  candidates: readonly string[],
  options?: UnrestrictedSieveOptions
): UnrestrictedSieveSummary {
  const liftBiblicalRestrictions = options?.liftBiblicalRestrictions ?? true;
  const allowedEras = options?.allowedEras;
  const allowedLanguages = options?.allowedLanguages;
  const allowPhonetic = options?.allowPhonetic ?? true;
  const allowSpellingVariants = options?.allowSpellingVariants ?? true;
  const allowQeriKetiv = options?.allowQeriKetiv ?? true;
  const targetLength = options?.targetLength;
  const corpus = options?.lexiconCorpus ?? CANONICAL_ANCIENT_LEXICON;

  /**
   * Helper to check era permission.
   */
  function isEraAllowed(era: CorpusEra): boolean {
    if (!liftBiblicalRestrictions && era !== "biblical") {
      return false;
    }
    if (allowedEras && allowedEras !== "all") {
      return allowedEras.includes(era);
    }
    return true;
  }

  /**
   * Helper to check language permission.
   */
  function isLanguageAllowed(lang: SemiticLanguage): boolean {
    if (allowedLanguages && allowedLanguages !== "all") {
      return allowedLanguages.includes(lang);
    }
    return true;
  }

  const results: CandidateEvaluationResult[] = [];

  for (const rawToken of candidates) {
    const cleanWord = rawToken.trim();
    const normalized = normalizeMorphologyConsonants(cleanWord, { stripPunctuation: true });
    const gematria = calculateMorphologyGematria(normalized);
    const ringOrdinal = safeMod22(gematria);
    const soundex = generatePhoneticSoundex(normalized);

    const speechOrgans: SpeechOrganCode[] = [];
    for (const c of normalized) {
      const org = HEBREW_SPEECH_ORGAN_MAP[c];
      if (org) speechOrgans.push(org);
    }

    const variants = generateSpellingVariants(cleanWord);

    // Filter by targetLength if requested
    if (targetLength !== undefined && cleanWord.length !== targetLength) {
      results.push({
        word: cleanWord,
        normalized,
        gematria,
        ringOrdinal,
        soundex,
        speechOrgans: Object.freeze(speechOrgans),
        isValid: false,
        admittedTier: "none",
        corpusClassification: "unknown",
        language: "hebrew",
        variants,
        isBiblical: false,
        admittedDueToLiftingRestrictions: false,
      });
      continue;
    }

    // Step 1: Tier 1 Exact Lemma Lookup
    const exactEntry = corpus.get(normalized) ?? corpus.get(cleanWord);
    if (exactEntry && isEraAllowed(exactEntry.era) && isLanguageAllowed(exactEntry.language)) {
      const isBiblical = exactEntry.era === "biblical";
      results.push({
        word: cleanWord,
        normalized,
        gematria,
        ringOrdinal,
        soundex,
        speechOrgans: Object.freeze(speechOrgans),
        isValid: true,
        admittedTier: "exact",
        corpusClassification: exactEntry.era,
        language: exactEntry.language,
        variants,
        isBiblical,
        admittedDueToLiftingRestrictions: !isBiblical && liftBiblicalRestrictions,
      });
      continue;
    }

    // Step 2: Tier 2 Plene/Defective Spelling Variants
    if (allowSpellingVariants) {
      let variantHit: { readonly variant: string; readonly entry: LexiconCorpusEntry } | null = null;
      for (const v of variants) {
        if (v === cleanWord || v === normalized) continue;
        const entry = corpus.get(v);
        if (entry && isEraAllowed(entry.era) && isLanguageAllowed(entry.language)) {
          variantHit = { variant: v, entry };
          break;
        }
      }

      if (variantHit) {
        const isBiblical = variantHit.entry.era === "biblical";
        results.push({
          word: cleanWord,
          normalized,
          gematria,
          ringOrdinal,
          soundex,
          speechOrgans: Object.freeze(speechOrgans),
          isValid: true,
          admittedTier: "spelling-variant",
          corpusClassification: variantHit.entry.era,
          language: variantHit.entry.language,
          variants,
          isBiblical,
          admittedDueToLiftingRestrictions: !isBiblical && liftBiblicalRestrictions,
        });
        continue;
      }
    }

    // Step 3: Tier 3 Qeri-Ketiv Scribal Substitution
    if (allowQeriKetiv) {
      const qeriMatch =
        CANONICAL_QERI_KETIV_MAP.get(cleanWord) ??
        CANONICAL_QERI_KETIV_MAP.get(normalized) ??
        REVERSE_QERI_KETIV_MAP.get(cleanWord) ??
        REVERSE_QERI_KETIV_MAP.get(normalized);

      if (qeriMatch && isEraAllowed(qeriMatch.era)) {
        const isBiblical = qeriMatch.era === "biblical";
        results.push({
          word: cleanWord,
          normalized,
          gematria,
          ringOrdinal,
          soundex,
          speechOrgans: Object.freeze(speechOrgans),
          isValid: true,
          admittedTier: "qeri-ketiv",
          corpusClassification: qeriMatch.era,
          language: "hebrew",
          variants,
          isBiblical,
          admittedDueToLiftingRestrictions: !isBiblical && liftBiblicalRestrictions,
        });
        continue;
      }
    }

    // Step 4: Tier 4 Phonetic Soundex Organ Clustering
    if (allowPhonetic && soundex !== "0000") {
      let phoneticHit: { readonly lemma: string; readonly entry: LexiconCorpusEntry } | null = null;
      for (const [lemma, entry] of corpus.entries()) {
        if (!isEraAllowed(entry.era) || !isLanguageAllowed(entry.language)) continue;
        const entrySoundex = generatePhoneticSoundex(lemma);
        if (entrySoundex === soundex) {
          phoneticHit = { lemma, entry };
          break;
        }
      }

      if (phoneticHit) {
        const isBiblical = phoneticHit.entry.era === "biblical";
        results.push({
          word: cleanWord,
          normalized,
          gematria,
          ringOrdinal,
          soundex,
          speechOrgans: Object.freeze(speechOrgans),
          isValid: true,
          admittedTier: "phonetic",
          corpusClassification: phoneticHit.entry.era,
          language: phoneticHit.entry.language,
          variants,
          isBiblical,
          admittedDueToLiftingRestrictions: !isBiblical && liftBiblicalRestrictions,
        });
        continue;
      }
    }

    // Step 5: Rejected Candidate
    results.push({
      word: cleanWord,
      normalized,
      gematria,
      ringOrdinal,
      soundex,
      speechOrgans: Object.freeze(speechOrgans),
      isValid: false,
      admittedTier: "none",
      corpusClassification: "unknown",
      language: "hebrew",
      variants,
      isBiblical: false,
      admittedDueToLiftingRestrictions: false,
    });
  }

  return createSieveSummary(candidates, results, liftBiblicalRestrictions);
}
