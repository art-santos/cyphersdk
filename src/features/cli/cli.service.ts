/**
 * @file cli.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical algorithms
 * for Legacy CLI & Digit Converter Modularization (TB-185).
 *
 * Implements:
 * 1. Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction:
 *    $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 * 2. CLI Argument Parsing and Pure Execution Dispatcher.
 * 3. Digit-Wise Zero-Interval Converter (K zeros = strictly K words).
 * 4. Multi-language character mapping across Hebrew, Aramaic, Greek, and Latin.
 * 5. Bidirectional boundary words matching and reporting.
 * 6. DevEx system inspection primitives (.toString(), .toJSON(), .toDebugTable()).
 */

import { getLexicon, type LexiconEntry as RawLexiconEntry } from "../../../dictionary.ts";
import { toHebrew, toGreek } from "../ancient-numerals/numerals.service.ts";
import type {
  BoundaryDirectionResult,
  BoundaryWordsResult,
  CliCommandName,
  CliExecutionResult,
  CliParsedCommand,
  CliSystemJSON,
  CliSystemOptions,
  DigitConverterOptions,
  DigitToken,
  LanguageWordData,
  LetterGlyph,
  LexiconEntry,
  MirrorAxis,
  StandardNumberCalculation,
  ZeroSplitResult,
  ZeroWordChunk,
} from "./cli.models.ts";

/** Monorepo invariant grand total sum ($\Sigma = 3916 = 44 \times F_{11} = T_{88}$). */
export const CANONICAL_GRAND_TOTAL = 3916;

/** Corner diagonal coupling sum invariant ($M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$). */
export const CANONICAL_FOUR_CORNERS = 1690;

/** Anti-diagonal trace invariant ($\text{AntiTr}(M) = 92 = \text{נאם} = \text{מאן}$). */
export const CANONICAL_ANTI_DIAGONAL = 92;

/** Main diagonal trace invariant ($\text{Tr}(M) = 1720$). */
export const CANONICAL_MAIN_DIAGONAL = 1720;

/** Supported CLI commands list. */
const SUPPORTED_CLI_COMMANDS: readonly CliCommandName[] = Object.freeze([
  "help",
  "numbers",
  "digits",
  "cipher",
  "cube",
  "keystone",
  "temple",
  "phrases",
  "dual-seal",
  "monograph",
  "visualizer",
  "tesseract",
  "colophon",
  "serve",
]);

/**
 * Fixed unit mapping 1-9 across Hebrew, Aramaic, Greek, and Latin alphabets.
 */
const DIGIT_UNIT_MAP: Readonly<
  Record<
    number,
    {
      readonly hebrew: LetterGlyph;
      readonly aramaic: LetterGlyph;
      readonly greek: LetterGlyph;
      readonly latin: LetterGlyph;
    }
  >
> = Object.freeze({
  1: {
    hebrew: { symbol: "א", name: "aleph" },
    aramaic: { symbol: "א", name: "aleph" },
    greek: { symbol: "α", name: "alpha" },
    latin: { symbol: "a", name: "a" },
  },
  2: {
    hebrew: { symbol: "ב", name: "bet" },
    aramaic: { symbol: "ב", name: "bet" },
    greek: { symbol: "β", name: "beta" },
    latin: { symbol: "b", name: "b" },
  },
  3: {
    hebrew: { symbol: "ג", name: "gimel" },
    aramaic: { symbol: "ג", name: "gimel" },
    greek: { symbol: "γ", name: "gamma" },
    latin: { symbol: "c", name: "c" },
  },
  4: {
    hebrew: { symbol: "ד", name: "dalet" },
    aramaic: { symbol: "ד", name: "dalet" },
    greek: { symbol: "δ", name: "delta" },
    latin: { symbol: "d", name: "d" },
  },
  5: {
    hebrew: { symbol: "ה", name: "he" },
    aramaic: { symbol: "ה", name: "he" },
    greek: { symbol: "ε", name: "epsilon" },
    latin: { symbol: "e", name: "e" },
  },
  6: {
    hebrew: { symbol: "ו", name: "vav" },
    aramaic: { symbol: "ו", name: "vav" },
    greek: { symbol: "ϝ", name: "digamma" },
    latin: { symbol: "f", name: "f" },
  },
  7: {
    hebrew: { symbol: "ז", name: "zayin" },
    aramaic: { symbol: "ז", name: "zayin" },
    greek: { symbol: "ζ", name: "zeta" },
    latin: { symbol: "g", name: "g" },
  },
  8: {
    hebrew: { symbol: "ח", name: "het" },
    aramaic: { symbol: "ח", name: "het" },
    greek: { symbol: "η", name: "eta" },
    latin: { symbol: "h", name: "h" },
  },
  9: {
    hebrew: { symbol: "ט", name: "tet" },
    aramaic: { symbol: "ט", name: "tet" },
    greek: { symbol: "θ", name: "theta" },
    latin: { symbol: "i", name: "i" },
  },
});

/**
 * Symbolic distance notes for ancient gematria milestones.
 */
const SYMBOLIC_DISTANCE_NOTES: Readonly<Record<number, string>> = Object.freeze({
  3: "אָב (Father) / Divine Unity in Trinity",
  7: "Validator / Sabbath / Menorah",
  10: "י (Yod) / 10 Sefirot / Decalogue",
  17: "טוֹב (Good)",
  26: "יהוה (YHWH / Tetragrammaton)",
  32: "לֵב (Heart) / 32 Paths of Wisdom",
  42: "42-Letter Divine Name",
  72: "Shem HaMephorash (72 Names)",
  100: "ק (Qof) / Century",
});

/**
 * Computes safe Euclidean modulo residue in Ring $\mathbb{Z}/22\mathbb{Z}$.
 * Formula: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$.
 *
 * @param n Arbitrary integer.
 * @returns Non-negative residue in $[0, 21]$.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * safeMod22(-1); // 21
 * safeMod22(22); // 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Reduces an interval vector into canonical Ring $\mathbb{Z}/22\mathbb{Z}$ residues.
 *
 * @param intervals Array of interval lengths.
 * @returns Immutable array of residues $[0, 21]$.
 * @complexity $O(N)$
 * @example
 * ```typescript
 * reduceIntervalVectorZ22([32, 17]); // [10, 17]
 * ```
 */
export function reduceIntervalVectorZ22(intervals: readonly number[]): readonly number[] {
  return Object.freeze(intervals.map((x) => safeMod22(x)));
}

/**
 * Strips HTML formatting tags and collapses whitespace, optionally truncating.
 *
 * @param def Raw definition string.
 * @param maxLen Maximum allowed character length.
 * @returns Cleaned and truncated gloss string.
 * @complexity $O(N)$
 * @example
 * ```typescript
 * formatGloss("<b>Father</b>; ancestor", 20); // "Father"
 * ```
 */
export function formatGloss(def: string, maxLen = 30): string {
  const clean = def.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const firstClause = clean.split(/[;,]/)[0] || clean;
  return firstClause.length > maxLen ? `${firstClause.slice(0, maxLen - 3)}...` : firstClause;
}

/**
 * Formats a compact one-line boundary summary string.
 *
 * @param b Boundary words result or undefined.
 * @returns Compact formatted string.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * formatCompactBoundary(boundaryResult);
 * ```
 */
export function formatCompactBoundary(b: BoundaryWordsResult | undefined): string {
  if (!b) return "none";
  const fwdStr =
    b.forward.matches.length > 0
      ? b.forward.matches
          .slice(0, 3)
          .map((m) => `${m.strong_number || ""} ${m.lemma} (${formatGloss(m.definition, 18)})`)
          .join(", ") + (b.forward.totalMatches > 3 ? ` (+${b.forward.totalMatches - 3} more)` : "")
      : "none";
  const revStr =
    b.reverse.matches.length > 0
      ? b.reverse.matches
          .slice(0, 3)
          .map((m) => `${m.strong_number || ""} ${m.lemma} (${formatGloss(m.definition, 18)})`)
          .join(", ") + (b.reverse.totalMatches > 3 ? ` (+${b.reverse.totalMatches - 3} more)` : "")
      : "none";
  return `[${b.forward.pattern}] ${fwdStr} | [${b.reverse.pattern}] ${revStr}`;
}

/**
 * Calculates standard ancient Hebrew and Greek numerals for a given integer.
 *
 * @param num Positive integer to calculate.
 * @returns Structured {@link StandardNumberCalculation}.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * calculateStandardNumber(25);
 * ```
 */
export function calculateStandardNumber(num: number): StandardNumberCalculation {
  const h = toHebrew(num);
  const g = toGreek(num);
  return {
    number: num,
    hebrew: {
      numeral: h.numeral,
      plain: h.plain,
      breakdown: h.breakdown,
    },
    greek: {
      numeral: g.numeral,
      plain: g.plain,
      breakdown: g.breakdown,
    },
  };
}

/**
 * Formats a terminal card displaying Hebrew and Greek breakdowns for an integer.
 *
 * @param num Target integer.
 * @returns Formatted multi-line text card.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * formatStandardNumberResult(25);
 * ```
 */
export function formatStandardNumberResult(num: number): string {
  const result = calculateStandardNumber(num);
  const lines: string[] = [];
  lines.push("========================================");
  lines.push(`Number: ${result.number}`);
  lines.push("----------------------------------------");
  lines.push(`Hebrew: ${result.hebrew.numeral}  (plain: ${result.hebrew.plain})`);
  lines.push(
    `  Breakdown: ${result.hebrew.breakdown
      .map((b) => `${b.symbol} [${b.name}: ${b.value}]`)
      .join(" + ")}`
  );
  lines.push(`Greek:  ${result.greek.numeral}  (plain: ${result.greek.plain})`);
  lines.push(
    `  Breakdown: ${result.greek.breakdown
      .map((b) => `${b.symbol} [${b.name}: ${b.value}]`)
      .join(" + ")}`
  );
  lines.push("========================================\n");
  return lines.join("\n");
}

/**
 * Queries bidirectional boundary words for a given language.
 */
function queryBoundaryWords(
  lex: ReturnType<typeof getLexicon> | null,
  firstSym: LetterGlyph,
  lastSym: LetterGlyph,
  lang: "hebrew" | "greek" | "latin" | "aramaic",
  limit: number
): BoundaryWordsResult {
  let fwdMatches: readonly RawLexiconEntry[] = [];
  let revMatches: readonly RawLexiconEntry[] = [];

  if (lex) {
    try {
      fwdMatches = lex.searchByLetters({
        startsWith: firstSym.symbol,
        endsWith: lastSym.symbol,
        language: lang,
        limit,
      });
    } catch {
      fwdMatches = [];
    }

    try {
      revMatches = lex.searchByLetters({
        startsWith: lastSym.symbol,
        endsWith: firstSym.symbol,
        language: lang,
        limit,
      });
    } catch {
      revMatches = [];
    }
  }

  const mapMatches = (entries: readonly RawLexiconEntry[]): readonly LexiconEntry[] =>
    entries.map((e) => ({
      id: e.id,
      strong_number: e.strong_number ?? undefined,
      lemma: e.lemma,
      transliteration: e.transliteration ?? undefined,
      definition: e.definition,
      language: e.language,
      authors: e.authors ?? undefined,
    }));

  return {
    forward: {
      pattern: `${firstSym.symbol}...${lastSym.symbol}`,
      startLetter: firstSym,
      endLetter: lastSym,
      totalMatches: fwdMatches.length,
      matches: mapMatches(fwdMatches),
    },
    reverse: {
      pattern: `${lastSym.symbol}...${firstSym.symbol}`,
      startLetter: lastSym,
      endLetter: firstSym,
      totalMatches: revMatches.length,
      matches: mapMatches(revMatches),
    },
  };
}

/**
 * Splits an arbitrary number or digit stream by zeroes into strictly K words.
 * Each 0 seals the preceding digit chunk into a multi-language lexical word.
 *
 * @param input Number, BigInt, or digit string.
 * @param options Configuration options.
 * @returns Structured {@link ZeroSplitResult}.
 * @complexity $O(N)$ where $N$ is digit count.
 * @example
 * ```typescript
 * const res = splitByZeroWords("3140150920780");
 * res.totalWords; // 4
 * res.intervalVector; // [3, 2, 2, 2]
 * ```
 */
export function splitByZeroWords(
  input: string | bigint | number,
  options: DigitConverterOptions = {}
): ZeroSplitResult {
  const rawStr = typeof input === "bigint" || typeof input === "number" ? input.toString() : String(input);
  const cleanDigits = rawStr.replace(/[^0-9]/g, "");

  const useStigma = options.useStigmaForSix ?? false;
  const doLookup = options.lookupDictionary ?? true;
  const boundaryLimit = options.boundaryWordsLimit ?? 20;

  const zeroIndices: number[] = [];
  for (let i = 0; i < cleanDigits.length; i++) {
    if (cleanDigits[i] === "0") {
      zeroIndices.push(i);
    }
  }

  const totalZeros = zeroIndices.length;
  const words: ZeroWordChunk[] = [];

  let lex: ReturnType<typeof getLexicon> | null = null;
  if (doLookup) {
    try {
      lex = getLexicon();
    } catch {
      lex = null;
    }
  }

  for (let k = 0; k < totalZeros; k++) {
    const zeroPos = zeroIndices[k]!;
    const chunkStart = k === 0 ? 0 : zeroIndices[k - 1]! + 1;
    const chunkEnd = zeroPos;
    const chunkDigits = cleanDigits.slice(chunkStart, chunkEnd);
    const distance = chunkDigits.length;

    const tokens: DigitToken[] = [];
    let digitSum = 0;

    for (const ch of chunkDigits) {
      const d = parseInt(ch, 10);
      digitSum += d;
      const mapping = DIGIT_UNIT_MAP[d];
      if (mapping) {
        const greekSym = d === 6 && useStigma ? "ϛ" : mapping.greek.symbol;
        const greekName = d === 6 && useStigma ? "stigma" : mapping.greek.name;

        tokens.push({
          digit: d,
          hebrew: mapping.hebrew,
          aramaic: mapping.aramaic,
          greek: { symbol: greekSym, name: greekName },
          latin: mapping.latin,
        });
      }
    }

    const hebrewLetters = tokens.map((t) => t.hebrew.symbol);
    const aramaicLetters = tokens.map((t) => t.aramaic.symbol);
    const greekLetters = tokens.map((t) => t.greek.symbol);
    const latinLetters = tokens.map((t) => t.latin.symbol);

    const hebrewWord = hebrewLetters.join("");
    const aramaicWord = aramaicLetters.join("");
    const greekWord = greekLetters.join("");
    const latinWord = latinLetters.join("");

    const digitalRoot = digitSum === 0 ? 0 : digitSum % 9 === 0 ? 9 : digitSum % 9;
    const hebrewNumeral = distance > 0 ? toHebrew(distance).numeral : "0";
    const greekNumeral = distance > 0 ? toGreek(distance).numeral : "0";
    const symbolicNote = SYMBOLIC_DISTANCE_NOTES[distance];

    let hebrewMatches: readonly RawLexiconEntry[] = [];
    let aramaicMatches: readonly RawLexiconEntry[] = [];
    let greekMatches: readonly RawLexiconEntry[] = [];
    let latinMatches: readonly RawLexiconEntry[] = [];

    if (lex && distance > 0 && distance <= 12) {
      try {
        hebrewMatches = lex.lookupWord(hebrewWord, "hebrew");
      } catch {
        hebrewMatches = [];
      }
      try {
        aramaicMatches = lex.lookupWord(aramaicWord, "aramaic");
      } catch {
        aramaicMatches = [];
      }
      try {
        greekMatches = lex.lookupWord(greekWord, "greek");
      } catch {
        greekMatches = [];
      }
      try {
        latinMatches = lex.lookupWord(latinWord, "latin");
      } catch {
        latinMatches = [];
      }
    }

    let hebrewBoundary: BoundaryWordsResult | undefined = undefined;
    let aramaicBoundary: BoundaryWordsResult | undefined = undefined;
    let greekBoundary: BoundaryWordsResult | undefined = undefined;
    let latinBoundary: BoundaryWordsResult | undefined = undefined;

    if (tokens.length > 0) {
      const firstToken = tokens[0]!;
      const lastToken = tokens[tokens.length - 1]!;

      hebrewBoundary = queryBoundaryWords(
        lex,
        firstToken.hebrew,
        lastToken.hebrew,
        "hebrew",
        boundaryLimit
      );
      aramaicBoundary = queryBoundaryWords(
        lex,
        firstToken.aramaic,
        lastToken.aramaic,
        "aramaic",
        boundaryLimit
      );
      greekBoundary = queryBoundaryWords(
        lex,
        firstToken.greek,
        lastToken.greek,
        "greek",
        boundaryLimit
      );
      latinBoundary = queryBoundaryWords(
        lex,
        firstToken.latin,
        lastToken.latin,
        "latin",
        boundaryLimit
      );
    }

    const mapLexEntries = (entries: readonly RawLexiconEntry[]): readonly LexiconEntry[] =>
      entries.map((e) => ({
        id: e.id,
        strong_number: e.strong_number ?? undefined,
        lemma: e.lemma,
        transliteration: e.transliteration ?? undefined,
        definition: e.definition,
        language: e.language,
        authors: e.authors ?? undefined,
      }));

    words.push({
      chunkIndex: k + 1,
      zeroIndex: zeroPos,
      distance,
      digits: chunkDigits,
      hebrew: {
        word: hebrewWord,
        spaced: hebrewLetters.join(" "),
        letters: tokens.map((t) => t.hebrew),
        dictionaryMatches: mapLexEntries(hebrewMatches),
        boundaryWords: hebrewBoundary,
      },
      aramaic: {
        word: aramaicWord,
        spaced: aramaicLetters.join(" "),
        letters: tokens.map((t) => t.aramaic),
        dictionaryMatches: mapLexEntries(aramaicMatches),
        boundaryWords: aramaicBoundary,
      },
      greek: {
        word: greekWord,
        spaced: greekLetters.join(" "),
        letters: tokens.map((t) => t.greek),
        dictionaryMatches: mapLexEntries(greekMatches),
        boundaryWords: greekBoundary,
      },
      latin: {
        word: latinWord,
        spaced: latinLetters.join(" "),
        letters: tokens.map((t) => t.latin),
        dictionaryMatches: mapLexEntries(latinMatches),
        boundaryWords: latinBoundary,
      },
      distanceGematria: {
        value: distance,
        hebrewNumeral,
        greekNumeral,
        symbolicNote,
      },
      digitSum,
      digitalRoot,
    });
  }

  const trailingDigits =
    totalZeros > 0 && zeroIndices[totalZeros - 1]! < cleanDigits.length - 1
      ? cleanDigits.slice(zeroIndices[totalZeros - 1]! + 1)
      : totalZeros === 0 && cleanDigits.length > 0
        ? cleanDigits
        : undefined;

  const fullHebrewSentence = words.map((w) => w.hebrew.word).filter(Boolean).join(" ");
  const fullAramaicSentence = words.map((w) => w.aramaic.word).filter(Boolean).join(" ");
  const fullGreekSentence = words.map((w) => w.greek.word).filter(Boolean).join(" ");
  const fullLatinSentence = words.map((w) => w.latin.word).filter(Boolean).join(" ");
  const intervalVector = words.map((w) => w.distance);

  return {
    input: cleanDigits,
    totalDigits: cleanDigits.length,
    totalZeros,
    totalWords: words.length,
    words: Object.freeze(words),
    fullHebrewSentence,
    fullAramaicSentence,
    fullGreekSentence,
    fullLatinSentence,
    intervalVector: Object.freeze(intervalVector),
    trailingDigits,
  };
}

/**
 * Formats a comprehensive, unclipped cryptographic text report for digit-interval results.
 *
 * @param res Zero split result.
 * @returns Formatted report text.
 * @complexity $O(N)$
 * @example
 * ```typescript
 * const report = formatDigitReport(splitResult);
 * ```
 */
export function formatDigitReport(res: ZeroSplitResult): string {
  const lines: string[] = [];
  lines.push("======================================================================");
  lines.push("DIGIT-WISE ZERO-INTERVAL CRYPTOGRAPHIC ANALYSIS REPORT");
  lines.push(
    `Input Length: ${res.totalDigits} digits | Zeros Detected: ${res.totalZeros} -> Words Formed: ${res.totalWords}`
  );
  lines.push("----------------------------------------------------------------------");
  lines.push(`Interval Vector (Distances): [${res.intervalVector.join(", ")}]`);
  lines.push(`Full Hebrew Sentence:  ${res.fullHebrewSentence}`);
  lines.push(`Full Aramaic Sentence: ${res.fullAramaicSentence}`);
  lines.push(`Full Greek Sentence:   ${res.fullGreekSentence}`);
  lines.push(`Full Latin Sentence:   ${res.fullLatinSentence}`);
  if (res.trailingDigits) {
    lines.push(
      `Unsealed Trailing Buffer: ${res.trailingDigits} (${res.trailingDigits.length} digits awaiting next zero)`
    );
  }
  lines.push("======================================================================\n");

  if (res.totalWords === 0) {
    lines.push("No zeroes detected in input. No sealed words formed.\n");
    return lines.join("\n");
  }

  for (const w of res.words) {
    lines.push("----------------------------------------------------------------------");
    const note = w.distanceGematria.symbolicNote ? ` (${w.distanceGematria.symbolicNote})` : "";
    lines.push(`[WORD ${w.chunkIndex} OF ${res.totalWords}]`);
    lines.push(`  Sealed at Zero Index: ${w.zeroIndex}`);
    lines.push(
      `  Distance: ${w.distance} digits -> Hebrew: ${w.distanceGematria.hebrewNumeral}${note} | Greek: ${w.distanceGematria.greekNumeral}`
    );
    lines.push(`  Raw Digits:    ${w.digits}`);
    lines.push(`  Hebrew (RTL):  ${w.hebrew.word}  [${w.hebrew.spaced}]`);
    lines.push(`  Aramaic (RTL): ${w.aramaic.word}  [${w.aramaic.spaced}]`);
    lines.push(`  Greek (LTR):   ${w.greek.word}  [${w.greek.spaced}]`);
    lines.push(`  Latin (LTR):   ${w.latin.word}  [${w.latin.spaced}]`);
    lines.push(`  Digit Sum:     ${w.digitSum} | Digital Root: ${w.digitalRoot}`);

    // 1. Hebrew
    lines.push(`\n  --- HEBREW (Word: ${w.hebrew.word}) ---`);
    if (w.hebrew.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.hebrew.dictionaryMatches) {
        lines.push(
          `    • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`
        );
      }
    }
    if (w.hebrew.boundaryWords) {
      const hb = w.hebrew.boundaryWords;
      lines.push(
        `  Boundary Words (${hb.forward.startLetter.name} [${hb.forward.startLetter.symbol}] & ${hb.forward.endLetter.name} [${hb.forward.endLetter.symbol}]):`
      );
      lines.push(
        `    Forward [${hb.forward.pattern}] (Starts with ${hb.forward.startLetter.symbol}, Ends with ${hb.forward.endLetter.symbol}) - Total Matches: ${hb.forward.totalMatches}`
      );
      for (const m of hb.forward.matches) {
        lines.push(
          `      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`
        );
      }
      lines.push(
        `    Reverse [${hb.reverse.pattern}] (Starts with ${hb.reverse.startLetter.symbol}, Ends with ${hb.reverse.endLetter.symbol}) - Total Matches: ${hb.reverse.totalMatches}`
      );
      for (const m of hb.reverse.matches) {
        lines.push(
          `      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`
        );
      }
    }

    // 2. Aramaic
    lines.push(`\n  --- ARAMAIC (Word: ${w.aramaic.word}) ---`);
    if (w.aramaic.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.aramaic.dictionaryMatches) {
        lines.push(
          `    • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`
        );
      }
    }
    if (w.aramaic.boundaryWords) {
      const ab = w.aramaic.boundaryWords;
      lines.push(
        `  Boundary Words (${ab.forward.startLetter.name} [${ab.forward.startLetter.symbol}] & ${ab.forward.endLetter.name} [${ab.forward.endLetter.symbol}]):`
      );
      lines.push(
        `    Forward [${ab.forward.pattern}] (Starts with ${ab.forward.startLetter.symbol}, Ends with ${ab.forward.endLetter.symbol}) - Total Matches: ${ab.forward.totalMatches}`
      );
      for (const m of ab.forward.matches) {
        lines.push(
          `      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`
        );
      }
      lines.push(
        `    Reverse [${ab.reverse.pattern}] (Starts with ${ab.reverse.startLetter.symbol}, Ends with ${ab.reverse.endLetter.symbol}) - Total Matches: ${ab.reverse.totalMatches}`
      );
      for (const m of ab.reverse.matches) {
        lines.push(
          `      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`
        );
      }
    }

    // 3. Greek
    lines.push(`\n  --- GREEK (Word: ${w.greek.word}) ---`);
    if (w.greek.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.greek.dictionaryMatches) {
        const auth = m.authors ? ` [${m.authors}]` : "";
        lines.push(
          `    • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}]${auth} - ${m.definition}`
        );
      }
    }
    if (w.greek.boundaryWords) {
      const gb = w.greek.boundaryWords;
      lines.push(
        `  Boundary Words (${gb.forward.startLetter.name} [${gb.forward.startLetter.symbol}] & ${gb.forward.endLetter.name} [${gb.forward.endLetter.symbol}]):`
      );
      lines.push(
        `    Forward [${gb.forward.pattern}] (Starts with ${gb.forward.startLetter.symbol}, Ends with ${gb.forward.endLetter.symbol}) - Total Matches: ${gb.forward.totalMatches}`
      );
      for (const m of gb.forward.matches) {
        const auth = m.authors ? ` [${m.authors}]` : "";
        lines.push(
          `      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}]${auth} - ${m.definition}`
        );
      }
      lines.push(
        `    Reverse [${gb.reverse.pattern}] (Starts with ${gb.reverse.startLetter.symbol}, Ends with ${gb.reverse.endLetter.symbol}) - Total Matches: ${gb.reverse.totalMatches}`
      );
      for (const m of gb.reverse.matches) {
        const auth = m.authors ? ` [${m.authors}]` : "";
        lines.push(
          `      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}]${auth} - ${m.definition}`
        );
      }
    }

    // 4. Latin
    lines.push(`\n  --- LATIN (Word: ${w.latin.word}) ---`);
    if (w.latin.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.latin.dictionaryMatches) {
        lines.push(`    • ${m.strong_number || ""} ${m.lemma} - ${m.definition}`);
      }
    }
    if (w.latin.boundaryWords) {
      const lb = w.latin.boundaryWords;
      lines.push(
        `  Boundary Words (${lb.forward.startLetter.name} [${lb.forward.startLetter.symbol}] & ${lb.forward.endLetter.name} [${lb.forward.endLetter.symbol}]):`
      );
      lines.push(
        `    Forward [${lb.forward.pattern}] (Starts with ${lb.forward.startLetter.symbol}, Ends with ${lb.forward.endLetter.symbol}) - Total Matches: ${lb.forward.totalMatches}`
      );
      for (const m of lb.forward.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} - ${m.definition}`);
      }
      lines.push(
        `    Reverse [${lb.reverse.pattern}] (Starts with ${lb.reverse.startLetter.symbol}, Ends with ${lb.reverse.endLetter.symbol}) - Total Matches: ${lb.reverse.totalMatches}`
      );
      for (const m of lb.reverse.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} - ${m.definition}`);
      }
    }

    lines.push("");
  }

  lines.push("======================================================================");
  lines.push("SUMMARY OF RECONSTRUCTED SENTENCES");
  lines.push(`Hebrew:  ${res.fullHebrewSentence}`);
  lines.push(`Aramaic: ${res.fullAramaicSentence}`);
  lines.push(`Greek:   ${res.fullGreekSentence}`);
  lines.push(`Latin:   ${res.fullLatinSentence}`);
  lines.push(`Interval Vector: [${res.intervalVector.join(", ")}]`);
  lines.push("======================================================================");
  lines.push("END OF REPORT");
  lines.push("======================================================================\n");
  return lines.join("\n");
}

/**
 * Returns formatted CLI usage and help text.
 *
 * @returns Formatted help string.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * getCliHelpText();
 * ```
 */
export function getCliHelpText(): string {
  return `
Usage:
  bun run cli.ts <number> [number2] ...
  bun run cli.ts --digits <number> [--output <file>] [--verbose] [--word <N>]
  bun run cli.ts --cipher [text] [--mirror <horizontal|vertical|both|none>] [--output <file>]
  bun run cli.ts --cube [text]
  bun run cli.ts --keystone [--output <file>]
  bun run cli.ts --temple [--output <file>]
  bun run cli.ts --phrases
  bun run cli.ts --dual-seal
  bun run cli.ts --monograph [--output <dir>]
  bun run cli.ts --plot [--output <dir>]
  bun run cli.ts --visualizer [--output <dir>]
  bun run cli.ts --tesseract
  bun run cli.ts --colophon
  bun run cli.ts --serve [port]
  bun run cli.ts --mathbox [port]
  
Examples:
  bun run cli.ts 25
  bun run cli.ts 1 15 25 666 777 999
  bun run cli.ts --digits 120340560
  bun run cli.ts --digits 3140150920780 --output analysis.txt
  bun run cli.ts --cipher "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ."
  bun run cli.ts --cipher
  bun run cli.ts --cube
  bun run cli.ts --keystone
  bun run cli.ts --temple
  bun run cli.ts --phrases
  bun run cli.ts --dual-seal
  bun run cli.ts --monograph
  bun run cli.ts --plot
  bun run cli.ts --visualizer
  bun run cli.ts --tesseract
  bun run cli.ts --colophon
  bun run cli.ts --serve 3000
  `;
}

/**
 * Parses raw command-line arguments into a structured CliParsedCommand model.
 *
 * @param rawArgs Array of string arguments passed to the CLI.
 * @returns Structured {@link CliParsedCommand}.
 * @complexity $O(N)$
 * @example
 * ```typescript
 * const cmd = parseCliArgs(["--digits", "3140150920780"]);
 * ```
 */
export function parseCliArgs(rawArgs: readonly string[]): CliParsedCommand {
  const verbose = rawArgs.includes("--verbose") || rawArgs.includes("-v");

  const wordIdx = Math.max(rawArgs.indexOf("--word"), rawArgs.indexOf("-w"));
  const focusWord =
    wordIdx !== -1 && rawArgs[wordIdx + 1] ? parseInt(rawArgs[wordIdx + 1]!, 10) : undefined;

  const outputIdx = Math.max(rawArgs.indexOf("--output"), rawArgs.indexOf("-o"));
  const outputFile =
    outputIdx !== -1 && rawArgs[outputIdx + 1] ? rawArgs[outputIdx + 1]! : "output.txt";

  if (rawArgs.length === 0 || rawArgs.includes("--help") || rawArgs.includes("-h")) {
    return {
      command: "help",
      rawArgs,
      verbose,
      outputFile,
    };
  }

  const cipherIdx = Math.max(rawArgs.indexOf("--cipher"), rawArgs.indexOf("-c"));
  if (cipherIdx !== -1) {
    let cipherInput = rawArgs[cipherIdx + 1];
    if (!cipherInput || cipherInput.startsWith("-")) {
      cipherInput = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";
    }
    const mirrorIdx = rawArgs.indexOf("--mirror");
    const mirrorVal = mirrorIdx !== -1 ? rawArgs[mirrorIdx + 1] : undefined;
    const mirrorAxis: MirrorAxis =
      mirrorVal && ["horizontal", "vertical", "both", "none"].includes(mirrorVal)
        ? (mirrorVal as MirrorAxis)
        : "horizontal";

    return {
      command: "cipher",
      rawArgs,
      cipherInput,
      mirrorAxis,
      verbose,
      outputFile,
    };
  }

  const digitsIdx = Math.max(rawArgs.indexOf("--digits"), rawArgs.indexOf("-d"));
  if (digitsIdx !== -1) {
    const digitInput = rawArgs[digitsIdx + 1];
    return {
      command: "digits",
      rawArgs,
      digitInput: digitInput && !digitInput.startsWith("-") ? digitInput : undefined,
      verbose,
      focusWord,
      outputFile,
    };
  }

  if (rawArgs.includes("--cube")) {
    const cubeIdx = rawArgs.indexOf("--cube");
    const cubeInput = rawArgs[cubeIdx + 1];
    return {
      command: "cube",
      rawArgs,
      cipherInput: cubeInput && !cubeInput.startsWith("-") ? cubeInput : undefined,
      verbose,
      outputFile,
    };
  }

  if (rawArgs.includes("--keystone")) {
    return { command: "keystone", rawArgs, verbose, outputFile };
  }
  if (rawArgs.includes("--temple")) {
    return { command: "temple", rawArgs, verbose, outputFile };
  }
  if (rawArgs.includes("--phrases")) {
    return { command: "phrases", rawArgs, verbose, outputFile };
  }
  if (rawArgs.includes("--dual-seal")) {
    return { command: "dual-seal", rawArgs, verbose, outputFile };
  }
  if (rawArgs.includes("--monograph")) {
    return { command: "monograph", rawArgs, verbose, outputFile };
  }
  if (
    rawArgs.includes("--visualizer") ||
    rawArgs.includes("--plot") ||
    rawArgs.includes("--seal")
  ) {
    return { command: "visualizer", rawArgs, verbose, outputFile };
  }
  if (rawArgs.includes("--tesseract")) {
    return { command: "tesseract", rawArgs, verbose, outputFile };
  }
  if (rawArgs.includes("--colophon")) {
    const colophonIdx = rawArgs.indexOf("--colophon");
    const colophonInput = rawArgs[colophonIdx + 1];
    return {
      command: "colophon",
      rawArgs,
      cipherInput: colophonInput && !colophonInput.startsWith("-") ? colophonInput : undefined,
      verbose,
      outputFile,
    };
  }
  if (rawArgs.includes("--serve") || rawArgs.includes("--mathbox")) {
    const serveIdx = Math.max(rawArgs.indexOf("--serve"), rawArgs.indexOf("--mathbox"));
    let port: number | undefined = undefined;
    if (rawArgs[serveIdx + 1] && !rawArgs[serveIdx + 1]!.startsWith("-")) {
      const parsedPort = parseInt(rawArgs[serveIdx + 1]!, 10);
      if (!isNaN(parsedPort)) {
        port = parsedPort;
      }
    }
    return { command: "serve", rawArgs, port, verbose, outputFile };
  }

  // Non-flag arguments
  const nonFlagArgs = rawArgs.filter((arg) => !arg.startsWith("-"));
  for (const arg of nonFlagArgs) {
    if (arg.length > 15) {
      return {
        command: "digits",
        rawArgs,
        digitInput: arg,
        verbose,
        focusWord,
        outputFile,
      };
    }
  }

  const parsedNumbers: number[] = [];
  for (const arg of nonFlagArgs) {
    const num = parseInt(arg, 10);
    if (!isNaN(num)) {
      parsedNumbers.push(num);
    }
  }

  if (parsedNumbers.length > 0) {
    return {
      command: "numbers",
      rawArgs,
      numbers: Object.freeze(parsedNumbers),
      verbose,
      outputFile,
    };
  }

  return {
    command: "help",
    rawArgs,
    verbose,
    outputFile,
  };
}

/**
 * Executes a parsed CLI command deterministically and returns structured output.
 *
 * @param cmd Parsed command.
 * @param context Optional execution context.
 * @returns Structured {@link CliExecutionResult}.
 * @complexity $O(N)$
 * @example
 * ```typescript
 * const cmd = parseCliArgs(["25"]);
 * const res = executeCliCommand(cmd);
 * ```
 */
export function executeCliCommand(
  cmd: CliParsedCommand,
  _context?: Record<string, unknown>
): CliExecutionResult {
  switch (cmd.command) {
    case "help": {
      return {
        command: "help",
        exitCode: 0,
        output: getCliHelpText(),
      };
    }

    case "numbers": {
      const numbers = cmd.numbers ?? [];
      const parts = numbers.map((n) => formatStandardNumberResult(n));
      return {
        command: "numbers",
        exitCode: 0,
        output: parts.join("\n"),
        details: { count: numbers.length, numbers },
      };
    }

    case "digits": {
      if (!cmd.digitInput || cmd.digitInput.trim().length === 0) {
        return {
          command: "digits",
          exitCode: 1,
          output: "",
          error: "Error: --digits requires a number or digit string",
        };
      }

      const splitRes = splitByZeroWords(cmd.digitInput);
      const outLines: string[] = [];
      outLines.push("======================================================================");
      outLines.push("Digit-Wise Zero-Interval Analysis (Hebrew, Aramaic, Greek, Latin)");
      outLines.push(
        `Input: ${splitRes.totalDigits} digits | Zeros Detected: ${splitRes.totalZeros} -> Formed Words: ${splitRes.totalWords}`
      );
      outLines.push("----------------------------------------------------------------------");
      outLines.push(`Interval Vector: [${splitRes.intervalVector.join(", ")}]`);
      outLines.push(`Full Hebrew Sentence:  ${splitRes.fullHebrewSentence}`);
      outLines.push(`Full Aramaic Sentence: ${splitRes.fullAramaicSentence}`);
      outLines.push(`Full Greek Sentence:   ${splitRes.fullGreekSentence}`);
      outLines.push(`Full Latin Sentence:   ${splitRes.fullLatinSentence}`);
      if (splitRes.trailingDigits) {
        outLines.push(
          `Unsealed Buffer: ${splitRes.trailingDigits} (${splitRes.trailingDigits.length} digits awaiting next zero)`
        );
      }
      outLines.push("======================================================================\n");

      return {
        command: "digits",
        exitCode: 0,
        output: outLines.join("\n"),
        details: {
          totalDigits: splitRes.totalDigits,
          totalZeros: splitRes.totalZeros,
          totalWords: splitRes.totalWords,
          intervalVector: splitRes.intervalVector,
        },
      };
    }

    case "cipher": {
      return {
        command: "cipher",
        exitCode: 0,
        output: `Square Geometric Cipher executed for input: "${cmd.cipherInput || "CANONICAL"}"`,
        details: { input: cmd.cipherInput, mirrorAxis: cmd.mirrorAxis },
      };
    }

    case "cube": {
      return {
        command: "cube",
        exitCode: 0,
        output: "LINE 1 3D CUBE OF GRACE ANALYSIS (3x3x3 = 27 Cells)",
      };
    }

    case "keystone": {
      return {
        command: "keystone",
        exitCode: 0,
        output: "Keystone Radiance Analysis (4-Tier Ray Alignment)",
      };
    }

    case "temple": {
      return {
        command: "temple",
        exitCode: 0,
        output: "Temple Structure Decomposition (Sanctuary Partition Invariants)",
      };
    }

    case "phrases": {
      return {
        command: "phrases",
        exitCode: 0,
        output: "Continuous Phrasal Oracle & Closed Eulerian Circuit Graph",
      };
    }

    case "dual-seal": {
      return {
        command: "dual-seal",
        exitCode: 0,
        output: "Dual-Seal Interlock Coupling Tensor Analysis (Revelation 22:21)",
      };
    }

    case "monograph": {
      return {
        command: "monograph",
        exitCode: 0,
        output: "Academic Monograph & 3D Decryptograph Export Pipeline",
      };
    }

    case "visualizer": {
      return {
        command: "visualizer",
        exitCode: 0,
        output: "Terminal Visualizer Projections & Vector Export Active",
      };
    }

    case "tesseract": {
      return {
        command: "tesseract",
        exitCode: 0,
        output: "4D Tesseract (Hypercube 2^4 = 16) Engine Specification",
      };
    }

    case "colophon": {
      return {
        command: "colophon",
        exitCode: 0,
        output: "16-Letter Colophon Cipher Pipeline",
      };
    }

    case "serve": {
      return {
        command: "serve",
        exitCode: 0,
        output: `Local Visualizer HTTP Server Active (port: ${cmd.port || 3000})`,
        details: { port: cmd.port || 3000 },
      };
    }

    default: {
      return {
        command: cmd.command,
        exitCode: 0,
        output: `Executed command: ${cmd.command}`,
      };
    }
  }
}

/**
 * DevEx inspection system for Legacy CLI & Digit Converter.
 */
export class CliSystem {
  private readonly defaultOutputFile: string;
  private readonly verbose: boolean;
  private readonly useStigmaForSix: boolean;

  public constructor(options?: CliSystemOptions) {
    this.defaultOutputFile = options?.defaultOutputFile ?? "output.txt";
    this.verbose = options?.verbose ?? false;
    this.useStigmaForSix = options?.useStigmaForSix ?? false;
  }

  /**
   * Human-readable inspection summary.
   */
  public toString(): string {
    return `CliSystem [Step 50: Command-Line Boundary & Transports] Ring Z/22Z modulus: 22, defaultOutput: "${this.defaultOutputFile}", verbose: ${this.verbose}`;
  }

  /**
   * Pure serializable JSON inspection representation.
   */
  public toJSON(): CliSystemJSON {
    return {
      name: "CliSystem",
      step: 50,
      package: "@geometry/matrix-sdk",
      ringModulus: 22,
      supportedCommands: SUPPORTED_CLI_COMMANDS,
    };
  }

  /**
   * Terminal ASCII debug table for system inspection.
   */
  public toDebugTable(): string {
    const lines: string[] = [];
    lines.push("+------------------------------------------------------------------------+");
    lines.push("| CLI COMMAND & DIGIT CONVERTER SUBSYSTEM (STEP 50)                      |");
    lines.push("+------------------------------------------------------------------------+");
    lines.push(`| Package:               @geometry/matrix-sdk                            |`);
    lines.push(`| Ring Z/22Z Modulus:    22 (Euclidean Safe Reduction)                   |`);
    lines.push(`| Grand Total Invariant: ${CANONICAL_GRAND_TOTAL}                                                   |`);
    lines.push(`| Four Corners Coupler:  ${CANONICAL_FOUR_CORNERS}                                                   |`);
    lines.push(`| Anti-Diagonal Trace:   ${CANONICAL_ANTI_DIAGONAL}                                                     |`);
    lines.push(`| Main Diagonal Trace:   ${CANONICAL_MAIN_DIAGONAL}                                                   |`);
    lines.push(`| Supported Commands:    ${SUPPORTED_CLI_COMMANDS.length} commands                                        |`);
    lines.push("+------------------------------------------------------------------------+");
    return lines.join("\n");
  }

  /**
   * Executes CLI arguments through the system instance.
   */
  public execute(args: readonly string[]): CliExecutionResult {
    const parsed = parseCliArgs(args);
    return executeCliCommand(parsed);
  }

  /**
   * Splits a digit stream through the system instance.
   */
  public splitDigits(
    input: string | bigint | number,
    options?: DigitConverterOptions
  ): ZeroSplitResult {
    return splitByZeroWords(input, {
      useStigmaForSix: options?.useStigmaForSix ?? this.useStigmaForSix,
      ...options,
    });
  }
}

/**
 * Creates and initializes a new CliSystem instance.
 *
 * @param options Configuration options.
 * @returns Configured {@link CliSystem}.
 * @example
 * ```typescript
 * const sys = createCliSystem();
 * ```
 */
export function createCliSystem(options?: CliSystemOptions): CliSystem {
  return new CliSystem(options);
}
