import { describe, expect, it } from "bun:test";
import { verifyEmetModularChecksum } from "./verify-emet-modular-checksum.ts";
import {
  EMET_STANDARD_GEMATRIA,
  type EmetModularChecksumResult,
  type VerifyEmetModularChecksumParams,
} from "./verify-emet-modular-checksum.types.ts";

/**
 * ============================================================================
 * Task 14.7: verify-emet-modular-checksum Test Suite
 * ============================================================================
 *
 * Mathematical & Cryptographic Background:
 * ----------------------------------------
 * In the Geometric Matrix Cipher of Revelation 22:21 Line 2, the keystone word
 * אֱמֶת ("Emet" - Truth) governs the Zero-Knowledge Message Authentication Code (MAC)
 * and harmonic synchronization across the modular decryption pipeline.
 *
 * 1. Mispar Gadol Gematria:
 *    א (1) + מ (40) + ת (400) = 441 = 21² = (3 × 7)².
 *
 * 2. Multiplicative Identity in ℤ/22ℤ (Alphabet Modulo):
 *    441 ≡ 1 (mod 22), because 441 = 20 × 22 + 1.
 *    For every Semitic consonant index x ∈ {0, 1, ..., 21}:
 *      (x · 441) mod 22 = (x · 1) mod 22 = x mod 22 = x.
 *    This ensures 441 acts as a lossless zero-knowledge MAC identity operator,
 *    preserving every letter coordinate in the modular projection space.
 *
 * 3. Sub-Harmonic Constant in ℤ/34ℤ (Jupiter Modulo):
 *    441 ≡ 33 (mod 34), because 441 = 12 × 34 + 33.
 *    The remainder 33 identically matches the Harmonic Magic Square constant (M = 33),
 *    and corresponds to the Jupiter coordinate sum of the Emet keystone cells:
 *      (2, 1)[11] + (0, 2)[15] + (1, 1)[7] = 33.
 *
 * 4. Genesis Prime Constant in ℤ/37ℤ:
 *    441 ≡ 34 (mod 37), because 441 = 11 × 37 + 34.
 *    Genesis 1:1 gematria (2701 = 73 × 37) is governed by prime 37.
 *    Modulo 37, Emet yields 34, which is the Jupiter Magic Square constant (M = 34).
 *
 * 5. Circular Harmonic Cascade:
 *    441 mod 37 = 34  (Genesis prime yields Jupiter constant)
 *    441 mod 34 = 33  (Jupiter constant yields Harmonic constant)
 *    441 mod 22 =  1  (Alphabet modulo yields Multiplicative Identity)
 *    Chain: 37 → 34 → 33 → 1.
 *
 * 6. Golem Cryptographic Deactivation (Met = 440):
 *    In Jewish mystical folklore, erasing א (Alef = 1) from אֱמֶת leaves מֵת (Met = Death, 440).
 *    440 ≡ 0 (mod 22), because 440 = 20 × 22 + 0.
 *    Multiplying by 440 mod 22 collapses every letter to 0 (Silence / Void),
 *    destroying the decryption pipeline and terminating the Golem automaton.
 */

describe("verify-emet-modular-checksum (Task 14.7)", () => {
  // =========================================================================
  // Section 1: Standard Emet Invariants (gematria = 441)
  // =========================================================================
  describe("1. Standard Emet Invariants (gematria = 441)", () => {
    it("should export EMET_STANDARD_GEMATRIA with value 441", () => {
      expect(EMET_STANDARD_GEMATRIA).toBe(441);
    });

    it("should verify 441 = 21² is a perfect square with rootSquare === 21", () => {
      const result: EmetModularChecksumResult = verifyEmetModularChecksum();

      expect(result.gematria).toBe(441);
      expect(result.rootSquare).toBe(21);
      expect(result.rootSquare * result.rootSquare).toBe(441);
      expect(result.rootSquare ** 2).toBe(result.gematria);
    });

    it("should assert mod22Identity === 1 (441 % 22 === 1)", () => {
      const result = verifyEmetModularChecksum();

      expect(result.mod22Identity).toBe(1);
      expect(441 % 22).toBe(1);
      expect(result.gematria % 22).toBe(result.mod22Identity);
    });

    it("should assert mod34Jupiter === 33 (441 % 34 === 33)", () => {
      const result = verifyEmetModularChecksum();

      expect(result.mod34Jupiter).toBe(33);
      expect(441 % 34).toBe(33);
      expect(result.gematria % 34).toBe(result.mod34Jupiter);
    });

    it("should assert mod37Genesis === 34 (441 % 37 === 34)", () => {
      const result = verifyEmetModularChecksum();

      expect(result.mod37Genesis).toBe(34);
      expect(441 % 37).toBe(34);
      expect(result.gematria % 37).toBe(result.mod37Genesis);
    });

    it("should assert isCircularHarmonySatisfied === true for standard Emet", () => {
      const result = verifyEmetModularChecksum();

      expect(result.isCircularHarmonySatisfied).toBe(true);
    });

    it("should return identical invariants when called without arguments (default)", () => {
      const resultDefault = verifyEmetModularChecksum();

      expect(resultDefault).toEqual({
        gematria: 441,
        rootSquare: 21,
        mod22Identity: 1,
        mod34Jupiter: 33,
        mod37Genesis: 34,
        isCircularHarmonySatisfied: true,
      });
    });

    it("should return identical invariants when passed empty params object {}", () => {
      const resultEmpty = verifyEmetModularChecksum({});

      expect(resultEmpty).toEqual({
        gematria: 441,
        rootSquare: 21,
        mod22Identity: 1,
        mod34Jupiter: 33,
        mod37Genesis: 34,
        isCircularHarmonySatisfied: true,
      });
    });

    it("should return identical invariants when explicitly passed { gematria: 441 }", () => {
      const resultExplicit = verifyEmetModularChecksum({ gematria: 441 });

      expect(resultExplicit).toEqual({
        gematria: 441,
        rootSquare: 21,
        mod22Identity: 1,
        mod34Jupiter: 33,
        mod37Genesis: 34,
        isCircularHarmonySatisfied: true,
      });
    });

    it("should return identical invariants when passed { gematria: EMET_STANDARD_GEMATRIA }", () => {
      const resultConstant = verifyEmetModularChecksum({
        gematria: EMET_STANDARD_GEMATRIA,
      });

      expect(resultConstant).toEqual({
        gematria: 441,
        rootSquare: 21,
        mod22Identity: 1,
        mod34Jupiter: 33,
        mod37Genesis: 34,
        isCircularHarmonySatisfied: true,
      });
    });

    it("should verify Mispar Gadol gematria components of אֱמֶת", () => {
      const alef = 1;
      const mem = 40;
      const tav = 400;
      const emetSum = alef + mem + tav;

      expect(emetSum).toBe(441);
      const result = verifyEmetModularChecksum({ gematria: emetSum });
      expect(result.gematria).toBe(441);
      expect(result.isCircularHarmonySatisfied).toBe(true);
    });
  });

  // =========================================================================
  // Section 2: Zero-Knowledge MAC / Multiplicative Identity (mod 22)
  // =========================================================================
  describe("2. Zero-Knowledge MAC / Multiplicative Identity across 22-Letter Alphabet", () => {
    const canonicalAlphabet = [
      { index: 0, letter: "א", name: "Alef" },
      { index: 1, letter: "ב", name: "Bet" },
      { index: 2, letter: "ג", name: "Gimel" },
      { index: 3, letter: "ד", name: "Dalet" },
      { index: 4, letter: "ה", name: "He" },
      { index: 5, letter: "ו", name: "Vav" },
      { index: 6, letter: "ז", name: "Zayin" },
      { index: 7, letter: "ח", name: "Het" },
      { index: 8, letter: "ט", name: "Tet" },
      { index: 9, letter: "י", name: "Yod" },
      { index: 10, letter: "כ", name: "Kaf" },
      { index: 11, letter: "ל", name: "Lamed" },
      { index: 12, letter: "מ", name: "Mem" },
      { index: 13, letter: "נ", name: "Nun" },
      { index: 14, letter: "ס", name: "Samekh" },
      { index: 15, letter: "ע", name: "Ayin" },
      { index: 16, letter: "פ", name: "Pe" },
      { index: 17, letter: "צ", name: "Tsadi" },
      { index: 18, letter: "ק", name: "Qof" },
      { index: 19, letter: "ר", name: "Resh" },
      { index: 20, letter: "ש", name: "Shin" },
      { index: 21, letter: "ת", name: "Tav" },
    ];

    it("should satisfy (x * 441) % 22 === x % 22 for every letter index 0..21", () => {
      const result = verifyEmetModularChecksum();

      for (let x = 0; x < 22; x++) {
        const transformed = (x * result.gematria) % 22;
        const expected = x % 22;
        expect(transformed).toBe(expected);
      }
    });

    it("should verify (x * mod22Identity) % 22 === x for every letter index 0..21", () => {
      const result = verifyEmetModularChecksum();

      for (let x = 0; x < 22; x++) {
        const product = (x * result.mod22Identity) % 22;
        expect(product).toBe(x);
      }
    });

    it("should verify all 22 individual Semitic consonants preserve their index under Emet MAC", () => {
      const result = verifyEmetModularChecksum();

      for (const entry of canonicalAlphabet) {
        const macProduct = (entry.index * result.gematria) % 22;
        expect(macProduct).toBe(entry.index);
      }
    });

    it("should preserve full modular vectors under element-wise multiplication by 441 mod 22", () => {
      const result = verifyEmetModularChecksum();
      const testVector = [4, 21, 15, 4, 16, 14, 1, 3, 18, 18, 16, 16, 6, 2, 12, 10];

      const macVector = testVector.map((val) => (val * result.gematria) % 22);
      expect(macVector).toEqual(testVector);
    });

    it("should prove 441 acts as a lossless bijection / identity automorphism in Z_22", () => {
      const result = verifyEmetModularChecksum();
      const domain = Array.from({ length: 22 }, (_, i) => i);
      const codomain = domain.map((x) => (x * result.gematria) % 22);

      // Identity map: codomain equals domain
      expect(codomain).toEqual(domain);

      // Set of distinct outputs is all 22 elements
      const uniqueElements = new Set(codomain);
      expect(uniqueElements.size).toBe(22);
    });

    it("should verify modular inverse property: 441 * 441 = 1 mod 22 (self-inverse involution)", () => {
      const result = verifyEmetModularChecksum();
      const selfInverse = (result.gematria * result.gematria) % 22;
      expect(selfInverse).toBe(1);
    });
  });

  // =========================================================================
  // Section 3: Sub-harmonic and Genesis Prime Links
  // =========================================================================
  describe("3. Sub-harmonic and Genesis Prime Links", () => {
    it("should assert 441 % 34 === 33 (harmonic constant M = 33)", () => {
      const result = verifyEmetModularChecksum();

      expect(result.mod34Jupiter).toBe(33);
      expect(441 % 34).toBe(33);
      // Prove quotient and remainder: 441 = 12 * 34 + 33
      const quotient = Math.floor(441 / 34);
      const remainder = 441 % 34;
      expect(quotient).toBe(12);
      expect(remainder).toBe(33);
      expect(quotient * 34 + remainder).toBe(441);
    });

    it("should assert 441 % 37 === 34 (Jupiter constant M = 34)", () => {
      const result = verifyEmetModularChecksum();

      expect(result.mod37Genesis).toBe(34);
      expect(441 % 37).toBe(34);
      // Prove quotient and remainder: 441 = 11 * 37 + 34
      const quotient = Math.floor(441 / 37);
      const remainder = 441 % 37;
      expect(quotient).toBe(11);
      expect(remainder).toBe(34);
      expect(quotient * 37 + remainder).toBe(441);
    });

    it("should verify circular harmonic cascade: 441 mod 37 = 34 -> 441 mod 34 = 33 -> 441 mod 22 = 1", () => {
      const result = verifyEmetModularChecksum();

      const step1Genesis = result.gematria % 37; // 34 (Jupiter magic constant)
      const step2Jupiter = result.gematria % step1Genesis; // 441 % 34 = 33 (Harmonic constant)
      const step3Identity = result.gematria % 22; // 1 (Multiplicative identity)

      expect(step1Genesis).toBe(34);
      expect(step2Jupiter).toBe(33);
      expect(step3Identity).toBe(1);

      expect(step1Genesis).toBe(result.mod37Genesis);
      expect(step2Jupiter).toBe(result.mod34Jupiter);
      expect(step3Identity).toBe(result.mod22Identity);
      expect(result.isCircularHarmonySatisfied).toBe(true);
    });

    it("should verify direct nested modulus: 441 % (441 % 37) === 33", () => {
      const emet = EMET_STANDARD_GEMATRIA;
      const nestedMod = emet % (emet % 37);
      expect(nestedMod).toBe(33);
    });

    it("should assert physical correspondence to Cardan Stencil 0° rotation Jupiter sum (33)", () => {
      // In Cardan stencil rotation 0° on canonical Jupiter square J:
      // Selected cells for Emet: (2,1)=11 (Alef), (0,2)=15 (Tav), (1,1)=7 (Mem)
      // Jupiter sum = 11 + 15 + 7 = 33.
      const alefJupiter = 11;
      const tavJupiter = 15;
      const memJupiter = 7;
      const stencilJupiterSum = alefJupiter + tavJupiter + memJupiter;

      expect(stencilJupiterSum).toBe(33);
      const result = verifyEmetModularChecksum();
      expect(result.mod34Jupiter).toBe(stencilJupiterSum);
    });

    it("should assert physical correspondence to Cardan outer apex cell sum (34)", () => {
      // Outer apex cells of Cardan stencil: (0,2)=15, (2,3)=8, (3,1)=2, (1,0)=9
      // Apex sum = 15 + 8 + 2 + 9 = 34 (exact Jupiter magic constant M = 34)
      const apexSum = 15 + 8 + 2 + 9;

      expect(apexSum).toBe(34);
      const result = verifyEmetModularChecksum();
      expect(result.mod37Genesis).toBe(apexSum);
    });
  });

  // =========================================================================
  // Section 4: Deactivated Met Test (gematria = 440)
  // =========================================================================
  describe("4. Deactivated Met Test (gematria = 440)", () => {
    // Folklore: אֱמֶת (Truth = 441) minus א (Alef = 1) leaves מֵת (Met / Death = 440)
    const metGematria = 440;

    it("should assert mod22Identity === 0 for deactivated Met (440 % 22 === 0)", () => {
      const result = verifyEmetModularChecksum({ gematria: metGematria });

      expect(result.gematria).toBe(440);
      expect(result.mod22Identity).toBe(0);
      expect(440 % 22).toBe(0);
    });

    it("should assert isCircularHarmonySatisfied === false for deactivated Met", () => {
      const result = verifyEmetModularChecksum({ gematria: metGematria });

      expect(result.isCircularHarmonySatisfied).toBe(false);
    });

    it("should verify mod34Jupiter === 32 and mod37Genesis === 33 for Met (440)", () => {
      const result = verifyEmetModularChecksum({ gematria: metGematria });

      expect(result.mod34Jupiter).toBe(32); // 440 % 34 = 32 !== 33
      expect(result.mod37Genesis).toBe(33); // 440 % 37 = 33 !== 34
      expect(result.mod34Jupiter).not.toBe(33);
      expect(result.mod37Genesis).not.toBe(34);
    });

    it("should demonstrate multiplicative annihilation: (x * 440) % 22 === 0 for all x in 0..21", () => {
      const result = verifyEmetModularChecksum({ gematria: metGematria });

      for (let x = 0; x < 22; x++) {
        const annihilated = (x * result.gematria) % 22;
        expect(annihilated).toBe(0);
      }
    });

    it("should verify rootSquare is non-integer Math.sqrt(440) for deactivated Met", () => {
      const result = verifyEmetModularChecksum({ gematria: metGematria });

      expect(result.rootSquare).toBeCloseTo(Math.sqrt(440), 10);
      expect(Number.isInteger(result.rootSquare)).toBe(false);
      expect(result.rootSquare).not.toBe(21);
    });

    it("should assert Golem deactivation Jupiter energy drop: 33 (Emet) - 11 (Alef) = 22 (Met)", () => {
      // In the Keystone grid, Alef is at (2, 1) where J[2][1] = 11.
      // Emet Jupiter sum = 33.
      // Erasing Alef drops the Jupiter sum to 33 - 11 = 22.
      // 22 is the exact Semitic alphabet boundary and modulus!
      const emetSum = 33;
      const alefVal = 11;
      const metSum = emetSum - alefVal;

      expect(metSum).toBe(22);
      expect(metSum % 22).toBe(0);
    });
  });

  // =========================================================================
  // Section 5: Custom & Edge Gematria Values
  // =========================================================================
  describe("5. Custom & Edge Gematria Values", () => {
    it("should correctly evaluate gematria = 0", () => {
      const result = verifyEmetModularChecksum({ gematria: 0 });

      expect(result.gematria).toBe(0);
      expect(result.rootSquare).toBe(0);
      expect(result.mod22Identity).toBe(0);
      expect(result.mod34Jupiter).toBe(0);
      expect(result.mod37Genesis).toBe(0);
      expect(result.isCircularHarmonySatisfied).toBe(false);
    });

    it("should correctly evaluate gematria = 1 (Alef)", () => {
      const result = verifyEmetModularChecksum({ gematria: 1 });

      expect(result.gematria).toBe(1);
      expect(result.rootSquare).toBe(1);
      expect(result.mod22Identity).toBe(1);
      expect(result.mod34Jupiter).toBe(1);
      expect(result.mod37Genesis).toBe(1);
      expect(result.isCircularHarmonySatisfied).toBe(false); // 1 !== 34, 1 !== 33
    });

    it("should correctly evaluate other multiples of 22 (mod22Identity === 0)", () => {
      const multiplesOf22 = [22, 44, 88, 220, 440, 880];

      for (const val of multiplesOf22) {
        const res = verifyEmetModularChecksum({ gematria: val });
        expect(res.mod22Identity).toBe(0);
        expect(res.isCircularHarmonySatisfied).toBe(false);
      }
    });

    it("should satisfy circular harmony for higher Chinese Remainder Theorem harmonic solutions", () => {
      // Smallest positive solution > 441 satisfying:
      // x ≡ 34 (mod 37), x ≡ 33 (mod 34), x ≡ 1 (mod 22)
      // Period is lcm(37, 34, 22) = 37 * 17 * 11 * 2 = 13,838
      // Next solution: 441 + 13838 = 14,279
      const nextHarmonic = 441 + 13838; // 14279
      expect(nextHarmonic % 37).toBe(34);
      expect(nextHarmonic % 34).toBe(33);
      expect(nextHarmonic % 22).toBe(1);

      const result = verifyEmetModularChecksum({ gematria: nextHarmonic });
      expect(result.gematria).toBe(14279);
      expect(result.mod37Genesis).toBe(34);
      expect(result.mod34Jupiter).toBe(33);
      expect(result.mod22Identity).toBe(1);
      expect(result.isCircularHarmonySatisfied).toBe(true);
      expect(result.rootSquare).toBeCloseTo(Math.sqrt(14279), 10);
    });

    it("should evaluate arbitrary biblical numbers as non-circular-harmonic", () => {
      const biblicalNumbers = [
        37,   // Genesis prime
        73,   // Wisdom / Chokmah
        2701, // Genesis 1:1 total gematria (73 * 37)
        3916, // Revelation Line 2 invariant grand total sum
        620,  // Keter (Crown)
        619,  // Liturgical deactivated prime crown
      ];

      for (const num of biblicalNumbers) {
        const res = verifyEmetModularChecksum({ gematria: num });
        expect(res.isCircularHarmonySatisfied).toBe(false);
      }
    });
  });

  // =========================================================================
  // Section 6: Error Handling & Input Validation
  // =========================================================================
  describe("6. Error Handling & Input Validation", () => {
    describe("negative numbers", () => {
      it("should throw error for negative integer -1", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: -1 });
        }).toThrow(/non-negative|integer|negative/i);
      });

      it("should throw error for negative integer -441", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: -441 });
        }).toThrow(/non-negative|integer|negative/i);
      });

      it("should throw error for negative float -0.5", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: -0.5 });
        }).toThrow(/non-negative|integer|negative/i);
      });
    });

    describe("non-integer numbers", () => {
      it("should throw error for floating point number 441.5", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: 441.5 });
        }).toThrow(/integer/i);
      });

      it("should throw error for floating point number 3.14159", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: 3.14159 });
        }).toThrow(/integer/i);
      });

      it("should throw error for floating point number 21.0001", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: 21.0001 });
        }).toThrow(/integer/i);
      });

      it("should throw error for NaN", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: NaN });
        }).toThrow(/integer|finite|valid/i);
      });

      it("should throw error for Infinity", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: Infinity });
        }).toThrow(/integer|finite|valid/i);
      });

      it("should throw error for -Infinity", () => {
        expect(() => {
          verifyEmetModularChecksum({ gematria: -Infinity });
        }).toThrow(/integer|finite|valid/i);
      });
    });

    describe("non-number types", () => {
      it("should throw error for string gematria", () => {
        expect(() => {
          verifyEmetModularChecksum({
            gematria: "441" as unknown as number,
          });
        }).toThrow(/number|integer/i);
      });

      it("should throw error for null gematria", () => {
        expect(() => {
          verifyEmetModularChecksum({
            gematria: null as unknown as number,
          });
        }).toThrow(/number|integer/i);
      });

      it("should throw error for boolean gematria", () => {
        expect(() => {
          verifyEmetModularChecksum({
            gematria: true as unknown as number,
          });
        }).toThrow(/number|integer/i);
      });

      it("should throw error for object gematria", () => {
        expect(() => {
          verifyEmetModularChecksum({
            gematria: { value: 441 } as unknown as number,
          });
        }).toThrow(/number|integer/i);
      });

      it("should throw error for array gematria", () => {
        expect(() => {
          verifyEmetModularChecksum({
            gematria: [441] as unknown as number,
          });
        }).toThrow(/number|integer/i);
      });
    });
  });

  // =========================================================================
  // Section 7: Immutability & Referential Integrity
  // =========================================================================
  describe("7. Immutability & Referential Integrity", () => {
    it("should return deeply frozen result (Object.isFrozen === true)", () => {
      const result = verifyEmetModularChecksum();
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should return frozen result for custom gematria (440)", () => {
      const result = verifyEmetModularChecksum({ gematria: 440 });
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should prevent modification of result properties in strict mode", () => {
      const result = verifyEmetModularChecksum();

      expect(() => {
        (result as unknown as Record<string, unknown>).gematria = 999;
      }).toThrow();

      expect(() => {
        (result as unknown as Record<string, unknown>).mod22Identity = 0;
      }).toThrow();

      expect(() => {
        (result as unknown as Record<string, unknown>).isCircularHarmonySatisfied = false;
      }).toThrow();

      expect(result.gematria).toBe(441);
      expect(result.mod22Identity).toBe(1);
      expect(result.isCircularHarmonySatisfied).toBe(true);
    });

    it("should prevent addition of new properties to result", () => {
      const result = verifyEmetModularChecksum();

      expect(() => {
        (result as unknown as Record<string, unknown>).newProp = "illegal";
      }).toThrow();
    });

    it("should prevent deletion of properties from result", () => {
      const result = verifyEmetModularChecksum();

      expect(() => {
        delete (result as unknown as Record<string, unknown>).gematria;
      }).toThrow();
    });

    it("should return consistent values on consecutive calls", () => {
      const run1 = verifyEmetModularChecksum();
      const run2 = verifyEmetModularChecksum();

      expect(run1).toEqual(run2);
    });
  });
});
