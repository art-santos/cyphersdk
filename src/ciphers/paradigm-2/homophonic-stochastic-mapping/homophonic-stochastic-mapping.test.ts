import { describe, expect, it } from "bun:test";
import {
  decryptHomophonicMapping,
  HEBREW_LETTER_FREQUENCIES_22,
  HomophonicCipher,
  homophonicStochasticMapping,
  OverlappingTokenError,
  safeMod,
  safeMod22,
  type HomophoneTable,
  type HomophoneToken,
} from "./index.ts";

describe("TB-37 Homophonic Stochastic Mapping Quad (Ibn Durayhim)", () => {
  // Scenario 1: Deterministic Roundtrip Decryption
  describe("Scenario 1: Deterministic Roundtrip Decryption", () => {
    it("should decrypt ciphertext back to the exact plaintext across various inputs and seeds", () => {
      const cipher = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 42 }
      );

      const testPhrases = [
        "בראשית",
        "בראשית ברא אלהים את השמים ואת הארץ",
        "אזא",
        "קקקקק",
        "מ",
        "",
      ];

      for (const phrase of testPhrases) {
        const encrypted = cipher.encrypt(phrase);
        const decrypted = cipher.decrypt(encrypted);
        expect(decrypted).toBe(phrase);
      }
    });

    it("should roundtrip successfully using custom explicit token tables", () => {
      const explicitTable: HomophoneTable = {
        א: [10, 25, 33, 44, 88],
        ב: [1, 2, 3],
        ז: [99],
      };
      const cipher = new HomophonicCipher(explicitTable, { seed: 101 });

      const plaintext = "אזבבא";
      const encrypted = cipher.encrypt(plaintext);
      expect(encrypted.length).toBe(5);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toBe(plaintext);
    });

    it("should roundtrip via standalone functional helpers homophonicStochasticMapping and decryptHomophonicMapping", () => {
      const explicitTable: HomophoneTable = {
        ש: [100, 101, 102],
        ל: [200, 201],
        ו: [300, 301, 302, 303],
        ם: [400],
      };

      const plaintext = "שלום";
      const tokens = homophonicStochasticMapping(plaintext, explicitTable, { seed: 777 });
      expect(tokens.length).toBe(4);

      const recovered = decryptHomophonicMapping(tokens, explicitTable);
      expect(recovered).toBe(plaintext);
    });
  });

  // Scenario 2: Frequency Flattening Verification
  describe("Scenario 2: Frequency Flattening Verification", () => {
    it("should exhibit significantly lower Chi-Squared against uniform distribution compared to monoalphabetic substitution", () => {
      // Build a synthetic 5,000-character corpus matching Hebrew letter baseline frequencies
      const sampleSize = 5000;
      const corpusChars: string[] = [];
      const symbols = Object.keys(HEBREW_LETTER_FREQUENCIES_22);

      for (const sym of symbols) {
        const freq = HEBREW_LETTER_FREQUENCIES_22[sym] ?? 0;
        const count = Math.round(sampleSize * freq);
        for (let i = 0; i < count; i++) {
          corpusChars.push(sym);
        }
      }
      const plaintextCorpus = corpusChars.join("");

      // Monoalphabetic 1-to-1 cipher (22 tokens)
      const monoTable: Record<string, readonly HomophoneToken[]> = {};
      symbols.forEach((s, idx) => {
        monoTable[s] = [idx];
      });
      const monoCipher = new HomophonicCipher(monoTable);
      const monoTokens = monoCipher.encrypt(plaintextCorpus);

      // Homophonic cipher (100 tokens partitioned proportionally)
      const homophonicCipher = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 12345 }
      );
      const homophonicTokens = homophonicCipher.encrypt(plaintextCorpus);

      // Compute empirical Chi-Squared against uniform distribution
      const monoChi2 = monoCipher.computeChiSquaredAgainstUniform(monoTokens);
      const homophonicChi2 = homophonicCipher.computeChiSquaredAgainstUniform(homophonicTokens);

      // Degrees of freedom
      const monoDf = 22 - 1; // 21
      const homophonicDf = 100 - 1; // 99

      const monoReducedChi2 = monoChi2 / monoDf;
      const homophonicReducedChi2 = homophonicChi2 / homophonicDf;

      // Homophonic cipher's reduced Chi-squared must be dramatically lower
      expect(homophonicReducedChi2).toBeLessThan(monoReducedChi2 / 10);
      expect(homophonicReducedChi2).toBeLessThan(3.0);

      // Theoretical Chi-Squared estimate should also demonstrate unigram flattening
      const estimatedChi2 = homophonicCipher.estimateOutputChiSquared(1000);
      expect(estimatedChi2).toBeLessThan(50);
    });
  });

  // Scenario 3: Disjoint Token Validation
  describe("Scenario 3: Disjoint Token Validation", () => {
    it("should throw OverlappingTokenError when a token is shared between different letters", () => {
      const invalidTable: HomophoneTable = {
        א: [10, 20, 30],
        ב: [30, 40, 50], // 30 is overlapping!
      };

      let caughtError: unknown = null;
      try {
        new HomophonicCipher(invalidTable);
      } catch (err) {
        caughtError = err;
      }

      expect(caughtError).toBeInstanceOf(OverlappingTokenError);
      const overlapErr = caughtError as OverlappingTokenError;
      expect(overlapErr._tag).toBe("OverlappingTokenError");
      expect(overlapErr.token).toBe(30);
      expect(overlapErr.firstChar).toBe("א");
      expect(overlapErr.conflictingChar).toBe("ב");
    });

    it("should throw OverlappingTokenError when duplicate tokens exist within the same character pool", () => {
      const duplicateWithinPool: HomophoneTable = {
        א: [1, 2, 2, 3],
      };

      expect(() => {
        new HomophonicCipher(duplicateWithinPool);
      }).toThrow(OverlappingTokenError);
    });

    it("should throw OverlappingTokenError with alphanumeric string tokens", () => {
      const stringTokenTable: HomophoneTable = {
        א: ["ALPHA", "BETA"],
        ב: ["BETA", "GAMMA"],
      };

      expect(() => {
        new HomophonicCipher(stringTokenTable);
      }).toThrow(OverlappingTokenError);
    });
  });

  // Scenario 4: Seeded PRNG Reproducibility
  describe("Scenario 4: Seeded PRNG Reproducibility", () => {
    it("should produce identical token sequences when initialized with the same seed", () => {
      const cipherA = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 98765 }
      );
      const cipherB = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 98765 }
      );

      const plaintext = "שלוםעליכםומזלטוב";
      const encA = cipherA.encrypt(plaintext);
      const encB = cipherB.encrypt(plaintext);

      expect(encA).toEqual(encB);
    });

    it("should produce different token sequences when seeds differ", () => {
      const cipherA = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 11111 }
      );
      const cipherB = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 99999 }
      );

      const plaintext = "שלוםעליכםומזלטוב";
      const encA = cipherA.encrypt(plaintext);
      const encB = cipherB.encrypt(plaintext);

      expect(encA).not.toEqual(encB);
    });

    it("should allow overriding seed per encrypt call", () => {
      const cipher = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 10 }
      );

      const plaintext = "בראשיתברא";
      const run1 = cipher.encrypt(plaintext, { seed: 54321 });
      const run2 = cipher.encrypt(plaintext, { seed: 54321 });

      expect(run1).toEqual(run2);
    });
  });

  // Scenario 5: Factory from Frequency Table
  describe("Scenario 5: Factory from Frequency Table", () => {
    it("should allocate pool sizes proportionally to letter frequencies with minimum size 1", () => {
      const cipher = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100
      );

      expect(cipher.totalTokens).toBe(100);
      expect(cipher.alphabetSize).toBe(22);

      // Yod (0.109) and Vav (0.103) should receive largest allocations
      const yodPool = cipher.getTokensForChar("י");
      const vavPool = cipher.getTokensForChar("ו");
      const alefPool = cipher.getTokensForChar("א");

      // Zayin (0.009) and Samekh (0.009) should receive small allocations (at least 1)
      const zayinPool = cipher.getTokensForChar("ז");
      const samekhPool = cipher.getTokensForChar("ס");

      expect(yodPool.length).toBeGreaterThan(zayinPool.length);
      expect(vavPool.length).toBeGreaterThan(samekhPool.length);
      expect(alefPool.length).toBeGreaterThan(zayinPool.length);
      expect(zayinPool.length).toBeGreaterThanOrEqual(1);
      expect(samekhPool.length).toBeGreaterThanOrEqual(1);

      // Verify all 100 tokens are disjointly assigned in 0..99
      const allTokens: HomophoneToken[] = [];
      for (const [, pool] of cipher) {
        allTokens.push(...pool);
      }
      expect(allTokens.length).toBe(100);
      const tokenSet = new Set(allTokens);
      expect(tokenSet.size).toBe(100);
      for (let i = 0; i < 100; i++) {
        expect(tokenSet.has(i)).toBe(true);
      }
    });

    it("should throw RangeError if total tokens is less than alphabet cardinality", () => {
      expect(() => {
        HomophonicCipher.fromFrequencyTable(HEBREW_LETTER_FREQUENCIES_22, 10);
      }).toThrow(RangeError);
    });

    it("should throw RangeError if baseline frequency sum is zero or negative", () => {
      expect(() => {
        HomophonicCipher.fromFrequencyTable({ א: 0, ב: 0 }, 10);
      }).toThrow(RangeError);
    });
  });

  // Scenario 6: Unknown Token Handling
  describe("Scenario 6: Unknown Token Handling", () => {
    const table: HomophoneTable = {
      א: [10, 11],
      ב: [20, 21],
    };
    const cipher = new HomophonicCipher(table);

    it("should return undefined from getCharForToken for unmapped tokens", () => {
      expect(cipher.getCharForToken(999)).toBeUndefined();
      expect(cipher.getCharForToken("UNKNOWN")).toBeUndefined();
    });

    it("should preserve unknown tokens when unknownTokenStrategy is 'preserve'", () => {
      const ciphertext = [10, 999, 20];
      const decrypted = cipher.decrypt(ciphertext, { unknownTokenStrategy: "preserve" });
      expect(decrypted).toBe("א999ב");
    });

    it("should skip unknown tokens when unknownTokenStrategy is 'skip'", () => {
      const ciphertext = [10, 999, 20];
      const decrypted = cipher.decrypt(ciphertext, { unknownTokenStrategy: "skip" });
      expect(decrypted).toBe("אב");
    });

    it("should return undefined when unknownTokenStrategy is 'undefined' and unmapped token occurs", () => {
      const ciphertext = [10, 999, 20];
      const decrypted = cipher.decrypt(ciphertext, { unknownTokenStrategy: "undefined" });
      expect(decrypted).toBeUndefined();
    });

    it("should handle unmapped plaintext characters according to unmappedCharStrategy", () => {
      // "preserve"
      const encPreserve = cipher.encrypt("אXב", { unmappedCharStrategy: "preserve" });
      expect(encPreserve).toContain("X");

      // "skip"
      const encSkip = cipher.encrypt("אXב", { unmappedCharStrategy: "skip" });
      expect(encSkip.length).toBe(2);

      // "error"
      expect(() => {
        cipher.encrypt("אXב", { unmappedCharStrategy: "error" });
      }).toThrow();
    });
  });

  // Scenario 7: Native Iterable Ergonomics
  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should iterate over character and pool entries via for...of and spread unpacking", () => {
      const customTable: HomophoneTable = {
        א: [1, 2],
        ב: [3, 4],
        ג: [5, 6],
      };
      const cipher = new HomophonicCipher(customTable);

      const entries = [...cipher];
      expect(entries.length).toBe(3);
      expect(entries[0]).toEqual(["א", [1, 2]]);
      expect(entries[1]).toEqual(["ב", [3, 4]]);
      expect(entries[2]).toEqual(["ג", [5, 6]]);

      const seenChars: string[] = [];
      for (const [char, pool] of cipher) {
        seenChars.push(char);
        expect(Array.isArray(pool)).toBe(true);
        expect(pool.length).toBe(2);
      }
      expect(seenChars).toEqual(["א", "ב", "ג"]);
    });

    it("should return empty array from getTokensForChar for unmapped characters", () => {
      const cipher = new HomophonicCipher({ א: [1] });
      expect(cipher.getTokensForChar("ת")).toEqual([]);
    });
  });

  // Scenario 8: Diagnostic Inspection & Modular Ring Helpers
  describe("Scenario 8: Diagnostic Inspection & Modular Ring Helpers", () => {
    it("should format concise summary string via toString()", () => {
      const cipher = HomophonicCipher.fromFrequencyTable(
        HEBREW_LETTER_FREQUENCIES_22,
        100,
        { seed: 42 }
      );
      expect(cipher.toString()).toBe(
        "HomophonicCipher(characters=22, totalTokens=100, deterministic=true)"
      );

      const nonDetCipher = new HomophonicCipher({ א: [1] });
      expect(nonDetCipher.toString()).toBe(
        "HomophonicCipher(characters=1, totalTokens=1, deterministic=false)"
      );
    });

    it("should serialize cipher state via toJSON()", () => {
      const cipher = new HomophonicCipher({ א: [1, 2] }, { seed: 123 });
      const json = cipher.toJSON();

      expect(json.characters).toBe(1);
      expect(json.totalTokens).toBe(2);
      expect(json.isDeterministic).toBe(true);
      expect(json.table).toBeDefined();
    });

    it("should render ASCII debug table via toDebugTable()", () => {
      const cipher = new HomophonicCipher({
        א: [1, 2, 3],
        ב: [4, 5],
      });
      const tableStr = cipher.toDebugTable();
      expect(tableStr).toContain("Pool Size");
      expect(tableStr).toContain("א");
      expect(tableStr).toContain("ב");
    });

    it("should correctly evaluate safeMod and safeMod22 helper functions", () => {
      expect(safeMod(25, 22)).toBe(3);
      expect(safeMod(-1, 22)).toBe(21);
      expect(safeMod(0, 22)).toBe(0);

      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-23)).toBe(21);
    });
  });
});
