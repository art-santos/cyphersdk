/**
 * Biological speech organ classification code based on anatomical point of articulation
 * according to Sefer Yetzirah (ספר יצירה):
 *
 * - `G` = Guttural (Throat / בית הבליעה: א, ה, ח, ע)
 * - `P` = Palatal (Palate / חך: ג, י, כ, ך, ק)
 * - `L` = Lingual (Tongue / לשון: ד, ט, ל, נ, ן, ת)
 * - `D` = Dental (Teeth / שיניים: ז, ס, צ, ץ, ר, ש)
 * - `B` = Labial (Lips / שפתיים: ב, ו, מ, ם, פ, ף)
 */
export type SpeechOrganCode = "G" | "P" | "L" | "D" | "B";

/**
 * Descriptive name of anatomical speech organ classification.
 */
export type SpeechOrganCategory =
  | "Guttural"
  | "Palatal"
  | "Lingual"
  | "Dental"
  | "Labial";

/**
 * Phonetic mapping record associating Hebrew graphemes (both medial and sofit forms)
 * with their canonical biological speech organ codes.
 */
export type HebrewOrganMap = Readonly<Record<string, SpeechOrganCode>>;

/**
 * Pure functional contract for Hebrew phonetic soundex signature generation.
 *
 * Maps any input Hebrew word into a deterministic 4-character phonetic soundex code
 * with consecutive duplicate collapse and zero padding.
 *
 * @param word The input Hebrew word to transform.
 * @returns A strictly 4-character uppercase alphanumeric soundex code.
 */
export type PhoneticSoundexFn = (word: string) => string;

/**
 * Pure functional contract for phonetic soundex distance calculation.
 *
 * Evaluates the Hamming metric between the 4-character soundex representations
 * of two Hebrew words or soundex signatures.
 *
 * @param a First Hebrew word or 4-character soundex code.
 * @param b Second Hebrew word or 4-character soundex code.
 * @returns Integer distance in the range [0, 4].
 */
export type SoundexDistanceFn = (a: string, b: string) => number;
