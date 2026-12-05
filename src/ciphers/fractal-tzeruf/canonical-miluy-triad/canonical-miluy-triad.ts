/**
 * @file canonical-miluy-triad.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/canonical-miluy-triad
 * @description
 * Pure functional, deterministic implementation of the Canonical Miluy Triad Expander Quad,
 * operating at Step 38a of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Invariant Ring Formula:
 * Modular residues in Ring $\mathbb{Z}/22\mathbb{Z}$ are normalized via Euclidean non-negative reduction:
 * $$\text{safeMod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Canonical Triliteral Spelling Table (Miluy):
 * Each of the 22 classical consonants ($0..21$) expands to its exact 3-letter phonetic name triad:
 * - 0: אלף (Alef) -> [0, 11, 16] (Gematria: 111)
 * - 1: בית (Bet) -> [1, 9, 21] (Gematria: 412)
 * - 2: גמל (Gimel) -> [2, 12, 11] (Gematria: 73)
 * - 3: דלת (Dalet) -> [3, 11, 21] (Gematria: 434)
 * - 4: ההא (He) -> [4, 4, 0] (Gematria: 11)
 * - 5: ואו (Vav) -> [5, 0, 5] (Gematria: 13)
 * - 6: זין (Zayin) -> [6, 9, 13] (Gematria: 67)
 * - 7: חית (Chet) -> [7, 9, 21] (Gematria: 418)
 * - 8: טית (Tet) -> [8, 9, 21] (Gematria: 419)
 * - 9: יוד (Yod) -> [9, 5, 3] (Gematria: 20)
 * - 10: כוף (Kaf) -> [10, 5, 16] (Gematria: 106)
 * - 11: למד (Lamed) -> [11, 12, 3] (Gematria: 74)
 * - 12: מים (Mem) -> [12, 9, 12] (Gematria: 90)
 * - 13: נון (Nun) -> [13, 5, 13] (Gematria: 106)
 * - 14: סמך (Samekh) -> [14, 12, 10] (Gematria: 120)
 * - 15: עין (Ayin) -> [15, 9, 13] (Gematria: 130)
 * - 16: פאה (Pe) -> [16, 0, 4] (Gematria: 86)
 * - 17: צדי (Tsadi) -> [17, 3, 9] (Gematria: 104)
 * - 18: קוף (Qof) -> [18, 5, 16] (Gematria: 186)
 * - 19: ריש (Resh) -> [19, 9, 20] (Gematria: 510)
 * - 20: שין (Shin) -> [20, 9, 13] (Gematria: 360)
 * - 21: תיו (Tav) -> [21, 9, 5] (Gematria: 416)
 *
 * Algorithmic Complexity:
 * - Time: $O(1)$ constant time lookup.
 * - Space: $O(1)$ constant space allocation.
 */

import { UnmappedNumberError } from "../../../domain/errors/index.ts";
import type {
  MiluyTriadTuple,
  MiluyTriadRecord,
  ExpandMiluyTriadOptions,
  ExpandLetterToTriadFn,
} from "./canonical-miluy-triad.types.ts";

/**
 * Standard 22-character consonantal Hebrew alphabet ordered $0 \dots 21$.
 */
export const STANDARD_HEBREW_ALPHABET_22: readonly string[] = Object.freeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
]);

/**
 * Coordinate final letter (sofit) consolidation map to base alphabet ordinals.
 */
const SOFIT_TO_BASE_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10, // final Kaf -> Kaf (10)
  "ם": 12, // final Mem -> Mem (12)
  "ן": 13, // final Nun -> Nun (13)
  "ף": 16, // final Pe -> Pe (16)
  "ץ": 17, // final Tsadi -> Tsadi (17)
});

/**
 * Terminal position sofit glyph mapping for classical Hebrew orthography.
 */
const SOFIT_TERMINAL_GLYPHS: Readonly<Record<number, string>> = Object.freeze({
  10: "ך", // final Kaf
  12: "ם", // final Mem
  13: "ן", // final Nun
  16: "ף", // final Pe
  17: "ץ", // final Tsadi
});

/**
 * Standard Mispar Hechrachi gematria values for Hebrew letter ordinals $0 \dots 21$.
 */
export const STANDARD_GEMATRIA_VALUES: Readonly<Record<number, number>> = Object.freeze({
  0: 1,    // א (Alef)
  1: 2,    // ב (Bet)
  2: 3,    // ג (Gimel)
  3: 4,    // ד (Dalet)
  4: 5,    // ה (He)
  5: 6,    // ו (Vav)
  6: 7,    // ז (Zayin)
  7: 8,    // ח (Chet)
  8: 9,    // ט (Tet)
  9: 10,   // י (Yod)
  10: 20,  // כ (Kaf)
  11: 30,  // ל (Lamed)
  12: 40,  // מ (Mem)
  13: 50,  // נ (Nun)
  14: 60,  // ס (Samekh)
  15: 70,  // ע (Ayin)
  16: 80,  // פ (Pe)
  17: 90,  // צ (Tsadi)
  18: 100, // ק (Qof)
  19: 200, // ר (Resh)
  20: 300, // ש (Shin)
  21: 400, // ת (Tav)
});

/**
 * Helper to construct a deeply frozen MiluyTriadTuple.
 */
function createTriad(t0: number, t1: number, t2: number): MiluyTriadTuple {
  return Object.freeze([t0, t1, t2]);
}

/**
 * Canonical Kabbalistic Miluy (plene spelling) triad dictionary for the 22 classical Hebrew consonants.
 * Maps each 0-indexed consonant ($0 \dots 21$) to its exact 3-element tuple in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export const CANONICAL_MILUY_TRIADS: Readonly<Record<number, MiluyTriadTuple>> = Object.freeze({
  0: createTriad(0, 11, 16),   // אלף (Alef)
  1: createTriad(1, 9, 21),    // בית (Bet)
  2: createTriad(2, 12, 11),   // גמל (Gimel)
  3: createTriad(3, 11, 21),   // דלת (Dalet)
  4: createTriad(4, 4, 0),     // ההא (He)
  5: createTriad(5, 0, 5),     // ואו (Vav)
  6: createTriad(6, 9, 13),    // זין (Zayin)
  7: createTriad(7, 9, 21),    // חית (Chet)
  8: createTriad(8, 9, 21),    // טית (Tet)
  9: createTriad(9, 5, 3),     // יוד (Yod)
  10: createTriad(10, 5, 16),  // כוף (Kaf)
  11: createTriad(11, 12, 3),  // למד (Lamed)
  12: createTriad(12, 9, 12),  // מים (Mem)
  13: createTriad(13, 5, 13),  // נון (Nun)
  14: createTriad(14, 12, 10), // סמך (Samekh)
  15: createTriad(15, 9, 13),  // עין (Ayin)
  16: createTriad(16, 0, 4),   // פאה (Pe)
  17: createTriad(17, 3, 9),   // צדי (Tsadi)
  18: createTriad(18, 5, 16),  // קוף (Qof)
  19: createTriad(19, 9, 20),  // ריש (Resh)
  20: createTriad(20, 9, 13),  // שין (Shin)
  21: createTriad(21, 9, 5),   // תיו (Tav)
});

/**
 * Euclidean non-negative modulo reduction for Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param n Integer value.
 * @returns Non-negative residue in $[0..21]$.
 */
function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Immutable implementation of the MiluyTriadRecord interface.
 */
class MiluyTriadRecordImpl implements MiluyTriadRecord {
  readonly sourceChar: number;
  readonly sourceGlyph: string;
  readonly vector: MiluyTriadTuple;
  readonly text: string;
  readonly gematria: number;

  constructor(
    sourceChar: number,
    sourceGlyph: string,
    vector: MiluyTriadTuple,
    text: string,
    gematria: number
  ) {
    this.sourceChar = sourceChar;
    this.sourceGlyph = sourceGlyph;
    this.vector = vector;
    this.text = text;
    this.gematria = gematria;
    Object.freeze(this);
  }

  toString(): string {
    return `MiluyTriad(${this.sourceGlyph} -> ${this.text} [${this.vector.join(", ")}])`;
  }

  toJSON(): Record<string, unknown> {
    return {
      sourceChar: this.sourceChar,
      sourceGlyph: this.sourceGlyph,
      vector: [...this.vector],
      text: this.text,
      gematria: this.gematria,
    };
  }
}

/**
 * Expands a Hebrew letter (0-indexed integer scalar or single-character glyph)
 * into its canonical triliteral Miluy spelled name triad.
 *
 * Ring Arithmetic:
 * Integer inputs are normalized via `((n % 22) + 22) % 22` ensuring safe negative
 * modular reduction (e.g. `-1` normalizes to `21`).
 *
 * @param letter 0-indexed integer ordinal ($0..21$) or single Hebrew character glyph.
 * @param options Optional custom table mapping or alphabet overrides.
 * @returns Deeply frozen MiluyTriadRecord.
 * @throws {UnmappedNumberError} If character is not in Hebrew alphabet or number is non-finite / non-integer.
 *
 * @example
 * ```typescript
 * import { expandLetterToTriad } from "@geometry/matrix-sdk";
 *
 * const aleph = expandLetterToTriad(0);
 * console.log(aleph.vector); // [0, 11, 16]
 * console.log(aleph.text);   // "אלף"
 * console.log(aleph.gematria); // 111
 *
 * const bet = expandLetterToTriad("ב");
 * console.log(bet.vector);   // [1, 9, 21]
 * console.log(bet.text);     // "בית"
 *
 * const tav = expandLetterToTriad(-1); // Normalizes to 21
 * console.log(tav.vector);   // [21, 9, 5]
 * console.log(tav.text);     // "תיו"
 * ```
 */
export const expandLetterToTriad: ExpandLetterToTriadFn = (
  letter: number | string,
  options?: ExpandMiluyTriadOptions
): MiluyTriadRecord => {
  const alphabet = options?.alphabet ?? STANDARD_HEBREW_ALPHABET_22;
  const table = options?.customTable ?? CANONICAL_MILUY_TRIADS;

  let sourceChar: number;

  if (typeof letter === "number") {
    if (!Number.isFinite(letter) || !Number.isInteger(letter)) {
      throw new UnmappedNumberError({
        message: `Invalid letter ordinal: expected finite integer, received ${letter}`,
        value: Number.isNaN(letter) ? 0 : Math.trunc(letter),
        alphabetName: "Hebrew",
      });
    }
    sourceChar = safeMod22(letter);
  } else if (typeof letter === "string") {
    if (letter.length !== 1) {
      throw new UnmappedNumberError({
        message: `Invalid letter input: expected single character string, received "${letter}" of length ${letter.length}`,
        value: -1,
        alphabetName: "Hebrew",
      });
    }

    const standardIndex = alphabet.indexOf(letter);
    if (standardIndex >= 0) {
      sourceChar = standardIndex;
    } else {
      const sofitIndex = SOFIT_TO_BASE_ORDINAL_MAP[letter];
      if (sofitIndex !== undefined) {
        sourceChar = sofitIndex;
      } else {
        throw new UnmappedNumberError({
          message: `Unmapped character "${letter}" not found in Hebrew alphabet`,
          value: -1,
          alphabetName: "Hebrew",
        });
      }
    }
  } else {
    throw new UnmappedNumberError({
      message: `Invalid letter input type: expected number or string, received ${typeof letter}`,
      value: -1,
      alphabetName: "Hebrew",
    });
  }

  const triadTuple = table[sourceChar];
  if (!triadTuple || triadTuple.length !== 3) {
    throw new UnmappedNumberError({
      message: `No valid 3-letter triad defined for ordinal ${sourceChar}`,
      value: sourceChar,
      alphabetName: "Hebrew",
    });
  }

  const sourceGlyph = alphabet[sourceChar] ?? "";
  const t0 = triadTuple[0];
  const t1 = triadTuple[1];
  const t2 = triadTuple[2];

  const c0 = alphabet[t0] ?? "";
  const c1 = alphabet[t1] ?? "";
  const c2 =
    alphabet === STANDARD_HEBREW_ALPHABET_22
      ? (SOFIT_TERMINAL_GLYPHS[t2] ?? alphabet[t2] ?? "")
      : (alphabet[t2] ?? "");
  const text = `${c0}${c1}${c2}`;

  const g0 = STANDARD_GEMATRIA_VALUES[t0] ?? 0;
  const g1 = STANDARD_GEMATRIA_VALUES[t1] ?? 0;
  const g2 = STANDARD_GEMATRIA_VALUES[t2] ?? 0;
  const gematria = g0 + g1 + g2;

  const frozenVector: MiluyTriadTuple = Object.isFrozen(triadTuple)
    ? triadTuple
    : createTriad(t0, t1, t2);

  return new MiluyTriadRecordImpl(
    sourceChar,
    sourceGlyph,
    frozenVector,
    text,
    gematria
  );
};

/**
 * Functional component alias for `expandLetterToTriad`.
 */
export const canonicalMiluyTriadExpander = expandLetterToTriad;
