import { describe, it, expect } from "bun:test";
import { Effect } from "effect";
import { verifyAlphabetAxiom, type AlphabetTable } from "./index.ts";

describe("verifyAlphabetAxiom Component Quad", () => {
  const createHebrewTable = (zeroIndexed = false): AlphabetTable => {
    const letters = [
      "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
      "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"
    ];
    const numToChar = new Map<number, string>();
    const charToNum = new Map<string, number>();

    letters.forEach((char, idx) => {
      const num = zeroIndexed ? idx : idx + 1;
      numToChar.set(num, char);
      charToNum.set(char, num);
    });

    return {
      name: "Hebrew22",
      modulus: 22,
      numToChar,
      charToNum,
      zeroIndexed,
    };
  };

  it("Scenario 1: should reject alphabet table with modulus < 2", async () => {
    const badTables = [
      { name: "Empty", modulus: 0, numToChar: new Map(), charToNum: new Map() },
      { name: "Single", modulus: 1, numToChar: new Map([[1, "A"]]), charToNum: new Map([["A", 1]]) },
      { name: "Negative", modulus: -5, numToChar: new Map(), charToNum: new Map() },
    ];

    for (const table of badTables) {
      const effect = verifyAlphabetAxiom(table);
      const exit = await Effect.runPromiseExit(effect);
      expect(exit._tag).toBe("Failure");
    }
  });

  it("Scenario 2: should reject alphabet table with missing index", async () => {
    const table = createHebrewTable(false);
    // Delete index 10 (Yod)
    const brokenNumToChar = new Map(table.numToChar);
    brokenNumToChar.delete(10);

    const effect = verifyAlphabetAxiom({ ...table, numToChar: brokenNumToChar });
    const exit = await Effect.runPromiseExit(effect);

    expect(exit._tag).toBe("Failure");
  });

  it("Scenario 3: should reject table violating bijection when requireBijection is true", async () => {
    const table = createHebrewTable(false);
    const nonInjective = new Map(table.numToChar);
    nonInjective.set(2, "א"); // Index 2 maps to Aleph as well

    const effect = verifyAlphabetAxiom(
      { ...table, numToChar: nonInjective },
      { requireBijection: true }
    );
    const exit = await Effect.runPromiseExit(effect);
    expect(exit._tag).toBe("Failure");
  });

  it("Scenario 4: should reject when zero-index expectation mismatches table", async () => {
    // Table is 0-indexed [0..21]
    const zeroIndexedTable = createHebrewTable(true);

    // Expect 1-indexed [1..22]
    const effect = verifyAlphabetAxiom(zeroIndexedTable, { zeroIndexed: false });
    const exit = await Effect.runPromiseExit(effect);
    expect(exit._tag).toBe("Failure");
  });

  it("Scenario 5: should successfully validate complete 22-letter Hebrew alphabet table", async () => {
    const validTable = createHebrewTable(false);

    const effect = verifyAlphabetAxiom(validTable, { requireBijection: true });
    const result = await Effect.runPromise(effect);

    expect(result.name).toBe("Hebrew22");
    expect(result.modulus).toBe(22);
    expect(result.numToChar.get(1)).toBe("א");
    expect(result.numToChar.get(22)).toBe("ת");
  });

  it("Scenario 6: should preserve safe Hebrew Ring Z/22Z residue lookups", async () => {
    const validTable = createHebrewTable(true); // 0-indexed [0..21]
    const validated = await Effect.runPromise(verifyAlphabetAxiom(validTable, { zeroIndexed: true }));

    const rawIndex = -1;
    const safeResidue = ((rawIndex % 22) + 22) % 22; // 21 (Tav)
    const letter = validated.numToChar.get(safeResidue);

    expect(letter).toBe("ת");
  });
});
