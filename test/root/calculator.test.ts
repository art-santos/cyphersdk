import { describe, it, expect } from "bun:test";
import {
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  Calculator,
  greekMathLookup,
  hebrewMathLookup
} from "../../index.ts";

describe("Lookup Tables", () => {
  it("should have correct Greek math lookup entries", () => {
    expect(greekMathLookup.alpha.value).toBe(1);
    expect(greekMathLookup.alpha.symbol).toBe("α");
    expect(greekMathLookup.iota.value).toBe(10);
    expect(greekMathLookup.rho.value).toBe(100);
    expect(greekMathLookup.omega.value).toBe(800);
    expect(greekMathLookup.sampi.value).toBe(900);
  });

  it("should have correct Hebrew math lookup entries", () => {
    expect(hebrewMathLookup.aleph.value).toBe(1);
    expect(hebrewMathLookup.aleph.symbol).toBe("א");
    expect(hebrewMathLookup.yod.value).toBe(10);
    expect(hebrewMathLookup.qof.value).toBe(100);
    expect(hebrewMathLookup.tav.value).toBe(400);
    expect(hebrewMathLookup.finalKaf.value).toBe(500);
    expect(hebrewMathLookup.finalTsade.value).toBe(900);
  });
});

describe("Units (1-9)", () => {
  const units: Array<[number, string, string]> = [
    [1, "א", "α"],
    [2, "ב", "β"],
    [3, "ג", "γ"],
    [4, "ד", "δ"],
    [5, "ה", "ε"],
    [6, "ו", "ϝ"],
    [7, "ז", "ζ"],
    [8, "ח", "η"],
    [9, "ט", "θ"],
  ];

  for (const [num, expectedHebrew, expectedGreek] of units) {
    it(`should convert ${num} to Hebrew ${expectedHebrew} and Greek ${expectedGreek}`, () => {
      const res = calculate(num, {
        hebrew: { punctuation: false },
        greek: { punctuation: false }
      });
      expect(res.hebrew.plain).toBe(expectedHebrew);
      expect(res.greek.plain).toBe(expectedGreek);
    });
  }
});

describe("Tens (10-90)", () => {
  const tens: Array<[number, string, string]> = [
    [10, "י", "ι"],
    [20, "כ", "κ"],
    [30, "ל", "λ"],
    [40, "מ", "μ"],
    [50, "נ", "ν"],
    [60, "ס", "ξ"],
    [70, "ע", "ο"],
    [80, "פ", "π"],
    [90, "צ", "ϟ"],
  ];

  for (const [num, expectedHebrew, expectedGreek] of tens) {
    it(`should convert ${num} to Hebrew ${expectedHebrew} and Greek ${expectedGreek}`, () => {
      const res = calculate(num, {
        hebrew: { punctuation: false },
        greek: { punctuation: false }
      });
      expect(res.hebrew.plain).toBe(expectedHebrew);
      expect(res.greek.plain).toBe(expectedGreek);
    });
  }
});

describe("Hundreds (100-900)", () => {
  const hundreds: Array<[number, string, string]> = [
    [100, "ק", "ρ"],
    [200, "ר", "σ"],
    [300, "ש", "τ"],
    [400, "ת", "υ"],
    [500, "ך", "φ"],
    [600, "ם", "χ"],
    [700, "ן", "ψ"],
    [800, "ף", "ω"],
    [900, "ץ", "ϡ"],
  ];

  for (const [num, expectedHebrew, expectedGreek] of hundreds) {
    it(`should convert ${num} to Hebrew ${expectedHebrew} and Greek ${expectedGreek}`, () => {
      const res = calculate(num, {
        hebrew: { punctuation: false },
        greek: { punctuation: false }
      });
      expect(res.hebrew.plain).toBe(expectedHebrew);
      expect(res.greek.plain).toBe(expectedGreek);
    });
  }
});

describe("Special Hebrew Rules", () => {
  it("should write 15 as טו (Tet-Vav) instead of יה", () => {
    const res = toHebrew(15, { punctuation: false });
    expect(res.plain).toBe("טו");
    expect(res.breakdown.map(b => b.name)).toEqual(["tet", "vav"]);
    expect(toHebrew(15).numeral).toBe("ט״ו");
  });

  it("should write 16 as טז (Tet-Zayin) instead of יו", () => {
    const res = toHebrew(16, { punctuation: false });
    expect(res.plain).toBe("טז");
    expect(res.breakdown.map(b => b.name)).toEqual(["tet", "zayin"]);
    expect(toHebrew(16).numeral).toBe("ט״ז");
  });

  it("should write 115 as קטו", () => {
    const res = toHebrew(115, { punctuation: false });
    expect(res.plain).toBe("קטו");
    expect(toHebrew(115).numeral).toBe("קט״ו");
  });

  it("should write 116 as קטז", () => {
    const res = toHebrew(116, { punctuation: false });
    expect(res.plain).toBe("קטז");
    expect(toHebrew(116).numeral).toBe("קט״ז");
  });
});

describe("Compound Numbers", () => {
  it("should convert 25 correctly", () => {
    const res = calculate(25);
    expect(res.hebrew.plain).toBe("כה");
    expect(res.hebrew.numeral).toBe("כ״ה");
    expect(res.greek.plain).toBe("κε");
    expect(res.greek.numeral).toBe("κεʹ");
  });

  it("should convert 42 correctly", () => {
    const res = calculate(42);
    expect(res.hebrew.plain).toBe("מב");
    expect(res.greek.plain).toBe("μβ");
  });

  it("should convert 666 correctly", () => {
    const res = calculate(666);
    expect(res.hebrew.plain).toBe("םסו");
    expect(res.greek.plain).toBe("χξϝ");
  });

  it("should convert 777 correctly", () => {
    const res = calculate(777);
    expect(res.hebrew.plain).toBe("ןעז");
    expect(res.greek.plain).toBe("ψοζ");
  });

  it("should convert 999 correctly", () => {
    const res = calculate(999);
    expect(res.hebrew.plain).toBe("ץצט");
    expect(res.greek.plain).toBe("ϡϟθ");
  });
});

describe("Breakdown integrity", () => {
  it("should have breakdown sum matching the number for Hebrew and Greek", () => {
    const testNumbers = [1, 7, 15, 16, 25, 42, 100, 115, 456, 666, 789, 999];
    for (const num of testNumbers) {
      const res = calculate(num);
      const hebrewSum = res.hebrew.breakdown.reduce((acc, b) => acc + b.value, 0);
      const greekSum = res.greek.breakdown.reduce((acc, b) => acc + b.value, 0);
      expect(hebrewSum).toBe(num);
      expect(greekSum).toBe(num);
    }
  });
});

describe("Thousands Handling", () => {
  it("should handle 1000", () => {
    const res = calculate(1000, {
      hebrew: { punctuation: false },
      greek: { punctuation: false }
    });
    expect(res.hebrew.plain).toBe("א");
    expect(res.greek.plain).toBe("͵α");
  });

  it("should handle 2024", () => {
    const res = calculate(2024, {
      hebrew: { punctuation: false },
      greek: { punctuation: false }
    });
    expect(res.hebrew.plain).toBe("בכד");
    expect(res.greek.plain).toBe("͵βκδ");
  });
});

describe("Punctuation Options", () => {
  it("should add Geresh for single Hebrew letter and Gershayim for multi-letter", () => {
    expect(toHebrew(1).numeral).toBe("א׳");
    expect(toHebrew(20).numeral).toBe("כ׳");
    expect(toHebrew(25).numeral).toBe("כ״ה");
    expect(toHebrew(784).numeral).toBe("ןפ״ד");
  });

  it("should add Keraia for Greek numerals", () => {
    expect(toGreek(1).numeral).toBe("αʹ");
    expect(toGreek(25).numeral).toBe("κεʹ");
  });

  it("should support Stigma for 6 in Greek if requested", () => {
    expect(toGreek(6, { useStigmaForSix: true }).plain).toBe("ϛ");
    expect(toGreek(6, { useStigmaForSix: false }).plain).toBe("ϝ");
  });
});

describe("Reverse Parsing", () => {
  it("should parse Hebrew numerals back to numbers", () => {
    expect(fromHebrew("א")).toBe(1);
    expect(fromHebrew("כ״ה")).toBe(25);
    expect(fromHebrew("ט״ו")).toBe(15);
    expect(fromHebrew("םסו")).toBe(666);
  });

  it("should parse Greek numerals back to numbers", () => {
    expect(fromGreek("α")).toBe(1);
    expect(fromGreek("κεʹ")).toBe(25);
    expect(fromGreek("ιε")).toBe(15);
    expect(fromGreek("χξϝʹ")).toBe(666);
  });
});

describe("Calculator Class", () => {
  it("should instantiate and calculate", () => {
    const calc = new Calculator();
    const res = calc.calculate(42);
    expect(res.number).toBe(42);
    expect(res.hebrew.plain).toBe("מב");
    expect(res.greek.plain).toBe("μβ");
    expect(calc.fromHebrew("מב")).toBe(42);
    expect(calc.fromGreek("μβ")).toBe(42);
  });
});
