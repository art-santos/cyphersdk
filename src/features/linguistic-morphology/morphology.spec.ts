/**
 * @file morphology.spec.ts
 * @description Outside-In BDD Empirical Proofs for TB-162: Removal of Biblical-Only
 * Filter Restrictions across Lexicon Services in Ring Z/22Z.
 *
 * Validates:
 * 1. Scenario 1: Ring Z/22Z Euclidean Modulo Invariant Proofs (negative bounds, zero, positive wrap, additive identity).
 * 2. Scenario 2: 5 Anatomical Speech Organs & Phonetic Soundex (Sefer Yetzirah taxonomy).
 * 3. Scenario 3: Plene (Ktiv Male) & Defective (Ktiv Kaser) Spelling Variant Expansion.
 * 4. Scenario 4: Target Length Seal Padding for Matrix Dimensional Fit.
 * 5. Scenario 5: Masoretic & Expanded Qeri-Ketiv Scribal Reading Branching.
 * 6. Scenario 6: TB-162 Lifting of Biblical-Only Filter Restrictions (Talmudic/Aramaic vs Biblical admission).
 * 7. Scenario 7: Multi-Tier Sieve Cascade & Short-Circuit Proofs.
 * 8. Scenario 8: DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable(), .renderBranchingTree()).
 * 9. Scenario 9: Effect Schema Validation & Contract Integrity.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  safeMod22,
  normalizeMorphologyConsonants,
  calculateMorphologyGematria,
  getConsonantSpeechOrgan,
  generatePhoneticSoundex,
  calculateSoundexDistance,
  generateSpellingVariants,
  padWordToTargetLength,
  evaluateQeriKetiv,
  sieveUnrestrictedWords,
  SPEECH_ORGAN_BADGES,
  CANONICAL_QERI_KETIV_MAP,
  CANONICAL_ANCIENT_LEXICON,
} from "./morphology.service.ts";
import {
  CorpusEraSchema,
  SemiticLanguageSchema,
  SpeechOrganCodeSchema,
  RingZ22ZResidueSchema,
  SpellingVariantOptionsSchema,
  TargetPadderOptionsSchema,
  QeriKetivOptionsSchema,
  UnrestrictedSieveOptionsSchema,
} from "./morphology.schema.ts";
import type {
  CorpusEra,
  SemiticLanguage,
  SpeechOrganCode,
  UnrestrictedSieveOptions,
  UnrestrictedSieveSummary,
  BranchingHypothesis,
} from "./morphology.models.ts";

describe("TB-162: Removal of Biblical-Only Filter Restrictions across Lexicon Services", () => {
  describe("Scenario 1: Ring Z/22Z Euclidean Modulo Invariant Proofs", () => {
    it("should reduce negative integers to canonical non-negative residues in [0, 21]", () => {
      expect(safeMod22(-1)).toBe(21); // Tav
      expect(safeMod22(-2)).toBe(20); // Shin
      expect(safeMod22(-21)).toBe(1);  // Bet
      expect(safeMod22(-22)).toBe(0);  // Alef
      expect(safeMod22(-23)).toBe(21); // Wrap to Tav
      expect(safeMod22(-44)).toBe(0);
      expect(safeMod22(-45)).toBe(21);
    });

    it("should map zero residue to exact zero", () => {
      expect(safeMod22(0)).toBe(0);
    });

    it("should reduce positive integers and maintain identity in [0, 21]", () => {
      for (let i = 0; i < 22; i++) {
        expect(safeMod22(i)).toBe(i);
      }
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(43)).toBe(21);
      expect(safeMod22(44)).toBe(0);
    });

    it("should strictly conserve additive modulo wrap identity: safeMod22(a + 22k) === safeMod22(a)", () => {
      for (let a = -50; a <= 50; a++) {
        const baseRes = safeMod22(a);
        expect(baseRes).toBeGreaterThanOrEqual(0);
        expect(baseRes).toBeLessThan(22);
        expect(safeMod22(a + 22)).toBe(baseRes);
        expect(safeMod22(a - 22)).toBe(baseRes);
        expect(safeMod22(a + 44)).toBe(baseRes);
      }
    });
  });

  describe("Scenario 2: 5 Anatomical Speech Organs & Phonetic Soundex (Sefer Yetzirah)", () => {
    it("should export exactly 5 canonical speech organ badges with anatomical descriptions", () => {
      expect(SPEECH_ORGAN_BADGES.length).toBe(5);
      const codes = SPEECH_ORGAN_BADGES.map((b) => b.code);
      expect(codes).toEqual(["G", "P", "L", "D", "B"]);

      const guttural = SPEECH_ORGAN_BADGES.find((b) => b.code === "G");
      expect(guttural?.name).toBe("Guttural");
      expect(guttural?.hebrewName).toBe("גרוניות");
      expect(guttural?.letters).toContain("א");
      expect(guttural?.letters).toContain("ע");

      const dental = SPEECH_ORGAN_BADGES.find((b) => b.code === "D");
      expect(dental?.name).toBe("Dental");
      expect(dental?.hebrewName).toBe("שיניות");
      expect(dental?.letters).toContain("ש");
      expect(dental?.letters).toContain("צ");
    });

    it("should map Hebrew consonants and Sofit variants to proper speech organs", () => {
      expect(getConsonantSpeechOrgan("א")).toBe("G");
      expect(getConsonantSpeechOrgan("ה")).toBe("G");
      expect(getConsonantSpeechOrgan("ח")).toBe("G");
      expect(getConsonantSpeechOrgan("ע")).toBe("G");

      expect(getConsonantSpeechOrgan("ג")).toBe("P");
      expect(getConsonantSpeechOrgan("י")).toBe("P");
      expect(getConsonantSpeechOrgan("כ")).toBe("P");
      expect(getConsonantSpeechOrgan("ך")).toBe("P"); // Sofit Kaf
      expect(getConsonantSpeechOrgan("ק")).toBe("P");

      expect(getConsonantSpeechOrgan("ד")).toBe("L");
      expect(getConsonantSpeechOrgan("נ")).toBe("L");
      expect(getConsonantSpeechOrgan("ן")).toBe("L"); // Sofit Nun

      expect(getConsonantSpeechOrgan("ב")).toBe("B");
      expect(getConsonantSpeechOrgan("מ")).toBe("B");
      expect(getConsonantSpeechOrgan("ם")).toBe("B"); // Sofit Mem
      expect(getConsonantSpeechOrgan("פ")).toBe("B");
      expect(getConsonantSpeechOrgan("ף")).toBe("B"); // Sofit Pe
    });

    it("should generate deterministic 4-character phonetic soundex signatures", () => {
      // שלום -> ש (D), ל (L), ו (B), ם (B) -> DLBB -> collapse consecutive B -> DLB -> pad to 4 -> DLB0
      const soundexShalom = generatePhoneticSoundex("שלום");
      expect(soundexShalom).toBe("DLB0");
      expect(soundexShalom.length).toBe(4);

      // ברא -> ב (B), ר (D), א (G) -> BDG -> pad to 4 -> BDG0
      const soundexBara = generatePhoneticSoundex("ברא");
      expect(soundexBara).toBe("BDG0");

      // Empty or non-Hebrew input yields default "0000"
      expect(generatePhoneticSoundex("")).toBe("0000");
      expect(generatePhoneticSoundex("   ")).toBe("0000");
    });

    it("should calculate soundex Hamming distance between phonetic signatures", () => {
      expect(calculateSoundexDistance("DLB0", "DLB0")).toBe(0);
      expect(calculateSoundexDistance("DLB0", "DLG0")).toBe(1);
      expect(calculateSoundexDistance("0000", "GPLD")).toBe(4);
    });
  });

  describe("Scenario 3: Plene (Ktiv Male) & Defective (Ktiv Kaser) Spelling Variant Expansion", () => {
    it("should expand biblical and post-biblical defective roots to plene forms", () => {
      const variantsDavid = generateSpellingVariants("דוד");
      expect(variantsDavid).toContain("דוד");
      expect(variantsDavid).toContain("דויד");
      expect(Object.isFrozen(variantsDavid)).toBe(true);

      const variantsKadosh = generateSpellingVariants("קדש");
      expect(variantsKadosh).toContain("קדש");
      expect(variantsKadosh).toContain("קדוש");
    });

    it("should reduce plene spellings with medial matres lectionis to defective forms", () => {
      const reducedKadosh = generateSpellingVariants("קדוש", { reduceKaser: true });
      expect(reducedKadosh).toContain("קדש");
      expect(reducedKadosh).toContain("קדוש");

      const reducedShalom = generateSpellingVariants("שלום", { reduceKaser: true });
      expect(reducedShalom).toContain("שלם");
      expect(reducedShalom).toContain("שלום");
    });

    it("should handle boundary conditions and defensive edge cases", () => {
      expect(generateSpellingVariants("")).toEqual([]);
      expect(generateSpellingVariants("   ")).toEqual([]);
      const singleLetter = generateSpellingVariants("א");
      expect(singleLetter).toEqual(["א"]);
    });
  });

  describe("Scenario 4: Target Length Seal Padding for Matrix Dimensional Fit", () => {
    it("should pad or reduce words to exact target lengths (e.g. 4 for 4x4 matrix)", () => {
      // דוד (len 3) padded to 4 via plene expansion -> דויד (len 4)
      const padded4 = padWordToTargetLength("דוד", 4);
      expect(padded4).toContain("דויד");
      for (const w of padded4) {
        expect(w.length).toBe(4);
      }
      expect(Object.isFrozen(padded4)).toBe(true);

      // קדוש (len 4) reduced to 3 via defective reduction -> קדש (len 3)
      const padded3 = padWordToTargetLength("קדוש", 3);
      expect(padded3).toContain("קדש");
      for (const w of padded3) {
        expect(w.length).toBe(3);
      }
    });

    it("should return empty array when impossible without fallback", () => {
      const impossible = padWordToTargetLength("דוד", 10, { allowFallback: false });
      expect(impossible).toEqual([]);
    });

    it("should handle invalid target length defensiveness", () => {
      expect(padWordToTargetLength("דוד", 0)).toEqual([]);
      expect(padWordToTargetLength("דוד", -5)).toEqual([]);
      expect(padWordToTargetLength("", 4)).toEqual([]);
    });
  });

  describe("Scenario 5: Masoretic & Expanded Qeri-Ketiv Scribal Reading Branching", () => {
    it("should resolve Pentateuchal epicene archaisms (נער -> נערה, הוא -> היא)", () => {
      const branches = evaluateQeriKetiv(["הנער"]);
      expect(branches.length).toBe(2);

      const ketivBranch = branches.find((b) => b.branchId === "branch-ketiv");
      expect(ketivBranch).toBeDefined();
      expect(ketivBranch?.words).toEqual(["הנער"]);

      const qeriBranch = branches.find((b) => b.branchId.startsWith("branch-qeri"));
      expect(qeriBranch).toBeDefined();
      expect(qeriBranch?.words).toEqual(["הנערה"]);
      expect(qeriBranch?.substitutions[0]?.applied).toBe("qeri");
      expect(qeriBranch?.substitutions[0]?.ketiv).toBe("הנער");
      expect(qeriBranch?.substitutions[0]?.qeri).toBe("הנערה");
    });

    it("should resolve perpetual Qeri and scribal substitutions", () => {
      expect(CANONICAL_QERI_KETIV_MAP.has("יששכר")).toBe(true);
      expect(CANONICAL_QERI_KETIV_MAP.get("יששכר")?.qeri).toBe("ישכר");

      const branches = evaluateQeriKetiv(["יששכר"]);
      expect(branches.some((b) => b.words.includes("ישכר"))).toBe(true);
    });

    it("should handle empty or multi-word verses defensibly", () => {
      const empty = evaluateQeriKetiv([]);
      expect(empty).toEqual([
        {
          branchId: "branch-ketiv",
          words: [],
          substitutions: [],
        },
      ]);
    });
  });

  describe("Scenario 6: TB-162 Lifting of Biblical-Only Filter Restrictions", () => {
    it("should ADMIT non-biblical Talmudic, Mishnaic, and Aramaic lemmas when liftBiblicalRestrictions is true", () => {
      // Non-biblical Talmudic/Mishnaic/Aramaic candidate vocabulary
      const candidateTokens = [
        "ברא",     // Biblical Hebrew
        "שלום",    // Biblical Hebrew
        "תנא",     // Talmudic / Aramaic (Mishnaic sage)
        "אמורא",   // Talmudic Aramaic (Gemara commentator)
        "גמרא",    // Talmudic Aramaic
        "פלפול",   // Rabbinic Hebrew (dialectic discussion)
        "xyzabc",  // Completely invalid gibberish
      ];

      const summary = sieveUnrestrictedWords(candidateTokens, {
        liftBiblicalRestrictions: true,
      });

      expect(summary.totalCandidates).toBe(7);
      expect(summary.admittedCount).toBe(6); // ברא, שלום, תנא, אמורא, גמרא, פלפול
      expect(summary.rejectedCount).toBe(1); // xyzabc

      // Check that non-biblical lemmas are admitted
      const admittedWords = summary.results.filter((r) => r.isValid).map((r) => r.word);
      expect(admittedWords).toContain("תנא");
      expect(admittedWords).toContain("אמורא");
      expect(admittedWords).toContain("גמרא");
      expect(admittedWords).toContain("פלפול");
      expect(admittedWords).toContain("ברא");
      expect(admittedWords).toContain("שלום");

      // Verify flag admittedDueToLiftingRestrictions is true for non-biblical lemmas
      const tannaResult = summary.results.find((r) => r.word === "תנא");
      expect(tannaResult?.isValid).toBe(true);
      expect(tannaResult?.isBiblical).toBe(false);
      expect(tannaResult?.admittedDueToLiftingRestrictions).toBe(true);
      expect(tannaResult?.corpusClassification).toBe("mishnaic");

      const amoraResult = summary.results.find((r) => r.word === "אמורא");
      expect(amoraResult?.isValid).toBe(true);
      expect(amoraResult?.isBiblical).toBe(false);
      expect(amoraResult?.admittedDueToLiftingRestrictions).toBe(true);
      expect(amoraResult?.corpusClassification).toBe("talmudic");

      const gemaraResult = summary.results.find((r) => r.word === "גמרא");
      expect(gemaraResult?.isValid).toBe(true);
      expect(gemaraResult?.isBiblical).toBe(false);
      expect(gemaraResult?.admittedDueToLiftingRestrictions).toBe(true);

      // Verify biblical lemmas have isBiblical = true
      const baraResult = summary.results.find((r) => r.word === "ברא");
      expect(baraResult?.isValid).toBe(true);
      expect(baraResult?.isBiblical).toBe(true);
      expect(baraResult?.admittedDueToLiftingRestrictions).toBe(false);

      expect(summary.biblicalCount).toBe(2);
      expect(summary.nonBiblicalCount).toBe(4);
    });

    it("should REJECT non-biblical lemmas when liftBiblicalRestrictions is false (legacy restricted mode)", () => {
      const candidateTokens = [
        "ברא",
        "שלום",
        "תנא",
        "אמורא",
        "גמרא",
        "פלפול",
      ];

      const summaryRestricted = sieveUnrestrictedWords(candidateTokens, {
        liftBiblicalRestrictions: false, // Legacy biblical-only filter
      });

      expect(summaryRestricted.admittedCount).toBe(2); // Only ברא and שלום
      expect(summaryRestricted.rejectedCount).toBe(4);

      const admittedWords = summaryRestricted.results.filter((r) => r.isValid).map((r) => r.word);
      expect(admittedWords).toEqual(["ברא", "שלום"]);

      const rejectedWords = summaryRestricted.results.filter((r) => !r.isValid).map((r) => r.word);
      expect(rejectedWords).toContain("תנא");
      expect(rejectedWords).toContain("אמורא");
      expect(rejectedWords).toContain("גמרא");
      expect(rejectedWords).toContain("פלפול");
    });

    it("should allow fine-grained era filtering when specific eras are designated", () => {
      const candidateTokens = ["ברא", "שלום", "תנא", "פלפול"];

      // Allow only biblical and mishnaic, excluding talmudic/rabbinic
      const summaryEraFiltered = sieveUnrestrictedWords(candidateTokens, {
        liftBiblicalRestrictions: true,
        allowedEras: ["biblical", "mishnaic"],
      });

      const admitted = summaryEraFiltered.results.filter((r) => r.isValid).map((r) => r.word);
      expect(admitted).toContain("ברא");
      expect(admitted).toContain("שלום");
      expect(admitted).toContain("תנא"); // Mishnaic
      expect(admitted).not.toContain("פלפול"); // Post-biblical / rabbinic
    });
  });

  describe("Scenario 7: Multi-Tier Sieve Cascade & Short-Circuit Proofs", () => {
    it("should classify candidates into their respective winning tiers", () => {
      const candidateTokens = [
        "ברא",      // Tier 1: Exact match
        "דויד",     // Tier 2: Spelling variant of דוד
        "הנערה",    // Tier 3: Qeri substitution of הנער
        "שלוו",     // Tier 4: Phonetic soundex cluster of שלום ("DLB0")
      ];

      const summary = sieveUnrestrictedWords(candidateTokens, {
        liftBiblicalRestrictions: true,
        allowSpellingVariants: true,
        allowQeriKetiv: true,
        allowPhonetic: true,
      });

      const tierMap = new Map(summary.results.map((r) => [r.word, r.admittedTier]));
      expect(tierMap.get("ברא")).toBe("exact");
      expect(tierMap.get("דויד")).toBe("spelling-variant");
      expect(tierMap.get("הנערה")).toBe("qeri-ketiv");
      expect(tierMap.get("שלוו")).toBe("phonetic");
    });

    it("should calculate correct Gematria and Ring Z/22Z residues for all candidates", () => {
      const summary = sieveUnrestrictedWords(["ברא", "אור", "שלום"]);
      const bara = summary.results.find((r) => r.word === "ברא");
      expect(bara?.gematria).toBe(203); // ב (2) + ר (200) + א (1) = 203
      expect(bara?.ringOrdinal).toBe(safeMod22(203)); // 203 % 22 = 5 (Vav)

      const or = summary.results.find((r) => r.word === "אור");
      expect(or?.gematria).toBe(207); // א (1) + ו (6) + ר (200) = 207
      expect(or?.ringOrdinal).toBe(safeMod22(207)); // 207 % 22 = 9 (Yod)
    });
  });

  describe("Scenario 8: DevEx Inspection Methods (.toString(), .toJSON(), .toDebugTable(), .renderBranchingTree())", () => {
    it("should generate structured human-readable text from .toString()", () => {
      const summary = sieveUnrestrictedWords(["ברא", "תנא", "xyz"], {
        liftBiblicalRestrictions: true,
      });
      const str = summary.toString();
      expect(str).toContain("TB-162");
      expect(str).toContain("Unrestricted Corpus Sieve");
      expect(str).toContain("Ring Z/22Z");
      expect(str).toContain("Total Candidates: 3");
      expect(str).toContain("Admitted: 2");
      expect(str).toContain("Rejected: 1");
      expect(str).toContain("Biblical: 1");
      expect(str).toContain("Non-Biblical Admitted: 1");
    });

    it("should serialize to plain JSON via .toJSON()", () => {
      const summary = sieveUnrestrictedWords(["ברא", "גמרא"], {
        liftBiblicalRestrictions: true,
      });
      const json = summary.toJSON();
      expect(json.totalCandidates).toBe(2);
      expect(json.admittedCount).toBe(2);
      expect(json.biblicalCount).toBe(1);
      expect(json.nonBiblicalCount).toBe(1);
      expect(Array.isArray(json.results)).toBe(true);
    });

    it("should render ASCII inspection table via .toDebugTable()", () => {
      const summary = sieveUnrestrictedWords(["ברא", "תנא"]);
      const table = summary.toDebugTable();
      expect(table).toContain("Word");
      expect(table).toContain("Gematria");
      expect(table).toContain("Mod22");
      expect(table).toContain("Soundex");
      expect(table).toContain("Tier");
      expect(table).toContain("ברא");
      expect(table).toContain("תנא");
    });

    it("should render Plene vs. Defective Branching Tree via .renderBranchingTree()", () => {
      const summary = sieveUnrestrictedWords(["דוד", "שלום"]);
      const tree = summary.renderBranchingTree();
      expect(tree).toContain("Plene vs. Defective Branching Tree");
      expect(tree).toContain("Ktiv Male");
      expect(tree).toContain("Ktiv Kaser");
      expect(tree).toContain("Speech Organ Badges");
      expect(tree).toContain("Guttural");
      expect(tree).toContain("Dental");
    });
  });

  describe("Scenario 9: Effect Schema Validation & Contract Integrity", () => {
    it("should validate CorpusEraSchema", () => {
      expect(Schema.is(CorpusEraSchema)("biblical")).toBe(true);
      expect(Schema.is(CorpusEraSchema)("talmudic")).toBe(true);
      expect(Schema.is(CorpusEraSchema)("mishnaic")).toBe(true);
      expect(Schema.is(CorpusEraSchema)("aramaic")).toBe(true);
      expect(Schema.is(CorpusEraSchema)("alien")).toBe(false);
    });

    it("should validate SemiticLanguageSchema", () => {
      expect(Schema.is(SemiticLanguageSchema)("hebrew")).toBe(true);
      expect(Schema.is(SemiticLanguageSchema)("aramaic")).toBe(true);
      expect(Schema.is(SemiticLanguageSchema)("latin")).toBe(false);
    });

    it("should validate SpeechOrganCodeSchema", () => {
      expect(Schema.is(SpeechOrganCodeSchema)("G")).toBe(true);
      expect(Schema.is(SpeechOrganCodeSchema)("P")).toBe(true);
      expect(Schema.is(SpeechOrganCodeSchema)("L")).toBe(true);
      expect(Schema.is(SpeechOrganCodeSchema)("D")).toBe(true);
      expect(Schema.is(SpeechOrganCodeSchema)("B")).toBe(true);
      expect(Schema.is(SpeechOrganCodeSchema)("X")).toBe(false);
    });

    it("should validate RingZ22ZResidueSchema boundaries [0, 21]", () => {
      expect(Schema.is(RingZ22ZResidueSchema)(0)).toBe(true);
      expect(Schema.is(RingZ22ZResidueSchema)(21)).toBe(true);
      expect(Schema.is(RingZ22ZResidueSchema)(-1)).toBe(false);
      expect(Schema.is(RingZ22ZResidueSchema)(22)).toBe(false);
      expect(Schema.is(RingZ22ZResidueSchema)(3.14)).toBe(false);
    });

    it("should validate UnrestrictedSieveOptionsSchema", () => {
      const validOptions = {
        liftBiblicalRestrictions: true,
        allowedEras: ["biblical", "talmudic"],
        allowedLanguages: ["hebrew", "aramaic"],
        allowPhonetic: true,
        allowSpellingVariants: true,
        allowQeriKetiv: true,
        minAIScore: 0.7,
        targetLength: 4,
      };
      expect(Schema.is(UnrestrictedSieveOptionsSchema)(validOptions)).toBe(true);
    });
  });
});
