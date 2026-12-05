/**
 * @file phonetic-evaluator.spec.ts
 * @description Empirical Proofs: Outside-In BDD Behavioral Specification for TB-165:
 * Hebrew Phonetic AI Agent Specification & Evaluator Bridge.
 *
 * Covers:
 * - Scenario 1: Base Cases & Edge Boundaries (empty, whitespace, non-Hebrew)
 * - Scenario 2: Sefer Yetzirah Anatomical Speech Organ Partitioning
 * - Scenario 3: Sofit (Final Form) Phonetic Invariance
 * - Scenario 4: Consecutive Duplicate Organ Deduplication & 4-Character Padding
 * - Scenario 5: Hamming Distance, Similarity Scores & Confidence Levels
 * - Scenario 6: Ring Z/22Z Modular Arithmetic & Invariant Conservation
 * - Scenario 7: Homophone Identification & Lexicon Triangulation
 * - Scenario 8: AI Agent Bridge Payload & Prompt Synthesis
 * - Scenario 9: DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable())
 * - Scenario 10: Effect Schema Validation & Error Rejections
 * - Scenario 11: Batch Evaluation & Candidate Ranking
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  bridgePhoneticEvaluation,
  calculatePhoneticSimilarity,
  computeSoundexProfile,
  evaluatePhoneticBatch,
  evaluatePhoneticWord,
  generatePhoneticAgentPrompt,
  getSpeechOrganForLetter,
  HEBREW_SPEECH_ORGAN_TAXONOMY,
  safeMod22,
} from "./phonetic-evaluator/phonetic-evaluator.service.ts";
import {
  PhoneticEvaluationConfigSchema,
  PhoneticEvaluationInputSchema,
  PhoneticMatchConfidenceSchema,
  SoundexCodeSchema,
  SpeechOrganCodeSchema,
} from "./phonetic-evaluator/phonetic-evaluator.schema.ts";
import type {
  PhoneticEvaluationConfig,
  PhoneticEvaluationReport,
  SpeechOrganCode,
} from "./phonetic-evaluator/phonetic-evaluator.models.ts";

describe("TB-165: Hebrew Phonetic AI Agent Specification & Evaluator Bridge", () => {
  describe("Scenario 1: Base Cases & Edge Boundaries", () => {
    it("should handle empty string input gracefully with 0000 soundex", () => {
      // Given empty string
      const input = "";
      // When evaluated
      const report = evaluatePhoneticWord(input);
      // Then assert base properties
      expect(report.word).toBe("");
      expect(report.soundex).toBe("0000");
      expect(report.gematria).toBe(0);
      expect(report.ringMod22).toBe(0);
      expect(report.graphemeDetails.length).toBe(0);
      expect(report.isRecognizedHomophone).toBe(false);
    });

    it("should handle single character Hebrew inputs", () => {
      // Alef (Guttural) -> "G000"
      const alefReport = evaluatePhoneticWord("א");
      expect(alefReport.soundex).toBe("G000");
      expect(alefReport.gematria).toBe(1);
      expect(alefReport.ringMod22).toBe(1);
      expect(alefReport.graphemeDetails.length).toBe(1);
      expect(alefReport.graphemeDetails[0]?.organCode).toBe("G");

      // Bet (Labial) -> "B000"
      const betReport = evaluatePhoneticWord("ב");
      expect(betReport.soundex).toBe("B000");
      expect(betReport.gematria).toBe(2);
      expect(betReport.ringMod22).toBe(2);
    });

    it("should ignore non-Hebrew characters, punctuation, and whitespace", () => {
      const whitespaceReport = evaluatePhoneticWord("   ");
      expect(whitespaceReport.soundex).toBe("0000");
      expect(whitespaceReport.gematria).toBe(0);

      const mixedReport = evaluatePhoneticWord(" שלום 123! ");
      // Same as "שלום"
      const pureReport = evaluatePhoneticWord("שלום");
      expect(mixedReport.soundex).toBe(pureReport.soundex);
      expect(mixedReport.gematria).toBe(pureReport.gematria);
    });
  });

  describe("Scenario 2: Sefer Yetzirah Anatomical Speech Organ Partitioning", () => {
    it("should classify all Guttural consonants (א, ה, ח, ע) as organ 'G'", () => {
      const gutturals: readonly string[] = ["א", "ה", "ח", "ע"];
      for (const char of gutturals) {
        expect(getSpeechOrganForLetter(char)).toBe("G");
        const organInfo = HEBREW_SPEECH_ORGAN_TAXONOMY[char as keyof typeof HEBREW_SPEECH_ORGAN_TAXONOMY];
        expect(organInfo?.code).toBe("G");
        expect(organInfo?.category).toBe("Guttural");
      }
    });

    it("should classify all Palatal consonants (ג, י, כ, ך, ק) as organ 'P'", () => {
      const palatals: readonly string[] = ["ג", "י", "כ", "ך", "ק"];
      for (const char of palatals) {
        expect(getSpeechOrganForLetter(char)).toBe("P");
        const organInfo = HEBREW_SPEECH_ORGAN_TAXONOMY[char as keyof typeof HEBREW_SPEECH_ORGAN_TAXONOMY];
        expect(organInfo?.code).toBe("P");
        expect(organInfo?.category).toBe("Palatal");
      }
    });

    it("should classify all Lingual consonants (ד, ט, ל, נ, ן, ת) as organ 'L'", () => {
      const linguals: readonly string[] = ["ד", "ט", "ל", "נ", "ן", "ת"];
      for (const char of linguals) {
        expect(getSpeechOrganForLetter(char)).toBe("L");
        const organInfo = HEBREW_SPEECH_ORGAN_TAXONOMY[char as keyof typeof HEBREW_SPEECH_ORGAN_TAXONOMY];
        expect(organInfo?.code).toBe("L");
        expect(organInfo?.category).toBe("Lingual");
      }
    });

    it("should classify all Dental consonants (ז, ס, צ, ץ, ר, ש) as organ 'D'", () => {
      const dentals: readonly string[] = ["ז", "ס", "צ", "ץ", "ר", "ש"];
      for (const char of dentals) {
        expect(getSpeechOrganForLetter(char)).toBe("D");
        const organInfo = HEBREW_SPEECH_ORGAN_TAXONOMY[char as keyof typeof HEBREW_SPEECH_ORGAN_TAXONOMY];
        expect(organInfo?.code).toBe("D");
        expect(organInfo?.category).toBe("Dental");
      }
    });

    it("should classify all Labial consonants (ב, ו, מ, ם, פ, ף) as organ 'B'", () => {
      const labials: readonly string[] = ["ב", "ו", "מ", "ם", "פ", "ף"];
      for (const char of labials) {
        expect(getSpeechOrganForLetter(char)).toBe("B");
        const organInfo = HEBREW_SPEECH_ORGAN_TAXONOMY[char as keyof typeof HEBREW_SPEECH_ORGAN_TAXONOMY];
        expect(organInfo?.code).toBe("B");
        expect(organInfo?.category).toBe("Labial");
      }
    });

    it("should return null for unrecognized or non-Hebrew characters", () => {
      expect(getSpeechOrganForLetter("X")).toBeNull();
      expect(getSpeechOrganForLetter(" ")).toBeNull();
      expect(getSpeechOrganForLetter("9")).toBeNull();
    });
  });

  describe("Scenario 3: Sofit (Final Form) Phonetic Invariance", () => {
    it("should guarantee identical speech organ codes for medial and final forms", () => {
      const sofitPairs: readonly [string, string, SpeechOrganCode][] = [
        ["כ", "ך", "P"],
        ["מ", "ם", "B"],
        ["נ", "ן", "L"],
        ["פ", "ף", "B"],
        ["צ", "ץ", "D"],
      ];

      for (const [medial, finalForm, expectedOrgan] of sofitPairs) {
        expect(getSpeechOrganForLetter(medial)).toBe(expectedOrgan);
        expect(getSpeechOrganForLetter(finalForm)).toBe(expectedOrgan);
        const reportMedial = evaluatePhoneticWord(medial);
        const reportFinal = evaluatePhoneticWord(finalForm);
        expect(reportMedial.soundex).toBe(reportFinal.soundex);
      }
    });

    it("should produce identical soundex codes for words with medial vs final sofit variants", () => {
      expect(evaluatePhoneticWord("מים").soundex).toBe(evaluatePhoneticWord("מימ").soundex);
      expect(evaluatePhoneticWord("דרך").soundex).toBe(evaluatePhoneticWord("דרכ").soundex);
      expect(evaluatePhoneticWord("ארץ").soundex).toBe(evaluatePhoneticWord("ארצ").soundex);
      expect(evaluatePhoneticWord("כסף").soundex).toBe(evaluatePhoneticWord("כספ").soundex);
      expect(evaluatePhoneticWord("לבן").soundex).toBe(evaluatePhoneticWord("לבנ").soundex);
    });
  });

  describe("Scenario 4: Consecutive Duplicate Organ Deduplication & 4-Character Padding", () => {
    it("should collapse adjacent consonants sharing identical speech organs", () => {
      // Tet (L) + Dalet (L) -> lingual duplicate collapsed
      const profile = computeSoundexProfile("טד");
      expect(profile.soundex).toBe("L000");
      expect(profile.collapsedCodes).toEqual(["L"]);

      // Shin (D) + Samekh (D) -> dental duplicate collapsed
      const profile2 = computeSoundexProfile("שס");
      expect(profile2.soundex).toBe("D000");

      // Bet (B) + Pe (B) + Mem (B) -> labials collapsed
      const profile3 = computeSoundexProfile("בפמ");
      expect(profile3.soundex).toBe("B000");
    });

    it("should NOT collapse non-adjacent identical speech organs separated by a different organ", () => {
      // Shin (D) + Alef (G) + Shin (D) -> D, G, D
      const profile = computeSoundexProfile("שאש");
      expect(profile.soundex).toBe("DGD0");
      expect(profile.collapsedCodes).toEqual(["D", "G", "D"]);
    });

    it("should truncate sequences exceeding 4 characters to exactly 4 characters", () => {
      // "בראשית" -> Bet(B), Resh(D), Alef(G), Shin(D), Yod(P), Tav(L)
      // Collapsed: B, D, G, D, P, L (length 6) -> Truncated to "BDGD"
      const profile = computeSoundexProfile("בראשית");
      expect(profile.soundex).toBe("BDGD");
      expect(profile.soundex.length).toBe(4);
    });

    it("should pad sequences shorter than 4 characters with '0' to exactly 4 characters", () => {
      const profile1 = computeSoundexProfile("א");
      expect(profile1.soundex).toBe("G000");
      expect(profile1.soundex.length).toBe(4);

      const profile2 = computeSoundexProfile("אב");
      expect(profile2.soundex).toBe("GB00");
      expect(profile2.soundex.length).toBe(4);
    });
  });

  describe("Scenario 5: Hamming Distance, Similarity Scores & Confidence Levels", () => {
    it("should calculate exact matches with distance 0, score 1.0, and confidence 'exact'", () => {
      const sim = calculatePhoneticSimilarity("DLB0", "DLB0");
      expect(sim.distance).toBe(0);
      expect(sim.score).toBe(1.0);
      expect(sim.confidence).toBe("exact");
      expect(sim.isHomophone).toBe(true);
    });

    it("should calculate distance 1 with score 0.75 and confidence 'high'", () => {
      const sim = calculatePhoneticSimilarity("DLB0", "DLBG"); // diff 1
      expect(sim.distance).toBe(1);
      expect(sim.score).toBe(0.75);
      expect(sim.confidence).toBe("high");
      expect(sim.isHomophone).toBe(false);
    });

    it("should calculate distance 2 with score 0.50 and confidence 'medium'", () => {
      const sim = calculatePhoneticSimilarity("DLB0", "DL00");
      expect(sim.distance).toBe(1);

      const sim2 = calculatePhoneticSimilarity("DLB0", "DGP0");
      expect(sim2.distance).toBe(2);
      expect(sim2.score).toBe(0.5);
      expect(sim2.confidence).toBe("medium");
      expect(sim2.isHomophone).toBe(false);
    });

    it("should calculate distance 3 with score 0.25 and confidence 'low'", () => {
      const sim = calculatePhoneticSimilarity("DLB0", "GGGG");
      expect(sim.distance).toBe(4);

      const sim3 = calculatePhoneticSimilarity("DLB0", "DGGG");
      expect(sim3.distance).toBe(3);
      expect(sim3.score).toBe(0.25);
      expect(sim3.confidence).toBe("low");
    });

    it("should calculate distance 4 with score 0.0 and confidence 'none'", () => {
      const sim = calculatePhoneticSimilarity("DLB0", "PGPG");
      expect(sim.distance).toBe(4);
      expect(sim.score).toBe(0.0);
      expect(sim.confidence).toBe("none");
      expect(sim.isHomophone).toBe(false);
    });

    it("should satisfy metric properties: identity and symmetry", () => {
      const pairs = [
        ["DLB0", "DLB0"],
        ["DLB0", "BDGD"],
        ["G000", "P000"],
        ["0000", "DLB0"],
      ];

      for (const [a, b] of pairs) {
        const simAB = calculatePhoneticSimilarity(a as string, b as string);
        const simBA = calculatePhoneticSimilarity(b as string, a as string);
        expect(simAB.distance).toBe(simBA.distance);
        expect(simAB.score).toBe(simBA.score);
        expect(simAB.confidence).toBe(simBA.confidence);
      }
    });
  });

  describe("Scenario 6: Ring Z/22Z Modular Arithmetic & Invariant Conservation", () => {
    it("should strictly reduce negative numbers via safeMod22: ((n % 22) + 22) % 22", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-2)).toBe(20);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-45)).toBe(21);
    });

    it("should reduce positive numbers and zero within [0, 21]", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(100)).toBe(12);
    });

    it("should preserve word gematria residue in Ring Z/22Z", () => {
      // "אמת": Alef(1) + Mem(40) + Tav(400) = 441
      // 441 mod 22 = 1 (since 440 = 22 * 20)
      const report = evaluatePhoneticWord("אמת");
      expect(report.gematria).toBe(441);
      expect(report.ringMod22).toBe(1);
      expect(safeMod22(441)).toBe(1);
    });

    it("should conserve Ring Z/22Z sum under anagrammatic permutation", () => {
      // Anagrams of "אמת": "תמא", "מאת"
      const r1 = evaluatePhoneticWord("אמת");
      const r2 = evaluatePhoneticWord("תמא");
      const r3 = evaluatePhoneticWord("מאת");

      expect(r1.gematria).toBe(r2.gematria);
      expect(r2.gematria).toBe(r3.gematria);
      expect(r1.ringMod22).toBe(r2.ringMod22);
      expect(r2.ringMod22).toBe(r3.ringMod22);
    });
  });

  describe("Scenario 7: Homophone Identification & Lexicon Triangulation", () => {
    it("should identify homophone pairs in biblical and talmudic Hebrew", () => {
      // "שפר" (Shin-Pe-Resh, D-B-D) vs "ספר" (Samekh-Pe-Resh, D-B-D)
      const rep1 = evaluatePhoneticWord("שפר", { targetLemma: "ספר" });
      expect(rep1.soundex).toBe("DBD0");
      expect(rep1.matches.length).toBeGreaterThan(0);
      expect(rep1.bestMatch?.targetLemma).toBe("ספר");
      expect(rep1.bestMatch?.distance).toBe(0);
      expect(rep1.bestMatch?.isHomophone).toBe(true);
      expect(rep1.isRecognizedHomophone).toBe(true);

      // "קרא" (Qof-Resh-Alef, P-D-G) vs "כרה" (Kaf-Resh-He, P-D-G)
      const rep2 = evaluatePhoneticWord("קרא", { targetLemma: "כרה" });
      expect(rep2.soundex).toBe("PDG0");
      expect(rep2.bestMatch?.distance).toBe(0);
      expect(rep2.isRecognizedHomophone).toBe(true);
    });

    it("should find matches against built-in ancient Semitic lexicon", () => {
      // Evaluating "שלום" should find "שלום" or "שלם" in lexicon
      const report = evaluatePhoneticWord("שלום");
      expect(report.matches.length).toBeGreaterThan(0);
      const exactLemma = report.matches.find((m) => m.targetLemma === "שלום" || m.targetLemma === "שלם");
      expect(exactLemma).toBeDefined();
      expect(exactLemma?.distance).toBe(0);
    });

    it("should respect maxDistance and minSimilarityScore filters in config", () => {
      const strictConfig: PhoneticEvaluationConfig = {
        maxDistance: 1,
        minSimilarityScore: 0.75,
      };
      const report = evaluatePhoneticWord("בראשית", strictConfig);
      for (const match of report.matches) {
        expect(match.distance).toBeLessThanOrEqual(1);
        expect(match.score).toBeGreaterThanOrEqual(0.75);
      }
    });
  });

  describe("Scenario 8: AI Agent Bridge Payload & Prompt Synthesis", () => {
    it("should generate a complete offline deterministic prompt payload for hebrew-phonetic-agent", () => {
      const report = evaluatePhoneticWord("שלום");
      const agentPayload = generatePhoneticAgentPrompt(report);

      expect(agentPayload.role).toBe("hebrew-phonetic-agent");
      expect(agentPayload.systemInstructions).toContain("Step 42");
      expect(agentPayload.systemInstructions).toContain("Sefer Yetzirah");
      expect(agentPayload.task).toContain("Phonetic Interpretation");
      expect(agentPayload.inputData.word).toBe("שלום");
      expect(agentPayload.inputData.soundex).toBe("DLB0");
      expect(agentPayload.inputData.ringMod22).toBe(report.ringMod22);
      expect(agentPayload.suggestedScoring.confidence).toBeDefined();
      expect(agentPayload.suggestedScoring.rationale).toBeDefined();
      expect(agentPayload.isOfflineDeterministic).toBe(true);
    });

    it("should generate a batch prompt payload when provided multiple reports", () => {
      const batch = evaluatePhoneticBatch(["שלום", "אמת", "ברא"]);
      const batchPayload = generatePhoneticAgentPrompt(batch.reports);

      expect(batchPayload.role).toBe("hebrew-phonetic-agent");
      expect(batchPayload.task).toContain("Batch");
      expect(Array.isArray(batchPayload.inputData.candidates)).toBe(true);
      expect((batchPayload.inputData.candidates as readonly unknown[]).length).toBe(3);
    });
  });

  describe("Scenario 9: DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable())", () => {
    it("should provide human-readable output via .toString()", () => {
      const report = evaluatePhoneticWord("שלום");
      const str = report.toString();

      expect(typeof str).toBe("string");
      expect(str).toContain("Phonetic Evaluation Report");
      expect(str).toContain("שלום");
      expect(str).toContain("DLB0");
      expect(str).toContain("Ring Z/22Z");
    });

    it("should provide serializable JSON record via .toJSON()", () => {
      const report = evaluatePhoneticWord("שלום");
      const json = report.toJSON();

      expect(typeof json).toBe("object");
      expect(json.word).toBe("שלום");
      expect(json.soundex).toBe("DLB0");
      expect(typeof json.gematria).toBe("number");
      expect(typeof json.ringMod22).toBe("number");
      expect(Array.isArray(json.graphemeDetails)).toBe(true);
      expect(Array.isArray(json.matches)).toBe(true);
    });

    it("should generate aligned ASCII table via .toDebugTable()", () => {
      const report = evaluatePhoneticWord("שלום");
      const table = report.toDebugTable();

      expect(typeof table).toBe("string");
      expect(table).toContain("Letter");
      expect(table).toContain("Organ");
      expect(table).toContain("Category");
      expect(table).toContain("Gematria");
      expect(table).toContain("Mod22");
    });

    it("should support DevEx methods on BatchPhoneticEvaluationReport", () => {
      const batch = evaluatePhoneticBatch(["שלום", "אמת"]);
      expect(typeof batch.toString()).toBe("string");
      expect(typeof batch.toJSON()).toBe("object");
      expect(typeof batch.toDebugTable()).toBe("string");
      expect(batch.totalEvaluated).toBe(2);
    });
  });

  describe("Scenario 10: Effect Schema Validation & Error Rejections", () => {
    it("should validate valid speech organ codes and reject invalid ones", () => {
      for (const validCode of ["G", "P", "L", "D", "B"] as const) {
        const decoded = Schema.decodeUnknownSync(SpeechOrganCodeSchema)(validCode);
        expect(decoded).toBe(validCode);
      }

      expect(() => Schema.decodeUnknownSync(SpeechOrganCodeSchema)("Z")).toThrow();
      expect(() => Schema.decodeUnknownSync(SpeechOrganCodeSchema)(123)).toThrow();
    });

    it("should validate 4-character soundex codes and reject malformed ones", () => {
      const validCodes = ["G000", "DLB0", "BDGD", "PPPP", "0000"];
      for (const code of validCodes) {
        expect(Schema.decodeUnknownSync(SoundexCodeSchema)(code)).toBe(code);
      }

      expect(() => Schema.decodeUnknownSync(SoundexCodeSchema)("G00")).toThrow(); // too short
      expect(() => Schema.decodeUnknownSync(SoundexCodeSchema)("G0000")).toThrow(); // too long
      expect(() => Schema.decodeUnknownSync(SoundexCodeSchema)("ABCD")).toThrow(); // invalid organ chars
    });

    it("should validate match confidence literals", () => {
      const confidences = ["exact", "high", "medium", "low", "none"] as const;
      for (const c of confidences) {
        expect(Schema.decodeUnknownSync(PhoneticMatchConfidenceSchema)(c)).toBe(c);
      }
      expect(() => Schema.decodeUnknownSync(PhoneticMatchConfidenceSchema)("maybe")).toThrow();
    });

    it("should transform flexible inputs via PhoneticEvaluationInputSchema", () => {
      // String input -> array of strings
      const res1 = Schema.decodeUnknownSync(PhoneticEvaluationInputSchema)("שלום");
      expect(res1).toEqual(["שלום"]);

      // Array input -> array of strings
      const res2 = Schema.decodeUnknownSync(PhoneticEvaluationInputSchema)(["שלום", "אמת"]);
      expect(res2).toEqual(["שלום", "אמת"]);

      // Object input -> array of strings
      const res3 = Schema.decodeUnknownSync(PhoneticEvaluationInputSchema)({ words: ["שלום", "ברא"] });
      expect(res3).toEqual(["שלום", "ברא"]);
    });

    it("should validate configuration schema", () => {
      const validConfig = {
        targetLemma: "שלום",
        maxDistance: 2,
        minSimilarityScore: 0.5,
        includeOrganBreakdown: true,
      };
      const decoded = Schema.decodeUnknownSync(PhoneticEvaluationConfigSchema)(validConfig);
      expect(decoded.targetLemma).toBe("שלום");
      expect(decoded.maxDistance).toBe(2);

      // Negative distance should fail
      expect(() =>
        Schema.decodeUnknownSync(PhoneticEvaluationConfigSchema)({
          maxDistance: -1,
        })
      ).toThrow();

      // Distance > 4 should fail
      expect(() =>
        Schema.decodeUnknownSync(PhoneticEvaluationConfigSchema)({
          maxDistance: 5,
        })
      ).toThrow();
    });
  });

  describe("Scenario 11: Unified Bridge & Candidate Ranking", () => {
    it("should route single word input to single report via bridgePhoneticEvaluation", () => {
      const res = bridgePhoneticEvaluation("שלום");
      expect("soundex" in res).toBe(true);
      if ("soundex" in res) {
        expect(res.word).toBe("שלום");
        expect(res.soundex).toBe("DLB0");
      }
    });

    it("should route array input to batch report via bridgePhoneticEvaluation", () => {
      const res = bridgePhoneticEvaluation(["שלום", "אמת"]);
      expect("totalEvaluated" in res).toBe(true);
      if ("totalEvaluated" in res) {
        expect(res.totalEvaluated).toBe(2);
        expect(res.reports.length).toBe(2);
      }
    });

    it("should rank phonetic matches in descending similarity score order", () => {
      const report = evaluatePhoneticWord("שפר");
      for (let i = 0; i < report.matches.length - 1; i++) {
        const current = report.matches[i];
        const next = report.matches[i + 1];
        if (current && next) {
          expect(current.score).toBeGreaterThanOrEqual(next.score);
        }
      }
    });
  });
});
