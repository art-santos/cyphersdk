/**
 * @file numerals.service.ts
 * @description Constructive Proof: Ancient Hebrew and Greek numeral conversions,
 * place-value decomposition, and gematria / isopsephy calculation engines.
 */

import type {
  CalculationResult,
  CalculatorOptions,
  GematriaResult,
  GreekNumeralOptions,
  HebrewNumeralOptions,
  IsopsephyResult,
  NumeralBreakdown,
  ToGreekResult,
  ToHebrewResult,
} from "./numerals.models.ts";

const GERESH = "׳";
const GERSHAYIM = "״";
const GREEK_LOWER_KERAIA = "\u0375";
const GREEK_UPPER_KERAIA = "ʹ";

interface LetterData {
  readonly name: string;
  readonly symbol: string;
}

const HEBREW_UNITS: Readonly<Record<number, LetterData>> = Object.freeze({
  1: { name: "aleph", symbol: "א" }, 2: { name: "bet", symbol: "ב" }, 3: { name: "gimel", symbol: "ג" },
  4: { name: "dalet", symbol: "ד" }, 5: { name: "he", symbol: "ה" }, 6: { name: "vav", symbol: "ו" },
  7: { name: "zayin", symbol: "ז" }, 8: { name: "het", symbol: "ח" }, 9: { name: "tet", symbol: "ט" },
});

const HEBREW_TENS: Readonly<Record<number, LetterData>> = Object.freeze({
  10: { name: "yod", symbol: "י" }, 20: { name: "kaf", symbol: "כ" }, 30: { name: "lamed", symbol: "ל" },
  40: { name: "mem", symbol: "מ" }, 50: { name: "nun", symbol: "נ" }, 60: { name: "samekh", symbol: "ס" },
  70: { name: "ayin", symbol: "ע" }, 80: { name: "pe", symbol: "פ" }, 90: { name: "tsade", symbol: "צ" },
});

const HEBREW_HUNDREDS_FINAL: Readonly<Record<number, LetterData>> = Object.freeze({
  100: { name: "qof", symbol: "ק" }, 200: { name: "resh", symbol: "ר" }, 300: { name: "shin", symbol: "ש" },
  400: { name: "tav", symbol: "ת" }, 500: { name: "finalKaf", symbol: "ך" }, 600: { name: "finalMem", symbol: "ם" },
  700: { name: "finalNun", symbol: "ן" }, 800: { name: "finalPe", symbol: "ף" }, 900: { name: "finalTsade", symbol: "ץ" },
});

const HEBREW_CHAR_VALUES: Readonly<Record<string, { readonly name: string; readonly value: number }>> = Object.freeze({
  "א": { name: "aleph", value: 1 }, "ב": { name: "bet", value: 2 }, "ג": { name: "gimel", value: 3 }, "ד": { name: "dalet", value: 4 },
  "ה": { name: "he", value: 5 }, "ו": { name: "vav", value: 6 }, "ז": { name: "zayin", value: 7 }, "ח": { name: "het", value: 8 },
  "ט": { name: "tet", value: 9 }, "י": { name: "yod", value: 10 }, "כ": { name: "kaf", value: 20 }, "ך": { name: "finalKaf", value: 500 },
  "ל": { name: "lamed", value: 30 }, "מ": { name: "mem", value: 40 }, "ם": { name: "finalMem", value: 600 }, "נ": { name: "nun", value: 50 },
  "ן": { name: "finalNun", value: 700 }, "ס": { name: "samekh", value: 60 }, "ע": { name: "ayin", value: 70 }, "פ": { name: "pe", value: 80 },
  "ף": { name: "finalPe", value: 800 }, "צ": { name: "tsade", value: 90 }, "ץ": { name: "finalTsade", value: 900 }, "ק": { name: "qof", value: 100 },
  "ר": { name: "resh", value: 200 }, "ש": { name: "shin", value: 300 }, "ת": { name: "tav", value: 400 },
});

const GREEK_UNITS: Readonly<Record<number, LetterData>> = Object.freeze({
  1: { name: "alpha", symbol: "α" }, 2: { name: "beta", symbol: "β" }, 3: { name: "gamma", symbol: "γ" },
  4: { name: "delta", symbol: "δ" }, 5: { name: "epsilon", symbol: "ε" }, 6: { name: "digamma", symbol: "ϝ" },
  7: { name: "zeta", symbol: "ζ" }, 8: { name: "eta", symbol: "η" }, 9: { name: "theta", symbol: "θ" },
});

const GREEK_TENS: Readonly<Record<number, LetterData>> = Object.freeze({
  10: { name: "iota", symbol: "ι" }, 20: { name: "kappa", symbol: "κ" }, 30: { name: "lambda", symbol: "λ" },
  40: { name: "mu", symbol: "μ" }, 50: { name: "nu", symbol: "ν" }, 60: { name: "xi", symbol: "ξ" },
  70: { name: "omicron", symbol: "ο" }, 80: { name: "pi", symbol: "π" }, 90: { name: "koppa", symbol: "ϟ" },
});

const GREEK_HUNDREDS: Readonly<Record<number, LetterData>> = Object.freeze({
  100: { name: "rho", symbol: "ρ" }, 200: { name: "sigma", symbol: "σ" }, 300: { name: "tau", symbol: "τ" },
  400: { name: "upsilon", symbol: "υ" }, 500: { name: "phi", symbol: "φ" }, 600: { name: "chi", symbol: "χ" },
  700: { name: "psi", symbol: "ψ" }, 800: { name: "omega", symbol: "ω" }, 900: { name: "sampi", symbol: "ϡ" },
});

const GREEK_CHAR_VALUES: Readonly<Record<string, { readonly name: string; readonly value: number }>> = Object.freeze({
  "α": { name: "alpha", value: 1 }, "Α": { name: "alpha", value: 1 }, "β": { name: "beta", value: 2 }, "Β": { name: "beta", value: 2 },
  "γ": { name: "gamma", value: 3 }, "Γ": { name: "gamma", value: 3 }, "δ": { name: "delta", value: 4 }, "Δ": { name: "delta", value: 4 },
  "ε": { name: "epsilon", value: 5 }, "Ε": { name: "epsilon", value: 5 }, "ϝ": { name: "digamma", value: 6 }, "Ϝ": { name: "digamma", value: 6 },
  "ϛ": { name: "stigma", value: 6 }, "Ϛ": { name: "stigma", value: 6 }, "ζ": { name: "zeta", value: 7 }, "Ζ": { name: "zeta", value: 7 },
  "η": { name: "eta", value: 8 }, "Η": { name: "eta", value: 8 }, "θ": { name: "theta", value: 9 }, "Θ": { name: "theta", value: 9 },
  "ι": { name: "iota", value: 10 }, "Ι": { name: "iota", value: 10 }, "κ": { name: "kappa", value: 20 }, "Κ": { name: "kappa", value: 20 },
  "λ": { name: "lambda", value: 30 }, "Λ": { name: "lambda", value: 30 }, "μ": { name: "mu", value: 40 }, "Μ": { name: "mu", value: 40 },
  "ν": { name: "nu", value: 50 }, "Ν": { name: "nu", value: 50 }, "ξ": { name: "xi", value: 60 }, "Ξ": { name: "xi", value: 60 },
  "ο": { name: "omicron", value: 70 }, "Ο": { name: "omicron", value: 70 }, "π": { name: "pi", value: 80 }, "Π": { name: "pi", value: 80 },
  "ϟ": { name: "koppa", value: 90 }, "Ϙ": { name: "koppa", value: 90 }, "ρ": { name: "rho", value: 100 }, "Ρ": { name: "rho", value: 100 },
  "σ": { name: "sigma", value: 200 }, "Σ": { name: "sigma", value: 200 }, "ς": { name: "finalSigma", value: 200 },
  "τ": { name: "tau", value: 300 }, "Τ": { name: "tau", value: 300 }, "υ": { name: "upsilon", value: 400 }, "Υ": { name: "upsilon", value: 400 },
  "φ": { name: "phi", value: 500 }, "Φ": { name: "phi", value: 500 }, "χ": { name: "chi", value: 600 }, "Χ": { name: "chi", value: 600 },
  "ψ": { name: "psi", value: 700 }, "Ψ": { name: "psi", value: 700 }, "ω": { name: "omega", value: 800 }, "Ω": { name: "omega", value: 800 },
  "ϡ": { name: "sampi", value: 900 }, "Ϡ": { name: "sampi", value: 900 },
});

export function formatHebrewPunctuation(letters: readonly string[]): string {
  if (letters.length === 0) return "";
  if (letters.length === 1) return `${letters[0]}${GERESH}`;
  return `${letters.slice(0, -1).join("")}${GERSHAYIM}${letters[letters.length - 1]}`;
}

/**
 * Calculates dual Hebrew and Greek numeral representations for an integer.
 *
 * @param num Integer to convert.
 * @param options Calculation options for Hebrew and Greek formatting.
 * @returns Dual calculation result.
 */
export function calculate(
  num: number,
  options?: CalculatorOptions
): CalculationResult {
  if (!Number.isInteger(num)) {
    throw new Error(`calculate expects an integer, received: ${num}`);
  }
  return {
    number: num,
    hebrew: toHebrew(num, options?.hebrew),
    greek: toGreek(num, options?.greek),
  };
}

/**
 * Decomposes an integer strictly under 1000 into Hebrew numeral components.
 *
 * @param n Integer strictly under 1000 ($0 < n < 1000$).
 * @param options Hebrew numeral options.
 * @returns Array of {@link NumeralBreakdown} elements.
 */
export function decomposeHebrewUnder1000(
  n: number,
  options?: HebrewNumeralOptions
): readonly NumeralBreakdown[] {
  if (n <= 0) return [];
  const useFinal = options?.useFinalLettersForHundreds ?? true;
  const special1516 = options?.special1516 ?? true;
  const breakdown: NumeralBreakdown[] = [];

  const hundreds = Math.floor(n / 100) * 100;
  const remainder = n % 100;

  if (hundreds > 0) {
    if (useFinal) {
      const hData = HEBREW_HUNDREDS_FINAL[hundreds];
      if (hData) breakdown.push({ name: hData.name, symbol: hData.symbol, value: hundreds });
    } else {
      let temp = hundreds;
      while (temp >= 400) {
        breakdown.push({ name: "tav", symbol: "ת", value: 400 });
        temp -= 400;
      }
      if (temp > 0) {
        const hData = HEBREW_HUNDREDS_FINAL[temp];
        if (hData) breakdown.push({ name: hData.name, symbol: hData.symbol, value: temp });
      }
    }
  }

  if (special1516 && remainder === 15) {
    breakdown.push({ name: "tet", symbol: "ט", value: 9 }, { name: "vav", symbol: "ו", value: 6 });
  } else if (special1516 && remainder === 16) {
    breakdown.push({ name: "tet", symbol: "ט", value: 9 }, { name: "zayin", symbol: "ז", value: 7 });
  } else {
    const tens = Math.floor(remainder / 10) * 10;
    const units = remainder % 10;
    if (tens > 0) {
      const tData = HEBREW_TENS[tens];
      if (tData) breakdown.push({ name: tData.name, symbol: tData.symbol, value: tens });
    }
    if (units > 0) {
      const uData = HEBREW_UNITS[units];
      if (uData) breakdown.push({ name: uData.name, symbol: uData.symbol, value: units });
    }
  }

  return Object.freeze(breakdown);
}

/**
 * Converts an integer to Hebrew numeral representation with canonical punctuation.
 *
 * @param num Integer to convert.
 * @param options Hebrew numeral formatting options.
 * @returns Structured {@link ToHebrewResult}.
 */
export function toHebrew(num: number, options?: HebrewNumeralOptions): ToHebrewResult {
  if (!Number.isInteger(num)) throw new Error(`toHebrew expects integer, received: ${num}`);
  if (num === 0) return { number: 0, numeral: "0", plain: "0", letters: [], breakdown: [] };

  const isNegative = num < 0;
  const absNum = Math.abs(num);
  const punctuation = options?.punctuation ?? true;
  const breakdown: NumeralBreakdown[] = [];

  const thousands = Math.floor(absNum / 1000);
  const under1000 = absNum % 1000;

  if (thousands > 0) {
    const tBreakdown = decomposeHebrewUnder1000(thousands, options);
    for (const item of tBreakdown) {
      breakdown.push({ name: `${item.name} (thousands)`, symbol: item.symbol, value: item.value * 1000 });
    }
  }

  if (under1000 > 0) {
    for (const item of decomposeHebrewUnder1000(under1000, options)) {
      breakdown.push(item);
    }
  }

  const letters = breakdown.map((b) => b.symbol);
  let numeral = "";
  let plain = "";

  if (thousands > 0 && under1000 > 0) {
    const tLetters = breakdown.filter((b) => b.value >= 1000).map((b) => b.symbol);
    const rLetters = breakdown.filter((b) => b.value < 1000).map((b) => b.symbol);
    const tStr = punctuation ? `${formatHebrewPunctuation(tLetters)}׳` : tLetters.join("");
    const rStr = punctuation ? formatHebrewPunctuation(rLetters) : rLetters.join("");
    plain = `${tLetters.join("")}${rLetters.join("")}`;
    numeral = punctuation ? `${tStr}${rStr}` : plain;
  } else if (thousands > 0) {
    const tLetters = breakdown.map((b) => b.symbol);
    plain = tLetters.join("");
    numeral = punctuation ? `${formatHebrewPunctuation(tLetters)}׳` : plain;
  } else {
    plain = letters.join("");
    numeral = punctuation ? formatHebrewPunctuation(letters) : plain;
  }

  if (isNegative) {
    numeral = `-${numeral}`;
    plain = `-${plain}`;
  }

  return {
    number: num,
    numeral,
    plain,
    letters: Object.freeze(letters),
    breakdown: Object.freeze(breakdown),
  };
}

/**
 * Calculates scalar gematria value from Hebrew string.
 *
 * @param text Hebrew text string.
 * @returns Scalar integer sum.
 */
export function fromHebrew(text: string): number {
  const clean = text.replace(/[\s״׳"']/g, "");
  if (clean.length === 0) return 0;
  let sum = 0;
  for (const char of clean) {
    const data = HEBREW_CHAR_VALUES[char];
    if (!data) throw new Error(`Unknown Hebrew character: ${char}`);
    sum += data.value;
  }
  return sum;
}

function decomposeGreekUnder1000(n: number, options?: GreekNumeralOptions): readonly NumeralBreakdown[] {
  if (n <= 0) return [];
  const breakdown: NumeralBreakdown[] = [];
  const hundreds = Math.floor(n / 100) * 100;
  const remainder = n % 100;

  if (hundreds > 0) {
    const hData = GREEK_HUNDREDS[hundreds];
    if (hData) breakdown.push({ name: hData.name, symbol: hData.symbol, value: hundreds });
  }

  const tens = Math.floor(remainder / 10) * 10;
  const units = remainder % 10;
  if (tens > 0) {
    const tData = GREEK_TENS[tens];
    if (tData) breakdown.push({ name: tData.name, symbol: tData.symbol, value: tens });
  }
  if (units > 0) {
    if (units === 6) {
      const useDigamma = options?.useStigmaForSix === false;
      if (useDigamma) {
        breakdown.push({ name: "digamma", symbol: "ϝ", value: 6 });
      } else {
        breakdown.push({ name: "stigma", symbol: "ϛ", value: 6 });
      }
    } else {
      const uData = GREEK_UNITS[units];
      if (uData) breakdown.push({ name: uData.name, symbol: uData.symbol, value: units });
    }
  }

  return Object.freeze(breakdown);
}

/**
 * Converts an integer to Greek Milesian numeral representation.
 *
 * @param num Integer to convert.
 * @param options Greek numeral options.
 * @returns Structured {@link ToGreekResult}.
 */
export function toGreek(num: number, options?: GreekNumeralOptions): ToGreekResult {
  if (!Number.isInteger(num)) throw new Error(`toGreek expects integer, received: ${num}`);
  if (num === 0) return { number: 0, numeral: "0", plain: "0", letters: [], breakdown: [] };

  const isNegative = num < 0;
  const absNum = Math.abs(num);
  const punctuation = options?.punctuation ?? true;
  const breakdown: NumeralBreakdown[] = [];
  const thousands = Math.floor(absNum / 1000);
  const under1000 = absNum % 1000;
  let plain = "";
  let numeral = "";

  if (thousands > 0) {
    const tBreakdown = decomposeGreekUnder1000(thousands, options);
    for (const item of tBreakdown) {
      breakdown.push({ name: `${item.name} (thousands)`, symbol: item.symbol, value: item.value * 1000 });
    }
    const tSymbols = tBreakdown.map((b) => b.symbol).join("");
    plain += `${GREEK_LOWER_KERAIA}${tSymbols}`;
    numeral += `${GREEK_LOWER_KERAIA}${tSymbols}`;
  }

  if (under1000 > 0) {
    const uBreakdown = decomposeGreekUnder1000(under1000, options);
    for (const item of uBreakdown) breakdown.push(item);
    const uSymbols = uBreakdown.map((b) => b.symbol).join("");
    plain += uSymbols;
    numeral += uSymbols;
  }

  if (punctuation && numeral.length > 0) numeral = `${numeral}${GREEK_UPPER_KERAIA}`;
  if (isNegative) {
    numeral = `-${numeral}`;
    plain = `-${plain}`;
  }

  return {
    number: num,
    numeral,
    plain,
    letters: Object.freeze(breakdown.map((b) => b.symbol)),
    breakdown: Object.freeze(breakdown),
  };
}

/**
 * Calculates scalar isopsephy value from Greek Milesian string.
 *
 * @param text Greek text string.
 * @returns Scalar integer sum.
 */
export function fromGreek(text: string): number {
  const clean = text.replace(/[\sʹ']/g, "");
  if (clean.length === 0) return 0;
  let sum = 0;
  let isThousands = false;

  for (const char of clean) {
    if (char === "͵" || char === GREEK_LOWER_KERAIA) {
      isThousands = true;
      continue;
    }
    const data = GREEK_CHAR_VALUES[char];
    if (!data) throw new Error(`Unknown Greek character: ${char}`);
    sum += isThousands ? data.value * 1000 : data.value;
    isThousands = false;
  }
  return sum;
}

/**
 * Comprehensive Hebrew gematria analysis.
 */
export function calculateGematria(text: string): GematriaResult {
  const clean = text.replace(/[\s״׳"']/g, "");
  const breakdown: NumeralBreakdown[] = [];
  let sum = 0;
  for (const ch of clean) {
    const d = HEBREW_CHAR_VALUES[ch];
    if (d) {
      sum += d.value;
      breakdown.push({ name: d.name, symbol: ch, value: d.value });
    }
  }
  return { text, normalized: clean, value: sum, letterCount: clean.length, breakdown: Object.freeze(breakdown) };
}

/**
 * Comprehensive Greek isopsephy analysis.
 */
export function calculateIsopsephy(text: string): IsopsephyResult {
  const clean = text.replace(/[\sʹ']/g, "");
  const breakdown: NumeralBreakdown[] = [];
  let sum = 0;
  for (const ch of clean) {
    const d = GREEK_CHAR_VALUES[ch];
    if (d) {
      sum += d.value;
      breakdown.push({ name: d.name, symbol: ch, value: d.value });
    }
  }
  return { text, normalized: clean, value: sum, letterCount: clean.length, breakdown: Object.freeze(breakdown) };
}

/**
 * Renders place-value breakdown cards for terminal visualization.
 *
 * @param num Integer value.
 * @returns ASCII formatted place-value breakdown cards.
 */
export function renderPlaceValueCards(num: number): string {
  const abs = Math.abs(num);
  const thousands = Math.floor(abs / 1000) * 1000;
  const hundreds = Math.floor((abs % 1000) / 100) * 100;
  const tens = Math.floor((abs % 100) / 10) * 10;
  const units = abs % 10;

  return [
    `┌──────────────────────────────────────────────┐`,
    `│ Place-Value Breakdown: ${String(num).padEnd(21, " ")} │`,
    `├───────────┬───────────┬───────────┬──────────┤`,
    `│ Thousands │ Hundreds  │ Tens      │ Units    │`,
    `├───────────┼───────────┼───────────┼──────────┤`,
    `│ ${String(thousands).padEnd(9, " ")} │ ${String(hundreds).padEnd(9, " ")} │ ${String(tens).padEnd(9, " ")} │ ${String(units).padEnd(8, " ")} │`,
    `└───────────┴───────────┴───────────┴──────────┘`,
  ].join("\n");
}
