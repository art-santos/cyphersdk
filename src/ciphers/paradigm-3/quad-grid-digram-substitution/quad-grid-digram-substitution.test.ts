import { describe, it, expect } from "bun:test";
import {
  FourSquareCipher,
  quadGridDigramSubstitution,
  decryptQuadGridDigramSubstitution,
} from "./quad-grid-digram-substitution.ts";
import {
  InvalidGridError,
  InvalidGridDimensionsError,
} from "./quad-grid-digram-substitution.types.ts";
import type {
  GridMatrix,
  FourSquareGrids,
  FourSquareRowQuad,
} from "./quad-grid-digram-substitution.types.ts";

describe("TB-42: Quad Grid Digram Substitution Quad (Four-Square)", () => {
  // Standard 5x5 alphabet without 'J'
  const standardAlphabetGrid: GridMatrix = [
    ["A", "B", "C", "D", "E"],
    ["F", "G", "H", "I", "K"],
    ["L", "M", "N", "O", "P"],
    ["Q", "R", "S", "T", "U"],
    ["V", "W", "X", "Y", "Z"],
  ];

  // Keyed 5x5 grid from "SECRETKEY"
  const secretKeyGrid: GridMatrix = [
    ["S", "E", "C", "R", "T"],
    ["K", "Y", "A", "B", "D"],
    ["F", "G", "H", "I", "L"],
    ["M", "N", "O", "P", "Q"],
    ["U", "V", "W", "X", "Z"],
  ];

  // Keyed 5x5 grid from "ANOTHERKEY"
  const anotherKeyGrid: GridMatrix = [
    ["A", "N", "O", "T", "H"],
    ["E", "R", "K", "Y", "B"],
    ["C", "D", "F", "G", "I"],
    ["L", "M", "P", "Q", "S"],
    ["U", "V", "W", "X", "Z"],
  ];

  const canonicalGrids: FourSquareGrids = {
    topLeft: standardAlphabetGrid,
    topRight: secretKeyGrid,
    bottomLeft: anotherKeyGrid,
    bottomRight: standardAlphabetGrid,
  };

  describe("Scenario 1: Dual Keyword Grid Generation", () => {
    it("should construct four 5x5 grids with standard alphabets in TL/BR and keyed alphabets in TR/BL", () => {
      const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");

      expect(cipher.grids.topLeft.length).toBe(5);
      expect(cipher.grids.topRight.length).toBe(5);
      expect(cipher.grids.bottomLeft.length).toBe(5);
      expect(cipher.grids.bottomRight.length).toBe(5);

      // TopLeft and BottomRight should match standard alphabet
      expect(cipher.grids.topLeft[0]).toEqual(["A", "B", "C", "D", "E"]);
      expect(cipher.grids.bottomRight[0]).toEqual(["A", "B", "C", "D", "E"]);

      // TopRight should be keyed by SECRETKEY
      expect(cipher.grids.topRight[0]).toEqual(["S", "E", "C", "R", "T"]);
      // BottomLeft should be keyed by ANOTHERKEY
      expect(cipher.grids.bottomLeft[0]).toEqual(["A", "N", "O", "T", "H"]);

      expect(cipher.rows).toBe(5);
      expect(cipher.cols).toBe(5);
      expect(cipher.padChar).toBe("X");
    });

    it("should deduplicate letters in keys and substitute omitted character J with I", () => {
      const cipher = FourSquareCipher.fromKeywords("JUDGE", "JUNGLE");

      // J -> I in both keyed grids
      expect(cipher.grids.topRight[0]?.includes("I")).toBe(true);
      expect(cipher.grids.topRight.flat().includes("J")).toBe(false);
      expect(cipher.grids.bottomLeft.flat().includes("J")).toBe(false);
      expect(cipher.grids.topLeft.flat().includes("J")).toBe(false);
      expect(cipher.grids.bottomRight.flat().includes("J")).toBe(false);

      expect(cipher.grids.topRight.flat().length).toBe(25);
      expect(cipher.grids.bottomLeft.flat().length).toBe(25);
    });
  });

  describe("Scenario 2: Coordinate Intersection Substitution", () => {
    it("should map digram coordinates to intersection cells across TopRight and BottomLeft", () => {
      const cipher = new FourSquareCipher(canonicalGrids);

      // "HE":
      // 'H' in TopLeft is at (1, 2)
      // 'E' in BottomRight is at (0, 4)
      // c1 = TopRight[1][4] = 'D'
      // c2 = BottomLeft[0][2] = 'O'
      // Expected ciphertext: "DO"
      expect(cipher.encrypt("HE")).toBe("DO");
      expect(cipher.decrypt("DO")).toBe("HE");
    });

    it("should encrypt and decrypt a known digram sequence correctly", () => {
      const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");
      const encrypted = cipher.encrypt("HELP");
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toBe("HELP");
    });
  });

  describe("Scenario 3: Absence of Degenerate Cases", () => {
    it("should cleanly encrypt digrams sharing the same row without collision rules or fallback shifts", () => {
      const cipher = new FourSquareCipher(canonicalGrids);

      // In TopLeft and BottomRight:
      // 'A' is at (0, 0), 'B' is at (0, 1) -> same row (0 == 0)
      // c1 = TopRight[0][1] = 'E'
      // c2 = BottomLeft[0][0] = 'A'
      // Expected: "EA"
      expect(cipher.encrypt("AB")).toBe("EA");
      expect(cipher.decrypt("EA")).toBe("AB");

      // 'C' is at (0, 2), 'D' is at (0, 3) -> same row (0 == 0)
      // c1 = TopRight[0][3] = 'R'
      // c2 = BottomLeft[0][2] = 'O'
      expect(cipher.encrypt("CD")).toBe("RO");
      expect(cipher.decrypt("RO")).toBe("CD");
    });

    it("should cleanly encrypt digrams sharing the same column without collision rules or fallback shifts", () => {
      const cipher = new FourSquareCipher(canonicalGrids);

      // In TopLeft and BottomRight:
      // 'A' is at (0, 0), 'F' is at (1, 0) -> same column (0 == 0)
      // c1 = TopRight[0][0] = 'S'
      // c2 = BottomLeft[1][0] = 'E'
      expect(cipher.encrypt("AF")).toBe("SE");
      expect(cipher.decrypt("SE")).toBe("AF");

      // 'B' is at (0, 1), 'G' is at (1, 1) -> same column (1 == 1)
      // c1 = TopRight[0][1] = 'E'
      // c2 = BottomLeft[1][1] = 'R'
      expect(cipher.encrypt("BG")).toBe("ER");
      expect(cipher.decrypt("ER")).toBe("BG");
    });
  });

  describe("Scenario 4: Double Letter Handling", () => {
    it("should encrypt adjacent duplicate letters directly without inserting pad characters", () => {
      const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY");

      // "LL": 'L' in TopLeft is at (2, 0); 'L' in BottomRight is at (2, 0).
      // c1 = TopRight[2][0] = 'F'
      // c2 = BottomLeft[2][0] = 'C'
      // Result: "FC"
      expect(cipher.encrypt("LL")).toBe("FC");
      expect(cipher.decrypt("FC")).toBe("LL");

      // Full words with repeated letters: "BALLOON", "HELLO", "COMMITTEE"
      const encryptedHello = cipher.encrypt("HELLO"); // odd length -> padded with 'X'
      expect(cipher.decrypt(encryptedHello)).toBe("HELLOX");

      const encryptedBalloon = cipher.encrypt("BALLOON"); // odd length -> padded with 'X'
      expect(cipher.decrypt(encryptedBalloon)).toBe("BALLOONX");
    });
  });

  describe("Scenario 5: Odd-Length Plaintext Padding", () => {
    it("should pad odd-length plaintext with padChar at the trailing position", () => {
      const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY", { padChar: "X" });

      const encrypted = cipher.encrypt("HELLO");
      // "HELLO" -> 5 letters + 'X' -> "HELLOX" -> 3 digrams: [HE, LL, OX]
      expect(encrypted.length).toBe(6);
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toBe("HELLOX");
    });

    it("should allow custom pad characters", () => {
      const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY", { padChar: "Q" });

      const encrypted = cipher.encrypt("CAT");
      const decrypted = cipher.decrypt(encrypted);
      expect(decrypted).toBe("CATQ");
    });
  });

  describe("Scenario 6: Symmetrical Roundtrip Decryption", () => {
    it("should achieve 100% roundtrip fidelity across diverse plaintexts and keyword pairs", () => {
      const testCases = [
        {
          key1: "SECRETKEY",
          key2: "ANOTHERKEY",
          plaintexts: [
            "HELLOWORLD",
            "FOURSQUARECIPHER",
            "POLYGRAPHICSUBSTITUTION",
            "CRYPTOGRAPHICMATRIX",
            "ATTACKATDAWN",
          ],
        },
        {
          key1: "MONARCHY",
          key2: "DIPLOMACY",
          plaintexts: [
            "EXPERIMENTATION",
            "MATHEMATICALINVARIANTS",
            "COVENANTTYPOLOGY",
            "SEMITICDIRECTION",
          ],
        },
        {
          key1: "ZALGO",
          key2: "VOYNICH",
          plaintexts: [
            "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOG",
            "HOMOPHONICANDPOLYGRAPHIC",
            "STEPTHIRTYTHREE",
          ],
        },
      ];

      for (const tc of testCases) {
        const cipher = FourSquareCipher.fromKeywords(tc.key1, tc.key2);
        for (const raw of tc.plaintexts) {
          const expected = raw
            .toUpperCase()
            .replaceAll("J", "I")
            .replace(/[^A-Z]/g, "");
          const expectedPadded =
            expected.length % 2 === 0 ? expected : expected + cipher.padChar;

          const encrypted = cipher.encrypt(raw);
          const decrypted = cipher.decrypt(encrypted);
          expect(decrypted).toBe(expectedPadded);
        }
      }
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should yield composite row quads across all 4 grids when iterated via for...of", () => {
      const cipher = new FourSquareCipher(canonicalGrids);
      const rows: FourSquareRowQuad[] = [];

      for (const quadRow of cipher) {
        rows.push(quadRow);
      }

      expect(rows.length).toBe(5);
      expect(rows[0]?.rowIndex).toBe(0);
      expect(rows[0]?.topLeft).toEqual(["A", "B", "C", "D", "E"]);
      expect(rows[0]?.topRight).toEqual(["S", "E", "C", "R", "T"]);
      expect(rows[0]?.bottomLeft).toEqual(["A", "N", "O", "T", "H"]);
      expect(rows[0]?.bottomRight).toEqual(["A", "B", "C", "D", "E"]);

      expect(rows[4]?.rowIndex).toBe(4);
      expect(rows[4]?.topLeft).toEqual(["V", "W", "X", "Y", "Z"]);
    });

    it("should unpack into an array via spread operator", () => {
      const cipher = new FourSquareCipher(canonicalGrids);
      const quads = [...cipher];

      expect(quads.length).toBe(5);
      expect(quads[1]?.rowIndex).toBe(1);
      expect(quads[1]?.topLeft).toEqual(["F", "G", "H", "I", "K"]);
      expect(quads[1]?.topRight).toEqual(["K", "Y", "A", "B", "D"]);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & 2x2 ASCII Grids", () => {
    it("should format summary string with dimensions and zero degenerate cases via toString()", () => {
      const cipher = new FourSquareCipher(canonicalGrids, { padChar: "X" });
      expect(cipher.toString()).toBe("FourSquareCipher(dims=5x5, pad='X', degenerateCases=0)");
    });

    it("should render 2x2 aligned ASCII grid visualization via renderQuad()", () => {
      const cipher = new FourSquareCipher(canonicalGrids);
      const rendered = cipher.renderQuad();

      expect(typeof rendered).toBe("string");
      expect(rendered).toContain("A");
      expect(rendered).toContain("S");
      expect(rendered).toContain("H");

      const lines = rendered.split("\n");
      // Must contain borders and rows for both upper and lower grid tiers
      expect(lines.length).toBeGreaterThanOrEqual(11);
      // Top tier should display TopLeft and TopRight on the same line
      expect(lines[1]).toContain("A");
      expect(lines[1]).toContain("S");
    });

    it("should serialize to plain JSON-compatible record via toJSON()", () => {
      const cipher = new FourSquareCipher(canonicalGrids, { padChar: "X" });
      const json = cipher.toJSON();

      expect(json.padChar).toBe("X");
      expect(json.rows).toBe(5);
      expect(json.cols).toBe(5);
      expect(json.omittedChar).toBe("J");
      expect(json.replacementChar).toBe("I");
      expect(Array.isArray(json.topLeft)).toBe(true);
      expect(Array.isArray(json.topRight)).toBe(true);
      expect(Array.isArray(json.bottomLeft)).toBe(true);
      expect(Array.isArray(json.bottomRight)).toBe(true);
    });
  });

  describe("Scenario 9: Boundary Validation & Standalone Helpers", () => {
    it("should throw InvalidGridError if any of the 4 grids is empty or ragged", () => {
      const emptyGrid: GridMatrix = [];
      expect(
        () =>
          new FourSquareCipher({
            ...canonicalGrids,
            topLeft: emptyGrid,
          })
      ).toThrow(InvalidGridError);

      const raggedGrid: GridMatrix = [
        ["A", "B"],
        ["C", "D", "E"],
      ];
      expect(
        () =>
          new FourSquareCipher({
            ...canonicalGrids,
            topRight: raggedGrid,
          })
      ).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError if any grid contains duplicate symbols", () => {
      const dupeGrid: GridMatrix = [
        ["A", "B", "C", "D", "E"],
        ["F", "G", "H", "I", "K"],
        ["L", "M", "N", "O", "P"],
        ["Q", "R", "S", "T", "U"],
        ["V", "W", "X", "Y", "A"], // 'A' duplicate
      ];
      expect(
        () =>
          new FourSquareCipher({
            ...canonicalGrids,
            bottomLeft: dupeGrid,
          })
      ).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridDimensionsError if grids have mismatched dimensions", () => {
      const smallGrid: GridMatrix = [
        ["A", "B", "C", "D"],
        ["E", "F", "G", "H"],
        ["I", "K", "L", "M"],
        ["N", "O", "P", "Q"],
      ];
      expect(
        () =>
          new FourSquareCipher({
            ...canonicalGrids,
            bottomRight: smallGrid,
          })
      ).toThrow(InvalidGridDimensionsError);
    });

    it("should provide coordinate lookups across all 4 quadrants", () => {
      const cipher = new FourSquareCipher(canonicalGrids);

      expect(cipher.findInTopLeft("A")).toEqual([0, 0]);
      expect(cipher.findInTopRight("S")).toEqual([0, 0]);
      expect(cipher.findInBottomLeft("A")).toEqual([0, 0]);
      expect(cipher.findInBottomRight("A")).toEqual([0, 0]);

      expect(() => cipher.findInTopLeft("@")).toThrow(InvalidGridError);
      expect(() => cipher.findInTopRight("@")).toThrow(InvalidGridError);
      expect(() => cipher.findInBottomLeft("@")).toThrow(InvalidGridError);
      expect(() => cipher.findInBottomRight("@")).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError on odd-length ciphertext decryption", () => {
      const cipher = new FourSquareCipher(canonicalGrids);
      expect(() => cipher.decrypt("ABC")).toThrow(InvalidGridError);
    });

    it("should execute standalone quadGridDigramSubstitution and decryptQuadGridDigramSubstitution helpers with keywords", () => {
      const encrypted = quadGridDigramSubstitution("HELLOWORLD", "SECRETKEY", "ANOTHERKEY");
      expect(typeof encrypted).toBe("string");
      expect(encrypted.length).toBe(10);

      const decrypted = decryptQuadGridDigramSubstitution(encrypted, "SECRETKEY", "ANOTHERKEY");
      expect(decrypted).toBe("HELLOWORLD");
    });

    it("should execute standalone quadGridDigramSubstitution and decryptQuadGridDigramSubstitution helpers with grids", () => {
      const encrypted = quadGridDigramSubstitution("HELLOWORLD", canonicalGrids);
      expect(typeof encrypted).toBe("string");
      expect(encrypted.length).toBe(10);

      const decrypted = decryptQuadGridDigramSubstitution(encrypted, canonicalGrids);
      expect(decrypted).toBe("HELLOWORLD");
    });
  });
});
