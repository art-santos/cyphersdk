/**
 * Universal Linguistic Matrix Model (ULMM) - Greek Character to Isopsephy Unit Test Suite
 *
 * Mathematical & Cryptographic Specifications:
 * - Milesian Isopsephy valuation function: v: Σ_24 -> ℕ_{> 0}.
 * - All 24 canonical Greek uncial scalars mapped to exact canonical integer values:
 *   Α=1, Β=2, Γ=3, Δ=4, Ε=5, Ζ=7, Η=8, Θ=9,
 *   Ι=10, Κ=20, Λ=30, Μ=40, Ν=50, Ξ=60, Ο=70, Π=80,
 *   Ρ=100, Σ=200, Τ=300, Υ=400, Φ=500, Χ=600, Ψ=700, Ω=800.
 * - Classical alphabet invariant sum: ∑_{c ∈ Σ_24} v(c) = 3999.
 * - Cryptographic plaintext invariants:
 *   * Line 2 Keystone 16-uncial plaintext sum: ∑ "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ" = 2459.
 *   * Line 1 Cube of Grace 27-uncial plaintext sum: ∑ "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" = 5057.
 *   * Centroid Da'at node 'Ο' (1,1,1) valuation = 70.
 */

import { describe, it, expect } from "bun:test";
import {
  greekCharToIsopsephy,
  GREEK_ISOPSEPHY_MAP,
} from "./greek-char-to-isopsephy.ts";
import type {
  GreekCharToIsopsephyParams,
  GreekCharToIsopsephyResult,
} from "./greek-char-to-isopsephy.types.ts";

describe("greekCharToIsopsephy component (Universal Linguistic Matrix Model)", () => {
  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct scalar string signature: greekCharToIsopsephy(char)", () => {
      const val: GreekCharToIsopsephyResult = greekCharToIsopsephy("Α");
      expect(val).toBe(1);
    });

    it("supports parameter object signature: greekCharToIsopsephy({ char })", () => {
      const params: GreekCharToIsopsephyParams = { char: "Α" };
      const val: GreekCharToIsopsephyResult = greekCharToIsopsephy(params);
      expect(val).toBe(1);
    });

    it("yields identical results across both signatures for all 24 letters", () => {
      const alphabet = [
        "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ",
        "Ι", "Κ", "Λ", "Μ", "Ν", "Ξ", "Ο", "Π",
        "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω",
      ];
      for (const char of alphabet) {
        const fromScalar = greekCharToIsopsephy(char);
        const fromObject = greekCharToIsopsephy({ char });
        expect(fromScalar).toBe(fromObject);
      }
    });
  });

  // ============================================================================
  // 2. CANONICAL 24 GREEK LETTERS (UPPERCASE UNCIALS)
  // ============================================================================
  describe("Canonical 24 Greek Uppercase Uncials", () => {
    const expectedValues: readonly [string, number][] = [
      ["Α", 1],   // Alpha
      ["Β", 2],   // Beta
      ["Γ", 3],   // Gamma
      ["Δ", 4],   // Delta
      ["Ε", 5],   // Epsilon
      ["Ζ", 7],   // Zeta (skips 6: archaic digamma/stigma)
      ["Η", 8],   // Eta
      ["Θ", 9],   // Theta
      ["Ι", 10],  // Iota
      ["Κ", 20],  // Kappa
      ["Λ", 30],  // Lambda
      ["Μ", 40],  // Mu
      ["Ν", 50],  // Nu
      ["Ξ", 60],  // Xi
      ["Ο", 70],  // Omicron
      ["Π", 80],  // Pi
      ["Ρ", 100], // Rho (skips 90: archaic koppa)
      ["Σ", 200], // Sigma
      ["Τ", 300], // Tau
      ["Υ", 400], // Upsilon
      ["Φ", 500], // Phi
      ["Χ", 600], // Chi
      ["Ψ", 700], // Psi
      ["Ω", 800], // Omega (skips 900: archaic sampi)
    ];

    for (const [char, expected] of expectedValues) {
      it(`evaluates uncial '${char}' to canonical isopsephy value ${expected}`, () => {
        expect(greekCharToIsopsephy(char)).toBe(expected);
      });
    }

    it("verifies the grand sum of all 24 canonical uncials equals 3999", () => {
      const sum = expectedValues.reduce((acc, [char]) => acc + greekCharToIsopsephy(char), 0);
      expect(sum).toBe(3999);
    });
  });

  // ============================================================================
  // 3. CANONICAL 24 GREEK LETTERS (LOWERCASE)
  // ============================================================================
  describe("Canonical Greek Lowercase Letters", () => {
    const expectedLowercaseValues: readonly [string, number][] = [
      ["α", 1],
      ["β", 2],
      ["γ", 3],
      ["δ", 4],
      ["ε", 5],
      ["ζ", 7],
      ["η", 8],
      ["θ", 9],
      ["ι", 10],
      ["κ", 20],
      ["λ", 30],
      ["μ", 40],
      ["ν", 50],
      ["ξ", 60],
      ["ο", 70],
      ["π", 80],
      ["ρ", 100],
      ["σ", 200], // Medial lowercase sigma
      ["ς", 200], // Final lowercase sigma
      ["τ", 300],
      ["υ", 400],
      ["φ", 500],
      ["χ", 600],
      ["ψ", 700],
      ["ω", 800],
    ];

    for (const [char, expected] of expectedLowercaseValues) {
      it(`evaluates lowercase '${char}' to canonical isopsephy value ${expected}`, () => {
        expect(greekCharToIsopsephy(char)).toBe(expected);
        expect(greekCharToIsopsephy({ char })).toBe(expected);
      });
    }

    it("evaluates final sigma ς identical to medial sigma σ (200)", () => {
      expect(greekCharToIsopsephy("ς")).toBe(200);
      expect(greekCharToIsopsephy("σ")).toBe(200);
      expect(greekCharToIsopsephy("Σ")).toBe(200);
    });
  });

  // ============================================================================
  // 4. NON-GREEK CHARACTERS & OUT-OF-BOUNDS SCALARS
  // ============================================================================
  describe("Non-Greek Characters & Out-of-Bounds Scalars", () => {
    it("returns 0 for Latin uppercase letters", () => {
      expect(greekCharToIsopsephy("A")).toBe(0); // Latin 'A' (\u0041) vs Greek 'Α' (\u0391)
      expect(greekCharToIsopsephy("B")).toBe(0);
      expect(greekCharToIsopsephy("E")).toBe(0);
      expect(greekCharToIsopsephy("X")).toBe(0);
      expect(greekCharToIsopsephy("Z")).toBe(0);
    });

    it("returns 0 for Latin lowercase letters", () => {
      expect(greekCharToIsopsephy("a")).toBe(0);
      expect(greekCharToIsopsephy("b")).toBe(0);
      expect(greekCharToIsopsephy("x")).toBe(0);
      expect(greekCharToIsopsephy("z")).toBe(0);
    });

    it("returns 0 for numeric digits", () => {
      expect(greekCharToIsopsephy("0")).toBe(0);
      expect(greekCharToIsopsephy("1")).toBe(0);
      expect(greekCharToIsopsephy("7")).toBe(0);
      expect(greekCharToIsopsephy("9")).toBe(0);
    });

    it("returns 0 for whitespace characters", () => {
      expect(greekCharToIsopsephy(" ")).toBe(0);
      expect(greekCharToIsopsephy("\t")).toBe(0);
      expect(greekCharToIsopsephy("\n")).toBe(0);
      expect(greekCharToIsopsephy("   ")).toBe(0);
    });

    it("returns 0 for punctuation and symbols", () => {
      expect(greekCharToIsopsephy(".")).toBe(0);
      expect(greekCharToIsopsephy(",")).toBe(0);
      expect(greekCharToIsopsephy(";")).toBe(0);
      expect(greekCharToIsopsephy(":")).toBe(0);
      expect(greekCharToIsopsephy("-")).toBe(0);
      expect(greekCharToIsopsephy("!")).toBe(0);
      expect(greekCharToIsopsephy("?")).toBe(0);
      expect(greekCharToIsopsephy("@")).toBe(0);
      expect(greekCharToIsopsephy("#")).toBe(0);
    });

    it("returns 0 for Hebrew characters", () => {
      expect(greekCharToIsopsephy("א")).toBe(0);
      expect(greekCharToIsopsephy("מ")).toBe(0);
      expect(greekCharToIsopsephy("ת")).toBe(0);
      expect(greekCharToIsopsephy("ן")).toBe(0);
    });

    it("returns 0 for empty string", () => {
      expect(greekCharToIsopsephy("")).toBe(0);
      expect(greekCharToIsopsephy({ char: "" })).toBe(0);
    });
  });

  // ============================================================================
  // 5. GREEK_ISOPSEPHY_MAP CONSTANT SPECIFICATION
  // ============================================================================
  describe("GREEK_ISOPSEPHY_MAP Constant", () => {
    it("is defined and deeply frozen", () => {
      expect(GREEK_ISOPSEPHY_MAP).toBeDefined();
      expect(Object.isFrozen(GREEK_ISOPSEPHY_MAP)).toBe(true);
    });

    it("contains exactly 24 canonical uncial entries", () => {
      const keys = Object.keys(GREEK_ISOPSEPHY_MAP);
      expect(keys.length).toBe(24);
    });

    it("contains all expected canonical keys and values", () => {
      expect(GREEK_ISOPSEPHY_MAP["Α"]).toBe(1);
      expect(GREEK_ISOPSEPHY_MAP["Β"]).toBe(2);
      expect(GREEK_ISOPSEPHY_MAP["Γ"]).toBe(3);
      expect(GREEK_ISOPSEPHY_MAP["Δ"]).toBe(4);
      expect(GREEK_ISOPSEPHY_MAP["Ε"]).toBe(5);
      expect(GREEK_ISOPSEPHY_MAP["Ζ"]).toBe(7);
      expect(GREEK_ISOPSEPHY_MAP["Η"]).toBe(8);
      expect(GREEK_ISOPSEPHY_MAP["Θ"]).toBe(9);
      expect(GREEK_ISOPSEPHY_MAP["Ι"]).toBe(10);
      expect(GREEK_ISOPSEPHY_MAP["Κ"]).toBe(20);
      expect(GREEK_ISOPSEPHY_MAP["Λ"]).toBe(30);
      expect(GREEK_ISOPSEPHY_MAP["Μ"]).toBe(40);
      expect(GREEK_ISOPSEPHY_MAP["Ν"]).toBe(50);
      expect(GREEK_ISOPSEPHY_MAP["Ξ"]).toBe(60);
      expect(GREEK_ISOPSEPHY_MAP["Ο"]).toBe(70);
      expect(GREEK_ISOPSEPHY_MAP["Π"]).toBe(80);
      expect(GREEK_ISOPSEPHY_MAP["Ρ"]).toBe(100);
      expect(GREEK_ISOPSEPHY_MAP["Σ"]).toBe(200);
      expect(GREEK_ISOPSEPHY_MAP["Τ"]).toBe(300);
      expect(GREEK_ISOPSEPHY_MAP["Υ"]).toBe(400);
      expect(GREEK_ISOPSEPHY_MAP["Φ"]).toBe(500);
      expect(GREEK_ISOPSEPHY_MAP["Χ"]).toBe(600);
      expect(GREEK_ISOPSEPHY_MAP["Ψ"]).toBe(700);
      expect(GREEK_ISOPSEPHY_MAP["Ω"]).toBe(800);
    });

    it("sums strictly to 3999 across all values", () => {
      const sum = Object.values(GREEK_ISOPSEPHY_MAP).reduce((acc, v) => acc + v, 0);
      expect(sum).toBe(3999);
    });
  });

  // ============================================================================
  // 6. PURITY, DETERMINISM & IMMUTABILITY
  // ============================================================================
  describe("Purity, Determinism & Immutability", () => {
    it("is strictly deterministic: identical inputs yield identical outputs", () => {
      for (let i = 0; i < 100; i++) {
        expect(greekCharToIsopsephy("Ω")).toBe(800);
        expect(greekCharToIsopsephy("Μ")).toBe(40);
      }
    });

    it("respects immutable frozen parameter objects without throwing or mutating", () => {
      const frozenParams: Readonly<GreekCharToIsopsephyParams> = Object.freeze({
        char: "Χ",
      });
      const result = greekCharToIsopsephy(frozenParams);
      expect(result).toBe(600);
      expect(Object.isFrozen(frozenParams)).toBe(true);
      expect(frozenParams.char).toBe("Χ");
    });

    it("does not exhibit side-effects or mutate caller state", () => {
      const params = { char: "Ψ" };
      const res1 = greekCharToIsopsephy(params);
      expect(res1).toBe(700);
      expect(params.char).toBe("Ψ");
    });
  });

  // ============================================================================
  // 7. CANONICAL MATRIX CIPHER INVARIANTS
  // ============================================================================
  describe("Canonical Matrix Cipher Invariants", () => {
    it("verifies Revelation 22:21 Line 2 uncial sum: ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ = 2459", () => {
      const line2Chars = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ".split("");
      expect(line2Chars.length).toBe(16);
      const sum = line2Chars.reduce((acc, ch) => acc + greekCharToIsopsephy(ch), 0);
      expect(sum).toBe(2459);
    });

    it("verifies Revelation 22:21 Line 1 uncial sum: 3D Cube of Grace = 5057", () => {
      const line1Chars = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ".split("");
      expect(line1Chars.length).toBe(27);
      const sum = line1Chars.reduce((acc, ch) => acc + greekCharToIsopsephy(ch), 0);
      expect(sum).toBe(5057);
    });

    it("verifies 3D Centroid node (1,1,1) 'Ο' has canonical Da'at isopsephy 70", () => {
      expect(greekCharToIsopsephy("Ο")).toBe(70);
    });
  });
});
