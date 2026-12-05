import { describe, expect, it } from "bun:test";
import {
  SAMARITAN_ALPHABET_22,
  hebrewToSamaritan,
  samaritanToHebrew,
  hebrewLetterToSamaritan,
  samaritanLetterToHebrew,
  convertHebrewToSamaritanDetailed,
  hebrewMatrixToSamaritanMatrix,
  getSamaritanWordPair,
  stripNiqqud,
} from "./samaritan.service.ts";

describe("Samaritan Alphabet Subsystem (Paleo-Hebrew Script Lineage)", () => {
  it("contains exactly 22 letters mapped to Ring Z/22Z", () => {
    expect(SAMARITAN_ALPHABET_22.length).toBe(22);

    for (let i = 0; i < 22; i++) {
      const letter = SAMARITAN_ALPHABET_22[i]!;
      expect(letter.ordinal).toBe(i);
      expect(letter.samaritanChar.charCodeAt(0)).toBe(0x0800 + i);
      expect(letter.unicodePoint).toBe(`U+0${(0x0800 + i).toString(16).toUpperCase()}`);
    }
  });

  it("converts all 22 base Hebrew letters to Samaritan and back", () => {
    const hebrewLetters = [
      "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
      "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
    ];

    for (const h of hebrewLetters) {
      const sam = hebrewLetterToSamaritan(h);
      expect(sam.charCodeAt(0)).toBeGreaterThanOrEqual(0x0800);
      expect(sam.charCodeAt(0)).toBeLessThanOrEqual(0x0815);
      expect(samaritanLetterToHebrew(sam)).toBe(h);
    }
  });

  it("handles final (Sofit) Hebrew letters properly by mapping to the base Samaritan glyph", () => {
    expect(hebrewLetterToSamaritan("ך")).toBe("\u080A"); // Kaaf
    expect(hebrewLetterToSamaritan("ם")).toBe("\u080C"); // Mim
    expect(hebrewLetterToSamaritan("ן")).toBe("\u080D"); // Nun
    expect(hebrewLetterToSamaritan("ף")).toBe("\u0810"); // Fi
    expect(hebrewLetterToSamaritan("ץ")).toBe("\u0811"); // Tsaadiy
  });

  it("strips Hebrew Niqqud diacritics automatically", () => {
    const vocalized = "פָּתַר רֶמֶז";
    expect(stripNiqqud(vocalized)).toBe("פתר רמז");
    expect(hebrewToSamaritan(vocalized)).toBe("\u0810\u0815\u0813 \u0813\u080C\u0806");
  });

  it("correctly converts canonical keystone cipher words to Samaritan", () => {
    // Patar: פתר -> ࠐࠕࠓ
    expect(hebrewToSamaritan("פתר")).toBe("\u0810\u0815\u0813");
    // Remez: רמז -> ࠓࠌࠆ
    expect(hebrewToSamaritan("רמז")).toBe("\u0813\u080C\u0806");
    // Ne'um: נאם -> ࠍࠀࠌ
    expect(hebrewToSamaritan("נאם")).toBe("\u080D\u0800\u080C");
    // Maran: מרנ -> ࠌࠓࠍ
    expect(hebrewToSamaritan("מרנ")).toBe("\u080C\u0813\u080D");
    // Atha: אתא -> ࠀࠕࠀ
    expect(hebrewToSamaritan("אתא")).toBe("\u0800\u0815\u0800");
    // Emet: אמת -> ࠀࠌࠕ
    expect(hebrewToSamaritan("אמת")).toBe("\u0800\u080C\u0815");
    // Amen: אמן -> ࠀࠌࠍ
    expect(hebrewToSamaritan("אמן")).toBe("\u0800\u080C\u080D");
    // Tirpa: תרפא -> ࠕࠓࠐࠀ
    expect(hebrewToSamaritan("תרפא")).toBe("\u0815\u0813\u0810\u0800");
  });

  it("provides detailed conversion reports with letter breakdown and gematria", () => {
    const res = convertHebrewToSamaritanDetailed("פָּתַר");
    expect(res.rawInput).toBe("פָּתַר");
    expect(res.normalizedHebrew).toBe("פתר");
    expect(res.samaritan).toBe("\u0810\u0815\u0813");
    expect(res.letters.length).toBe(3);
    expect(res.letters[0]!.name).toBe("Fi");
    expect(res.letters[1]!.name).toBe("Taaf");
    expect(res.letters[2]!.name).toBe("Rish");
    expect(res.gematriaSum).toBe(680); // 80 + 400 + 200
  });

  it("converts a 4x4 Hebrew matrix to an isomorphic 4x4 Samaritan matrix", () => {
    const hebrewMatrix = [
      ["ף", "ז", "ת", "נ"],
      ["ף", "מ", "א", "ז"],
      ["מ", "א", "פ", "ם"],
      ["מ", "ר", "נ", "ף"],
    ];

    const result = hebrewMatrixToSamaritanMatrix(hebrewMatrix);
    expect(result.dimension).toBe(4);
    expect(result.matrix.length).toBe(4);
    expect(result.matrix[0]!.length).toBe(4);

    // Row 0: ף (Fi), ז (Zen), ת (Taaf), נ (Nun)
    expect(result.matrix[0]![0]).toBe("\u0810"); // ࠐ
    expect(result.matrix[0]![1]).toBe("\u0806"); // ࠆ
    expect(result.matrix[0]![2]).toBe("\u0815"); // ࠕ
    expect(result.matrix[0]![3]).toBe("\u080D"); // ࠍ

    // Row 3: מ (Mim), ר (Rish), נ (Nun), ף (Fi)
    expect(result.matrix[3]![0]).toBe("\u080C"); // ࠌ
    expect(result.matrix[3]![1]).toBe("\u0813"); // ࠓ
    expect(result.matrix[3]![2]).toBe("\u080D"); // ࠍ
    expect(result.matrix[3]![3]).toBe("\u0810"); // ࠐ
  });

  it("generates linked word pairs for reporting", () => {
    const pair = getSamaritanWordPair("אֱמֶת", "Emet", "Truth");
    expect(pair.hebrew).toBe("אֱמֶת");
    expect(pair.samaritan).toBe("\u0800\u080C\u0815");
    expect(pair.transliteration).toBe("Emet");
    expect(pair.meaning).toBe("Truth");
    expect(pair.gematria).toBe(441);
  });
});
