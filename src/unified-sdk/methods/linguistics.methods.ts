/**
 * @file Linguistics, Lexicon, Ancient Numerals & Sequence Compaction SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the linguistic-morphology feature (consonant normalization, phonetic
 * Soundex, Qeri-Ketiv branching), Semitic lexicon dictionary & table services,
 * phonetic speech-organ evaluation, ancient Hebrew/Greek numeral systems,
 * lexicon deduplication, and sequence compaction as unified `CipherSDK`
 * instance properties.
 */

import {
  normalizeMorphologyConsonants,
  calculateMorphologyGematria,
  getConsonantSpeechOrgan,
  generatePhoneticSoundex,
  calculateSoundexDistance,
  generateSpellingVariants,
  padWordToTargetLength,
  evaluateQeriKetiv,
  sieveUnrestrictedWords,
} from "../../features/linguistic-morphology/morphology.service.ts";
import { safeModuloRing22 } from "../../linguistics/phonetic-soundex/phonetic-soundex.ts";
import { createSemiticLexiconRepo } from "../../features/lexicon-dictionary/lexicon.repo.ts";
import {
  normalizeSemiticConsonants,
  calculateSemiticGematria,
  getConsonantOrdinal,
  getOrdinalConsonant,
  buildUnifiedSemiticQuery,
  getUnifiedSemiticSchemaDDL,
  createSemiticSummary,
} from "../../features/lexicon-dictionary/lexicon.service.ts";
import {
  getConsonantDetails,
  transliterateLetters,
  pronounceLetters,
  calculateWordGematria,
  getOrderLabel,
  classifyReadingDirection,
  generatePermutationTable,
} from "../../features/lexicon-table/lexicon-table.service.ts";
import {
  getSpeechOrganForLetter,
  computeSoundexProfile,
  calculatePhoneticSimilarity,
  evaluatePhoneticWord,
  evaluatePhoneticBatch,
  generatePhoneticAgentPrompt,
  bridgePhoneticEvaluation,
} from "../../features/lexicon-table/phonetic-evaluator/phonetic-evaluator.service.ts";
import {
  formatHebrewPunctuation,
  calculate,
  decomposeHebrewUnder1000,
  toHebrew,
  fromHebrew,
  toGreek,
  fromGreek,
  calculateGematria,
  calculateIsopsephy,
  renderPlaceValueCards,
} from "../../features/ancient-numerals/numerals.service.ts";
import {
  MasterCardList,
  getPathTier,
  formatWordCard,
  formatMasterLemmaCard,
  formatLanguageWordBlock,
  consolidateWordCardsByLemma,
  createDeduplicationSystem,
} from "../../features/lexicon-deduplication/deduplication.service.ts";
import {
  reduceSequences,
  normalizeTupleArray,
  extractSequences,
  reduceSequenceBlock,
  compactAndReinject,
  analyzeSequences,
  denormalizeSequenceArray,
  recursivelyCompactUntilFixpoint,
} from "../../features/sequence-compaction/sequence-compaction.service.ts";

export const linguisticsSdkMethods = {
  normalizeMorphologyConsonants,
  calculateMorphologyGematria,
  getConsonantSpeechOrgan,
  generatePhoneticSoundex,
  calculateSoundexDistance,
  generateSpellingVariants,
  padWordToTargetLength,
  evaluateQeriKetiv,
  sieveUnrestrictedWords,
  safeModuloRing22,
  createSemiticLexiconRepo,
  normalizeSemiticConsonants,
  calculateSemiticGematria,
  getConsonantOrdinal,
  getOrdinalConsonant,
  buildUnifiedSemiticQuery,
  getUnifiedSemiticSchemaDDL,
  createSemiticSummary,
  getConsonantDetails,
  transliterateLetters,
  pronounceLetters,
  calculateWordGematria,
  getOrderLabel,
  classifyReadingDirection,
  generatePermutationTable,
  getSpeechOrganForLetter,
  computeSoundexProfile,
  calculatePhoneticSimilarity,
  evaluatePhoneticWord,
  evaluatePhoneticBatch,
  generatePhoneticAgentPrompt,
  bridgePhoneticEvaluation,
  formatHebrewPunctuation,
  calculate,
  decomposeHebrewUnder1000,
  toHebrew,
  fromHebrew,
  toGreek,
  fromGreek,
  calculateGematria,
  calculateIsopsephy,
  renderPlaceValueCards,
  MasterCardList,
  getPathTier,
  formatWordCard,
  formatMasterLemmaCard,
  formatLanguageWordBlock,
  consolidateWordCardsByLemma,
  createDeduplicationSystem,
  reduceSequences,
  normalizeTupleArray,
  extractSequences,
  reduceSequenceBlock,
  compactAndReinject,
  analyzeSequences,
  denormalizeSequenceArray,
  recursivelyCompactUntilFixpoint,
} as const;

export type LinguisticsSdkMethods = typeof linguisticsSdkMethods;
