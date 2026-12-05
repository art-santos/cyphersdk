import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  HebrewOptionsSchema,
  GreekOptionsSchema,
  FromHebrewInputSchema,
  FromGreekInputSchema,
} from "./numerals.schema.ts";
import {
  toHebrew,
  fromHebrew,
  toGreek,
  fromGreek,
  decomposeHebrewUnder1000,
  calculateGematria,
  calculateIsopsephy,
  renderPlaceValueCards,
} from "./numerals.service.ts";

describe("ancient-numerals: Hebrew conversion (toHebrew)", () => {
  it("converts 0 to '0'", () => {
    const res = toHebrew(0);
    expect(res.number).toBe(0);
    expect(res.numeral).toBe("0");
    expect(res.plain).toBe("0");
  });

  it("converts single digits with geresh", () => {
    const res1 = toHebrew(1);
    expect(res1.plain).toBe("א");
    expect(res1.numeral).toBe("א׳");

    const res5 = toHebrew(5);
    expect(res5.plain).toBe("ה");
    expect(res5.numeral).toBe("ה׳");
  });

  it("handles special 15 and 16 (tet-vav and tet-zayin)", () => {
    const res15 = toHebrew(15);
    expect(res15.plain).toBe("טו");
    expect(res15.numeral).toBe("ט״ו");

    const res16 = toHebrew(16);
    expect(res16.plain).toBe("טז");
    expect(res16.numeral).toBe("ט״ז");
  });

  it("converts tens, hundreds, and composite numbers", () => {
    const res18 = toHebrew(18);
    expect(res18.plain).toBe("יח");
    expect(res18.numeral).toBe("י״ח");

    const res770 = toHebrew(770);
    expect(res770.plain).toBe("ןע");
    expect(res770.numeral).toBe("ן״ע");
  });

  it("converts hundreds with and without final letters", () => {
    const withFinal = toHebrew(500, { useFinalLettersForHundreds: true });
    expect(withFinal.plain).toBe("ך");

    const withoutFinal = toHebrew(500, { useFinalLettersForHundreds: false });
    expect(withoutFinal.plain).toBe("תק");
    expect(withoutFinal.numeral).toBe("ת״ק");
  });

  it("handles thousands and multi-order numbers", () => {
    const res1000 = toHebrew(1000);
    expect(res1000.plain).toBe("א");
    expect(res1000.numeral).toBe("א׳׳");

    const res5784 = toHebrew(5784);
    expect(res5784.number).toBe(5784);
    expect(res5784.plain).toBe("הןפד");

    const res5784NonFinal = toHebrew(5784, { useFinalLettersForHundreds: false });
    expect(res5784NonFinal.plain).toBe("התשפד");
  });

  it("handles negative numbers", () => {
    const res = toHebrew(-18);
    expect(res.plain).toBe("-יח");
    expect(res.numeral).toBe("-י״ח");
  });
});

describe("ancient-numerals: Hebrew gematria calculation (fromHebrew)", () => {
  it("computes exact gematria for individual letters", () => {
    expect(fromHebrew("א")).toBe(1);
    expect(fromHebrew("ב")).toBe(2);
    expect(fromHebrew("י")).toBe(10);
    expect(fromHebrew("ת")).toBe(400);
    expect(fromHebrew("ך")).toBe(500);
  });

  it("computes gematria for words and strips punctuation", () => {
    // שלום = 300 + 30 + 6 + 600 (final mem) = 936
    expect(fromHebrew("שלום")).toBe(936);
    // אחד = 1 + 8 + 4 = 13
    expect(fromHebrew("אחד")).toBe(13);
    // with gershayim: ט״ו = 15
    expect(fromHebrew("ט״ו")).toBe(15);
    // whitespace
    expect(fromHebrew("  א   ")).toBe(1);
  });

  it("throws for unknown non-Hebrew characters", () => {
    expect(() => fromHebrew("ABC")).toThrow();
  });
});

describe("ancient-numerals: decomposeHebrewUnder1000", () => {
  it("decomposes integers < 1000 into place-value constituent parts", () => {
    const parts = decomposeHebrewUnder1000(432);
    expect(parts.length).toBe(3);
    expect(parts[0]).toEqual({ name: "tav", symbol: "ת", value: 400 });
    expect(parts[1]).toEqual({ name: "lamed", symbol: "ל", value: 30 });
    expect(parts[2]).toEqual({ name: "bet", symbol: "ב", value: 2 });
  });

  it("returns empty array for zero or negative numbers", () => {
    expect(decomposeHebrewUnder1000(0)).toEqual([]);
    expect(decomposeHebrewUnder1000(-5)).toEqual([]);
  });
});

describe("ancient-numerals: Greek conversion (toGreek)", () => {
  it("converts 0 to '0'", () => {
    const res = toGreek(0);
    expect(res.number).toBe(0);
    expect(res.numeral).toBe("0");
    expect(res.plain).toBe("0");
  });

  it("converts single digits with upper keraia", () => {
    const res1 = toGreek(1);
    expect(res1.plain).toBe("α");
    expect(res1.numeral).toBe("αʹ");

    const res6 = toGreek(6);
    expect(res6.plain).toBe("ϛ");
    expect(res6.numeral).toBe("ϛʹ");
  });

  it("converts composite numbers (e.g., 666)", () => {
    const res666 = toGreek(666);
    // 600 = χ, 60 = ξ, 6 = ϛ => χξϛʹ
    expect(res666.plain).toBe("χξϛ");
    expect(res666.numeral).toBe("χξϛʹ");
  });

  it("converts thousands with lower keraia", () => {
    const res1000 = toGreek(1000);
    expect(res1000.plain).toBe("͵α");
    expect(res1000.numeral).toBe("͵αʹ");
  });

  it("handles negative numbers", () => {
    const res = toGreek(-10);
    expect(res.plain).toBe("-ι");
    expect(res.numeral).toBe("-ιʹ");
  });
});

describe("ancient-numerals: Greek isopsephy calculation (fromGreek)", () => {
  it("computes isopsephy for letters including final sigma", () => {
    expect(fromGreek("α")).toBe(1);
    expect(fromGreek("ι")).toBe(10);
    expect(fromGreek("ς")).toBe(200);
    expect(fromGreek("ω")).toBe(800);
  });

  it("computes isopsephy for sacred names and words", () => {
    // ΙΗΣΟΥΣ = 10 + 8 + 200 + 70 + 400 + 200 = 888
    expect(fromGreek("ΙΗΣΟΥΣ")).toBe(888);
    // with punctuation
    expect(fromGreek("χξϛʹ")).toBe(666);
    // thousands
    expect(fromGreek("͵α")).toBe(1000);
  });

  it("throws on invalid characters", () => {
    expect(() => fromGreek("123")).toThrow();
  });
});

describe("ancient-numerals: GematriaResult & IsopsephyResult helpers", () => {
  it("calculates comprehensive GematriaResult", () => {
    const res = calculateGematria("שלום");
    expect(res.value).toBe(936);
    expect(res.text).toBe("שלום");
    expect(res.letterCount).toBe(4);
    expect(res.breakdown.length).toBe(4);
  });

  it("calculates comprehensive IsopsephyResult", () => {
    const res = calculateIsopsephy("ΙΗΣΟΥΣ");
    expect(res.value).toBe(888);
    expect(res.text).toBe("ΙΗΣΟΥΣ");
    expect(res.letterCount).toBe(6);
  });
});

describe("ancient-numerals: Place-Value Breakdown Cards visualizer", () => {
  it("renders place-value breakdown cards", () => {
    const cards = renderPlaceValueCards(770);
    expect(cards).toContain("Place-Value Breakdown");
    expect(cards).toContain("Hundreds");
    expect(cards).toContain("Tens");
  });
});

describe("ancient-numerals: Effect Schema validation", () => {
  it("validates numeral schemas", () => {
    expect(Schema.is(HebrewOptionsSchema)({ punctuation: true })).toBe(true);
    expect(Schema.is(GreekOptionsSchema)({ punctuation: false })).toBe(true);
    expect(Schema.is(FromHebrewInputSchema)("אבג")).toBe(true);
    expect(Schema.is(FromGreekInputSchema)("αβγ")).toBe(true);
  });
});
