/**
 * Universal Linguistic Matrix Model (ULMM) - Line 1 Uncial Greek Normalization Test Suite
 *
 * Mathematical & Geometric Specifications:
 * - Line 1 of Revelation 22:21 is the 27-letter canonical sequence:
 *   "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ" -> "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ"
 * - Spatial Embedding: 27 = 3³ uncials mapping into a 3x3x3 tensor cube T ∈ Σ^{3 × 3 × 3}.
 * - Purity & Determinism: idempotent and side-effect free.
 * - Dual signatures: supports both normalizeLine1Uncial(raw) and normalizeLine1Uncial({ raw }).
 */

import { describe, it, expect } from "bun:test";
import {
  normalizeLine1Uncial,
  LINE_1_CANONICAL_UNCIAL,
} from "./normalize-line-1-uncial.ts";
import type {
  NormalizeLine1UncialInput,
  NormalizeLine1UncialParams,
  NormalizeLine1UncialResult,
} from "./normalize-line-1-uncial.types.ts";

describe("normalizeLine1Uncial component (Line 1 3D Cube Ingestion)", () => {
  // ============================================================================
  // 1. CANONICAL CONSTANT EXPORT
  // ============================================================================
  describe("LINE_1_CANONICAL_UNCIAL Export", () => {
    it("exports LINE_1_CANONICAL_UNCIAL matching 'ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ'", () => {
      expect(LINE_1_CANONICAL_UNCIAL).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(LINE_1_CANONICAL_UNCIAL.length).toBe(27);
    });
  });

  // ============================================================================
  // 2. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct string scalar argument: normalizeLine1Uncial(raw)", () => {
      const rawText = "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ";
      const result: NormalizeLine1UncialResult = normalizeLine1Uncial(rawText);

      expect(result).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(typeof result).toBe("string");
      expect(result.length).toBe(27);
    });

    it("supports parameter object argument: normalizeLine1Uncial({ raw })", () => {
      const params: NormalizeLine1UncialParams = {
        raw: "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ",
      };
      const result: NormalizeLine1UncialResult = normalizeLine1Uncial(params);

      expect(result).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(typeof result).toBe("string");
      expect(result.length).toBe(27);
    });

    it("produces identical outputs between scalar and parameter object signatures", () => {
      const samples = [
        "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ",
        "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.",
        "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ",
        "  \t ἡ χάρις... τοῦ Κυρίου! \n",
      ];

      for (const raw of samples) {
        const direct = normalizeLine1Uncial(raw);
        const wrapped = normalizeLine1Uncial({ raw });
        expect(direct).toBe(wrapped);
      }
    });

    it("seamlessly handles typed union NormalizeLine1UncialInput", () => {
      const stringInput: NormalizeLine1UncialInput = "Ἰησοῦ Χριστοῦ";
      const objectInput: NormalizeLine1UncialInput = { raw: "Ἰησοῦ Χριστοῦ" };

      expect(normalizeLine1Uncial(stringInput)).toBe("ΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(normalizeLine1Uncial(objectInput)).toBe("ΙΗΣΟΥΧΡΙΣΤΟΥ");
    });
  });

  // ============================================================================
  // 3. CANONICAL LINE 1 NORMALIZATION INVARIANTS
  // ============================================================================
  describe("Canonical Line 1 Normalization Invariants (Revelation 22:21)", () => {
    it("normalizes canonical raw text 'ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ' -> 'ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ' (27 uncials)", () => {
      const input = "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ";
      const normalized = normalizeLine1Uncial(input);

      expect(normalized).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(normalized.length).toBe(27);
      expect(Math.cbrt(normalized.length)).toBe(3);
    });

    it("normalizes text with terminal punctuation 'Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.' -> 27 uncials", () => {
      const input = "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.";
      const normalized = normalizeLine1Uncial(input);

      expect(normalized).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(normalized.length).toBe(27);
    });

    it("preserves layer partitions for 3x3x3 cubic grid (3 layers of 9 uncials)", () => {
      const normalized = normalizeLine1Uncial("ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ");

      const layer0 = normalized.slice(0, 9);
      const layer1 = normalized.slice(9, 18);
      const layer2 = normalized.slice(18, 27);

      expect(layer0).toBe("ΗΧΑΡΙΣΤΟΥ");
      expect(layer1).toBe("ΚΥΡΙΟΥΙΗΣ");
      expect(layer2).toBe("ΟΥΧΡΙΣΤΟΥ");
    });
  });

  // ============================================================================
  // 4. DIACRITIC STRIPPING & SIGMA NORMALIZATION
  // ============================================================================
  describe("Diacritic Stripping & Sigma Normalization", () => {
    it("strips breathing marks, acute and grave accents, circumflexes, and iota subscripts", () => {
      expect(normalizeLine1Uncial("ἡ")).toBe("Η");
      expect(normalizeLine1Uncial("χάρις")).toBe("ΧΑΡΙΣ");
      expect(normalizeLine1Uncial("τοῦ")).toBe("ΤΟΥ");
      expect(normalizeLine1Uncial("Κυρίου")).toBe("ΚΥΡΙΟΥ");
      expect(normalizeLine1Uncial("Ἰησοῦ")).toBe("ΙΗΣΟΥ");
      expect(normalizeLine1Uncial("Χριστοῦ")).toBe("ΧΡΙΣΤΟΥ");
    });

    it("maps final sigma (ς), lunate sigma (ϲ/Ϲ), and Latin lookalikes (C/c) to uppercase Sigma (Σ)", () => {
      expect(normalizeLine1Uncial("χάρις")).toBe("ΧΑΡΙΣ");
      expect(normalizeLine1Uncial("χάριϲ")).toBe("ΧΑΡΙΣ");
      expect(normalizeLine1Uncial("χάριC")).toBe("ΧΑΡΙΣ");
      expect(normalizeLine1Uncial("χάριc")).toBe("ΧΑΡΙΣ");
    });
  });

  // ============================================================================
  // 5. NOISE, PUNCTUATION, & EDGE CASES
  // ============================================================================
  describe("Noise, Punctuation & Edge Cases", () => {
    it("strips punctuation, digits, whitespace, and non-Greek symbols", () => {
      const noisy = "22:21 -- [ἡ] {χάρις} *τοῦ* (Κυρίου) «Ἰησοῦ» 100% Χριστοῦ!";
      expect(normalizeLine1Uncial(noisy)).toBe(LINE_1_CANONICAL_UNCIAL);
    });

    it("returns an empty string when given empty input", () => {
      expect(normalizeLine1Uncial("")).toBe("");
      expect(normalizeLine1Uncial({ raw: "" })).toBe("");
    });

    it("returns an empty string when given whitespace or punctuation only", () => {
      expect(normalizeLine1Uncial("   \t\n  ")).toBe("");
      expect(normalizeLine1Uncial(".,;:!?—·()")).toBe("");
      expect(normalizeLine1Uncial("1234567890")).toBe("");
    });

    it("idempotently returns identical string when already canonical uncial", () => {
      expect(normalizeLine1Uncial(LINE_1_CANONICAL_UNCIAL)).toBe(
        LINE_1_CANONICAL_UNCIAL
      );
    });
  });

  // ============================================================================
  // 6. IMMUTABILITY & DETERMINISM
  // ============================================================================
  describe("Immutability & Determinism", () => {
    it("never mutates frozen parameter objects", () => {
      const frozenParams: NormalizeLine1UncialParams = Object.freeze({
        raw: "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ",
      });

      const result = normalizeLine1Uncial(frozenParams);
      expect(result).toBe(LINE_1_CANONICAL_UNCIAL);
      expect(Object.isFrozen(frozenParams)).toBe(true);
    });

    it("is strictly deterministic across repeated invocations", () => {
      const text = "ἡ χάρις τοῦ Κυρίου Ἰησοῦ Χριστοῦ";
      const res1 = normalizeLine1Uncial(text);
      const res2 = normalizeLine1Uncial(text);
      const res3 = normalizeLine1Uncial({ raw: text });

      expect(res1).toBe(res2);
      expect(res2).toBe(res3);
      expect(res1).toBe(LINE_1_CANONICAL_UNCIAL);
    });
  });
});
