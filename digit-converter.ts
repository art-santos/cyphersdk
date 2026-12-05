import { hebrewMathLookup, greekMathLookup } from "./tables.ts";
import { toHebrew, toGreek } from "./calculator.ts";
import { getLexicon, type LexiconEntry } from "./dictionary.ts";

export interface DigitToken {
  readonly digit: number;
  readonly hebrew: {
    readonly symbol: string;
    readonly name: string;
  };
  readonly aramaic: {
    readonly symbol: string;
    readonly name: string;
  };
  readonly greek: {
    readonly symbol: string;
    readonly name: string;
  };
  readonly latin: {
    readonly symbol: string;
    readonly name: string;
  };
}

export type LetterToken = DigitToken;

export interface BoundaryDirectionResult {
  readonly pattern: string;                // e.g. "א...ב", "α...β", "a...b"
  readonly startLetter: { readonly symbol: string; readonly name: string };
  readonly endLetter: { readonly symbol: string; readonly name: string };
  readonly totalMatches: number;
  readonly matches: readonly LexiconEntry[];
}

export interface BoundaryWordsResult {
  readonly forward: BoundaryDirectionResult; // A -> B (starts with A, ends with B)
  readonly reverse: BoundaryDirectionResult; // B -> A (starts with B, ends with A)
}

export interface LanguageWordData {
  readonly word: string;
  readonly spaced: string;
  readonly letters: readonly { readonly symbol: string; readonly name: string }[];
  readonly dictionaryMatches: readonly LexiconEntry[];
  readonly boundaryWords?: BoundaryWordsResult;
}

export interface ZeroWordChunk {
  readonly chunkIndex: number;         // 1 to K
  readonly zeroIndex: number;          // Index of the 0 that sealed this word in the input stream
  readonly distance: number;           // Count of digits in this chunk
  readonly digits: string;             // Raw digits
  readonly hebrew: LanguageWordData;
  readonly aramaic: LanguageWordData;
  readonly greek: LanguageWordData;
  readonly latin: LanguageWordData;
  readonly distanceGematria: {
    readonly value: number;
    readonly hebrewNumeral: string;    // e.g. "ל״ב"
    readonly greekNumeral: string;     // e.g. "λβʹ"
    readonly symbolicNote?: string;
  };
  readonly digitSum: number;
  readonly digitalRoot: number;
}

export interface ZeroSplitResult {
  readonly input: string;
  readonly totalDigits: number;
  readonly totalZeros: number;         // K
  readonly totalWords: number;         // Strictly equal to totalZeros
  readonly words: readonly ZeroWordChunk[];
  readonly fullHebrewSentence: string;
  readonly fullAramaicSentence: string;
  readonly fullGreekSentence: string;
  readonly fullLatinSentence: string;
  readonly intervalVector: readonly number[]; // [L_1, L_2, ..., L_K]
  readonly trailingDigits?: string;    // Digits following the last zero (unsealed)
}

export interface DigitConverterOptions {
  readonly useStigmaForSix?: boolean;
  readonly lookupDictionary?: boolean;     // default true
  readonly boundaryWordsLimit?: number;    // default 20
}

// Fixed unit mapping 1-9 for all 4 languages
const DIGIT_UNIT_MAP: Record<
  number,
  {
    hebrew: { symbol: string; name: string };
    aramaic: { symbol: string; name: string };
    greek: { symbol: string; name: string };
    latin: { symbol: string; name: string };
  }
> = {
  1: {
    hebrew: { symbol: hebrewMathLookup.aleph.symbol, name: "aleph" },
    aramaic: { symbol: hebrewMathLookup.aleph.symbol, name: "aleph" },
    greek: { symbol: greekMathLookup.alpha.symbol, name: "alpha" },
    latin: { symbol: "a", name: "a" }
  },
  2: {
    hebrew: { symbol: hebrewMathLookup.bet.symbol, name: "bet" },
    aramaic: { symbol: hebrewMathLookup.bet.symbol, name: "bet" },
    greek: { symbol: greekMathLookup.beta.symbol, name: "beta" },
    latin: { symbol: "b", name: "b" }
  },
  3: {
    hebrew: { symbol: hebrewMathLookup.gimel.symbol, name: "gimel" },
    aramaic: { symbol: hebrewMathLookup.gimel.symbol, name: "gimel" },
    greek: { symbol: greekMathLookup.gamma.symbol, name: "gamma" },
    latin: { symbol: "c", name: "c" }
  },
  4: {
    hebrew: { symbol: hebrewMathLookup.dalet.symbol, name: "dalet" },
    aramaic: { symbol: hebrewMathLookup.dalet.symbol, name: "dalet" },
    greek: { symbol: greekMathLookup.delta.symbol, name: "delta" },
    latin: { symbol: "d", name: "d" }
  },
  5: {
    hebrew: { symbol: hebrewMathLookup.he.symbol, name: "he" },
    aramaic: { symbol: hebrewMathLookup.he.symbol, name: "he" },
    greek: { symbol: greekMathLookup.epsilon.symbol, name: "epsilon" },
    latin: { symbol: "e", name: "e" }
  },
  6: {
    hebrew: { symbol: hebrewMathLookup.vav.symbol, name: "vav" },
    aramaic: { symbol: hebrewMathLookup.vav.symbol, name: "vav" },
    greek: { symbol: greekMathLookup.digamma.symbol, name: "digamma" },
    latin: { symbol: "f", name: "f" }
  },
  7: {
    hebrew: { symbol: hebrewMathLookup.zayin.symbol, name: "zayin" },
    aramaic: { symbol: hebrewMathLookup.zayin.symbol, name: "zayin" },
    greek: { symbol: greekMathLookup.zeta.symbol, name: "zeta" },
    latin: { symbol: "g", name: "g" }
  },
  8: {
    hebrew: { symbol: hebrewMathLookup.het.symbol, name: "het" },
    aramaic: { symbol: hebrewMathLookup.het.symbol, name: "het" },
    greek: { symbol: greekMathLookup.eta.symbol, name: "eta" },
    latin: { symbol: "h", name: "h" }
  },
  9: {
    hebrew: { symbol: hebrewMathLookup.tet.symbol, name: "tet" },
    aramaic: { symbol: hebrewMathLookup.tet.symbol, name: "tet" },
    greek: { symbol: greekMathLookup.theta.symbol, name: "theta" },
    latin: { symbol: "i", name: "i" }
  }
};

const SYMBOLIC_DISTANCE_NOTES: Record<number, string> = {
  3: "אָב (Father) / Divine Unity in Trinity",
  7: "Validator / Sabbath / Menorah",
  10: "י (Yod) / 10 Sefirot / Decalogue",
  17: "טוֹב (Good)",
  26: "יהוה (YHWH / Tetragrammaton)",
  32: "לֵב (Heart) / 32 Paths of Wisdom",
  42: "42-Letter Divine Name",
  72: "Shem HaMephorash (72 Names)",
  100: "ק (Qof) / Century"
};

/**
 * Helper to query bidirectional boundary words for a given language.
 */
function queryBoundaryWords(
  lex: ReturnType<typeof getLexicon>,
  firstSym: { symbol: string; name: string },
  lastSym: { symbol: string; name: string },
  lang: "hebrew" | "greek" | "latin" | "aramaic",
  limit: number
): BoundaryWordsResult {
  let fwdMatches: LexiconEntry[] = [];
  let revMatches: LexiconEntry[] = [];

  try {
    fwdMatches = lex.searchByLetters({
      startsWith: firstSym.symbol,
      endsWith: lastSym.symbol,
      language: lang,
      limit
    });
  } catch {
    fwdMatches = [];
  }

  try {
    revMatches = lex.searchByLetters({
      startsWith: lastSym.symbol,
      endsWith: firstSym.symbol,
      language: lang,
      limit
    });
  } catch {
    revMatches = [];
  }

  return {
    forward: {
      pattern: `${firstSym.symbol}...${lastSym.symbol}`,
      startLetter: firstSym,
      endLetter: lastSym,
      totalMatches: fwdMatches.length,
      matches: fwdMatches
    },
    reverse: {
      pattern: `${lastSym.symbol}...${firstSym.symbol}`,
      startLetter: lastSym,
      endLetter: firstSym,
      totalMatches: revMatches.length,
      matches: revMatches
    }
  };
}

/**
 * Split a number by zeroes into exactly K chunks (words), where each 0 acts as a word seal.
 * If the number has K zeroes, it produces exactly K chunks.
 * For each chunk, boundary words are queried across Hebrew, Aramaic, Greek, and Latin.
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
        const greekSym = d === 6 && useStigma ? greekMathLookup.stigma.symbol : mapping.greek.symbol;
        const greekName = d === 6 && useStigma ? "stigma" : mapping.greek.name;

        tokens.push({
          digit: d,
          hebrew: mapping.hebrew,
          aramaic: mapping.aramaic,
          greek: { symbol: greekSym, name: greekName },
          latin: mapping.latin
        });
      }
    }

    const hebrewLetters = tokens.map(t => t.hebrew.symbol);
    const aramaicLetters = tokens.map(t => t.aramaic.symbol);
    const greekLetters = tokens.map(t => t.greek.symbol);
    const latinLetters = tokens.map(t => t.latin.symbol);

    const hebrewWord = hebrewLetters.join("");
    const aramaicWord = aramaicLetters.join("");
    const greekWord = greekLetters.join("");
    const latinWord = latinLetters.join("");

    const digitalRoot = digitSum === 0 ? 0 : digitSum % 9 === 0 ? 9 : digitSum % 9;

    const hebrewNumeral = distance > 0 ? toHebrew(distance).numeral : "0";
    const greekNumeral = distance > 0 ? toGreek(distance).numeral : "0";
    const symbolicNote = SYMBOLIC_DISTANCE_NOTES[distance];

    // Optional dictionary exact lookup for formed words
    let hebrewMatches: LexiconEntry[] = [];
    let aramaicMatches: LexiconEntry[] = [];
    let greekMatches: LexiconEntry[] = [];
    let latinMatches: LexiconEntry[] = [];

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

    // Bidirectional Boundary Words Lookup for all 4 languages
    let hebrewBoundary: BoundaryWordsResult | undefined = undefined;
    let aramaicBoundary: BoundaryWordsResult | undefined = undefined;
    let greekBoundary: BoundaryWordsResult | undefined = undefined;
    let latinBoundary: BoundaryWordsResult | undefined = undefined;

    if (lex && tokens.length > 0) {
      const firstToken = tokens[0]!;
      const lastToken = tokens[tokens.length - 1]!;

      // 1. Hebrew
      hebrewBoundary = queryBoundaryWords(
        lex,
        firstToken.hebrew,
        lastToken.hebrew,
        "hebrew",
        boundaryLimit
      );

      // 2. Aramaic
      aramaicBoundary = queryBoundaryWords(
        lex,
        firstToken.aramaic,
        lastToken.aramaic,
        "aramaic",
        boundaryLimit
      );

      // 3. Greek
      greekBoundary = queryBoundaryWords(
        lex,
        firstToken.greek,
        lastToken.greek,
        "greek",
        boundaryLimit
      );

      // 4. Latin
      latinBoundary = queryBoundaryWords(
        lex,
        firstToken.latin,
        lastToken.latin,
        "latin",
        boundaryLimit
      );
    }

    words.push({
      chunkIndex: k + 1,
      zeroIndex: zeroPos,
      distance,
      digits: chunkDigits,
      hebrew: {
        word: hebrewWord,
        spaced: hebrewLetters.join(" "),
        letters: tokens.map(t => t.hebrew),
        dictionaryMatches: hebrewMatches,
        boundaryWords: hebrewBoundary
      },
      aramaic: {
        word: aramaicWord,
        spaced: aramaicLetters.join(" "),
        letters: tokens.map(t => t.aramaic),
        dictionaryMatches: aramaicMatches,
        boundaryWords: aramaicBoundary
      },
      greek: {
        word: greekWord,
        spaced: greekLetters.join(" "),
        letters: tokens.map(t => t.greek),
        dictionaryMatches: greekMatches,
        boundaryWords: greekBoundary
      },
      latin: {
        word: latinWord,
        spaced: latinLetters.join(" "),
        letters: tokens.map(t => t.latin),
        dictionaryMatches: latinMatches,
        boundaryWords: latinBoundary
      },
      distanceGematria: {
        value: distance,
        hebrewNumeral,
        greekNumeral,
        symbolicNote
      },
      digitSum,
      digitalRoot
    });
  }

  const trailingDigits =
    totalZeros > 0 && zeroIndices[totalZeros - 1]! < cleanDigits.length - 1
      ? cleanDigits.slice(zeroIndices[totalZeros - 1]! + 1)
      : undefined;

  const fullHebrewSentence = words.map(w => w.hebrew.word).filter(Boolean).join(" ");
  const fullAramaicSentence = words.map(w => w.aramaic.word).filter(Boolean).join(" ");
  const fullGreekSentence = words.map(w => w.greek.word).filter(Boolean).join(" ");
  const fullLatinSentence = words.map(w => w.latin.word).filter(Boolean).join(" ");
  const intervalVector = words.map(w => w.distance);

  return {
    input: cleanDigits,
    totalDigits: cleanDigits.length,
    totalZeros,
    totalWords: words.length,
    words,
    fullHebrewSentence,
    fullAramaicSentence,
    fullGreekSentence,
    fullLatinSentence,
    intervalVector,
    trailingDigits
  };
}

/**
 * Format a comprehensive, unclipped text report containing Hebrew, Aramaic, Greek, and Latin words.
 */
export function formatReport(res: ZeroSplitResult): string {
  const lines: string[] = [];
  lines.push("======================================================================");
  lines.push("DIGIT-WISE ZERO-INTERVAL CRYPTOGRAPHIC ANALYSIS REPORT");
  lines.push(`Input Length: ${res.totalDigits} digits | Zeros Detected: ${res.totalZeros} -> Words Formed: ${res.totalWords}`);
  lines.push("----------------------------------------------------------------------");
  lines.push(`Interval Vector (Distances): [${res.intervalVector.join(", ")}]`);
  lines.push(`Full Hebrew Sentence:  ${res.fullHebrewSentence}`);
  lines.push(`Full Aramaic Sentence: ${res.fullAramaicSentence}`);
  lines.push(`Full Greek Sentence:   ${res.fullGreekSentence}`);
  lines.push(`Full Latin Sentence:   ${res.fullLatinSentence}`);
  if (res.trailingDigits) {
    lines.push(`Unsealed Trailing Buffer: ${res.trailingDigits} (${res.trailingDigits.length} digits awaiting next zero)`);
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
    lines.push(`  Distance: ${w.distance} digits -> Hebrew: ${w.distanceGematria.hebrewNumeral}${note} | Greek: ${w.distanceGematria.greekNumeral}`);
    lines.push(`  Raw Digits:    ${w.digits}`);
    lines.push(`  Hebrew (RTL):  ${w.hebrew.word}  [${w.hebrew.spaced}]`);
    lines.push(`  Aramaic (RTL): ${w.aramaic.word}  [${w.aramaic.spaced}]`);
    lines.push(`  Greek (LTR):   ${w.greek.word}  [${w.greek.spaced}]`);
    lines.push(`  Latin (LTR):   ${w.latin.word}  [${w.latin.spaced}]`);
    lines.push(`  Digit Sum:     ${w.digitSum} | Digital Root: ${w.digitalRoot}`);

    // 1. Hebrew Section
    lines.push(`\n  --- HEBREW (Word: ${w.hebrew.word}) ---`);
    if (w.hebrew.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.hebrew.dictionaryMatches) {
        lines.push(`    • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`);
      }
    }
    if (w.hebrew.boundaryWords) {
      const hb = w.hebrew.boundaryWords;
      lines.push(`  Boundary Words (${hb.forward.startLetter.name} [${hb.forward.startLetter.symbol}] & ${hb.forward.endLetter.name} [${hb.forward.endLetter.symbol}]):`);
      lines.push(`    Forward [${hb.forward.pattern}] (Starts with ${hb.forward.startLetter.symbol}, Ends with ${hb.forward.endLetter.symbol}) - Total Matches: ${hb.forward.totalMatches}`);
      for (const m of hb.forward.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`);
      }
      lines.push(`    Reverse [${hb.reverse.pattern}] (Starts with ${hb.reverse.startLetter.symbol}, Ends with ${hb.reverse.endLetter.symbol}) - Total Matches: ${hb.reverse.totalMatches}`);
      for (const m of hb.reverse.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`);
      }
    }

    // 2. Aramaic Section
    lines.push(`\n  --- ARAMAIC (Word: ${w.aramaic.word}) ---`);
    if (w.aramaic.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.aramaic.dictionaryMatches) {
        lines.push(`    • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`);
      }
    }
    if (w.aramaic.boundaryWords) {
      const ab = w.aramaic.boundaryWords;
      lines.push(`  Boundary Words (${ab.forward.startLetter.name} [${ab.forward.startLetter.symbol}] & ${ab.forward.endLetter.name} [${ab.forward.endLetter.symbol}]):`);
      lines.push(`    Forward [${ab.forward.pattern}] (Starts with ${ab.forward.startLetter.symbol}, Ends with ${ab.forward.endLetter.symbol}) - Total Matches: ${ab.forward.totalMatches}`);
      for (const m of ab.forward.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`);
      }
      lines.push(`    Reverse [${ab.reverse.pattern}] (Starts with ${ab.reverse.startLetter.symbol}, Ends with ${ab.reverse.endLetter.symbol}) - Total Matches: ${ab.reverse.totalMatches}`);
      for (const m of ab.reverse.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}] - ${m.definition}`);
      }
    }

    // 3. Greek Section
    lines.push(`\n  --- GREEK (Word: ${w.greek.word}) ---`);
    if (w.greek.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.greek.dictionaryMatches) {
        const auth = m.authors ? ` [${m.authors}]` : "";
        lines.push(`    • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}]${auth} - ${m.definition}`);
      }
    }
    if (w.greek.boundaryWords) {
      const gb = w.greek.boundaryWords;
      lines.push(`  Boundary Words (${gb.forward.startLetter.name} [${gb.forward.startLetter.symbol}] & ${gb.forward.endLetter.name} [${gb.forward.endLetter.symbol}]):`);
      lines.push(`    Forward [${gb.forward.pattern}] (Starts with ${gb.forward.startLetter.symbol}, Ends with ${gb.forward.endLetter.symbol}) - Total Matches: ${gb.forward.totalMatches}`);
      for (const m of gb.forward.matches) {
        const auth = m.authors ? ` [${m.authors}]` : "";
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}]${auth} - ${m.definition}`);
      }
      lines.push(`    Reverse [${gb.reverse.pattern}] (Starts with ${gb.reverse.startLetter.symbol}, Ends with ${gb.reverse.endLetter.symbol}) - Total Matches: ${gb.reverse.totalMatches}`);
      for (const m of gb.reverse.matches) {
        const auth = m.authors ? ` [${m.authors}]` : "";
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} [${m.transliteration || ""}]${auth} - ${m.definition}`);
      }
    }

    // 4. Latin Section
    lines.push(`\n  --- LATIN (Word: ${w.latin.word}) ---`);
    if (w.latin.dictionaryMatches.length > 0) {
      lines.push("  Exact Dictionary Matches:");
      for (const m of w.latin.dictionaryMatches) {
        lines.push(`    • ${m.strong_number || ""} ${m.lemma} - ${m.definition}`);
      }
    }
    if (w.latin.boundaryWords) {
      const lb = w.latin.boundaryWords;
      lines.push(`  Boundary Words (${lb.forward.startLetter.name} [${lb.forward.startLetter.symbol}] & ${lb.forward.endLetter.name} [${lb.forward.endLetter.symbol}]):`);
      lines.push(`    Forward [${lb.forward.pattern}] (Starts with ${lb.forward.startLetter.symbol}, Ends with ${lb.forward.endLetter.symbol}) - Total Matches: ${lb.forward.totalMatches}`);
      for (const m of lb.forward.matches) {
        lines.push(`      • ${m.strong_number || ""} ${m.lemma} - ${m.definition}`);
      }
      lines.push(`    Reverse [${lb.reverse.pattern}] (Starts with ${lb.reverse.startLetter.symbol}, Ends with ${lb.reverse.endLetter.symbol}) - Total Matches: ${lb.reverse.totalMatches}`);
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
 * Save a complete text report to disk.
 */
export async function saveReport(res: ZeroSplitResult, filePath = "output.txt"): Promise<string> {
  const report = formatReport(res);
  await Bun.write(filePath, report);
  return filePath;
}
