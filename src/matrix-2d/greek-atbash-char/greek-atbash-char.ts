/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Atbash Character Transformation
 *
 * The Greek Atbash operator is a scalar affine reflection permutation (involution) over ℤ_24:
 * 𝒜(c_k) = c_{23 - k} ≡ -k - 1 ≡ -k + 23 (mod 24)
 * satisfying the involution identity: 𝒜(𝒜(c)) = c ∀ c ∈ Σ_24.
 * Non-alphabetic characters or scalars outside Σ_24 are identity-conserved:
 * 𝒜(x) = x ∀ x ∉ Σ_24.
 */

import type {
  GreekAlphabetChar,
  GreekAtbashCharInput,
  GreekAtbashCharParams,
  GreekAtbashCharResult,
} from "./greek-atbash-char.types.ts";

/**
 * Classical 24-letter Greek Uncial Alphabet (No stigma, koppa, or sampi in uncial texts).
 */
export const GREEK_24_ALPHABET: readonly GreekAlphabetChar[] = [
  "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ",
  "Ι", "Κ", "Λ", "Μ", "Ν", "Ξ", "Ο", "Π",
  "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω",
];

/**
 * Classical Greek Atbash Map (Reciprocal 24-letter substitution).
 * Index 0 (Α) <-> Index 23 (Ω), Index 1 (Β) <-> Index 22 (Ψ), etc.
 */
export const GREEK_ATBASH_MAP: Readonly<Record<string, GreekAlphabetChar>> = (() => {
  const map: Record<string, GreekAlphabetChar> = {};
  const len = GREEK_24_ALPHABET.length;
  for (let i = 0; i < len; i++) {
    const orig = GREEK_24_ALPHABET[i]!;
    const recip = GREEK_24_ALPHABET[len - 1 - i]!;
    map[orig] = recip;
  }
  return Object.freeze(map);
})();

/**
 * Applies classical 24-letter Greek uncial Atbash reciprocal substitution.
 * Uppercase uncial mapping via GREEK_ATBASH_MAP[char.toUpperCase()] ?? char.
 */
export function greekAtbashChar(char: string): GreekAtbashCharResult;
export function greekAtbashChar(params: GreekAtbashCharParams): GreekAtbashCharResult;
export function greekAtbashChar(input: GreekAtbashCharInput): GreekAtbashCharResult;
export function greekAtbashChar(input: GreekAtbashCharInput): GreekAtbashCharResult {
  const char = typeof input === "string" ? input : input.char;
  return GREEK_ATBASH_MAP[char.toUpperCase()] ?? char;
}
