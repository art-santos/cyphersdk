/**
 * @file samaritan.service.ts
 * @description Constructive Proof: Deterministic business logic and paleographic algorithms
 * for the Samaritan Alphabet subsystem, Ring Z/22Z isomorph, and Hebrew-Samaritan bidirectional conversions.
 *
 * Lineage:
 * The Samaritan alphabet is the direct paleographic descendant of the Paleo-Hebrew script,
 * preserved in the Samaritan Pentateuch and liturgical manuscripts. It possesses exactly
 * 22 consonantal letters operating isomorphic to Ring Z/22Z.
 *
 * Rules: Zero : any types. Zero type-checking suppressions. Fully immutable contracts.
 */

import type {
  SamaritanLetter,
  SamaritanConversionResult,
  SamaritanWordPair,
  SamaritanMatrix,
} from "./samaritan.models.ts";

/**
 * Unicode scalar base for the Samaritan script block (U+0800).
 */
export const SAMARITAN_UNICODE_BASE = 0x0800;

/**
 * Immutable canonical catalog of the 22 Samaritan letters mapped to Ring Z/22Z.
 */
export const SAMARITAN_ALPHABET_22: readonly SamaritanLetter[] = Object.freeze([
  Object.freeze({
    ordinal: 0,
    hebrewLetter: "א",
    samaritanChar: "\u0800",
    unicodePoint: "U+0800",
    name: "Alaf",
    transliteration: "ʾ",
    gematria: 1,
  }),
  Object.freeze({
    ordinal: 1,
    hebrewLetter: "ב",
    samaritanChar: "\u0801",
    unicodePoint: "U+0801",
    name: "Bit",
    transliteration: "b",
    gematria: 2,
  }),
  Object.freeze({
    ordinal: 2,
    hebrewLetter: "ג",
    samaritanChar: "\u0802",
    unicodePoint: "U+0802",
    name: "Gaman",
    transliteration: "g",
    gematria: 3,
  }),
  Object.freeze({
    ordinal: 3,
    hebrewLetter: "ד",
    samaritanChar: "\u0803",
    unicodePoint: "U+0803",
    name: "Dalat",
    transliteration: "d",
    gematria: 4,
  }),
  Object.freeze({
    ordinal: 4,
    hebrewLetter: "ה",
    samaritanChar: "\u0804",
    unicodePoint: "U+0804",
    name: "Iy",
    transliteration: "h",
    gematria: 5,
  }),
  Object.freeze({
    ordinal: 5,
    hebrewLetter: "ו",
    samaritanChar: "\u0805",
    unicodePoint: "U+0805",
    name: "Baa",
    transliteration: "w",
    gematria: 6,
  }),
  Object.freeze({
    ordinal: 6,
    hebrewLetter: "ז",
    samaritanChar: "\u0806",
    unicodePoint: "U+0806",
    name: "Zen",
    transliteration: "z",
    gematria: 7,
  }),
  Object.freeze({
    ordinal: 7,
    hebrewLetter: "ח",
    samaritanChar: "\u0807",
    unicodePoint: "U+0807",
    name: "It",
    transliteration: "ḥ",
    gematria: 8,
  }),
  Object.freeze({
    ordinal: 8,
    hebrewLetter: "ט",
    samaritanChar: "\u0808",
    unicodePoint: "U+0808",
    name: "Tit",
    transliteration: "ṭ",
    gematria: 9,
  }),
  Object.freeze({
    ordinal: 9,
    hebrewLetter: "י",
    samaritanChar: "\u0809",
    unicodePoint: "U+0809",
    name: "Yut",
    transliteration: "y",
    gematria: 10,
  }),
  Object.freeze({
    ordinal: 10,
    hebrewLetter: "כ",
    samaritanChar: "\u080A",
    unicodePoint: "U+080A",
    name: "Kaaf",
    transliteration: "k",
    gematria: 20,
  }),
  Object.freeze({
    ordinal: 11,
    hebrewLetter: "ל",
    samaritanChar: "\u080B",
    unicodePoint: "U+080B",
    name: "Labat",
    transliteration: "l",
    gematria: 30,
  }),
  Object.freeze({
    ordinal: 12,
    hebrewLetter: "מ",
    samaritanChar: "\u080C",
    unicodePoint: "U+080C",
    name: "Mim",
    transliteration: "m",
    gematria: 40,
  }),
  Object.freeze({
    ordinal: 13,
    hebrewLetter: "נ",
    samaritanChar: "\u080D",
    unicodePoint: "U+080D",
    name: "Nun",
    transliteration: "n",
    gematria: 50,
  }),
  Object.freeze({
    ordinal: 14,
    hebrewLetter: "ס",
    samaritanChar: "\u080E",
    unicodePoint: "U+080E",
    name: "Singaat",
    transliteration: "s",
    gematria: 60,
  }),
  Object.freeze({
    ordinal: 15,
    hebrewLetter: "ע",
    samaritanChar: "\u080F",
    unicodePoint: "U+080F",
    name: "In",
    transliteration: "ʿ",
    gematria: 70,
  }),
  Object.freeze({
    ordinal: 16,
    hebrewLetter: "פ",
    samaritanChar: "\u0810",
    unicodePoint: "U+0810",
    name: "Fi",
    transliteration: "p",
    gematria: 80,
  }),
  Object.freeze({
    ordinal: 17,
    hebrewLetter: "צ",
    samaritanChar: "\u0811",
    unicodePoint: "U+0811",
    name: "Tsaadiy",
    transliteration: "ṣ",
    gematria: 90,
  }),
  Object.freeze({
    ordinal: 18,
    hebrewLetter: "ק",
    samaritanChar: "\u0812",
    unicodePoint: "U+0812",
    name: "Qaf",
    transliteration: "q",
    gematria: 100,
  }),
  Object.freeze({
    ordinal: 19,
    hebrewLetter: "ר",
    samaritanChar: "\u0813",
    unicodePoint: "U+0813",
    name: "Rish",
    transliteration: "r",
    gematria: 200,
  }),
  Object.freeze({
    ordinal: 20,
    hebrewLetter: "ש",
    samaritanChar: "\u0814",
    unicodePoint: "U+0814",
    name: "Shan",
    transliteration: "š",
    gematria: 300,
  }),
  Object.freeze({
    ordinal: 21,
    hebrewLetter: "ת",
    samaritanChar: "\u0815",
    unicodePoint: "U+0815",
    name: "Taaf",
    transliteration: "t",
    gematria: 400,
  }),
]);

/**
 * Fast lookup map from Hebrew characters (base and sofit) to SamaritanLetter.
 */
const HEBREW_TO_SAMARITAN_MAP: Readonly<Record<string, SamaritanLetter>> = (() => {
  const map: Record<string, SamaritanLetter> = {};
  for (const letter of SAMARITAN_ALPHABET_22) {
    map[letter.hebrewLetter] = letter;
  }
  // Map Hebrew final (Sofit) forms to their corresponding base letter
  const sofitPairs: readonly [string, number][] = [
    ["ך", 10],
    ["ם", 12],
    ["ן", 13],
    ["ף", 16],
    ["ץ", 17],
  ];
  for (const [sofit, ord] of sofitPairs) {
    const base = SAMARITAN_ALPHABET_22[ord];
    if (base) {
      map[sofit] = base;
    }
  }
  return Object.freeze(map);
})();

/**
 * Fast lookup map from native Samaritan character to SamaritanLetter.
 */
const SAMARITAN_TO_LETTER_MAP: Readonly<Record<string, SamaritanLetter>> = (() => {
  const map: Record<string, SamaritanLetter> = {};
  for (const letter of SAMARITAN_ALPHABET_22) {
    map[letter.samaritanChar] = letter;
  }
  return Object.freeze(map);
})();

/**
 * Regular expression matching Hebrew Niqqud diacritics and cantillation marks (U+0591..U+05C7).
 */
const NIQQUD_REGEX = /[\u0591-\u05C7]/g;

/**
 * Strips Hebrew Niqqud vowel points and cantillation accents from a string.
 */
export function stripNiqqud(text: string): string {
  return text.replace(NIQQUD_REGEX, "");
}

/**
 * Transliterates a single Hebrew character to its native Samaritan Unicode counterpart.
 * Unmapped characters (spaces, punctuation) are returned verbatim.
 */
export function hebrewLetterToSamaritan(char: string): string {
  const match = HEBREW_TO_SAMARITAN_MAP[char];
  return match ? match.samaritanChar : char;
}

/**
 * Maps a native Samaritan Unicode character back to its canonical base Hebrew letter.
 */
export function samaritanLetterToHebrew(char: string): string {
  const match = SAMARITAN_TO_LETTER_MAP[char];
  return match ? match.hebrewLetter : char;
}

/**
 * Converts any Hebrew word or text into native Samaritan script.
 * Strips Niqqud diacritics and maps sofit letters cleanly.
 *
 * @param text Hebrew string (plain or vocalized).
 * @returns Samaritan script representation.
 */
export function hebrewToSamaritan(text: string): string {
  const clean = stripNiqqud(text);
  let result = "";
  for (const char of clean) {
    result += hebrewLetterToSamaritan(char);
  }
  return result;
}

/**
 * Converts native Samaritan text back to canonical square Hebrew script.
 *
 * @param text Samaritan Unicode string.
 * @returns Hebrew string.
 */
export function samaritanToHebrew(text: string): string {
  let result = "";
  for (const char of text) {
    result += samaritanLetterToHebrew(char);
  }
  return result;
}

/**
 * Performs detailed conversion of Hebrew text into Samaritan, returning
 * the full letter breakdown, gematria summation, and normalized forms.
 *
 * @param input Raw Hebrew input string.
 * @returns Comprehensive conversion report.
 */
export function convertHebrewToSamaritanDetailed(input: string): SamaritanConversionResult {
  const normalizedHebrew = stripNiqqud(input);
  const letters: SamaritanLetter[] = [];
  let samaritan = "";
  let gematriaSum = 0;

  for (const char of normalizedHebrew) {
    const match = HEBREW_TO_SAMARITAN_MAP[char];
    if (match) {
      letters.push(match);
      samaritan += match.samaritanChar;
      gematriaSum += match.gematria;
    } else {
      samaritan += char;
    }
  }

  return {
    rawInput: input,
    normalizedHebrew,
    samaritan,
    letters: Object.freeze(letters),
    gematriaSum,
  };
}

/**
 * Transposes an entire 2D Hebrew matrix into an isomorphic 2D Samaritan matrix.
 *
 * @param hebrewMatrix 2D array of Hebrew letters.
 * @returns 2D Samaritan matrix structure.
 */
export function hebrewMatrixToSamaritanMatrix(
  hebrewMatrix: readonly (readonly string[])[]
): SamaritanMatrix {
  const dimension = hebrewMatrix.length;
  const matrix = hebrewMatrix.map((row) =>
    Object.freeze(row.map((cell) => hebrewToSamaritan(cell)))
  );

  return {
    matrix: Object.freeze(matrix),
    dimension,
    hebrewMatrix,
  };
}

/**
 * Creates a linked SamaritanWordPair for presentation and reporting.
 */
export function getSamaritanWordPair(
  hebrew: string,
  transliteration: string = "",
  meaning: string = ""
): SamaritanWordPair {
  const detailed = convertHebrewToSamaritanDetailed(hebrew);
  return {
    hebrew,
    samaritan: detailed.samaritan,
    transliteration,
    gematria: detailed.gematriaSum,
    meaning,
  };
}
