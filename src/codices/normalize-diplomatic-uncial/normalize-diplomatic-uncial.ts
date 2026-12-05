import type {
  NormalizeDiplomaticUncialInput,
  NormalizeDiplomaticUncialParams
} from "./normalize-diplomatic-uncial.types.ts";

function isParams(input: unknown): input is NormalizeDiplomaticUncialParams {
  return typeof input === "object" && input !== null && "rawText" in input;
}

export function normalizeDiplomaticUncial(input: NormalizeDiplomaticUncialInput): string {
  const rawText = isParams(input) ? input.rawText : input;
  if (!rawText) return "";

  // 1. Remove editorial brackets, punctuation, overlines, lacunae, and numeric markers
  const cleanedMarkup = rawText
    .replace(/[\[\]\(\)\{\}\<\>⟦⟧\.\,\;\:\·\ʹ\̅\¯\-\/\\]/g, "")
    .replace(/[0-9]/g, "");

  // 2. Pre-map lunate sigmas and lowercase Greek letters
  const preMapped = cleanedMarkup
    .replace(/[ϹϲϽϾϿ]/g, "Σ")
    .replace(/[ςσ]/g, "Σ");

  // 3. Decompose combining marks and strip diacritics
  const nfd = preMapped.normalize("NFD");
  let withoutDiacritics = "";
  for (const char of nfd) {
    const code = char.charCodeAt(0);
    if (code >= 0x0300 && code <= 0x036f) continue;
    withoutDiacritics += char;
  }

  // 4. Uppercase and filter strictly to classical Greek uncials Α-Ω
  return withoutDiacritics
    .replace(/ͅ/g, "")
    .toUpperCase()
    .replace(/[ϹϲςσC]/g, "Σ")
    .replace(/[^Α-Ω]/g, "");
}
