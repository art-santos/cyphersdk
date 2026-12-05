/**
 * @file hermetic-tzeruf.service.ts
 * @description The Constructive Proof: Core deterministic algorithms for Hermetic,
 * Steganographic & Kabbalistic Mathematics (Paradigm 8).
 *
 * Implements:
 * 1. Modulo-9 Chamber Equivalence (Aiq Beker / Nine Chambers):
 *    $$\text{Chamber}(v) = ((v - 1) \pmod 9) + 1 \in [1..9]$$
 * 2. Canonical Miluy Triad Expander (Plene Spelling):
 *    Maps consonant $x$ into canonical triliteral Miluy triad $\text{Miluy}(x) \in (\mathbb{Z}/22\mathbb{Z})^3$.
 * 3. Triad Tzeruf Permutation:
 *    Calculates all $3! = 6$ factorial branches over $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Preserves safe Euclidean modulo reduction in Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 */

import type {
  ChamberResult,
  AiqBekarConfig,
  MiluyTriadTuple,
  MiluyTriadRecord,
  PermuteTriadResult,
} from "./hermetic-tzeruf.models.ts";
import { safeMod22 } from "../../../shared/ring-z22z.ts";
import { deepFreeze } from "../../../shared/deep-freeze.ts";

/**
 * Standard Hebrew consonant glyphs ordered by index 0..21.
 */
export const HEBREW_ALPHABET = [
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
] as const;

/**
 * Canonical Hebrew gematria values for indices 0..21.
 */
export const CANONICAL_GEMATRIA_VALUES: Readonly<Record<number, number>> = Object.freeze({
  0: 1,    // Alef
  1: 2,    // Bet
  2: 3,    // Gimel
  3: 4,    // Dalet
  4: 5,    // He
  5: 6,    // Vav
  6: 7,    // Zayin
  7: 8,    // Het
  8: 9,    // Tet
  9: 10,   // Yod
  10: 20,  // Kaf
  11: 30,  // Lamed
  12: 40,  // Mem
  13: 50,  // Nun
  14: 60,  // Samekh
  15: 70,  // Ayin
  16: 80,  // Pe
  17: 90,  // Tsadi
  18: 100, // Qof
  19: 200, // Resh
  20: 300, // Shin
  21: 400, // Tav
});

/**
 * Canonical Kabbalistic Miluy (plene spelling) triads for the 22 consonants.
 */
export const CANONICAL_MILUY_TRIADS: Readonly<Record<number, MiluyTriadTuple>> = Object.freeze({
  0: [0, 11, 16],  // אלף (Alef)
  1: [1, 9, 21],   // בית (Bet)
  2: [2, 12, 11],  // גמל (Gimel)
  3: [3, 11, 21],  // דלת (Dalet)
  4: [4, 4, 0],    // ההא (He)
  5: [5, 0, 5],    // ואו (Vav)
  6: [6, 9, 13],   // זין (Zayin)
  7: [7, 9, 21],   // חית (Chet)
  8: [8, 9, 21],   // טית (Tet)
  9: [9, 5, 3],    // יוד (Yod)
  10: [10, 5, 16], // כוף (Kaf)
  11: [11, 12, 3], // למד (Lamed)
  12: [12, 9, 12], // מים (Mem)
  13: [13, 5, 13], // נון (Nun)
  14: [12, 10, 14],// סמך (Samekh)
  15: [15, 9, 13], // עין (Ayin)
  16: [16, 0, 4],  // פאה (Pe)
  17: [17, 3, 9],  // צדי (Tsadi)
  18: [18, 5, 16], // קוף (Qof)
  19: [19, 9, 20], // ריש (Resh)
  20: [20, 9, 13], // שין (Shin)
  21: [21, 9, 5],  // תיו (Tav)
});

/**
 * Terminal sofit letter forms for final positions (Kaf, Mem, Nun, Pe, Tsadi).
 */
export const SOFIT_TERMINAL_GLYPHS: Readonly<Record<number, string>> = Object.freeze({
  10: "ך",
  12: "ם",
  13: "ן",
  16: "ף",
  17: "ץ",
});

// ============================================================================
// 1. Modulo-9 Chamber Equivalence (Aiq Beker / Nine Chambers)
// ============================================================================

/**
 * Computes the Aiq Beker chamber index [1..9] and tier hierarchy [1..3].
 *
 * Formula:
 * $$\text{Chamber}(v) = ((v - 1) \pmod 9) + 1 \in [1..9]$$
 *
 * @param letterOrValue Letter index (0..21), Hebrew glyph, or numerical gematria value.
 * @param config Optional configuration overriding valuesTable.
 * @returns ChamberResult with chamberIndex and tier.
 * @complexity $O(1)$
 *
 * @example
 * ```typescript
 * toModulo9Chambers(0); // Chamber 1, Tier 1 (Alef = 1)
 * toModulo9Chambers(9); // Chamber 1, Tier 2 (Yod = 10)
 * toModulo9Chambers(18); // Chamber 1, Tier 3 (Qof = 100)
 * ```
 */
export function toModulo9Chambers(
  letterOrValue: number | string,
  config?: AiqBekarConfig
): ChamberResult {
  let val: number;

  if (typeof letterOrValue === "string") {
    const idx = HEBREW_ALPHABET.indexOf(letterOrValue as (typeof HEBREW_ALPHABET)[number]);
    if (idx !== -1) {
      val = config?.valuesTable?.[idx] ?? CANONICAL_GEMATRIA_VALUES[idx] ?? 1;
    } else {
      const parsed = parseInt(letterOrValue, 10);
      val = isNaN(parsed) ? 1 : parsed;
    }
  } else if (letterOrValue >= 0 && letterOrValue < 22) {
    val = config?.valuesTable?.[letterOrValue] ?? CANONICAL_GEMATRIA_VALUES[letterOrValue] ?? 1;
  } else {
    val = letterOrValue;
  }

  // Digital root modulo 9 in range 1..9
  const positiveVal = Math.max(1, Math.abs(val));
  const chamberIndex = ((positiveVal - 1) % 9) + 1;

  // Determine tier: Units (<=9), Tens (<=90), Hundreds (>90)
  let tier = 1;
  if (positiveVal > 90) {
    tier = 3;
  } else if (positiveVal > 9) {
    tier = 2;
  }

  return deepFreeze({ chamberIndex, tier });
}

// ============================================================================
// 2. Canonical Miluy Triad Expander (Plene Spelling)
// ============================================================================

class MiluyTriadRecordImpl implements MiluyTriadRecord {
  readonly sourceChar: number;
  readonly sourceGlyph: string;
  readonly vector: MiluyTriadTuple;
  readonly text: string;
  readonly gematria: number;

  constructor(sourceChar: number, vector: MiluyTriadTuple) {
    this.sourceChar = sourceChar;
    this.sourceGlyph = HEBREW_ALPHABET[sourceChar] ?? "א";
    this.vector = vector;
    const c0 = HEBREW_ALPHABET[vector[0]] ?? "";
    const c1 = HEBREW_ALPHABET[vector[1]] ?? "";
    const c2 = SOFIT_TERMINAL_GLYPHS[vector[2]] ?? HEBREW_ALPHABET[vector[2]] ?? "";
    this.text = `${c0}${c1}${c2}`;
    this.gematria = vector.reduce((acc, i) => acc + (CANONICAL_GEMATRIA_VALUES[i] ?? 0), 0);
  }

  toString(): string {
    return `MiluyTriad(${this.sourceGlyph} -> ${this.text} [${this.vector.join(", ")}])`;
  }

  toJSON(): unknown {
    return {
      sourceChar: this.sourceChar,
      sourceGlyph: this.sourceGlyph,
      vector: this.vector,
      text: this.text,
      gematria: this.gematria,
    };
  }
}

/**
 * Expands a Hebrew letter into its canonical triliteral Miluy triad.
 *
 * @param letter Letter index (0..21) or Hebrew glyph.
 * @returns Deeply immutable MiluyTriadRecord.
 * @complexity $O(1)$
 *
 * @example
 * ```typescript
 * const record = expandLetterToTriad(0); // א -> אלף [0, 11, 16]
 * console.log(record.text); // "אלף"
 * ```
 */
export function expandLetterToTriad(letter: number | string): MiluyTriadRecord {
  let charIdx: number;
  if (typeof letter === "string") {
    const idx = HEBREW_ALPHABET.indexOf(letter as (typeof HEBREW_ALPHABET)[number]);
    charIdx = idx !== -1 ? idx : 0;
  } else {
    charIdx = safeMod22(letter);
  }

  const triad = CANONICAL_MILUY_TRIADS[charIdx] ?? [charIdx, charIdx, charIdx];
  return new MiluyTriadRecordImpl(charIdx, triad);
}

// ============================================================================
// 3. Triad Tzeruf Permutation
// ============================================================================

/**
 * Computes all 6 permutations (3! factorial branches) of a triliteral triad.
 *
 * @param triad 3-element numerical vector or 3-character Hebrew string.
 * @returns PermuteTriadResult containing the 6 unique permutation tuples.
 * @complexity $O(1)$ constant 6-element generation.
 *
 * @example
 * ```typescript
 * const res = permuteTriad([0, 11, 16]);
 * expect(res.permutations.length).toBe(6);
 * ```
 */
export function permuteTriad(
  triad: MiluyTriadTuple | string
): PermuteTriadResult {
  let tuple: MiluyTriadTuple;

  if (typeof triad === "string") {
    const chars = [...triad];
    tuple = [
      chars[0] ? HEBREW_ALPHABET.indexOf(chars[0] as (typeof HEBREW_ALPHABET)[number]) : 0,
      chars[1] ? HEBREW_ALPHABET.indexOf(chars[1] as (typeof HEBREW_ALPHABET)[number]) : 0,
      chars[2] ? HEBREW_ALPHABET.indexOf(chars[2] as (typeof HEBREW_ALPHABET)[number]) : 0,
    ];
  } else {
    tuple = [safeMod22(triad[0]), safeMod22(triad[1]), safeMod22(triad[2])];
  }

  const [a, b, c] = tuple;
  const permutations: readonly MiluyTriadTuple[] = [
    [a, b, c],
    [a, c, b],
    [b, a, c],
    [b, c, a],
    [c, a, b],
    [c, b, a],
  ];

  return deepFreeze({
    original: tuple,
    permutations,
    count: permutations.length,
  });
}
