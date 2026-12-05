/**
 * @file Linguistics & Paleographic Morphology Facade Barrel
 * @module @geometry/matrix-sdk/linguistics
 *
 * ## The 50-Step Deciphering Lifecycle: Steps 6–10 (Linguistic Morphology)
 *
 * In historical cryptanalysis and ancient Semitic matrix cipher decryption,
 * orthographic variation presents combinatorial degrees of freedom. Scribes frequently
 * employed *matres lectionis* (vowel letters: ו Vav and י Yod) to clarify pronunciation,
 * producing dual spelling states:
 * 1. **Ktiv Male (כתיב מלא, Plene):** Full orthography containing matres lectionis.
 * 2. **Ktiv Kaser (כתיב חסר, Defective):** Consonantal root without internal vowel letters.
 *
 * Furthermore, manuscript tradition preserved liturgical reading instructions (*Qeri*, קרי)
 * diverging from ink written on parchment (*Ketiv*, כתיב).
 *
 * This facade serves as the unified public boundary for all paleographic morphological operations:
 * - {@link generateSpellingVariants}: Plene/defective expansion engine ($w_{\text{plene}} \leftrightarrow w_{\text{defective}}$).
 * - {@link padWordToTargetLength}: Dimensional seal filter selecting candidates satisfying strict matrix length:
 *   $$C_n(w) = \{ v \in \text{generateSpellingVariants}(w) \mid |v| = n \}$$
 * - {@link evaluateQeriKetiv}: Combinatorial scribal variance branching engine:
 *   $$\prod_{i=1}^{K} (1 + k_i) = 2^K$$
 * - {@link safeModuloRing22}: Ring $\mathbb{Z}/22\mathbb{Z}$ residue calculation for 22 Hebrew consonants:
 *   $$r = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @example
 * ```typescript
 * import {
 *   generateSpellingVariants,
 *   padWordToTargetLength,
 *   evaluateQeriKetiv,
 *   safeModuloRing22,
 *   type BranchingHypothesis,
 * } from "./index.ts";
 *
 * // 1. Generate plene / defective spelling variants
 * const variants = generateSpellingVariants("דוד"); // ["דוד", "דויד"]
 *
 * // 2. Fit Hebrew word to 4x4 matrix dimension
 * const candidates4 = padWordToTargetLength("דוד", 4); // ["דויד"]
 *
 * // 3. Branch Qeri-Ketiv liturgical variants
 * const verse = ["הנער"];
 * const branches: readonly BranchingHypothesis[] = evaluateQeriKetiv(verse);
 *
 * // 4. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
 * const residue = safeModuloRing22(-2); // 20 (Resh)
 * ```
 */

/**
 * Plene and Defective Spelling Variant Expansion Quad
 */
export { generateSpellingVariants } from "./spelling-variant-expansion/index.ts";
export type {
  SpellingVariantOptions,
  GenerateSpellingVariantsFn,
} from "./spelling-variant-expansion/index.ts";

/**
 * Geometric Target Length Seal Padder Quad
 */
export { padWordToTargetLength } from "./target-length-seal-padder/index.ts";
export type {
  TargetPadderOptions,
  PadWordToTargetLengthFn,
} from "./target-length-seal-padder/index.ts";

/**
 * Masoretic Qeri-Ketiv Textual Variance Branching Quad
 */
export {
  evaluateQeriKetiv,
  safeModuloRing22,
  CANONICAL_QERI_KETIV_DICT,
} from "./qeri-ketiv-branching/index.ts";
export type {
  QeriKetivSubstitution,
  BranchingHypothesis,
  QeriKetivOptions,
  EvaluateQeriKetivFn,
} from "./qeri-ketiv-branching/index.ts";

/**
 * Hebrew Phonetic Soundex Quad (Step 42: Linguistic Filtration)
 */
export {
  phoneticSoundex,
  soundexDistance,
  HEBREW_SPEECH_ORGAN_MAP,
} from "./phonetic-soundex/index.ts";
export type {
  SpeechOrganCode,
  SpeechOrganCategory,
  HebrewOrganMap,
  PhoneticSoundexFn,
  SoundexDistanceFn,
} from "./phonetic-soundex/index.ts";

/**
 * Hebrew Lexical Dictionary Quad (Step 42: Linguistic Filtration)
 */
export {
  HebrewDictionary,
  HebrewDictionaryLive,
  createHebrewDictionaryService,
  makeHebrewDictionaryTestLayer,
  CANONICAL_BIBLICAL_HEBREW_WORDS,
} from "./lexical-dictionary/index.ts";
export type {
  HebrewDictionaryService,
  HebrewDictionaryLiveLayer,
  MakeHebrewDictionaryTestLayerFn,
  CreateHebrewDictionaryServiceFn,
  SafeModuloRing22Fn,
} from "./lexical-dictionary/index.ts";

/**
 * Hebrew AI Evaluator Quad (Step 42: Linguistic Filtration & Semantic AI Evaluation)
 */
export {
  AIEvaluator,
  AIEvaluatorLive,
  MockAIEvaluatorLive,
  createAIEvaluatorService,
  makeAIEvaluatorTestLayer,
  AIEvaluationError,
} from "./ai-evaluator/index.ts";
export type {
  AIEvaluationOptions,
  AIEvaluatorLiveLayer,
  AIEvaluatorService,
  AIEvaluatorTestLayerOptions,
  CreateAIEvaluatorServiceFn,
  FilterMeaningfulFn,
  MakeAIEvaluatorTestLayerFn,
  ScoreWordFn,
} from "./ai-evaluator/index.ts";

/**
 * Multi-Tier Valid Words Filtration Pipeline Quad (Step 42: Linguistic Filtration Cascade)
 */
export {
  filterValidWords,
} from "./filter-valid-words/index.ts";
export type {
  FilterValidWordsOptions,
  FilterValidWordsFn,
} from "./filter-valid-words/index.ts";




