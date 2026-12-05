import { describe, it, expect } from "bun:test";
import {
  TwoSquareCipher,
  dualGridDigramSubstitution,
  decryptDualGridDigramSubstitution,
} from "./dual-grid-digram-substitution.ts";
import { InvalidGridError } from "./dual-grid-digram-substitution.types.ts";
import type { GridMatrix } from "./dual-grid-digram-substitution.types.ts";

describe("TB-41: Dual Grid Digram Substitution Quad (Two-Square)", () => {
  // Canonical 5x5 grids generated from keywords "EXAMPLE" and "KEYWORD"
  const grid1: GridMatrix = [
    ["E", "X", "A", "M", "P"],
    ["L", "B", "C", "D", "F"],
    ["G", "H", "I", "K", "N"],
    ["O", "Q", "R", "S", "T"],
    ["U", "V", "W", "Y", "Z"],
  ];

  const grid2: GridMatrix = [
    ["K", "E", "Y", "W", "O"],
    ["R", "D", "A", "B", "C"],
    ["F", "G", "H", "I", "L"],
    ["M", "N", "P", "Q", "S"],
    ["T", "U", "V", "X", "Z"],
  ];

  describe("Scenario 1: Dual Keyword Grid Generation", () => {
    it("should construct two distinct 5x5 grids from keywords EXAMPLE and KEYWORD", () => {
      const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD");

      expect(cipher.grid1.length).toBe(5);
      expect(cipher.grid2.length).toBe(5);
      expect(cipher.grid1[0]).toEqual(["E", "X", "A", "M", "P"]);
      expect(cipher.grid2[0]).toEqual(["K", "E", "Y", "W", "O"]);
      expect(cipher.rows).toBe(5);
      expect(cipher.cols).toBe(5);
      expect(cipher.orientation).toBe("horizontal");
    });

    it("should deduplicate letters and substitute omitted character J with I", () => {
      const cipher = TwoSquareCipher.fromKeywords("JUDGE", "JUNGLE");

      // In grid1: J -> I, letters U, D, G, E
      expect(cipher.grid1[0]?.includes("I")).toBe(true);
      expect(cipher.grid1.flat().includes("J")).toBe(false);
      expect(cipher.grid2.flat().includes("J")).toBe(false);
      expect(cipher.grid1.flat().length).toBe(25);
      expect(cipher.grid2.flat().length).toBe(25);
    });
  });

  describe("Scenario 2: Rectangle Corner Substitution", () => {
    it("should swap opposite horizontal column coordinates for rectangle digrams in horizontal mode", () => {
      const cipher = new TwoSquareCipher(grid1, grid2, { orientation: "horizontal" });

      // 'E' in G1: (0, 0), 'D' in G2: (1, 1) -> rows differ (0 != 1)
      // c1 = G1[0][1] = 'X', c2 = G2[1][0] = 'R'
      expect(cipher.encrypt("ED")).toBe("XR");
      expect(cipher.decrypt("XR")).toBe("ED");

      // 'H' in G1: (2, 1), 'B' in G2: (1, 3) -> rows differ (2 != 1)
      // c1 = G1[2][3] = 'K', c2 = G2[1][1] = 'D'
      expect(cipher.encrypt("HB")).toBe("KD");
      expect(cipher.decrypt("KD")).toBe("HB");
    });
  });

  describe("Scenario 3: Same Row Handling", () => {
    it("should retain identity when digram letters share the same row in horizontal mode", () => {
      const cipher = new TwoSquareCipher(grid1, grid2, { orientation: "horizontal" });

      // Row 0: 'E' in G1: (0, 0), 'K' in G2: (0, 0) -> rows equal (0 == 0)
      expect(cipher.encrypt("EK")).toBe("EK");
      expect(cipher.decrypt("EK")).toBe("EK");

      // Row 0: 'M' in G1: (0, 3), 'W' in G2: (0, 3) -> rows equal (0 == 0)
      expect(cipher.encrypt("MW")).toBe("MW");
      expect(cipher.decrypt("MW")).toBe("MW");

      // Row 2: 'G' in G1: (2, 0), 'L' in G2: (2, 4) -> rows equal (2 == 2)
      expect(cipher.encrypt("GL")).toBe("GL");
      expect(cipher.decrypt("GL")).toBe("GL");
    });
  });

  describe("Scenario 4: Double Letter Preservation", () => {
    it("should encrypt adjacent duplicate letters directly without inserting pad characters", () => {
      const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD");

      // HELLOWORLD: "LL" does not split! Digrams: [HE, LL, OW, OR, LD]
      const encrypted = cipher.encrypt("HELLOWORLD");
      const decrypted = cipher.decrypt(encrypted);

      expect(decrypted).toBe("HELLOWORLD");
    });

    it("should pad odd-length plaintext with padChar at the trailing position only", () => {
      const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD", { padChar: "X" });

      // HELLO (length 5) -> pairs: [HE, LL, OX]
      const encrypted = cipher.encrypt("HELLO");
      const decrypted = cipher.decrypt(encrypted);

      expect(decrypted).toBe("HELLOX");
    });
  });

  describe("Scenario 5: Horizontal and Vertical Orientations", () => {
    it("should swap row coordinates across columns in vertical orientation", () => {
      const cipher = new TwoSquareCipher(grid1, grid2, { orientation: "vertical" });

      // In G1: 'E' is (0, 0). In G2: 'A' is (1, 2).
      // Cols differ (0 != 2) -> swap rows:
      // c1 = G1[1][0] = 'L', c2 = G2[0][2] = 'Y'
      expect(cipher.encrypt("EA")).toBe("LY");
      expect(cipher.decrypt("LY")).toBe("EA");
    });

    it("should retain identity when digram letters share the same column in vertical mode", () => {
      const cipher = new TwoSquareCipher(grid1, grid2, { orientation: "vertical" });

      // In G1: 'E' is (0, 0). In G2: 'R' is (1, 0). Same column (col 0)!
      expect(cipher.encrypt("ER")).toBe("ER");
      expect(cipher.decrypt("ER")).toBe("ER");
    });
  });

  describe("Scenario 6: Symmetrical Roundtrip Decryption", () => {
    it("should perfectly recover plaintext for various phrases in both orientations", () => {
      const ciphers = [
        TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD", { orientation: "horizontal" }),
        TwoSquareCipher.fromKeywords("SECRETKEY", "CIPHERTEXT", { orientation: "vertical" }),
        TwoSquareCipher.fromKeywords("MONARCHY", "DIPLOMACY", { orientation: "horizontal" }),
      ];

      const testPhrases = [
        "HELLOWORLD",
        "ATTACKATDAWN",
        "CRYPTOGRAPHICMATRIX",
        "DECIPHERINGLIFECYCLE",
      ];

      for (const cipher of ciphers) {
        for (const phrase of testPhrases) {
          const enc = cipher.encrypt(phrase);
          const dec = cipher.decrypt(enc);
          const expected = phrase.length % 2 === 0 ? phrase : phrase + cipher.padChar;
          expect(dec).toBe(expected);
        }
      }
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should yield row pairs across both grids when iterated via for...of", () => {
      const cipher = new TwoSquareCipher(grid1, grid2);
      const pairs: [readonly string[], readonly string[]][] = [];

      for (const [r1, r2] of cipher) {
        pairs.push([r1, r2]);
      }

      expect(pairs.length).toBe(5);
      expect(pairs[0]?.[0]).toEqual(["E", "X", "A", "M", "P"]);
      expect(pairs[0]?.[1]).toEqual(["K", "E", "Y", "W", "O"]);
    });

    it("should unpack into an array using spread syntax", () => {
      const cipher = new TwoSquareCipher(grid1, grid2);
      const unpacked = [...cipher];

      expect(unpacked.length).toBe(5);
      expect(unpacked[4]?.[0]).toEqual(["U", "V", "W", "Y", "Z"]);
      expect(unpacked[4]?.[1]).toEqual(["T", "U", "V", "X", "Z"]);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & Side-by-Side ASCII Grids", () => {
    it("should produce concise summary via toString()", () => {
      const cipher = new TwoSquareCipher(grid1, grid2, { orientation: "horizontal" });
      expect(cipher.toString()).toBe("TwoSquareCipher(orientation=horizontal, dims=5x5)");
    });

    it("should format side-by-side aligned ASCII representation via renderGrids()", () => {
      const cipher = new TwoSquareCipher(grid1, grid2);
      const rendered = cipher.renderGrids();

      expect(rendered).toContain("E");
      expect(rendered).toContain("K");
      const lines = rendered.split("\n");
      expect(lines.length).toBeGreaterThanOrEqual(11);
      // Each row should contain cells from both grids on the same line
      expect(lines[1]).toContain("E");
      expect(lines[1]).toContain("K");
    });

    it("should serialize to plain JSON record via toJSON()", () => {
      const cipher = new TwoSquareCipher(grid1, grid2, { orientation: "horizontal", padChar: "X" });
      const json = cipher.toJSON();

      expect(json.orientation).toBe("horizontal");
      expect(json.padChar).toBe("X");
      expect(json.rows).toBe(5);
      expect(json.cols).toBe(5);
      expect(Array.isArray(json.grid1)).toBe(true);
      expect(Array.isArray(json.grid2)).toBe(true);
    });
  });

  describe("Scenario 9: Boundary, Validation & Standalone Helpers", () => {
    it("should throw InvalidGridError for empty or ragged grids", () => {
      expect(() => new TwoSquareCipher([], grid2)).toThrow(InvalidGridError);
      expect(() => new TwoSquareCipher(grid1, [])).toThrow(InvalidGridError);

      const ragged: GridMatrix = [["A", "B"], ["C"]];
      expect(() => new TwoSquareCipher(ragged, grid2)).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError for duplicate symbols within a grid", () => {
      const dupeGrid: GridMatrix = [
        ["A", "B", "C", "D", "E"],
        ["F", "G", "H", "I", "K"],
        ["L", "M", "N", "O", "P"],
        ["Q", "R", "S", "T", "U"],
        ["V", "W", "X", "Y", "A"], // 'A' duplicated
      ];
      expect(() => new TwoSquareCipher(dupeGrid, grid2)).toThrow(InvalidGridError);
      expect(() => new TwoSquareCipher(grid1, dupeGrid)).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError for dimension mismatch between grid1 and grid2", () => {
      const smallGrid: GridMatrix = [
        ["A", "B"],
        ["C", "D"],
      ];
      expect(() => new TwoSquareCipher(grid1, smallGrid)).toThrow(InvalidGridError);
    });

    it("should find positions in grid1 and grid2 or throw InvalidGridError", () => {
      const cipher = new TwoSquareCipher(grid1, grid2);
      expect(cipher.findInGrid1("E")).toEqual([0, 0]);
      expect(cipher.findInGrid2("K")).toEqual([0, 0]);
      expect(() => cipher.findInGrid1("@")).toThrow(InvalidGridError);
      expect(() => cipher.findInGrid2("@")).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError on odd-length ciphertext decryption", () => {
      const cipher = new TwoSquareCipher(grid1, grid2);
      expect(() => cipher.decrypt("ABC")).toThrow(InvalidGridError);
    });

    it("should execute standalone dualGridDigramSubstitution and decryptDualGridDigramSubstitution helpers", () => {
      const encrypted = dualGridDigramSubstitution("HELLOWORLD", "EXAMPLE", "KEYWORD");
      expect(typeof encrypted).toBe("string");
      expect(encrypted.length).toBe(10);

      const decrypted = decryptDualGridDigramSubstitution(encrypted, "EXAMPLE", "KEYWORD");
      expect(decrypted).toBe("HELLOWORLD");
    });
  });
});
