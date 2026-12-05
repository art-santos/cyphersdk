import { describe, it, expect } from "bun:test";
import {
  PlayfairCipher,
  digramRectangleSubstitution,
  decryptDigramRectangleSubstitution,
} from "./digram-rectangle-substitution.ts";
import { InvalidGridError } from "./digram-rectangle-substitution.types.ts";
import type { PlayfairGrid } from "./digram-rectangle-substitution.types.ts";

describe("TB-40: Digram Rectangle Substitution Quad (Playfair)", () => {
  // Canonical 5x5 Playfair grid generated from keyword "MONARCHY" (omitting J)
  const monarchyGrid: PlayfairGrid = [
    ["M", "O", "N", "A", "R"],
    ["C", "H", "Y", "B", "D"],
    ["E", "F", "G", "I", "K"],
    ["L", "P", "Q", "S", "T"],
    ["U", "V", "W", "X", "Z"],
  ];

  describe("Scenario 1: Canonical Textbook Example", () => {
    it("should encrypt keyword MONARCHY and plaintext INSTRUMENTS to canonical GATLMZCLRQTY", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });
      const ciphertext = cipher.encrypt("INSTRUMENTS");
      expect(ciphertext).toBe("GATLMZCLRQTY");
    });

    it("should decrypt canonical ciphertext GATLMZCLRQTY back to INSTRUMENTX", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });
      const decrypted = cipher.decrypt("GATLMZCLRQTY");
      expect(decrypted).toBe("INSTRUMENTX");
    });

    it("should encrypt even-length INSTRUMENT to GATLMZCLRQ without padding", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY");
      expect(cipher.encrypt("INSTRUMENT")).toBe("GATLMZCLRQ");
      expect(cipher.decrypt("GATLMZCLRQ")).toBe("INSTRUMENT");
    });
  });

  describe("Scenario 2: Rectangle Corner Rule", () => {
    it("should swap opposite horizontal column coordinates for rectangle digrams", () => {
      const cipher = new PlayfairCipher(monarchyGrid);

      // 'M' (0, 0) and 'B' (1, 3) -> opposite corners 'A' (0, 3) and 'C' (1, 0)
      expect(cipher.encrypt("MB")).toBe("AC");
      expect(cipher.decrypt("AC")).toBe("MB");

      // 'N' (0, 2) and 'T' (3, 4) -> 'R' (0, 4) and 'Q' (3, 2)
      expect(cipher.encrypt("NT")).toBe("RQ");
      expect(cipher.decrypt("RQ")).toBe("NT");

      // 'D' (1, 4) and 'I' (2, 3) -> 'B' (1, 3) and 'K' (2, 4)
      expect(cipher.encrypt("DI")).toBe("BK");
      expect(cipher.decrypt("BK")).toBe("DI");
    });
  });

  describe("Scenario 3: Same Row Rule", () => {
    it("should shift cyclically to the right on encryption and left on decryption", () => {
      const cipher = new PlayfairCipher(monarchyGrid);

      // Same row: 'S' (3, 3) and 'T' (3, 4) -> 'T' (3, 4) and 'L' (3, 0)
      expect(cipher.encrypt("ST")).toBe("TL");
      expect(cipher.decrypt("TL")).toBe("ST");

      // Wrap-around row 0: 'R' (0, 4) and 'M' (0, 0) -> 'M' (0, 0) and 'O' (0, 1)
      expect(cipher.encrypt("RM")).toBe("MO");
      expect(cipher.decrypt("MO")).toBe("RM");
    });
  });

  describe("Scenario 4: Same Column Rule", () => {
    it("should shift cyclically down on encryption and up on decryption", () => {
      const cipher = new PlayfairCipher(monarchyGrid);

      // Same column: 'M' (0, 0) and 'E' (2, 0) -> 'C' (1, 0) and 'L' (3, 0)
      expect(cipher.encrypt("ME")).toBe("CL");
      expect(cipher.decrypt("CL")).toBe("ME");

      // Wrap-around column 0: 'U' (4, 0) and 'M' (0, 0) -> 'M' (0, 0) and 'C' (1, 0)
      expect(cipher.encrypt("UM")).toBe("MC");
      expect(cipher.decrypt("MC")).toBe("UM");
    });
  });

  describe("Scenario 5: Duplicate Letter Splitting & Padding", () => {
    it("should split adjacent duplicate letters with pad character in BALLOON", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });
      const digrams = cipher.prepareDigrams("BALLOON");

      expect(digrams).toEqual([
        ["B", "A"],
        ["L", "X"],
        ["L", "O"],
        ["O", "N"],
      ]);
    });

    it("should append trailing pad character for odd-length strings", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });
      const digrams = cipher.prepareDigrams("TESTS");

      expect(digrams).toEqual([
        ["T", "E"],
        ["S", "T"],
        ["S", "X"],
      ]);

      // HELLO has LL split, resulting in even-length pair sequence
      expect(cipher.prepareDigrams("HELLO")).toEqual([
        ["H", "E"],
        ["L", "X"],
        ["L", "O"],
      ]);
    });

    it("should handle consecutive duplicate pad characters by choosing alternate pad", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });
      const digrams = cipher.prepareDigrams("XX");

      expect(digrams[0]?.[0]).toBe("X");
      expect(digrams[0]?.[1]).not.toBe("X");
    });

    it("should map omitted character J to replacement character I", () => {
      const cipher = PlayfairCipher.fromKeyword("MONARCHY", {
        omittedChar: "J",
        replacementChar: "I",
      });
      const digrams = cipher.prepareDigrams("JUDGE");

      expect(digrams[0]?.[0]).toBe("I");
    });
  });

  describe("Scenario 6: Roundtrip Decryption", () => {
    it("should perfectly recover preprocessed plaintext for various inputs", () => {
      const cipher = PlayfairCipher.fromKeyword("PLAYFAIR EXAMPLE");
      const plaintexts = [
        "HIDETHEGOLDINTHETREESTUMP",
        "DISCOVERYOFSECRETSEAL",
        "CRYPTOGRAPHICMATRIX",
      ];

      for (const pt of plaintexts) {
        const encrypted = cipher.encrypt(pt);
        const decrypted = cipher.decrypt(encrypted);

        const expectedDigrams = cipher.prepareDigrams(pt);
        const expectedPadded = expectedDigrams.map(d => d.join("")).join("");

        expect(decrypted).toBe(expectedPadded);
      }
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should yield all rows when iterated via for...of", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      const rows: string[][] = [];

      for (const row of cipher) {
        rows.push([...row]);
      }

      expect(rows.length).toBe(5);
      expect(rows[0]).toEqual(["M", "O", "N", "A", "R"]);
      expect(rows[4]).toEqual(["U", "V", "W", "X", "Z"]);
    });

    it("should unpack into a 2D array using spread syntax", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      const unpacked = [...cipher];

      expect(unpacked.length).toBe(5);
      expect(unpacked).toEqual([...monarchyGrid]);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & ASCII Grid", () => {
    it("should return clean formatted string via toString()", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      expect(cipher.toString()).toBe("PlayfairCipher(rows=5, cols=5, pad='X')");
    });

    it("should format aligned ASCII matrix via renderGrid()", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      const rendered = cipher.renderGrid();

      expect(rendered).toContain("M");
      expect(rendered).toContain("O");
      expect(rendered).toContain("N");
      expect(rendered).toContain("A");
      expect(rendered).toContain("R");
      expect(rendered.split("\n").length).toBeGreaterThanOrEqual(5);
    });

    it("should serialize to JSON record via toJSON()", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      const json = cipher.toJSON();

      expect(json.rows).toBe(5);
      expect(json.cols).toBe(5);
      expect(json.padChar).toBe("X");
      expect(Array.isArray(json.grid)).toBe(true);
    });
  });

  describe("Scenario 9: Boundary, Validation & Standalone Helpers", () => {
    it("should throw InvalidGridError for empty grid", () => {
      expect(() => new PlayfairCipher([])).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError for ragged rows", () => {
      const ragged: PlayfairGrid = [
        ["A", "B", "C"],
        ["D", "E"],
      ];
      expect(() => new PlayfairCipher(ragged)).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError for duplicate symbols in grid", () => {
      const duplicate: PlayfairGrid = [
        ["A", "B"],
        ["C", "A"],
      ];
      expect(() => new PlayfairCipher(duplicate)).toThrow(InvalidGridError);
    });

    it("should locate symbol coordinate via findPosition()", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      expect(cipher.findPosition("M")).toEqual([0, 0]);
      expect(cipher.findPosition("Z")).toEqual([4, 4]);
      expect(cipher.findPosition("H")).toEqual([1, 1]);
    });

    it("should throw InvalidGridError when findPosition() is called with unmapped symbol", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      expect(() => cipher.findPosition("@")).toThrow(InvalidGridError);
    });

    it("should throw InvalidGridError when decrypting odd-length ciphertext", () => {
      const cipher = new PlayfairCipher(monarchyGrid);
      expect(() => cipher.decrypt("ABC")).toThrow(InvalidGridError);
    });

    it("should execute standalone digramRectangleSubstitution function", () => {
      const result = digramRectangleSubstitution("INSTRUMENT", "MONARCHY");
      expect(result).toBe("GATLMZCLRQ");

      const decrypted = decryptDigramRectangleSubstitution("GATLMZCLRQ", "MONARCHY");
      expect(decrypted).toBe("INSTRUMENT");
    });
  });
});
