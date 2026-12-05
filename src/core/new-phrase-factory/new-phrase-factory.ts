import { Phrase } from "../phrase/index.ts";
import type { AlphabetMode, NewPhraseOptions } from "./new-phrase-factory.types.ts";

const HEBREW_ORDINALS: ReadonlyMap<string, number> = new Map([
  ["א", 1], ["ב", 2], ["ג", 3], ["ד", 4], ["ה", 5], ["ו", 6], ["ז", 7], ["ח", 8], ["ט", 9],
  ["י", 10], ["כ", 11], ["ך", 11], ["ל", 12], ["מ", 13], ["ם", 13], ["נ", 14], ["ן", 14],
  ["ס", 15], ["ע", 16], ["פ", 17], ["ף", 17], ["צ", 18], ["ץ", 18], ["ק", 19], ["ר", 20],
  ["ש", 21], ["ת", 22]
]);

const SOFIT_MAP: ReadonlyMap<string, string> = new Map([
  ["ך", "כ"],
  ["ם", "מ"],
  ["ן", "נ"],
  ["ף", "פ"],
  ["ץ", "צ"]
]);

const GREEK_ORDINALS: ReadonlyMap<string, number> = new Map([
  ["Α", 1], ["Β", 2], ["Γ", 3], ["Δ", 4], ["Ε", 5], ["Ζ", 6], ["Η", 7], ["Θ", 8],
  ["Ι", 9], ["Κ", 10], ["Λ", 11], ["Μ", 12], ["Ν", 13], ["Ξ", 14], ["Ο", 15], ["Π", 16],
  ["Ρ", 17], ["Σ", 18], ["Τ", 19], ["Υ", 20], ["Φ", 21], ["Χ", 22], ["Ψ", 23], ["Ω", 24]
]);

/**
 * High-level factory function that ingests raw natural language text and constructs
 * a strongly typed Phrase entity with numerical matrix representation.
 *
 * Mathematical Algorithms:
 * 1. Unicode Niqqud Stripping: $s \mapsto s \setminus \{ c \in \text{Unicode} \mid \text{0x0591} \le c \le \text{0x05C7} \}$
 * 2. Sofit Normalization: Maps terminal variants to base characters: $\text{Sofit}(c) \mapsto c_{\text{base}}$
 * 3. Ordinal Projection: Maps characters to alphabet ring ordinals $\mathcal{D} = [1, m]$.
 *
 * Complexity:
 * - Time: $O(N)$ where $N$ is input string character length.
 * - Space: $O(N)$ to allocate word vectors and Phrase matrices.
 *
 * @param text The input string to tokenize and parse.
 * @param options Configuration options for alphabet mode, niqqud stripping, and sofit normalization.
 * @returns A fully initialized, immutable `Phrase` instance.
 *
 * @example
 * ```typescript
 * import { newPhrase } from "./new-phrase-factory.ts";
 *
 * const phrase = newPhrase("בְּרֵאשִׁית בָּרָא אֱלֹהִים", { stripNiqqud: true });
 * console.log(phrase.wordCount); // 3
 * ```
 */
export function newPhrase(text: string, options?: NewPhraseOptions): Phrase {
  if (typeof text !== "string" || text.trim().length === 0) {
    return new Phrase("", []);
  }

  const mode: AlphabetMode = options?.mode ?? "hebrew";
  const stripNiqqud = options?.stripNiqqud ?? true;
  const normalizeSofit = options?.normalizeSofit ?? false;

  let sanitized = text.trim();

  if (mode === "hebrew") {
    if (stripNiqqud) {
      sanitized = sanitized.replace(/[\u0591-\u05C7]/g, "");
    }
    if (normalizeSofit) {
      sanitized = sanitized
        .split("")
        .map(char => SOFIT_MAP.get(char) ?? char)
        .join("");
    }
  }

  const rawWords = sanitized.split(/\s+/).filter(w => w.length > 0);
  const matrix: number[][] = [];

  for (const word of rawWords) {
    const row: number[] = [];
    for (const char of word) {
      if (mode === "hebrew") {
        const ord = HEBREW_ORDINALS.get(char);
        if (ord !== undefined) {
          row.push(ord);
        }
      } else if (mode === "latin") {
        const upper = char.toUpperCase();
        const code = upper.charCodeAt(0);
        if (code >= 65 && code <= 90) {
          row.push(code - 64);
        }
      } else if (mode === "greek") {
        const upper = char.toUpperCase();
        const ord = GREEK_ORDINALS.get(upper);
        if (ord !== undefined) {
          row.push(ord);
        } else {
          const code = upper.charCodeAt(0);
          if (code >= 913 && code <= 937) { // Greek uppercase block
            row.push(code - 912);
          }
        }
      }
    }
    if (row.length > 0) {
      matrix.push(row);
    }
  }

  return new Phrase(sanitized, matrix);
}
