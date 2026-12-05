/**
 * Universal Linguistic Matrix Model (ULMM) - Uncial Greek Normalization
 *
 * Normalization projection operator Π_Σ: Σ* -> ℳ_{1 × L}(Σ_24)
 * Pure mathematical mapping: identical inputs produce identical outputs with zero side-effects.
 */

import type {
  NormalizeUncialGreekInput,
  NormalizeUncialGreekParams,
  NormalizeUncialGreekResult,
} from "./normalize-uncial-greek.types.ts";

export function normalizeUncialGreek(
  rawText: string
): NormalizeUncialGreekResult;
export function normalizeUncialGreek(
  params: NormalizeUncialGreekParams
): NormalizeUncialGreekResult;
export function normalizeUncialGreek(
  input: NormalizeUncialGreekInput
): NormalizeUncialGreekResult;
export function normalizeUncialGreek(
  input: NormalizeUncialGreekInput
): NormalizeUncialGreekResult {
  const rawText = typeof input === "string" ? input : input.rawText;
  if (!rawText) return "";

  const nfd = rawText.normalize("NFD");
  let cleaned = "";
  for (const char of nfd) {
    const code = char.charCodeAt(0);
    // Unicode combining marks block 0x0300 to 0x036F
    if (code >= 0x0300 && code <= 0x036f) continue;
    cleaned += char;
  }

  // Remove iota subscript ͅ (\u0345)
  cleaned = cleaned.replace(/\u0345/g, "");

  // Convert to uppercase
  cleaned = cleaned.toUpperCase();

  // Replace [ςϚC] with Σ. Also handle lowercase c and lunate ϲ (\u03F2, uppercase \u03F9) -> Σ
  cleaned = cleaned.replace(/[ςϚCϲϹ\u03F2\u03F9]/g, "Σ");

  // Filter strictly to [Α-Ω]
  return cleaned.replace(/[^Α-Ω]/g, "");
}
