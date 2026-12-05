/**
 * @file phonetic-evaluator.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical algorithms
 * for TB-165: Hebrew Phonetic AI Agent Specification & Evaluator Bridge.
 *
 * Mathematical Invariants:
 * - Ring Z/22Z Euclidean reduction: safeMod22(n) = ((n % 22) + 22) % 22 in [0, 21].
 * - Sefer Yetzirah (2:3) 5-organ biological point of articulation taxonomy.
 * - Discrete Soundex Hamming distance d(a, b) in [0, 4].
 * - Normalized similarity metric: score = 1.0 - (d / 4.0) in [0.0, 1.0].
 * - 100% offline determinism and zero network calls.
 */

import type {
  BatchPhoneticEvaluationReport,
  PhoneticAgentPromptPayload,
  PhoneticEvaluationConfig,
  PhoneticEvaluationInput,
  PhoneticEvaluationReport,
  PhoneticGraphemeAnalysis,
  PhoneticMatchConfidence,
  PhoneticMatchResult,
  PhoneticSimilarityResult,
  PhoneticSoundexProfile,
  SpeechOrganCategory,
  SpeechOrganCode,
  SpeechOrganInfo,
} from "./phonetic-evaluator.models.ts";
import { BUILTIN_SEMITIC_LEXICON } from "../lexicon-table.service.ts";

const mkO = (code: SpeechOrganCode, category: SpeechOrganCategory, anatomicalSite: string, hebrewName: string): SpeechOrganInfo =>
  ({ code, category, anatomicalSite, hebrewName });

const G = mkO("G", "Guttural", "Throat", "גרוניות");
const P = mkO("P", "Palatal", "Palate", "חיכיות");
const L = mkO("L", "Lingual", "Tongue", "לשוניות");
const D = mkO("D", "Dental", "Teeth", "שיניות");
const B = mkO("B", "Labial", "Lips", "שפתיות");

/** Anatomical speech organ taxonomy based on Sefer Yetzirah (ספר יצירה 2:3). */
export const HEBREW_SPEECH_ORGAN_TAXONOMY: Readonly<Record<string, SpeechOrganInfo>> = Object.freeze({
  "א": G, "ה": G, "ח": G, "ע": G, "ג": P, "י": P, "כ": P, "ך": P, "ק": P,
  "ד": L, "ט": L, "ל": L, "נ": L, "ן": L, "ת": L, "ז": D, "ס": D, "צ": D,
  "ץ": D, "ר": D, "ש": D, "ב": B, "ו": B, "מ": B, "ם": B, "פ": B, "ף": B,
});

const CONSONANT_GEMATRIA: Readonly<Record<string, number>> = Object.freeze({
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10, "כ": 20, "ך": 20,
  "ל": 30, "מ": 40, "ם": 40, "נ": 50, "ן": 50, "ס": 60, "ע": 70, "פ": 80, "ף": 80, "צ": 90, "ץ": 90,
  "ק": 100, "ר": 200, "ש": 300, "ת": 400,
});

const CONSONANT_ORDINAL: Readonly<Record<string, number>> = Object.freeze({
  "א": 0, "ב": 1, "ג": 2, "ד": 3, "ה": 4, "ו": 5, "ז": 6, "ח": 7, "ט": 8, "י": 9, "כ": 10, "ך": 10,
  "ל": 11, "מ": 12, "ם": 12, "נ": 13, "ן": 13, "ס": 14, "ע": 15, "פ": 16, "ף": 16, "צ": 17, "ץ": 17,
  "ק": 18, "ר": 19, "ש": 20, "ת": 21,
});

const SOFIT_TO_MEDIAL: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ",
});

const SOUNDEX_FORMAT_REGEX = /^[GPLDB0]{4}$/;

/**
 * Computes canonical Euclidean non-negative residue in Ring Z/22Z: ((n % 22) + 22) % 22.
 * @param n Arbitrary integer coordinate or offset.
 * @returns Non-negative residue in closed interval [0, 21].
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { safeMod22 } from "./phonetic-evaluator.service.ts";
 * console.log(safeMod22(-1)); // 21
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Resolves biological speech organ code for a Hebrew character.
 * @param char Single Hebrew consonant glyph.
 * @returns SpeechOrganCode ("G" | "P" | "L" | "D" | "B") or null if unrecognized.
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { getSpeechOrganForLetter } from "./phonetic-evaluator.service.ts";
 * console.log(getSpeechOrganForLetter("א")); // "G"
 * ```
 */
export function getSpeechOrganForLetter(char: string): SpeechOrganCode | null {
  const info = HEBREW_SPEECH_ORGAN_TAXONOMY[char];
  return info ? info.code : null;
}

/**
 * Generates deterministic 4-character phonetic soundex profile for a Hebrew word.
 * @param word Input Hebrew string.
 * @returns Complete PhoneticSoundexProfile record.
 * @complexity $O(N)$ where $N$ is word length.
 * @example
 * ```typescript
 * import { computeSoundexProfile } from "./phonetic-evaluator.service.ts";
 * const profile = computeSoundexProfile("שלום");
 * console.log(profile.soundex); // "DLB0"
 * ```
 */
export function computeSoundexProfile(word: string): PhoneticSoundexProfile {
  const organCounts: Record<SpeechOrganCode, number> = { G: 0, P: 0, L: 0, D: 0, B: 0 };
  const rawCodes: SpeechOrganCode[] = [];
  const normalizedChars: string[] = [];

  for (const ch of word) {
    const organ = getSpeechOrganForLetter(ch);
    if (organ) {
      rawCodes.push(organ);
      normalizedChars.push(ch);
      organCounts[organ]++;
    }
  }

  const collapsedCodes = rawCodes.filter((c, i) => i === 0 || c !== rawCodes[i - 1]);
  const rawStr = collapsedCodes.join("");
  const soundex = rawStr.length === 0 ? "0000" : rawStr.length >= 4 ? rawStr.slice(0, 4) : rawStr.padEnd(4, "0");

  return {
    word, normalizedWord: normalizedChars.join(""), rawCodes, collapsedCodes,
    soundex, organCounts: Object.freeze(organCounts),
  };
}

/**
 * Calculates phonetic Hamming distance, similarity score, and confidence level.
 * Discrete Hamming formula: $$d = \sum_{i=0}^3 [s_A[i] \neq s_B[i]] \in [0, 4]$$
 * Normalized score: $$\text{score} = 1.0 - (d / 4.0) \in [0.0, 1.0]$$
 * @param soundexA First soundex code or Hebrew word.
 * @param soundexB Second soundex code or Hebrew word.
 * @returns PhoneticSimilarityResult with distance, score, confidence, and isHomophone.
 * @complexity $O(1)$ constant time for 4-character codes.
 * @example
 * ```typescript
 * import { calculatePhoneticSimilarity } from "./phonetic-evaluator.service.ts";
 * const res = calculatePhoneticSimilarity("DLB0", "DLB0");
 * console.log(res.score); // 1.0
 * ```
 */
export function calculatePhoneticSimilarity(soundexA: string, soundexB: string): PhoneticSimilarityResult {
  const codeA = SOUNDEX_FORMAT_REGEX.test(soundexA) ? soundexA : computeSoundexProfile(soundexA).soundex;
  const codeB = SOUNDEX_FORMAT_REGEX.test(soundexB) ? soundexB : computeSoundexProfile(soundexB).soundex;
  let distance = 0;
  for (let i = 0; i < 4; i++) if (codeA[i] !== codeB[i]) distance++;
  const score = Number((1.0 - distance / 4.0).toFixed(2));
  const confidence: PhoneticMatchConfidence = distance === 0 ? "exact" : distance === 1 ? "high" : distance === 2 ? "medium" : distance === 3 ? "low" : "none";
  return { distance, score, confidence, isHomophone: distance === 0 };
}

/**
 * Evaluates an individual Hebrew word against phonetic taxonomy and ancient lexicons.
 * @param word Hebrew input word.
 * @param config Optional evaluation configuration.
 * @returns Full PhoneticEvaluationReport with DevEx methods.
 * @complexity $O(N + M)$ where $N$ is word length and $M$ is lexicon size.
 * @example
 * ```typescript
 * import { evaluatePhoneticWord } from "./phonetic-evaluator.service.ts";
 * const report = evaluatePhoneticWord("שלום");
 * console.log(report.soundex); // "DLB0"
 * ```
 */
export function evaluatePhoneticWord(
  word: string,
  config?: PhoneticEvaluationConfig
): PhoneticEvaluationReport {
  const targetWord = config?.normalizeSofit
    ? Array.from(word, (ch) => SOFIT_TO_MEDIAL[ch] ?? ch).join("")
    : word;

  const profile = computeSoundexProfile(targetWord);
  const graphemeDetails: PhoneticGraphemeAnalysis[] = [];
  let totalGematria = 0;

  for (const ch of profile.normalizedWord) {
    const organInfo = HEBREW_SPEECH_ORGAN_TAXONOMY[ch];
    if (!organInfo) continue;
    const gematria = CONSONANT_GEMATRIA[ch] ?? 0;
    totalGematria += gematria;
    graphemeDetails.push({
      letter: ch, organCode: organInfo.code, organCategory: organInfo.category,
      ordinal: CONSONANT_ORDINAL[ch] ?? 0, gematria, isSofit: Boolean(SOFIT_TO_MEDIAL[ch]),
      ringMod22: safeMod22(gematria),
    });
  }

  const ringMod22 = safeMod22(totalGematria);
  const maxDistance = config?.maxDistance !== undefined ? config.maxDistance : 4;
  const minSimilarityScore = config?.minSimilarityScore !== undefined ? config.minSimilarityScore : 0.0;
  const matches: PhoneticMatchResult[] = [];

  if (config?.targetLemma) {
    const sim = calculatePhoneticSimilarity(profile.soundex, config.targetLemma);
    if (sim.distance <= maxDistance && sim.score >= minSimilarityScore) {
      matches.push({ targetLemma: config.targetLemma, distance: sim.distance, score: sim.score, confidence: sim.confidence, isHomophone: sim.isHomophone });
    }
  }

  for (const entry of config?.customLexicon ?? BUILTIN_SEMITIC_LEXICON) {
    if (config?.targetLemma && entry.lemma === config.targetLemma) continue;
    const sim = calculatePhoneticSimilarity(profile.soundex, entry.lemma);
    if (sim.distance <= maxDistance && sim.score >= minSimilarityScore) {
      matches.push({
        targetLemma: entry.lemma, transliteration: entry.transliteration, definition: entry.definition,
        distance: sim.distance, score: sim.score, confidence: sim.confidence,
        isHomophone: sim.isHomophone, language: entry.language,
      });
    }
  }

  matches.sort((a, b) => b.score - a.score || a.distance - b.distance);
  const bestMatch = matches[0] ?? null;
  const isRecognizedHomophone = matches.some((m) => m.isHomophone);

  const promptPayload: PhoneticAgentPromptPayload = {
    role: "hebrew-phonetic-agent",
    systemInstructions:
      "You are hebrew-phonetic-agent operating at Step 42 (AI Linguistic Filtration & Phonetic Interpretation) using Sefer Yetzirah 5-organ biological point of articulation taxonomy and Ring Z/22Z invariants.",
    task: `Phonetic Interpretation & Homophone Analysis for '${profile.normalizedWord}'`,
    inputData: {
      word: profile.normalizedWord, soundex: profile.soundex,
      gematria: totalGematria, ringMod22,
      organCounts: profile.organCounts, candidateCount: matches.length,
    },
    suggestedScoring: {
      confidence: bestMatch ? bestMatch.confidence : "none",
      rationale: isRecognizedHomophone
        ? `Consonants align with exact homophone signature '${profile.soundex}' preserving Ring Z/22Z residue ${ringMod22}.`
        : `Phonetic signature '${profile.soundex}' shows distance ${bestMatch ? bestMatch.distance : 4} to nearest lexical entry.`,
      phoneticScore: bestMatch ? bestMatch.score : 0.0,
    },
    isOfflineDeterministic: true,
  };

  return {
    word, normalizedWord: profile.normalizedWord, soundex: profile.soundex,
    gematria: totalGematria, ringMod22, graphemeDetails: Object.freeze(graphemeDetails),
    organDistribution: profile.organCounts, matches: Object.freeze(matches),
    bestMatch, isRecognizedHomophone, agentPromptPayload: promptPayload,

    toString: () =>
      `Phonetic Evaluation Report for '${word}'\n----------------------------------------\n` +
      `Soundex Quad:     ${profile.soundex}\nAdditive Gematria: ${totalGematria}\n` +
      `Ring Z/22Z Residue: ${ringMod22}\nHomophone Match:   ${isRecognizedHomophone ? "YES" : "NO"}\n` +
      `Nearest Lemma:     ${bestMatch ? `${bestMatch.targetLemma} (d=${bestMatch.distance}, score=${bestMatch.score})` : "none"}`,

    toJSON: () => ({
      word, normalizedWord: profile.normalizedWord, soundex: profile.soundex,
      gematria: totalGematria, ringMod22, isRecognizedHomophone,
      graphemeDetails: graphemeDetails.map((g) => ({ ...g })),
      organDistribution: { ...profile.organCounts },
      matches: matches.map((m) => ({ ...m })),
      bestMatch: bestMatch ? { ...bestMatch } : null,
    }),

    toDebugTable: () => [
      "| Letter | Organ | Category | Gematria | Mod22 |\n|--------|-------|----------|----------|-------|",
      ...graphemeDetails.map((g) => `| ${g.letter.padEnd(6)} | ${g.organCode.padEnd(5)} | ${g.organCategory.padEnd(8)} | ${String(g.gematria).padEnd(8)} | ${String(g.ringMod22).padEnd(5)} |`),
    ].join("\n"),
  };
}

/**
 * Evaluates an array of Hebrew candidate words in batch mode.
 * @param words Array of Hebrew words.
 * @param config Optional phonetic configuration.
 * @returns BatchPhoneticEvaluationReport with aggregate metrics and DevEx methods.
 * @complexity $O(K \times (N + M))$ for $K$ words.
 * @example
 * ```typescript
 * import { evaluatePhoneticBatch } from "./phonetic-evaluator.service.ts";
 * const batch = evaluatePhoneticBatch(["שלום", "אמת"]);
 * console.log(batch.totalEvaluated); // 2
 * ```
 */
export function evaluatePhoneticBatch(
  words: readonly string[],
  config?: PhoneticEvaluationConfig
): BatchPhoneticEvaluationReport {
  const reports = words.map((w) => evaluatePhoneticWord(w, config));
  const homophoneCount = reports.filter((r) => r.isRecognizedHomophone).length;
  const totalScore = reports.reduce((acc, r) => acc + (r.bestMatch ? r.bestMatch.score : 0.0), 0);
  const averageSimilarity = reports.length > 0 ? Number((totalScore / reports.length).toFixed(2)) : 0.0;

  return {
    totalEvaluated: reports.length,
    reports: Object.freeze(reports),
    homophoneCount,
    averageSimilarity,

    toString: () => [
      `Batch Phonetic Evaluation Report (${reports.length} words)\n---------------------------------------------------------`,
      `Homophones Detected: ${homophoneCount} / ${reports.length}`,
      `Average Similarity:  ${averageSimilarity}`,
      ...reports.map((r) => ` - ${r.word} -> [${r.soundex}] (best: ${r.bestMatch?.targetLemma ?? "none"})`),
    ].join("\n"),

    toJSON: () => ({
      totalEvaluated: reports.length, homophoneCount, averageSimilarity,
      reports: reports.map((r) => r.toJSON()),
    }),

    toDebugTable: () => [
      "| Word   | Soundex | Gematria | Mod22 | Homophone | Nearest Lemma |\n|--------|---------|----------|-------|-----------|---------------|",
      ...reports.map((r) => `| ${r.word.padEnd(6)} | ${r.soundex.padEnd(7)} | ${String(r.gematria).padEnd(8)} | ${String(r.ringMod22).padEnd(5)} | ${(r.isRecognizedHomophone ? "YES" : "NO").padEnd(9)} | ${(r.bestMatch?.targetLemma ?? "none").padEnd(13)} |`),
    ].join("\n"),
  };
}

/**
 * Generates an offline deterministic prompt synthesis payload for hebrew-phonetic-agent.
 * @param report Single report or array of reports.
 * @returns PhoneticAgentPromptPayload with Step 42 instructions.
 * @complexity $O(N)$ linear time.
 * @example
 * ```typescript
 * import { generatePhoneticAgentPrompt, evaluatePhoneticWord } from "./phonetic-evaluator.service.ts";
 * const report = evaluatePhoneticWord("שלום");
 * const payload = generatePhoneticAgentPrompt(report);
 * console.log(payload.role); // "hebrew-phonetic-agent"
 * ```
 */
export function generatePhoneticAgentPrompt(
  report: PhoneticEvaluationReport | readonly PhoneticEvaluationReport[]
): PhoneticAgentPromptPayload {
  if (Array.isArray(report)) {
    const reports = report as readonly PhoneticEvaluationReport[];
    return {
      role: "hebrew-phonetic-agent",
      systemInstructions:
        "You are hebrew-phonetic-agent operating at Step 42 (AI Linguistic Filtration & Phonetic Interpretation) using Sefer Yetzirah 5-organ biological point of articulation taxonomy and Ring Z/22Z invariants.",
      task: `Batch Phonetic Interpretation for ${reports.length} Candidate Words`,
      inputData: {
        candidateCount: reports.length,
        candidates: reports.map((r) => ({
          word: r.normalizedWord, soundex: r.soundex, gematria: r.gematria,
          ringMod22: r.ringMod22, isHomophone: r.isRecognizedHomophone,
          bestMatch: r.bestMatch?.targetLemma ?? null,
        })),
      },
      suggestedScoring: {
        confidence: reports.some((r) => r.isRecognizedHomophone) ? "high" : "medium",
        rationale: `Evaluated ${reports.length} candidate words under Sefer Yetzirah speech organ rules with offline determinism.`,
        phoneticScore: reports.length > 0
          ? Number((reports.reduce((acc, r) => acc + (r.bestMatch?.score ?? 0), 0) / reports.length).toFixed(2))
          : 0.0,
      },
      isOfflineDeterministic: true,
    };
  }

  return (report as PhoneticEvaluationReport).agentPromptPayload;
}

/**
 * Unified evaluator bridge routing single or batch inputs to phonetic evaluation engines.
 * @param input Word string, array of strings, or object with words array.
 * @param config Optional phonetic configuration.
 * @returns PhoneticEvaluationReport if single word, or BatchPhoneticEvaluationReport if multiple words.
 * @complexity $O(K \times (N + M))$ where $K$ is number of inputs.
 * @example
 * ```typescript
 * import { bridgePhoneticEvaluation } from "./phonetic-evaluator.service.ts";
 * const single = bridgePhoneticEvaluation("שלום");
 * const batch = bridgePhoneticEvaluation(["שלום", "אמת"]);
 * ```
 */
export function bridgePhoneticEvaluation(
  input: PhoneticEvaluationInput,
  config?: PhoneticEvaluationConfig
): PhoneticEvaluationReport | BatchPhoneticEvaluationReport {
  if (typeof input === "string") {
    return evaluatePhoneticWord(input, config);
  }
  if ("words" in input) {
    return evaluatePhoneticBatch(input.words, config);
  }
  return evaluatePhoneticBatch(input, config);
}
