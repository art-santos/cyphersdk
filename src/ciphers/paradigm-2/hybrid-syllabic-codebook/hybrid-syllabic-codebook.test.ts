import { describe, expect, it } from "bun:test";
import {
  decryptHybridCodebook,
  DiplomaticNomenclatorCipher,
  HybridSyllabicCodebookCipher,
  hybridSyllabicCodebook,
  safeMod,
  safeMod22,
  TokenCollisionError,
  type NomenclatorCodebook,
  type NomenclatorEntry,
} from "./index.ts";

describe("TB-38 Hybrid Syllabic Codebook Quad (Diplomatic Nomenclator)", () => {
  const sampleCodebook: NomenclatorCodebook = {
    words: {
      מלך: 1001, // King
      מלכות: 1002, // Kingdom
      שלום: 1003, // Peace
      ברית: 1004, // Covenant
      ארץ: 1005, // Land
    },
    letters: {
      א: [10, 11, 12],
      ב: [20, 21],
      ג: [30],
      ד: [40, 41],
      ה: [50],
      ו: [60, 61],
      ז: [70],
      ח: [80],
      ט: [90],
      י: [100, 101],
      כ: [110],
      ל: [120, 121],
      מ: [130, 131],
      נ: [140],
      ס: [150],
      ע: [160],
      פ: [170],
      צ: [180],
      ק: [190],
      ר: [200, 201],
      ש: [210, 211],
      ת: [220, 221],
    },
  };

  // Scenario 1: Greedy Longest Word Tokenization
  describe("Scenario 1: Greedy Longest Word Tokenization", () => {
    it("should select the longer word token rather than shorter sub-tokens", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 42 });

      // "מלכות" contains prefix "מלך", but "מלכות" is longer (5 chars vs 3 chars)
      const tokens = cipher.encrypt("מלכות");
      expect(tokens).toEqual([1002]);

      // "מלך" alone matches the shorter word token
      const kingTokens = cipher.encrypt("מלך");
      expect(kingTokens).toEqual([1001]);
    });

    it("should tokenize prefixes greedily then fall back to subsequent words or letters", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 42 });

      // "מלכותשלום" -> "מלכות" (1002) + "שלום" (1003)
      const tokens = cipher.encrypt("מלכותשלום");
      expect(tokens).toEqual([1002, 1003]);

      // "מלךשלום" -> "מלך" (1001) + "שלום" (1003)
      const tokens2 = cipher.encrypt("מלךשלום");
      expect(tokens2).toEqual([1001, 1003]);
    });
  });

  // Scenario 2: Letter Homophone Fallback
  describe("Scenario 2: Letter Homophone Fallback", () => {
    it("should fall back to individual letter homophones for uncataloged words", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 999 });

      // "אב" is not in words; "א" has pool [10, 11, 12], "ב" has pool [20, 21]
      const tokens = cipher.encrypt("אב");
      expect(tokens.length).toBe(2);
      expect([10, 11, 12]).toContain(tokens[0]!);
      expect([20, 21]).toContain(tokens[1]!);
    });

    it("should seamlessly interleave Tier 1 word tokens and Tier 2 letter homophones", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 123 });

      // "מלךאב" -> word "מלך" (1001), then letters "א", "ב"
      const tokens = cipher.encrypt("מלךאב");
      expect(tokens.length).toBe(3);
      expect(tokens[0]).toBe(1001);
      expect([10, 11, 12]).toContain(tokens[1]!);
      expect([20, 21]).toContain(tokens[2]!);
    });
  });

  // Scenario 3: Deterministic Roundtrip Decryption
  describe("Scenario 3: Deterministic Roundtrip Decryption", () => {
    it("should invert encrypted ciphertext back to identical plaintext", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, {
        seed: 777,
        spaceToken: 999,
      });

      const testPhrases = [
        "מלך ברית",
        "מלכות",
        "שלום על ישראל",
        "אב",
        "ארץ שלום ומלכות",
        "ברית מלך",
        "",
      ];

      for (const phrase of testPhrases) {
        const encrypted = cipher.encrypt(phrase);
        const decrypted = cipher.decrypt(encrypted);
        expect(decrypted).toBe(phrase);
      }
    });

    it("should support roundtrip via standalone functional helpers", () => {
      const plaintext = "מלך שלום ברית";
      const tokens = hybridSyllabicCodebook(plaintext, sampleCodebook, {
        seed: 555,
        spaceToken: 999,
      });
      expect(tokens.length).toBe(5); // 3 words + 2 spaces
      expect(tokens[0]).toBe(1001);
      expect(tokens[1]).toBe(999);
      expect(tokens[2]).toBe(1003);
      expect(tokens[3]).toBe(999);
      expect(tokens[4]).toBe(1004);

      const recovered = decryptHybridCodebook(tokens, sampleCodebook, {
        spaceToken: 999,
      });
      expect(recovered).toBe(plaintext);
    });

    it("should accept active cipher instance in standalone helpers", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, {
        seed: 42,
        spaceToken: 888,
      });
      const text = "שלום מלך";
      const tokens = hybridSyllabicCodebook(text, cipher);
      expect(tokens).toEqual([1003, 888, 1001]);
      const recovered = decryptHybridCodebook(tokens, cipher);
      expect(recovered).toBe(text);
    });
  });

  // Scenario 4: Token Collision Rejection
  describe("Scenario 4: Token Collision Rejection", () => {
    it("should throw TokenCollisionError when word token collides with letter homophone", () => {
      const collidingCodebook: NomenclatorCodebook = {
        words: { מלך: 100 },
        letters: { א: [100, 101] },
      };

      expect(() => {
        new DiplomaticNomenclatorCipher(collidingCodebook);
      }).toThrow(TokenCollisionError);
    });

    it("should throw TokenCollisionError when two words share the same token", () => {
      const collidingCodebook: NomenclatorCodebook = {
        words: { מלך: 500, שלום: 500 },
        letters: { א: [10] },
      };

      expect(() => {
        new DiplomaticNomenclatorCipher(collidingCodebook);
      }).toThrow(TokenCollisionError);
    });

    it("should throw TokenCollisionError when two letters share a homophone token", () => {
      const collidingCodebook: NomenclatorCodebook = {
        words: { מלך: 1000 },
        letters: { א: [10, 20], ב: [20, 30] },
      };

      expect(() => {
        new DiplomaticNomenclatorCipher(collidingCodebook);
      }).toThrow(TokenCollisionError);
    });

    it("should throw TokenCollisionError when duplicate tokens exist in a single letter pool", () => {
      const collidingCodebook: NomenclatorCodebook = {
        words: { מלך: 1000 },
        letters: { א: [10, 10] },
      };

      expect(() => {
        new DiplomaticNomenclatorCipher(collidingCodebook);
      }).toThrow(TokenCollisionError);
    });

    it("should throw TokenCollisionError when spaceToken collides with a word or letter token", () => {
      expect(() => {
        new DiplomaticNomenclatorCipher(sampleCodebook, { spaceToken: 1001 }); // 1001 is word "מלך"
      }).toThrow(TokenCollisionError);

      expect(() => {
        new DiplomaticNomenclatorCipher(sampleCodebook, { spaceToken: 10 }); // 10 is letter "א"
      }).toThrow(TokenCollisionError);
    });

    it("should populate structured error metadata in TokenCollisionError", () => {
      let caught: TokenCollisionError | undefined;
      try {
        new DiplomaticNomenclatorCipher({
          words: { מלך: 42 },
          letters: { ב: [42] },
        });
      } catch (e) {
        if (e instanceof TokenCollisionError) {
          caught = e;
        }
      }

      expect(caught).toBeDefined();
      expect(caught?._tag).toBe("TokenCollisionError");
      expect(caught?.token).toBe(42);
      expect(caught?.firstKey).toBe("מלך");
      expect(caught?.conflictingKey).toBe("ב");
    });
  });

  // Scenario 5: Seeded Reproducibility
  describe("Scenario 5: Seeded Reproducibility", () => {
    it("should produce identical token sequences when executed with the same seed", () => {
      const cipher1 = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 12345 });
      const cipher2 = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 12345 });

      const text = "אאא בבב תתת";
      const tokens1 = cipher1.encrypt(text);
      const tokens2 = cipher2.encrypt(text);

      expect(tokens1).toEqual(tokens2);
    });

    it("should produce different token distributions when using different seeds", () => {
      const cipherA = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 111 });
      const cipherB = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 999 });

      const text = "אאאאאאאאאא";
      const tokensA = cipherA.encrypt(text);
      const tokensB = cipherB.encrypt(text);

      expect(tokensA).not.toEqual(tokensB);
    });

    it("should respect per-call seed overrides", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 100 });
      const text = "אאאאא";
      const run1 = cipher.encrypt(text, { seed: 42 });
      const run2 = cipher.encrypt(text, { seed: 42 });
      const run3 = cipher.encrypt(text, { seed: 99 });

      expect(run1).toEqual(run2);
      expect(run1).not.toEqual(run3);
    });
  });

  // Scenario 6: Whitespace and Punctuation Handling
  describe("Scenario 6: Whitespace and Punctuation Handling", () => {
    it("should encode and decode whitespace faithfully when spaceToken is configured", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { spaceToken: 9999 });
      const plaintext = "מלך שלום ברית";
      const tokens = cipher.encrypt(plaintext);

      expect(tokens).toEqual([1001, 9999, 1003, 9999, 1004]);
      const decrypted = cipher.decrypt(tokens);
      expect(decrypted).toBe(plaintext);
    });

    it("should preserve punctuation when configured in letter homophone pools", () => {
      const codebookWithPunct: NomenclatorCodebook = {
        words: { מלך: 1001 },
        letters: {
          א: [10],
          ב: [20],
          ",": [300],
          ".": [301],
          " ": [400],
        },
      };

      const cipher = new DiplomaticNomenclatorCipher(codebookWithPunct, { seed: 1 });
      const text = "מלך, אב.";
      const tokens = cipher.encrypt(text);
      expect(tokens).toEqual([1001, 300, 400, 10, 20, 301]);

      const decrypted = cipher.decrypt(tokens);
      expect(decrypted).toBe(text);
    });

    it("should skip unmapped spaces when spaceToken is not specified", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, { seed: 1 });
      const tokens = cipher.encrypt("מלך שלום");
      // Without spaceToken and without ' ' in letters, space is skipped
      expect(tokens).toEqual([1001, 1003]);
      const decrypted = cipher.decrypt(tokens);
      expect(decrypted).toBe("מלךשלום");
    });
  });

  // Scenario 7: Native Iterable Ergonomics
  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should support for...of iteration yielding typed NomenclatorEntry records", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook);
      const entries: NomenclatorEntry[] = [];

      for (const entry of cipher) {
        entries.push(entry);
      }

      const expectedCount = cipher.wordsCount + cipher.lettersCount;
      expect(entries.length).toBe(expectedCount);

      const wordEntries = entries.filter((e) => e.type === "word");
      const letterEntries = entries.filter((e) => e.type === "letter");

      expect(wordEntries.length).toBe(cipher.wordsCount);
      expect(letterEntries.length).toBe(cipher.lettersCount);

      const kingEntry = wordEntries.find((e) => e.key === "מלך");
      expect(kingEntry).toBeDefined();
      expect(kingEntry?.tokens).toEqual([1001]);
    });

    it("should unpack into an array via spread operator", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook);
      const entries = [...cipher];
      expect(entries.length).toBe(5 + 22); // 5 words + 22 Hebrew letters
    });

    it("should provide working HybridSyllabicCodebookCipher class alias", () => {
      const cipher = new HybridSyllabicCodebookCipher(sampleCodebook);
      expect(cipher).toBeInstanceOf(DiplomaticNomenclatorCipher);
      expect(cipher.wordsCount).toBe(5);
    });
  });

  // Scenario 8: Diagnostic Inspection
  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should return formatted summary string from toString()", () => {
      const smallCodebook: NomenclatorCodebook = {
        words: { מלך: 1001, שלום: 1002, ברית: 1003 },
        letters: { א: [10, 11], ב: [12], ת: [13, 14] },
      };
      const cipher = new DiplomaticNomenclatorCipher(smallCodebook, { seed: 123 });
      expect(cipher.toString()).toBe(
        "DiplomaticNomenclatorCipher(words=3, letters=3, totalTokens=8)"
      );
    });

    it("should serialize state correctly via toJSON()", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook, {
        seed: 42,
        spaceToken: 999,
      });
      const json = cipher.toJSON();

      expect(json["wordsCount"]).toBe(5);
      expect(json["lettersCount"]).toBe(22);
      expect(typeof json["totalTokens"]).toBe("number");
      expect(json["options"]).toEqual({ seed: 42, spaceToken: 999 });
      expect(typeof json["words"]).toBe("object");
      expect(typeof json["letters"]).toBe("object");
    });

    it("should verify word and character presence via hasWord and hasChar", () => {
      const cipher = new DiplomaticNomenclatorCipher(sampleCodebook);
      expect(cipher.hasWord("מלך")).toBe(true);
      expect(cipher.hasWord("שלום")).toBe(true);
      expect(cipher.hasWord("לא_קיים")).toBe(false);

      expect(cipher.hasChar("א")).toBe(true);
      expect(cipher.hasChar("ת")).toBe(true);
      expect(cipher.hasChar("Z")).toBe(false);
    });

    it("should verify mathematical ring invariants via safeMod and safeMod22", () => {
      expect(safeMod(-3, 22)).toBe(19);
      expect(safeMod(25, 22)).toBe(3);
      expect(safeMod(0, 22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(45)).toBe(1);
    });
  });
});
