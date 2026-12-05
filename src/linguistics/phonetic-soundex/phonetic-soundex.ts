import type {
  HebrewOrganMap,
  PhoneticSoundexFn,
  SoundexDistanceFn,
  SpeechOrganCode,
} from "./phonetic-soundex.types.ts";

/**
 * Canonical phonetic mapping record associating Hebrew consonants with biological speech organs.
 *
 * Based on the classical anatomical phonetic taxonomy in Sefer Yetzirah (ספר יצירה, 2:3),
 * the 22 Hebrew letters are partitioned into five physiological points of articulation:
 *
 * 1. **Gutturals (גרוניות, Throat / בית הבליעה):** `א`, `ה`, `ח`, `ע` ──► `"G"`
 * 2. **Palatals (חיכיות, Palate / חך):** `ג`, `י`, `כ`, `ך`, `ק` ──► `"P"`
 * 3. **Linguals (לשוניות, Tongue / לשון):** `ד`, `ט`, `ל`, `נ`, `ן`, `ת` ──► `"L"`
 * 4. **Dentals (שיניות, Teeth / שיניים):** `ז`, `ס`, `צ`, `ץ`, `ר`, `ש` ──► `"D"`
 * 5. **Labials (שפתיות, Lips / שפתיים):** `ב`, `ו`, `מ`, ם, `פ`, `ף` ──► `"B"`
 *
 * Final (sofit) forms (`ך`, `ם`, `ן`, `ף`, `ץ`) map to the identical biological organ
 * code as their medial counterparts to preserve phonetic invariance across word boundaries.
 */
export const HEBREW_SPEECH_ORGAN_MAP: HebrewOrganMap = Object.freeze({
  // Guttural (Throat / בית הבליעה: א, ה, ח, ע)
  "א": "G",
  "ה": "G",
  "ח": "G",
  "ע": "G",

  // Palatal (Palate / חך: ג, י, כ, ך, ק)
  "ג": "P",
  "י": "P",
  "כ": "P",
  "ך": "P",
  "ק": "P",

  // Lingual (Tongue / לשון: ד, ט, ל, נ, ן, ת)
  "ד": "L",
  "ט": "L",
  "ל": "L",
  "נ": "L",
  "ן": "L",
  "ת": "L",

  // Dental (Teeth / שיניים: ז, ס, צ, ץ, ר, ש)
  "ז": "D",
  "ס": "D",
  "צ": "D",
  "ץ": "D",
  "ר": "D",
  "ש": "D",

  // Labial (Lips / שפתיים: ב, ו, מ, ם, פ, ף)
  "ב": "B",
  "ו": "B",
  "מ": "B",
  "ם": "B",
  "פ": "B",
  "ף": "B",
});

/**
 * Regular expression identifying pre-formatted 4-character soundex signatures.
 */
const SOUNDEX_CODE_REGEX = /^[GPLDB0]{4}$/;

/**
 * Computes canonical non-negative residue in the ring Z/22Z.
 *
 * Mathematical Formula:
 * $$r = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Maps any arbitrary integer coordinate or modular difference onto the 22-letter
 * Hebrew consonant ring $\mathbb{Z}/22\mathbb{Z} = \{0, 1, \dots, 21\}$.
 *
 * @param n Arbitrary integer value (positive, zero, or negative).
 * @returns Canonical non-negative residue in the closed interval $[0, 21]$.
 *
 * @example
 * ```typescript
 * import { safeModuloRing22 } from "./phonetic-soundex.ts";
 *
 * const residue = safeModuloRing22(-2); // 20 (Resh)
 * ```
 */
export function safeModuloRing22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Generates a deterministic 4-character phonetic soundex code for an input Hebrew word.
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration)
 *
 * In ancient historical cryptanalysis and paleographic matrix decryption, scribes
 * exhibited orthographic variance and phonetic homophony. This function categorizes
 * consonants into their five biological speech organs (Guttural, Palatal, Lingual,
 * Dental, Labial) according to Sefer Yetzirah, collapses consecutive duplicate organ
 * codes, and formats the signature to a strict 4-character length.
 *
 * ### Mathematical & Algorithmic Steps:
 * 1. **Grapheme Extraction & Filtering:** Iterate across graphemes of `word`, ignoring
 *    vowel points (niqqud \u0591–\u05C7), cantillation marks, spaces, and punctuation.
 * 2. **Organ Classification:** Map each recognized Hebrew consonant to its biological
 *    speech organ code ($c \in \{ \text{"G"}, \text{"P"}, \text{"L"}, \text{"D"}, \text{"B"} \}$).
 * 3. **Consecutive Duplicate Collapse:** If consecutive consonants share the identical
 *    speech organ ($c_i = c_{i-1}$), discard the duplicate.
 * 4. **Length Standardization:**
 *    - If accumulated codes count is 0, return `"0000"`.
 *    - If accumulated codes count $\ge 4$, truncate to the initial 4 characters.
 *    - If accumulated codes count $< 4$, right-pad with `"0"` to exactly 4 characters.
 *
 * ### Complexity:
 * - Time Complexity: $O(L)$ where $L$ is the length of the input string.
 * - Space Complexity: $O(L)$ auxiliary storage for the collapsed organ code buffer.
 *
 * ### Invariants & Guarantees:
 * - Determinism: Identical inputs always produce identical soundex codes.
 * - Fixed Width: The output string length is strictly guaranteed to be exactly 4 characters.
 * - Sofit Equivalence: Medial and final forms produce identical organ codes.
 *
 * @param word Input Hebrew word to encode.
 * @returns Exactly 4-character uppercase soundex signature (e.g. `"DLB0"`).
 *
 * @example
 * ```typescript
 * import { phoneticSoundex } from "./phonetic-soundex.ts";
 *
 * const code1 = phoneticSoundex("שלום"); // "DLB0" (Shin -> Dental, Lamed -> Lingual, Mem -> Labial)
 * const code2 = phoneticSoundex("שלוו"); // "DLB0" (Consecutive Vav collapsed, homophonic match)
 * console.log(code1 === code2);          // true
 * ```
 */
export const phoneticSoundex: PhoneticSoundexFn = function phoneticSoundex(
  word: string
): string {
  if (typeof word !== "string" || word.length === 0) {
    return "0000";
  }

  const collapsedCodes: SpeechOrganCode[] = [];
  let previousOrgan: SpeechOrganCode | undefined;

  for (let i = 0; i < word.length; i++) {
    const char = word[i];
    if (char === undefined) {
      continue;
    }

    const organ = HEBREW_SPEECH_ORGAN_MAP[char];
    if (organ === undefined) {
      // Non-Hebrew consonants (niqqud, whitespace, punctuation, etc.) are skipped
      continue;
    }

    if (organ !== previousOrgan) {
      collapsedCodes.push(organ);
      previousOrgan = organ;
    }
  }

  const rawCode = collapsedCodes.join("");
  if (rawCode.length === 0) {
    return "0000";
  }

  if (rawCode.length >= 4) {
    return rawCode.slice(0, 4);
  }

  return rawCode.padEnd(4, "0");
};

/**
 * Calculates the phonetic distance between two Hebrew words or soundex signatures.
 *
 * ## Distance Metric Formulation
 *
 * Converts inputs `a` and `b` to their canonical 4-character phonetic soundex
 * representations (if not already pre-encoded) and evaluates the Hamming metric:
 *
 * $$d_{\text{soundex}}(a, b) = \sum_{i=0}^{3} [s_a[i] \ne s_b[i]]$$
 *
 * where $[P]$ denotes the Iverson bracket ($1$ if condition $P$ is true, $0$ otherwise).
 *
 * ### Metric Properties:
 * 1. **Non-negativity:** $d(a, b) \ge 0$ for all inputs.
 * 2. **Identity of Indiscernibles:** $d(a, b) = 0 \iff \text{phoneticSoundex}(a) = \text{phoneticSoundex}(b)$.
 * 3. **Symmetry:** $d(a, b) = d(b, a)$.
 * 4. **Triangle Inequality:** $d(a, c) \le d(a, b) + d(b, c)$ on the soundex quotient space.
 * 5. **Bounded Range:** The distance is strictly bounded within the discrete set $\{0, 1, 2, 3, 4\}$.
 *
 * ### Complexity:
 * - Time Complexity: $O(L_a + L_b)$ where $L_a, L_b$ are the lengths of strings `a` and `b`.
 * - Space Complexity: $O(1)$ constant memory overhead.
 *
 * @param a First Hebrew word or 4-character soundex signature.
 * @param b Second Hebrew word or 4-character soundex signature.
 * @returns Integer Hamming distance in the closed interval $[0, 4]$.
 *
 * @example
 * ```typescript
 * import { soundexDistance } from "./phonetic-soundex.ts";
 *
 * const distHomophones = soundexDistance("שלום", "שלוו"); // 0
 * const distDifferent = soundexDistance("שלום", "בראשית"); // 4
 * ```
 */
export const soundexDistance: SoundexDistanceFn = function soundexDistance(
  a: string,
  b: string
): number {
  const codeA =
    typeof a === "string" && SOUNDEX_CODE_REGEX.test(a)
      ? a
      : phoneticSoundex(a);
  const codeB =
    typeof b === "string" && SOUNDEX_CODE_REGEX.test(b)
      ? b
      : phoneticSoundex(b);

  let distance = 0;
  for (let i = 0; i < 4; i++) {
    if (codeA[i] !== codeB[i]) {
      distance++;
    }
  }

  return distance;
};
