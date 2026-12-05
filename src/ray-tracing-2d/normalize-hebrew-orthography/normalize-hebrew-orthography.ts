import type {
  NormalizeHebrewOrthographyParams,
  NormalizeHebrewOrthographyResult
} from "./normalize-hebrew-orthography.types.ts";

function isParamsObject(
  arg: string | NormalizeHebrewOrthographyParams
): arg is NormalizeHebrewOrthographyParams {
  return typeof arg === "object" && arg !== null && "word" in arg;
}

/**
 * Normalizes Hebrew positional letter orthography (final forms / sofit):
 * - Internal characters (indices 0 to len - 2) are mapped to medial forms (ך->כ, ם->מ, ן->נ, ף->פ, ץ->צ).
 * - Terminal character (index len - 1) is mapped to final form (כ->ך, מ->ם, נ->ן, פ->ף, צ->ץ).
 */
export function normalizeHebrewOrthography(
  params: NormalizeHebrewOrthographyParams
): NormalizeHebrewOrthographyResult;
export function normalizeHebrewOrthography(
  word: string
): NormalizeHebrewOrthographyResult;
export function normalizeHebrewOrthography(
  wordOrParams: string | NormalizeHebrewOrthographyParams
): NormalizeHebrewOrthographyResult {
  const word = isParamsObject(wordOrParams) ? wordOrParams.word : wordOrParams;

  if (word.length === 0) return "";
  const chars = word.split("");
  const len = chars.length;

  for (let i = 0; i < len - 1; i++) {
    const c = chars[i]!;
    if (c === "ך") chars[i] = "כ";
    else if (c === "ם") chars[i] = "מ";
    else if (c === "ן") chars[i] = "נ";
    else if (c === "ף") chars[i] = "פ";
    else if (c === "ץ") chars[i] = "צ";
  }

  const last = chars[len - 1]!;
  if (last === "כ") chars[len - 1] = "ך";
  else if (last === "מ") chars[len - 1] = "ם";
  else if (last === "נ") chars[len - 1] = "ן";
  else if (last === "פ") chars[len - 1] = "ף";
  else if (last === "צ") chars[len - 1] = "ץ";

  return chars.join("");
}
