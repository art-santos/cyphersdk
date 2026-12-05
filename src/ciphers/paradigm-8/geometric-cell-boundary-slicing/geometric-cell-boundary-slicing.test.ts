import { describe, it, expect } from "bun:test";
import { GeometricCellBoundarySlicing } from "./geometric-cell-boundary-slicing.ts";
import {
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  GeometricBoundaryConfig,
  PigpenGlyphRecord,
} from "./geometric-cell-boundary-slicing.types.ts";

describe("TB-81: GeometricCellBoundarySlicing (Pigpen Cipher)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Construction & Configuration Validation
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Construction & Configuration Validation", () => {
    it("should instantiate with default configuration (alphabetSize=22, canonical Pigpen grid)", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(cipher.alphabetSize).toBe(22);
      expect(cipher.alphabetMapping.length).toBe(22);
      expect(cipher.config).toEqual({ alphabetSize: 22 });
    });

    it("should instantiate with custom alphabetSize (26 for Latin)", () => {
      const cipher = new GeometricCellBoundarySlicing({ alphabetSize: 26 });
      expect(cipher.alphabetSize).toBe(26);
      expect(cipher.alphabetMapping.length).toBe(26);
      expect(cipher.config.alphabetSize).toBe(26);
    });

    it("should instantiate via positional constructor parameters with custom mapping", () => {
      const customMapping: PigpenGlyphRecord[] = [
        {
          top: false,
          bottom: true,
          left: false,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
        {
          top: false,
          bottom: true,
          left: true,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
      ];
      const cipher = new GeometricCellBoundarySlicing(customMapping);
      expect(cipher.alphabetSize).toBe(2);
      expect(cipher.alphabetMapping.length).toBe(2);
    });

    it("should create instances using static factory method .create()", () => {
      const cipher = GeometricCellBoundarySlicing.create({ alphabetSize: 22 });
      expect(cipher).toBeInstanceOf(GeometricCellBoundarySlicing);
      expect(cipher.alphabetSize).toBe(22);
    });

    it("should throw InvalidModulusError when alphabetSize is less than 2", () => {
      expect(() => new GeometricCellBoundarySlicing({ alphabetSize: 1 })).toThrow(
        InvalidModulusError
      );
      expect(() => new GeometricCellBoundarySlicing({ alphabetSize: 0 })).toThrow(
        InvalidModulusError
      );
      expect(() => new GeometricCellBoundarySlicing({ alphabetSize: -4 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when alphabetSize exceeds 26 (Pigpen maximum)", () => {
      expect(() => new GeometricCellBoundarySlicing({ alphabetSize: 27 })).toThrow(
        InvalidModulusError
      );
      expect(() => new GeometricCellBoundarySlicing({ alphabetSize: 100 })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw InvalidModulusError when alphabetSize is non-integer or non-finite", () => {
      expect(
        () => new GeometricCellBoundarySlicing({ alphabetSize: 22.5 })
      ).toThrow(InvalidModulusError);
      expect(
        () => new GeometricCellBoundarySlicing({ alphabetSize: NaN })
      ).toThrow(InvalidModulusError);
      expect(
        () => new GeometricCellBoundarySlicing({ alphabetSize: Infinity })
      ).toThrow(InvalidModulusError);
    });

    it("should throw VectorDimensionMismatchError when passed an invalid config array", () => {
      const invalid = [1, 2, 3] as unknown as GeometricBoundaryConfig;
      expect(() => new GeometricCellBoundarySlicing(invalid)).toThrow(
        VectorDimensionMismatchError
      );
    });

    it("should throw InvalidModulusError when custom alphabetMapping length is < 2 or > 26", () => {
      const single: PigpenGlyphRecord[] = [
        {
          top: false,
          bottom: true,
          left: false,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
      ];
      expect(() => new GeometricCellBoundarySlicing({ alphabetMapping: single })).toThrow(
        InvalidModulusError
      );
    });

    it("should throw ConstraintUnsatisfiableError when custom alphabetMapping has duplicate glyphs", () => {
      const duplicate: PigpenGlyphRecord[] = [
        {
          top: false,
          bottom: true,
          left: false,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
        {
          top: false,
          bottom: true,
          left: false,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
      ];
      expect(
        () => new GeometricCellBoundarySlicing({ alphabetMapping: duplicate })
      ).toThrow(ConstraintUnsatisfiableError);
    });

    it("should throw ConstraintUnsatisfiableError when custom alphabetMapping contains malformed glyph", () => {
      const malformed = [
        {
          top: "yes" as unknown as boolean,
          bottom: true,
          left: false,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
        {
          top: false,
          bottom: true,
          left: true,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
      ];
      expect(
        () =>
          new GeometricCellBoundarySlicing({
            alphabetMapping: malformed as unknown as readonly PigpenGlyphRecord[],
          })
      ).toThrow(ConstraintUnsatisfiableError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Roundtrip Reversibility (Algebraic Identity)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Roundtrip Reversibility (Algebraic Identity)", () => {
    it("should satisfy decrypt(encrypt(P)) === P for representative Hebrew plaintext vector", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const plaintext = [1, 13, 20, 12, 11, 4];
      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy decrypt(encrypt(P)) === P across the entire Hebrew alphabet [0..21]", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const fullAlphabet = Array.from({ length: 22 }, (_, i) => i);
      const ciphertext = cipher.encrypt(fullAlphabet);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(fullAlphabet);
    });

    it("should preserve repeated elements and word structure across roundtrips", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const vectorWithRepeats = [0, 0, 7, 7, 18, 18, 21, 21];
      const ciphertext = cipher.encrypt(vectorWithRepeats);
      const decrypted = cipher.decrypt(ciphertext);
      expect(decrypted).toEqual(vectorWithRepeats);
    });

    it("should satisfy roundtrip reversibility with custom scrambled alphabetMapping", () => {
      const defaultCipher = new GeometricCellBoundarySlicing();
      // Reverse the default canonical mapping to create a non-trivial permutation
      const reversedMapping = [...defaultCipher.alphabetMapping].reverse();
      const customCipher = new GeometricCellBoundarySlicing({
        alphabetMapping: reversedMapping,
      });

      const plaintext = [0, 5, 10, 15, 20];
      const ciphertext = customCipher.encrypt(plaintext);
      // In reversed mapping, character 0 maps to canonical cell 21, etc.
      expect(ciphertext).toEqual([21, 16, 11, 6, 1]);
      const decrypted = customCipher.decrypt(ciphertext);
      expect(decrypted).toEqual(plaintext);
    });

    it("should satisfy roundtrip identity through encryptDetailed and decryptDetailed", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const plaintext = [2, 4, 6, 8, 10];
      const encResult = cipher.encryptDetailed(plaintext);
      const decResult = cipher.decryptDetailed(encResult.ciphertext);
      expect(decResult.plaintext).toEqual(plaintext);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Modulo Ring Z/22Z Boundary Invariants
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Modulo Ring Z/22Z Boundary Invariants", () => {
    it("should ensure all encrypted elements are in the valid ring range [0..21]", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const plaintext = [0, 5, 10, 15, 21];
      const ciphertext = cipher.encrypt(plaintext);
      for (const val of ciphertext) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should safely normalize negative integers into positive residues via safeMod", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const encrypted = cipher.encrypt([-1, -22, -23]);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toEqual([21, 0, 21]);
    });

    it("should normalize values exceeding alphabetSize into positive residues via safeMod", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const encrypted = cipher.encrypt([22, 23, 44]);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toEqual([0, 1, 0]);
    });

    it("should throw UnmappedNumberError when encrypting non-integer or non-finite numbers", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(() => cipher.encrypt([1.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([NaN])).toThrow(UnmappedNumberError);
      expect(() => cipher.encrypt([Infinity])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting numbers out of range [0..21]", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(() => cipher.decrypt([-1])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([22])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([100])).toThrow(UnmappedNumberError);
    });

    it("should throw UnmappedNumberError when decrypting non-integer or non-finite numbers", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(() => cipher.decrypt([2.5])).toThrow(UnmappedNumberError);
      expect(() => cipher.decrypt([NaN])).toThrow(UnmappedNumberError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Deep Immutability & Defensive Copying
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Deep Immutability & Defensive Copying", () => {
    it("should freeze output vectors and not mutate input vectors", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const input = [1, 2, 3];
      const ciphertext = cipher.encrypt(input);

      expect(Object.isFrozen(ciphertext)).toBe(true);
      input[0] = 99;
      expect(ciphertext[0]).toBe(1);

      const decrypted = cipher.decrypt(ciphertext);
      expect(Object.isFrozen(decrypted)).toBe(true);
    });

    it("should freeze internal config and alphabetMapping deeply", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(Object.isFrozen(cipher.config)).toBe(true);
      expect(Object.isFrozen(cipher.alphabetMapping)).toBe(true);
      for (const glyph of cipher.alphabetMapping) {
        expect(Object.isFrozen(glyph)).toBe(true);
      }
    });

    it("should defend against external mutations to passed custom alphabetMapping", () => {
      const mapping: PigpenGlyphRecord[] = [
        {
          top: false,
          bottom: true,
          left: false,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
        {
          top: false,
          bottom: true,
          left: true,
          right: true,
          hasDot: false,
          isDiagonal: false,
        },
      ];
      const cipher = new GeometricCellBoundarySlicing({ alphabetMapping: mapping });
      mapping.push({
        top: true,
        bottom: true,
        left: true,
        right: true,
        hasDot: false,
        isDiagonal: false,
      });
      expect(cipher.alphabetMapping.length).toBe(2);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Empty Vector & Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Empty Vector & Edge Cases", () => {
    it("should handle empty array in encrypt returning empty frozen array", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const result = cipher.encrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should handle empty array in decrypt returning empty frozen array", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const result = cipher.decrypt([]);
      expect(result).toEqual([]);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should encrypt and decrypt a single-character vector correctly", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const single = [5];
      const enc = cipher.encrypt(single);
      expect(enc.length).toBe(1);
      expect(cipher.decrypt(enc)).toEqual(single);
    });

    it("should throw VectorDimensionMismatchError when encrypt or decrypt is passed a non-array", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(() =>
        cipher.encrypt("hello" as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
      expect(() =>
        cipher.decrypt(123 as unknown as readonly number[])
      ).toThrow(VectorDimensionMismatchError);
    });

    it("should handle empty array in encodeGlyphs and decodeGlyphs", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(cipher.encodeGlyphs([])).toEqual([]);
      expect(cipher.decodeGlyphs([])).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Mathematical Contract Verification
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Mathematical Contract Verification", () => {
    it("should verify bijective correspondence p <-> { top, bottom, left, right, hasDot, isDiagonal }", () => {
      const cipher = new GeometricCellBoundarySlicing();
      for (let p = 0; p < cipher.alphabetSize; p++) {
        const glyph = cipher.encodeGlyph(p);
        const recoveredChar = cipher.decodeGlyph(glyph);
        expect(recoveredChar).toBe(p);
      }
    });

    it("should partition first 9 characters (0..8) into square 3x3 plain grid", () => {
      const cipher = new GeometricCellBoundarySlicing();
      for (let p = 0; p < 9; p++) {
        const glyph = cipher.encodeGlyph(p);
        expect(glyph.hasDot).toBe(false);
        expect(glyph.isDiagonal).toBe(false);
      }

      // Check specific canonical cell walls:
      // Cell 0 (top-left): bottom and right walls
      expect(cipher.encodeGlyph(0)).toEqual({
        top: false,
        bottom: true,
        left: false,
        right: true,
        hasDot: false,
        isDiagonal: false,
      });

      // Cell 4 (center): all 4 walls
      expect(cipher.encodeGlyph(4)).toEqual({
        top: true,
        bottom: true,
        left: true,
        right: true,
        hasDot: false,
        isDiagonal: false,
      });

      // Cell 8 (bottom-right): top and left walls
      expect(cipher.encodeGlyph(8)).toEqual({
        top: true,
        bottom: false,
        left: true,
        right: false,
        hasDot: false,
        isDiagonal: false,
      });
    });

    it("should partition second 9 characters (9..17) into square 3x3 dotted grid", () => {
      const cipher = new GeometricCellBoundarySlicing();
      for (let p = 9; p < 18; p++) {
        const glyph = cipher.encodeGlyph(p);
        const plainGlyph = cipher.encodeGlyph(p - 9);
        expect(glyph.hasDot).toBe(true);
        expect(glyph.isDiagonal).toBe(false);
        expect(glyph.top).toBe(plainGlyph.top);
        expect(glyph.bottom).toBe(plainGlyph.bottom);
        expect(glyph.left).toBe(plainGlyph.left);
        expect(glyph.right).toBe(plainGlyph.right);
      }
    });

    it("should partition characters 18..21 into X-grid plain chambers", () => {
      const cipher = new GeometricCellBoundarySlicing();
      for (let p = 18; p < 22; p++) {
        const glyph = cipher.encodeGlyph(p);
        expect(glyph.hasDot).toBe(false);
        expect(glyph.isDiagonal).toBe(true);
      }

      // Top chamber: top=true
      expect(cipher.encodeGlyph(18).top).toBe(true);
      // Right chamber: right=true
      expect(cipher.encodeGlyph(19).right).toBe(true);
      // Bottom chamber: bottom=true
      expect(cipher.encodeGlyph(20).bottom).toBe(true);
      // Left chamber: left=true
      expect(cipher.encodeGlyph(21).left).toBe(true);
    });

    it("should partition characters 22..25 into X-grid dotted chambers when alphabetSize=26", () => {
      const cipher = new GeometricCellBoundarySlicing({ alphabetSize: 26 });
      for (let p = 22; p < 26; p++) {
        const glyph = cipher.encodeGlyph(p);
        const plainX = cipher.encodeGlyph(p - 4);
        expect(glyph.hasDot).toBe(true);
        expect(glyph.isDiagonal).toBe(true);
        expect(glyph.top).toBe(plainX.top);
        expect(glyph.bottom).toBe(plainX.bottom);
        expect(glyph.left).toBe(plainX.left);
        expect(glyph.right).toBe(plainX.right);
      }
    });

    it("should convert glyphs to bitmasks and bitmasks back to glyphs", () => {
      const cipher = new GeometricCellBoundarySlicing();
      for (let p = 0; p < cipher.alphabetSize; p++) {
        const glyph = cipher.encodeGlyph(p);
        const mask = cipher.glyphToBitmask(glyph);
        expect(mask).toBeGreaterThanOrEqual(0);
        expect(mask).toBeLessThan(64);
        const unpacked = cipher.bitmaskToGlyph(mask);
        expect(unpacked).toEqual(glyph);
      }
    });

    it("should export cell wall vectors for Two.js rendering", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const cell0 = cipher.exportCellWallVectors(0, 40);
      expect(cell0.lines.length).toBe(2); // bottom and right
      expect(cell0.dot).toBeNull();

      const cell9 = cipher.exportCellWallVectors(9, 40);
      expect(cell9.lines.length).toBe(2);
      expect(cell9.dot).not.toBeNull();
      expect(cell9.dot![0]).toBe(20); // cx
      expect(cell9.dot![1]).toBe(20); // cy

      const cell18 = cipher.exportCellWallVectors(18, 40);
      expect(cell18.lines.length).toBe(2); // V-shape two diagonal segments
      expect(cell18.dot).toBeNull();
    });

    it("should generate Two.js SVG string containing svg, line, and circle elements", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const svg = cipher.toTwoJsSvg([0, 9, 18]);
      expect(svg).toContain("<svg");
      expect(svg).toContain("</svg>");
      expect(svg).toContain("<line");
      expect(svg).toContain("<circle");
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Fluent Chaining & Iterable Ergonomics
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Fluent Chaining & Iterable Ergonomics", () => {
    it("should support native for...of loops and spread syntax over cipher", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const glyphs: PigpenGlyphRecord[] = [];
      for (const glyph of cipher) {
        glyphs.push(glyph);
      }
      expect(glyphs.length).toBe(22);
      expect([...cipher].length).toBe(22);
    });

    it("should support .at(index) lookups with positive, negative, and out-of-bounds indices", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const first = cipher.at(0);
      const last = cipher.at(-1);
      const secondToLast = cipher.at(-2);

      expect(first).toEqual(cipher.encodeGlyph(0));
      expect(last).toEqual(cipher.encodeGlyph(21));
      expect(secondToLast).toEqual(cipher.encodeGlyph(20));

      expect(cipher.at(22)).toBeUndefined();
      expect(cipher.at(-23)).toBeUndefined();
    });

    it("should support fluent transform and chaining on ciphertext", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const plaintext = [1, 2, 3];
      const transformed = cipher
        .transform(plaintext)
        .map((v: number) => ((v % 22) + 22) % 22);
      expect(transformed).toEqual([1, 2, 3]);

      // Ciphertext iterable ergonomics
      const ct = cipher.encrypt(plaintext);
      const collected: number[] = [];
      for (const val of ct) {
        collected.push(val);
      }
      expect(collected).toEqual([1, 2, 3]);
      expect(ct.at(0)).toBe(1);
      expect(ct.at(-1)).toBe(3);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: Inspection & DevEx Diagnostics
  // ---------------------------------------------------------------------------
  describe("Scenario 8: Inspection & DevEx Diagnostics", () => {
    it("should return clean diagnostic summary via toString()", () => {
      const cipher = new GeometricCellBoundarySlicing();
      expect(cipher.toString()).toBe("GeometricCellBoundarySlicing(alphabetSize=22)");
    });

    it("should output valid serialized state record via toJSON()", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const json = cipher.toJSON();
      expect(json.alphabetSize).toBe(22);
      expect(Array.isArray(json.alphabetMapping)).toBe(true);
      expect((json.alphabetMapping as unknown[]).length).toBe(22);
    });

    it("should generate diagnostic ASCII debug table without vector", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const table = cipher.toDebugTable();
      expect(table).toContain("=== GeometricCellBoundarySlicing Table (m=22) ===");
      expect(table).toContain("Idx | Top | Btm | Lft | Rgt | Dot | Diag");
      expect(table).toContain("  0 |");
      expect(table).toContain(" 21 |");
    });

    it("should generate diagnostic ASCII debug table with vector mapping", () => {
      const cipher = new GeometricCellBoundarySlicing();
      const table = cipher.toDebugTable([1, 13, 20]);
      expect(table).toContain("=== Plaintext Vector Mapping ===");
      expect(table).toContain("Pos | Char | Encoded Cell");
      expect(table).toContain("  0 |    1 |");
      expect(table).toContain("  1 |   13 |");
      expect(table).toContain("  2 |   20 |");
    });
  });
});
