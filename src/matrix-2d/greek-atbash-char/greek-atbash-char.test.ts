/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Atbash Character Transformation Test Suite
 *
 * Mathematical & Cryptographic Specifications:
 * - In the ULMM paradigm, characters are 1 × 1 scalar matrices over the Greek alphabet:
 *   c ∈ ℳ_{1 × 1}(Σ).
 * - Classical Greek alphabet contains 24 canonical uncial scalars:
 *   Σ_24 = { Α, Β, Γ, Δ, Ε, Ζ, Η, Θ, Ι, Κ, Λ, Μ, Ν, Ξ, Ο, Π, Ρ, Σ, Τ, Υ, Φ, Χ, Ψ, Ω }
 *   indexed linearly by k ∈ {0, 1, ..., 23}.
 * - The Greek Atbash operator is a scalar affine reflection permutation (involution) over ℤ_24:
 *   𝒜(c_k) = c_{23 - k} ≡ -k - 1 ≡ -k + 23 (mod 24)
 * - Involution Invariant:
 *   𝒜(𝒜(c)) = c  ∀ c ∈ Σ_24, represented as permutation matrix P_𝒜 ∈ ℳ_{24 × 24}({0, 1})
 *   satisfying P_𝒜² = I_{24}.
 * - Identity Conservation:
 *   𝒜(x) = x  ∀ x ∉ Σ_24.
 * - Key Cryptographic Reciprocal Nodes:
 *   * Centroid Node: Ο (70) <-> Κ (20)
 *   * Trace-Corner Coupling: Μ (40) <-> Ν (50)
 *   * Alpha-Omega Boundary: Α (1) <-> Ω (800)
 */

import { describe, it, expect } from "bun:test";
import { greekAtbashChar } from "./greek-atbash-char.ts";
import type {
  GreekAlphabetChar,
  GreekAtbashCharInput,
  GreekAtbashCharParams,
  GreekAtbashCharResult,
} from "./greek-atbash-char.types.ts";

describe("greekAtbashChar component (Universal Linguistic Matrix Model)", () => {
  // Canonical 24 classical Greek uncial characters in order k = 0..23
  const CANONICAL_GREEK_24: readonly GreekAlphabetChar[] = [
    "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ",
    "Ι", "Κ", "Λ", "Μ", "Ν", "Ξ", "Ο", "Π",
    "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω",
  ];

  // The 12 canonical reciprocal pairs under 24-letter Greek Atbash
  const RECIPROCAL_PAIRS: readonly [GreekAlphabetChar, GreekAlphabetChar][] = [
    ["Α", "Ω"], // Pair 1: Alpha (0) <-> Omega (23)
    ["Β", "Ψ"], // Pair 2: Beta (1) <-> Psi (22)
    ["Γ", "Χ"], // Pair 3: Gamma (2) <-> Chi (21)
    ["Δ", "Φ"], // Pair 4: Delta (3) <-> Phi (20)
    ["Ε", "Υ"], // Pair 5: Epsilon (4) <-> Upsilon (19)
    ["Ζ", "Τ"], // Pair 6: Zeta (5) <-> Tau (18)
    ["Η", "Σ"], // Pair 7: Eta (6) <-> Sigma (17)
    ["Θ", "Ρ"], // Pair 8: Theta (7) <-> Rho (16)
    ["Ι", "Π"], // Pair 9: Iota (8) <-> Pi (15)
    ["Κ", "Ο"], // Pair 10: Kappa (9) <-> Omicron (14) - Centroid Node
    ["Λ", "Ξ"], // Pair 11: Lambda (10) <-> Xi (13)
    ["Μ", "Ν"], // Pair 12: Mu (11) <-> Nu (12) - Trace-Corner Invariant
  ];

  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct scalar string signature: greekAtbashChar(char)", () => {
      const result: GreekAtbashCharResult = greekAtbashChar("Α");
      expect(result).toBe("Ω");
    });

    it("supports parameter object signature: greekAtbashChar({ char })", () => {
      const params: GreekAtbashCharParams = { char: "Α" };
      const result: GreekAtbashCharResult = greekAtbashChar(params);
      expect(result).toBe("Ω");
    });

    it("produces strictly identical results for scalar and parameter object forms across all 24 characters", () => {
      for (const char of CANONICAL_GREEK_24) {
        const direct = greekAtbashChar(char);
        const wrapped = greekAtbashChar({ char });
        expect(direct).toBe(wrapped);
      }
    });

    it("handles typed input union GreekAtbashCharInput interchangeably", () => {
      const inputStr: GreekAtbashCharInput = "Μ";
      const inputObj: GreekAtbashCharInput = { char: "Μ" };

      expect(greekAtbashChar(inputStr)).toBe("Ν");
      expect(greekAtbashChar(inputObj)).toBe("Ν");
    });

    it("preserves non-Greek characters identically in both call signatures", () => {
      const nonGreekSamples = ["!", "7", "A", "z", "א", " "];
      for (const sample of nonGreekSamples) {
        expect(greekAtbashChar(sample)).toBe(sample);
        expect(greekAtbashChar({ char: sample })).toBe(sample);
      }
    });
  });

  // ============================================================================
  // 2. THE 12 CANONICAL RECIPROCAL PAIRS
  // ============================================================================
  describe("All 12 Canonical Reciprocal Pairs", () => {
    it("transforms Pair 1: Α (Alpha, 0) <-> Ω (Omega, 23)", () => {
      expect(greekAtbashChar("Α")).toBe("Ω");
      expect(greekAtbashChar("Ω")).toBe("Α");
    });

    it("transforms Pair 2: Β (Beta, 1) <-> Ψ (Psi, 22)", () => {
      expect(greekAtbashChar("Β")).toBe("Ψ");
      expect(greekAtbashChar("Ψ")).toBe("Β");
    });

    it("transforms Pair 3: Γ (Gamma, 2) <-> Χ (Chi, 21)", () => {
      expect(greekAtbashChar("Γ")).toBe("Χ");
      expect(greekAtbashChar("Χ")).toBe("Γ");
    });

    it("transforms Pair 4: Δ (Delta, 3) <-> Φ (Phi, 20)", () => {
      expect(greekAtbashChar("Δ")).toBe("Φ");
      expect(greekAtbashChar("Φ")).toBe("Δ");
    });

    it("transforms Pair 5: Ε (Epsilon, 4) <-> Υ (Upsilon, 19)", () => {
      expect(greekAtbashChar("Ε")).toBe("Υ");
      expect(greekAtbashChar("Υ")).toBe("Ε");
    });

    it("transforms Pair 6: Ζ (Zeta, 5) <-> Τ (Tau, 18)", () => {
      expect(greekAtbashChar("Ζ")).toBe("Τ");
      expect(greekAtbashChar("Τ")).toBe("Ζ");
    });

    it("transforms Pair 7: Η (Eta, 6) <-> Σ (Sigma, 17)", () => {
      expect(greekAtbashChar("Η")).toBe("Σ");
      expect(greekAtbashChar("Σ")).toBe("Η");
    });

    it("transforms Pair 8: Θ (Theta, 7) <-> Ρ (Rho, 16)", () => {
      expect(greekAtbashChar("Θ")).toBe("Ρ");
      expect(greekAtbashChar("Ρ")).toBe("Θ");
    });

    it("transforms Pair 9: Ι (Iota, 8) <-> Π (Pi, 15)", () => {
      expect(greekAtbashChar("Ι")).toBe("Π");
      expect(greekAtbashChar("Π")).toBe("Ι");
    });

    it("transforms Pair 10: Κ (Kappa, 9) <-> Ο (Omicron, 14) [Cube Centroid Invariant]", () => {
      expect(greekAtbashChar("Κ")).toBe("Ο");
      expect(greekAtbashChar("Ο")).toBe("Κ");
    });

    it("transforms Pair 11: Λ (Lambda, 10) <-> Ξ (Xi, 13)", () => {
      expect(greekAtbashChar("Λ")).toBe("Ξ");
      expect(greekAtbashChar("Ξ")).toBe("Λ");
    });

    it("transforms Pair 12: Μ (Mu, 11) <-> Ν (Nu, 12) [Trace-Corner Permutation]", () => {
      expect(greekAtbashChar("Μ")).toBe("Ν");
      expect(greekAtbashChar("Ν")).toBe("Μ");
    });

    it("verifies all 12 reciprocal pairs systematically in bidirectional matrix correspondence", () => {
      for (const [a, b] of RECIPROCAL_PAIRS) {
        expect(greekAtbashChar(a)).toBe(b);
        expect(greekAtbashChar(b)).toBe(a);
      }
    });

    it("verifies ordinal index reflection: Atbash(c_k) = c_{23 - k}", () => {
      for (let k = 0; k < CANONICAL_GREEK_24.length; k++) {
        const char = CANONICAL_GREEK_24[k]!;
        const expectedReciprocal = CANONICAL_GREEK_24[23 - k]!;
        expect(greekAtbashChar(char)).toBe(expectedReciprocal);
      }
    });
  });

  // ============================================================================
  // 3. LOWERCASE CONVERSION TO UPPERCASE RECIPROCAL
  // ============================================================================
  describe("Lowercase Conversion to Uppercase Reciprocal", () => {
    it("converts lowercase alpha (α) to uppercase reciprocal omega (Ω)", () => {
      expect(greekAtbashChar("α")).toBe("Ω");
    });

    it("converts lowercase omega (ω) to uppercase reciprocal alpha (Α)", () => {
      expect(greekAtbashChar("ω")).toBe("Α");
    });

    it("converts all 24 lowercase Greek letters to their uppercase reciprocal uncials", () => {
      const lowercaseGreek: readonly [string, GreekAlphabetChar][] = [
        ["α", "Ω"],
        ["β", "Ψ"],
        ["γ", "Χ"],
        ["δ", "Φ"],
        ["ε", "Υ"],
        ["ζ", "Τ"],
        ["η", "Σ"],
        ["θ", "Ρ"],
        ["ι", "Π"],
        ["κ", "Ο"],
        ["λ", "Ξ"],
        ["μ", "Ν"],
        ["ν", "Μ"],
        ["ξ", "Λ"],
        ["ο", "Κ"],
        ["π", "Ι"],
        ["ρ", "Θ"],
        ["σ", "Η"], // Medial sigma
        ["τ", "Ζ"],
        ["υ", "Ε"],
        ["φ", "Δ"],
        ["χ", "Γ"],
        ["ψ", "Β"],
        ["ω", "Α"],
      ];

      for (const [lower, expectedUpper] of lowercaseGreek) {
        expect(greekAtbashChar(lower)).toBe(expectedUpper);
      }
    });

    it("converts final Greek sigma (ς) to uppercase reciprocal eta (Σ -> Η)", () => {
      expect(greekAtbashChar("ς")).toBe("Η");
    });

    it("converts lowercase centroid letter omicron (ο) to uppercase kappa (Κ)", () => {
      expect(greekAtbashChar("ο")).toBe("Κ");
      expect(greekAtbashChar("κ")).toBe("Ο");
    });
  });

  // ============================================================================
  // 4. NON-GREEK CHARACTERS PRESERVED UNCHANGED (IDENTITY OPERATOR)
  // ============================================================================
  describe("Non-Greek Characters Returned Unchanged", () => {
    it("preserves Latin alphabet letters unchanged (both uppercase and lowercase)", () => {
      const latinChars = ["A", "B", "C", "D", "X", "Y", "Z", "a", "b", "c", "x", "y", "z"];
      for (const c of latinChars) {
        expect(greekAtbashChar(c)).toBe(c);
      }
    });

    it("preserves Hebrew consonants unchanged", () => {
      const hebrewChars = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת", "ם", "ן", "ץ", "ף", "ך"];
      for (const h of hebrewChars) {
        expect(greekAtbashChar(h)).toBe(h);
      }
    });

    it("preserves numeric digits unchanged", () => {
      const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
      for (const d of digits) {
        expect(greekAtbashChar(d)).toBe(d);
      }
    });

    it("preserves punctuation, whitespace, and special symbols unchanged", () => {
      const symbols = [" ", "\t", "\n", ".", ",", ";", ":", "·", "!", "?", "-", "—", "(", ")", "[", "]"];
      for (const s of symbols) {
        expect(greekAtbashChar(s)).toBe(s);
      }
    });

    it("preserves empty string unchanged", () => {
      expect(greekAtbashChar("")).toBe("");
      expect(greekAtbashChar({ char: "" })).toBe("");
    });

    it("preserves multi-character non-Greek strings unchanged", () => {
      expect(greekAtbashChar("hello")).toBe("hello");
      expect(greekAtbashChar("12345")).toBe("12345");
      expect(greekAtbashChar("!@#$%")).toBe("!@#$%");
    });
  });

  // ============================================================================
  // 5. INVOLUTION INVARIANT: 𝒜(𝒜(c)) === c
  // ============================================================================
  describe("Involution Invariant: 𝒜(𝒜(c)) === c", () => {
    it("satisfies the involution identity 𝒜(𝒜(c)) === c for all 24 canonical Greek uncials", () => {
      for (const char of CANONICAL_GREEK_24) {
        const transformedOnce = greekAtbashChar(char);
        const transformedTwice = greekAtbashChar(transformedOnce);
        expect(transformedTwice).toBe(char);
      }
    });

    it("satisfies the involution identity for parameter object calls: 𝒜(𝒜({ char })) === c", () => {
      for (const char of CANONICAL_GREEK_24) {
        const once = greekAtbashChar({ char });
        const twice = greekAtbashChar({ char: once });
        expect(twice).toBe(char);
      }
    });

    it("satisfies involution modulo case normalization: 𝒜(𝒜(lower)) === UPPER", () => {
      const lowercaseCases: readonly [string, GreekAlphabetChar][] = [
        ["α", "Α"],
        ["ε", "Ε"],
        ["η", "Η"],
        ["ι", "Ι"],
        ["ο", "Ο"],
        ["υ", "Υ"],
        ["ω", "Ω"],
      ];

      for (const [lower, expectedUpper] of lowercaseCases) {
        const once = greekAtbashChar(lower);
        const twice = greekAtbashChar(once);
        expect(twice).toBe(expectedUpper);
      }
    });

    it("satisfies involution identity for non-Greek characters: 𝒜(𝒜(x)) === x", () => {
      const nonGreekTest = ["1", "@", "z", "ש", "—"];
      for (const x of nonGreekTest) {
        expect(greekAtbashChar(greekAtbashChar(x))).toBe(x);
      }
    });

    it("models the 24x24 permutation matrix involution property P_𝒜² = I_24", () => {
      // Build 24x24 permutation matrix P where P[i][j] = 1 iff Atbash(CANONICAL[i]) === CANONICAL[j]
      const n = CANONICAL_GREEK_24.length;
      const P: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

      for (let i = 0; i < n; i++) {
        const atbash = greekAtbashChar(CANONICAL_GREEK_24[i]!);
        const j = CANONICAL_GREEK_24.indexOf(atbash as GreekAlphabetChar);
        expect(j).toBeGreaterThanOrEqual(0);
        P[i]![j] = 1;
      }

      // Compute P² = P · P
      const P2: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          let sum = 0;
          for (let k = 0; k < n; k++) {
            sum += P[i]![k]! * P[k]![j]!;
          }
          P2[i]![j] = sum;
        }
      }

      // Assert P² equals 24x24 Identity matrix I_24
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          expect(P2[i]![j]).toBe(i === j ? 1 : 0);
        }
      }
    });
  });

  // ============================================================================
  // 6. IMMUTABILITY & PARAMETER CONTRACT PROTECTION
  // ============================================================================
  describe("Immutability & Parameter Contract Protection", () => {
    it("does not mutate frozen parameter object", () => {
      const params: GreekAtbashCharParams = Object.freeze({ char: "Α" });
      expect(() => greekAtbashChar(params)).not.toThrow();
      expect(params.char).toBe("Α");
    });

    it("returns a primitive string without side effects on external state", () => {
      const input = "Κ";
      const result = greekAtbashChar(input);
      expect(result).toBe("Ο");
      expect(input).toBe("Κ");
    });
  });
});
