import { describe, expect, it } from "bun:test";
import {
  CancellingNomenclatorResult,
  GreatCipherNomenclator,
  safeMod,
  safeMod22,
  syllabicCancellingNomenclator,
  type CancellingOptions,
  type DecipherStepTrace,
  type GreatCipherDictionary,
} from "./index.ts";

describe("TB-39 Syllabic Cancelling Nomenclator Quad (The Great Cipher of Louis XIV)", () => {
  const sampleDictionary: GreatCipherDictionary = {
    syllables: {
      101: "בר",
      102: "א",
      103: "שית",
      124: "ברא",
      125: "שית",
      200: "טעות",
      201: "הבל",
      202: "כזב",
      301: "שלום",
      302: "עולם",
    },
    cancellationCodes: [333, 999],
    nullCodes: [500, 501, 502],
  };

  // Scenario 1: Standard Syllabic Deciphering
  describe("Scenario 1: Standard Syllabic Deciphering", () => {
    it("should concatenate syllables sequentially when no control codes appear", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [124, 125]; // "ברא" + "שית"
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(0);
      expect(result.nullCount).toBe(0);
      expect(result.decodedSyllableCount).toBe(2);
    });

    it("should correctly decipher multiple multi-letter syllables", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [101, 102, 103]; // "בר" + "א" + "שית"
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(0);
      expect(result.decodedSyllableCount).toBe(3);
    });

    it("should produce the same result via cipher.decrypt alias", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [301, 302]; // "שלום" + "עולם"
      const resDecipher = cipher.decipher(tokens);
      const resDecrypt = cipher.decrypt(tokens);

      expect(resDecrypt.plaintext).toBe(resDecipher.plaintext);
      expect(resDecrypt.decodedSyllableCount).toBe(resDecipher.decodedSyllableCount);
      expect(resDecrypt.plaintext).toBe("שלוםעולם");
    });
  });

  // Scenario 2: Retroactive Cancellation (Pop Operation)
  describe("Scenario 2: Retroactive Cancellation (Pop Operation)", () => {
    it("should retroactively pop the immediately preceding syllable when code 333 appears", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // Sequence: 101 ("בר"), 200 ("טעות" - trap), 333 (cancel), 102 ("א")
      const tokens = [101, 200, 333, 102];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("ברא");
      expect(result.cancelledCount).toBe(1);
      expect(result.nullCount).toBe(0);
      expect(result.decodedSyllableCount).toBe(2);
    });

    it("should cancel complex sequences and leave only valid tokens", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // 124 ("ברא"), 201 ("הבל"), 999 (cancel), 125 ("שית")
      const tokens = [124, 201, 999, 125];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(1);
      expect(result.decodedSyllableCount).toBe(2);
    });
  });

  // Scenario 3: Null Trap Code Ignorance
  describe("Scenario 3: Null Trap Code Ignorance", () => {
    it("should ignore null codes without altering the syllable stack and increment nullCount", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // Sequence: 500 (null), 124 ("ברא"), 501 (null), 125 ("שית"), 502 (null)
      const tokens = [500, 124, 501, 125, 502];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(0);
      expect(result.nullCount).toBe(3);
      expect(result.decodedSyllableCount).toBe(2);
    });

    it("should not let null codes block subsequent cancellation of syllables", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // 124 ("ברא"), 200 ("טעות"), 500 (null), 333 (cancel pops 200, null does not shield it), 125 ("שית")
      // Wait: in stack semantics, nulls are not on the stack, so pop removes the last syllable pushed!
      const tokens = [124, 200, 500, 333, 125];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(1);
      expect(result.nullCount).toBe(1);
      expect(result.decodedSyllableCount).toBe(2);
    });
  });

  // Scenario 4: Stack Underflow Safety
  describe("Scenario 4: Stack Underflow Safety", () => {
    it("should safely handle cancellation at the beginning of stream when stack is empty", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // Initial cancellation on empty stack followed by valid tokens
      const tokens = [333, 124, 125];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(0);
      expect(result.decodedSyllableCount).toBe(2);
    });

    it("should not throw or corrupt state on solely cancellation codes", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [333, 999, 333];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("");
      expect(result.cancelledCount).toBe(0);
      expect(result.decodedSyllableCount).toBe(0);
      expect(result.trace.length).toBe(3);
      expect(result.trace[0]!.action).toBe("pop");
      expect(result.trace[0]!.syllable).toBeUndefined();
    });
  });

  // Scenario 5: Multiple Consecutive Cancellations
  describe("Scenario 5: Multiple Consecutive Cancellations", () => {
    it("should pop multiple items in strict LIFO order on consecutive cancellations", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // Push 124 ("ברא"), push 201 ("הבל"), push 202 ("כזב"), pop 202, pop 201, push 125 ("שית")
      const tokens = [124, 201, 202, 333, 999, 125];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(2);
      expect(result.decodedSyllableCount).toBe(2);
    });

    it("should handle more cancellations than stack elements gracefully", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      // Push 124 ("ברא"), then 3 cancellations (1 pop succeeds, 2 underflow no-ops), then push 125 ("שית")
      const tokens = [124, 333, 333, 333, 125];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("שית");
      expect(result.cancelledCount).toBe(1);
      expect(result.decodedSyllableCount).toBe(1);
    });
  });

  // Scenario 6: Execution Step Trace
  describe("Scenario 6: Execution Step Trace", () => {
    it("should record complete step history with token, action, syllable, and stack state", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [124, 200, 333, 125, 500];
      const result = cipher.decipher(tokens);

      expect(result.trace.length).toBe(5);

      // Step 1: push 124
      expect(result.trace[0]).toEqual({
        token: 124,
        action: "push",
        syllable: "ברא",
        stackState: ["ברא"],
      });

      // Step 2: push 200
      expect(result.trace[1]).toEqual({
        token: 200,
        action: "push",
        syllable: "טעות",
        stackState: ["ברא", "טעות"],
      });

      // Step 3: pop 333
      expect(result.trace[2]).toEqual({
        token: 333,
        action: "pop",
        syllable: "טעות",
        stackState: ["ברא"],
      });

      // Step 4: push 125
      expect(result.trace[3]).toEqual({
        token: 125,
        action: "push",
        syllable: "שית",
        stackState: ["ברא", "שית"],
      });

      // Step 5: null 500
      expect(result.trace[4]).toEqual({
        token: 500,
        action: "null",
        syllable: undefined,
        stackState: ["ברא", "שית"],
      });
    });

    it("should mark unmapped tokens as action 'unknown' and leave stack untouched", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [124, 8888, 125];
      const result = cipher.decipher(tokens);

      expect(result.plaintext).toBe("בראשית");
      expect(result.trace.length).toBe(3);
      expect(result.trace[1]?.action).toBe("unknown");
      expect(result.trace[1]?.token).toBe(8888);
      expect(result.trace[1]?.syllable).toBeUndefined();
      expect(result.trace[1]?.stackState).toEqual(["ברא"]);
    });
  });

  // Scenario 7: Empty Input Safety
  describe("Scenario 7: Empty Input Safety", () => {
    it("should return empty result with 0 counts on empty token array", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const result = cipher.decipher([]);

      expect(result.plaintext).toBe("");
      expect(result.cancelledCount).toBe(0);
      expect(result.nullCount).toBe(0);
      expect(result.decodedSyllableCount).toBe(0);
      expect(result.trace).toEqual([]);
    });

    it("should instantiate with empty dictionary cleanly", () => {
      const cipher = new GreatCipherNomenclator({ syllables: {} });
      const result = cipher.decipher([10, 20]);

      expect(result.plaintext).toBe("");
      expect(result.decodedSyllableCount).toBe(0);
      expect(result.trace.length).toBe(2);
      expect(result.trace[0]?.action).toBe("unknown");
    });
  });

  // Scenario 8: Diagnostic Inspection
  describe("Scenario 8: Diagnostic Inspection", () => {
    it("should format toString and toJSON on result accurately", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [124, 200, 333, 125, 500];
      const result = cipher.decipher(tokens);

      const str = result.toString();
      expect(str).toBe("CancellingNomenclatorResult(text='בראשית', cancelled=1, nulls=1)");

      const json = result.toJSON();
      expect(json.plaintext).toBe("בראשית");
      expect(json.cancelledCount).toBe(1);
      expect(json.nullCount).toBe(1);
      expect(json.decodedSyllableCount).toBe(2);
      expect(Array.isArray(json.trace)).toBe(true);
    });

    it("should format toString and toJSON on cipher instance accurately", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);

      const str = cipher.toString();
      expect(str).toContain("GreatCipherNomenclator");
      expect(str).toContain("syllables=10");
      expect(str).toContain("cancellations=2");
      expect(str).toContain("nulls=3");

      const json = cipher.toJSON();
      expect(json.syllableCount).toBe(10);
      expect(json.cancellationCodes).toEqual([333, 999]);
      expect(json.nullCodes).toEqual([500, 501, 502]);
    });
  });

  // Scenario 9: Custom Syllable Separators
  describe("Scenario 9: Custom Syllable Separators", () => {
    it("should join syllables using custom separator options", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [124, 125];
      const options: CancellingOptions = { separator: " " };
      const result = cipher.decipher(tokens, options);

      expect(result.plaintext).toBe("ברא שית");
      expect(result.decodedSyllableCount).toBe(2);
    });

    it("should join syllables with hyphen separator", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const tokens = [101, 102, 103];
      const result = cipher.decipher(tokens, { separator: "-" });

      expect(result.plaintext).toBe("בר-א-שית");
    });
  });

  // Scenario 10: Deep Immutability & Iterable Ergonomics
  describe("Scenario 10: Deep Immutability & Iterable Ergonomics", () => {
    it("should freeze result, trace array, and trace elements against mutation", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const result = cipher.decipher([124, 125]);

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.trace)).toBe(true);
      expect(Object.isFrozen(result.trace[0])).toBe(true);
      expect(Object.isFrozen(result.trace[0]?.stackState)).toBe(true);
    });

    it("should support native for...of iteration directly over the result", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const result = cipher.decipher([124, 200, 333, 125]);

      const steps: DecipherStepTrace[] = [];
      for (const step of result) {
        steps.push(step);
      }

      expect(steps.length).toBe(4);
      expect(steps[0]?.token).toBe(124);
      expect(steps[2]?.action).toBe("pop");
    });

    it("should support array spreading [...result]", () => {
      const cipher = new GreatCipherNomenclator(sampleDictionary);
      const result = cipher.decipher([124, 125]);

      const steps = [...result];
      expect(steps.length).toBe(2);
      expect(steps[0]?.action).toBe("push");
      expect(steps[1]?.action).toBe("push");
    });
  });

  // Scenario 11: Construction Overloads & Code Query Methods
  describe("Scenario 11: Construction Overloads & Code Query Methods", () => {
    it("should construct with separate arguments: syllables, cancellationCodes, nullCodes", () => {
      const cipher = new GreatCipherNomenclator(
        { 1: "א", 2: "ב" },
        [99],
        [77]
      );

      expect(cipher.isCancellationCode(99)).toBe(true);
      expect(cipher.isCancellationCode(1)).toBe(false);
      expect(cipher.isNullCode(77)).toBe(true);
      expect(cipher.isNullCode(1)).toBe(false);
      expect(cipher.hasSyllable(1)).toBe(true);
      expect(cipher.hasSyllable(99)).toBe(false);
      expect(cipher.getSyllable(1)).toBe("א");
      expect(cipher.getSyllable(99)).toBeUndefined();

      const res = cipher.decipher([1, 2]);
      expect(res.plaintext).toBe("אב");
    });

    it("should work when cancellationCodes and nullCodes are omitted in dictionary", () => {
      const cipher = new GreatCipherNomenclator({
        syllables: { 10: "שלום" },
      });

      expect(cipher.isCancellationCode(333)).toBe(false);
      expect(cipher.isNullCode(500)).toBe(false);
      const res = cipher.decipher([10]);
      expect(res.plaintext).toBe("שלום");
    });
  });

  // Scenario 12: Standalone Functional Helper syllabicCancellingNomenclator
  describe("Scenario 12: Standalone Functional Helper syllabicCancellingNomenclator", () => {
    it("should decipher directly when invoked with (tokens, dictionary, options)", () => {
      const tokens = [124, 200, 333, 125];
      const result = syllabicCancellingNomenclator(tokens, sampleDictionary, { separator: "" });

      expect(result.plaintext).toBe("בראשית");
      expect(result.cancelledCount).toBe(1);
    });

    it("should create cipher instance when invoked with (dictionary)", () => {
      const cipher = syllabicCancellingNomenclator(sampleDictionary);
      expect(cipher instanceof GreatCipherNomenclator).toBe(true);

      const result = cipher.decipher([124, 125]);
      expect(result.plaintext).toBe("בראשית");
    });
  });

  // Scenario 13: Modular Arithmetic Ring Z/22Z Helpers
  describe("Scenario 13: Modular Arithmetic Ring Z/22Z Helpers", () => {
    it("should normalize integer residues into Ring Z/22Z via safeMod22", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(45)).toBe(1);
    });

    it("should compute generalized modular residues via safeMod", () => {
      expect(safeMod(7, 5)).toBe(2);
      expect(safeMod(-2, 5)).toBe(3);
      expect(safeMod(0, 10)).toBe(0);
    });
  });
});
