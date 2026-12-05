/**
 * @file lexicon-table.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical algorithms
 * for TB-164: Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB).
 *
 * Mathematical Invariants:
 * - Ring Z/22Z Euclidean reduction: safeMod22(n) = ((n % 22) + 22) % 22 in [0, 21].
 * - Invariant Conservation: consonant multiset sum and mod22 residues are strictly conserved.
 * - Direction Classification: Direct (ABC), Hebrew Reverse (CBA), Anagrams (CAB, BCA, etc.).
 */

import type {
  AncientLanguage, Coordinate, ConsonantInfo, LexiconEntryReference,
  PermutationLetterDetail, PermutationTableConfig, PermutationTableInput,
  PermutationTableRow, PermutationTableSummary, ReadingDirection,
} from "./lexicon-table.models.ts";

const SOFIT_TO_MEDIAL: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ",
});

const mkC = (
  symbol: string, name: string, ordinal: number, gematria: number,
  transliteration: string, pronunciation: string,
  isSofit = false, finalForm: string | null = null, medialForm: string | null = null
): ConsonantInfo => ({ symbol, name, ordinal, gematria, transliteration, pronunciation, isSofit, finalForm, medialForm });

const CONSONANTS_DATA: readonly ConsonantInfo[] = Object.freeze([
  mkC("א", "Alef", 0, 1, "A", "ah"), mkC("ב", "Bet", 1, 2, "B", "beh"), mkC("ג", "Gimel", 2, 3, "G", "gim"),
  mkC("ד", "Dalet", 3, 4, "D", "dal"), mkC("ה", "He", 4, 5, "H", "heh"), mkC("ו", "Vav", 5, 6, "V", "vav"),
  mkC("ז", "Zayin", 6, 7, "Z", "zay"), mkC("ח", "Het", 7, 8, "Ch", "chet"), mkC("ט", "Tet", 8, 9, "T", "tet"),
  mkC("י", "Yod", 9, 10, "Y", "yod"), mkC("כ", "Kaf", 10, 20, "K", "kaf", false, "ך"),
  mkC("ך", "Final Kaf", 10, 20, "K", "kaf", true, null, "כ"), mkC("ל", "Lamed", 11, 30, "L", "lam"),
  mkC("מ", "Mem", 12, 40, "M", "mem", false, "ם"), mkC("ם", "Final Mem", 12, 40, "M", "mem", true, null, "מ"),
  mkC("נ", "Nun", 13, 50, "N", "noon", false, "ן"), mkC("ן", "Final Nun", 13, 50, "N", "noon", true, null, "נ"),
  mkC("ס", "Samekh", 14, 60, "S", "sam"), mkC("ע", "Ayin", 15, 70, "Ay", "eye"),
  mkC("פ", "Pe", 16, 80, "P", "peh", false, "ף"), mkC("ף", "Final Pe", 16, 80, "P", "peh", true, null, "פ"),
  mkC("צ", "Tsadi", 17, 90, "Ts", "tsad", false, "ץ"), mkC("ץ", "Final Tsadi", 17, 90, "Ts", "tsad", true, null, "צ"),
  mkC("ק", "Qof", 18, 100, "Q", "kof"), mkC("ר", "Resh", 19, 200, "R", "resh"),
  mkC("ש", "Shin", 20, 300, "Sh", "sheen"), mkC("ת", "Tav", 21, 400, "T", "tav"),
]);

const CONSONANT_MAP: Readonly<Record<string, ConsonantInfo>> = Object.freeze(
  Object.fromEntries(CONSONANTS_DATA.map((c) => [c.symbol, c]))
);

const mkL = (
  lemma: string, transliteration: string, pronunciation: string, definition: string,
  language: "hebrew" | "aramaic" = "hebrew", period = "biblical",
  strongNumber: string | null = null, source = "strongs"
): LexiconEntryReference => ({
  lemma, lemmaNormalized: lemma, transliteration, pronunciation, definition, language, source, period, strongNumber,
});

export const BUILTIN_SEMITIC_LEXICON: readonly LexiconEntryReference[] = Object.freeze([
  mkL("שלם", "Shalom", "sha-LOM", "peace, wholeness, to be complete", "hebrew", "biblical", "H7965"), mkL("שלום", "Shalom", "sha-LOM", "peace, wholeness, prosperity", "hebrew", "biblical", "H7965"),
  mkL("ברא", "Bara", "ba-RA", "to create, shape, form", "hebrew", "biblical", "H1254"), mkL("אמת", "Emet", "eh-MET", "truth, faithfulness, reliability", "hebrew", "biblical", "H571"),
  mkL("אור", "Or", "or", "light, daylight, illumination", "hebrew", "biblical", "H216"), mkL("אב", "Av", "av", "father, ancestor", "hebrew", "biblical", "H1"),
  mkL("אם", "Em", "em", "mother", "hebrew", "biblical", "H517"), mkL("רב", "Rav", "rav", "master, chief, great, abundant", "hebrew", "biblical", "H7227"),
  mkL("ממר", "Mamre", "mam-RE", "Mamre, strength, vigor, oak grove", "hebrew", "biblical", "H4471"), mkL("מרמ", "Maram", "ma-RAM", "height, elevated state, tall", "hebrew", "talmudic", null, "jastrow"),
  mkL("נאם", "Ne'um", "neh-OOM", "utterance, oracle, divine declaration", "hebrew", "biblical", "H5002"), mkL("מאן", "Man", "ma-AN", "vessel, utensil, instrument", "aramaic", "biblical", "H3984"),
  mkL("פטר", "Patar", "pa-TAR", "to open, firstborn", "hebrew", "biblical", "H6363"), mkL("מופת", "Mofet", "mo-FET", "sign, wonder, portent", "hebrew", "biblical", "H4159"),
  mkL("פאת", "Pe'at", "peh-AT", "corner, edge, boundary", "hebrew", "biblical", "H6285"), mkL("נתץ", "Nitaz", "nee-TAZ", "to break down, demolish", "hebrew", "biblical", "H5422"),
  mkL("טרפא", "Tirpa", "teer-PA", "leaf, cure, medical remedy", "aramaic", "talmudic", null, "jastrow"), mkL("מתת", "Mattat", "mat-TAT", "gift, reward, offering", "hebrew", "biblical", "H4991"),
]);

/**
 * Computes canonical Euclidean modulo residue in Ring Z/22Z: ((n % 22) + 22) % 22.
 * @param n Arbitrary integer coordinate or offset.
 * @returns Non-negative residue in [0, 21].
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { safeMod22 } from "./lexicon-table.service.ts";
 * console.log(safeMod22(-1)); // 21
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Resolves comprehensive metadata for a Semitic consonant.
 * @param letter Hebrew/Semitic consonant glyph.
 * @returns Complete consonant metadata descriptor.
 * @complexity $O(1)$ constant time.
 * @example
 * ```typescript
 * import { getConsonantDetails } from "./lexicon-table.service.ts";
 * const alef = getConsonantDetails("א");
 * console.log(alef.name); // "Alef"
 * ```
 */
export function getConsonantDetails(letter: string): ConsonantInfo {
  const found = CONSONANT_MAP[letter];
  if (found) return found;
  const medial = SOFIT_TO_MEDIAL[letter];
  if (medial && CONSONANT_MAP[medial]) {
    const m = CONSONANT_MAP[medial]!;
    return {
      symbol: letter, name: `Final ${m.name}`, ordinal: m.ordinal, gematria: m.gematria,
      transliteration: m.transliteration, pronunciation: m.pronunciation,
      isSofit: true, finalForm: null, medialForm: medial,
    };
  }
  return {
    symbol: letter, name: letter, ordinal: 0, gematria: 0,
    transliteration: letter, pronunciation: letter, isSofit: false,
    finalForm: null, medialForm: null,
  };
}

/**
 * Generates Latin transliteration for a sequence of Semitic letters.
 * @param letters Sequence of Semitic consonants.
 * @returns Hyphenated Latin transliteration string.
 * @complexity $O(N)$ where $N$ is letters length.
 */
export function transliterateLetters(letters: readonly string[]): string {
  return letters.map((l) => getConsonantDetails(l).transliteration).join("-");
}

/**
 * Generates phonetic pronunciation guide for non-Hebrew readers.
 * @param letters Sequence of Semitic consonants.
 * @returns Hyphenated phonetic pronunciation string.
 * @complexity $O(N)$ where $N$ is letters length.
 */
export function pronounceLetters(letters: readonly string[]): string {
  return letters.map((l) => getConsonantDetails(l).pronunciation).join("-");
}

/**
 * Computes traditional additive gematria value for a word or letter sequence.
 * @param letters Letter sequence or word string.
 * @returns Total gematria sum.
 * @complexity $O(N)$ where $N$ is letters length.
 */
export function calculateWordGematria(letters: readonly string[] | string): number {
  const arr = typeof letters === "string" ? letters.split("") : letters;
  let total = 0;
  for (const ch of arr) total += getConsonantDetails(ch).gematria;
  return total;
}

/**
 * Formats alphabetic order label for a permutation (e.g. [0,1,2] -> "ABC").
 * @param indices Sequence of original indices in permutation.
 * @returns String representation in A, B, C... notation.
 * @complexity $O(N)$ where $N$ is indices length.
 */
export function getOrderLabel(indices: readonly number[]): string {
  return indices.map((i) => String.fromCharCode(65 + i)).join("");
}

/**
 * Classifies reading direction: "direct" (ABC), "hebrew_reverse" (CBA), or "anagram".
 * @param indices Sequence of original indices in permutation.
 * @returns ReadingDirection classification.
 * @complexity $O(N)$ where $N$ is indices length.
 */
export function classifyReadingDirection(indices: readonly number[]): ReadingDirection {
  const n = indices.length;
  if (n <= 1) return "direct";
  let isDirect = true;
  let isReverse = true;
  for (let i = 0; i < n; i++) {
    if (indices[i] !== i) isDirect = false;
    if (indices[i] !== n - 1 - i) isReverse = false;
  }
  return isDirect ? "direct" : isReverse ? "hebrew_reverse" : "anagram";
}

function resolveLexicon(
  word: string, normalizedWord: string, config?: PermutationTableConfig
): LexiconEntryReference | null {
  if (config?.lexiconLookup) {
    const lookedUp = config.lexiconLookup(word) ?? config.lexiconLookup(normalizedWord);
    if (lookedUp) return lookedUp;
  }
  const customList = config?.customLexicon ?? [];
  for (const entry of customList) {
    if (entry.lemma === word || entry.lemmaNormalized === normalizedWord || entry.lemma === normalizedWord) return entry;
  }
  for (const entry of BUILTIN_SEMITIC_LEXICON) {
    if (entry.lemma === word || entry.lemmaNormalized === normalizedWord || entry.lemma === normalizedWord) return entry;
  }
  return null;
}

function generateIndexPermutations(n: number): number[][] {
  const result: number[][] = [];
  const current: number[] = [];
  const used = new Array<boolean>(n).fill(false);
  function backtrack(): void {
    if (current.length === n) {
      result.push([...current]);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = true;
      current.push(i);
      backtrack();
      current.pop();
      used[i] = false;
    }
  }
  backtrack();
  return result;
}

/**
 * Generates the complete Non-Hebrew Speaker Permutation Table.
 * @param input Word string, letter array, or object with coordinates.
 * @param config Configuration options.
 * @returns Comprehensive permutation table summary with DevEx inspection methods.
 * @complexity $O(N! \cdot N)$ where $N$ is the number of letters.
 */
export function generatePermutationTable(
  input: PermutationTableInput,
  config?: PermutationTableConfig
): PermutationTableSummary {
  let letters: string[];
  let coordinates: readonly Coordinate[] | null = config?.coordinates ?? null;

  if (typeof input === "string") {
    letters = input.split("");
  } else if (Array.isArray(input)) {
    letters = [...input];
  } else {
    const inputObj = input as { readonly letters: string | readonly string[]; readonly coordinates?: readonly Coordinate[] };
    letters = typeof inputObj.letters === "string" ? inputObj.letters.split("") : [...inputObj.letters];
    if (inputObj.coordinates) coordinates = inputObj.coordinates;
  }

  const n = letters.length;
  const inputWord = letters.join("");
  const totalGematria = calculateWordGematria(letters);
  const ringMod22 = safeMod22(totalGematria);

  if (n === 0) {
    return {
      inputLetters: [], inputWord: "", totalPermutations: 0, validWordCount: 0,
      rows: [], directRow: null, reverseRow: null, anagramRows: [],
      gematria: 0, ringMod22: 0,
      toString: () => "Non-Hebrew Permutation Table: empty input",
      toJSON: () => ({ totalPermutations: 0, rows: [] }),
      toDebugTable: () => "| # | Order | Dir |\n|---|-------|-----|",
    };
  }

  const rawIndexPerms = generateIndexPermutations(n);
  const directIndices = Array.from({ length: n }, (_, i) => i);
  const reverseIndices = Array.from({ length: n }, (_, i) => n - 1 - i);
  const orderedPerms: number[][] = [directIndices];
  if (n > 1) orderedPerms.push(reverseIndices);

  for (const perm of rawIndexPerms) {
    const isDir = perm.every((val, i) => val === i);
    const isRev = perm.every((val, i) => val === n - 1 - i);
    if (!isDir && !isRev) orderedPerms.push(perm);
  }

  const seenWords = new Set<string>();
  const builtRows: PermutationTableRow[] = [];

  for (const perm of orderedPerms) {
    const permLetters = perm.map((idx) => letters[idx]!);
    const word = permLetters.join("");
    if (seenWords.has(word)) continue;
    seenWords.add(word);

    const direction = classifyReadingDirection(perm);
    if (config?.includeReverse === false && direction === "hebrew_reverse") continue;
    if (config?.includeAnagrams === false && direction === "anagram") continue;

    const normalizedLetters = config?.normalizeSofit
      ? permLetters.map((ch) => SOFIT_TO_MEDIAL[ch] ?? ch)
      : [...permLetters];
    const normalizedWord = normalizedLetters.join("");
    const matched = resolveLexicon(word, normalizedWord, config);
    const isValidWord = matched !== null;

    if (config?.filterValidOnly && !isValidWord) continue;

    const letterDetails: PermutationLetterDetail[] = perm.map((idx, pos) => ({
      letter: permLetters[pos]!,
      normalizedLetter: normalizedLetters[pos]!,
      info: getConsonantDetails(permLetters[pos]!),
      coordinate: coordinates && coordinates[idx] ? coordinates[idx]! : null,
      originalIndex: idx,
    }));

    const permCoords: Coordinate[] | null = coordinates
      ? perm.map((idx) => coordinates![idx]!).filter((c): c is Coordinate => Boolean(c))
      : null;

    builtRows.push({
      permutationIndex: builtRows.length,
      orderLabel: getOrderLabel(perm),
      direction,
      indices: Object.freeze([...perm]),
      letters: Object.freeze([...permLetters]),
      letterDetails: Object.freeze(letterDetails),
      word,
      normalizedWord,
      transliteration: transliterateLetters(permLetters),
      pronunciation: pronounceLetters(permLetters),
      gematria: totalGematria,
      ringMod22,
      letterOrdinals: Object.freeze(permLetters.map((ch) => getConsonantDetails(ch).ordinal)),
      coordinates: permCoords ? Object.freeze(permCoords) : null,
      matchedEntry: matched,
      isValidWord,
      definition: matched ? matched.definition : "Unknown root",
      era: matched ? (matched.period ?? "ancient") : "unknown",
      language: matched ? (matched.language as AncientLanguage) : "unknown",
    });
    if (config?.limit !== undefined && builtRows.length >= config.limit) break;
  }

  const frozenRows = Object.freeze(builtRows);
  const directRow = frozenRows.find((r) => r.direction === "direct") ?? null;
  const reverseRow = frozenRows.find((r) => r.direction === "hebrew_reverse") ?? null;
  const anagramRows = Object.freeze(frozenRows.filter((r) => r.direction === "anagram"));
  const validWordCount = frozenRows.filter((r) => r.isValidWord).length;

  return {
    inputLetters: Object.freeze([...letters]),
    inputWord,
    totalPermutations: frozenRows.length,
    validWordCount,
    rows: frozenRows,
    directRow,
    reverseRow,
    anagramRows,
    gematria: totalGematria,
    ringMod22,

    toString(): string {
      const lines = [
        "=".repeat(80),
        "Non-Hebrew Permutation Table (ABC ➔ CBA ➔ CAB)",
        "=".repeat(80),
        `Input Word: ${inputWord} (Transliteration: ${transliterateLetters(letters)}, Pronunciation: ${pronounceLetters(letters)})`,
        `Total Permutations: ${frozenRows.length} | Valid Lexical Matches: ${validWordCount}`,
        `Additive Gematria Invariant: ${totalGematria} | Ring Z/22Z Invariant: ${ringMod22}`,
        "-".repeat(80),
      ];
      for (const r of frozenRows) {
        const marker = r.isValidWord ? "✔ [VALID]" : "✖ [UNMATCHED]";
        lines.push(`• [${r.orderLabel}] (${r.direction.toUpperCase()}): "${r.word}" -> "${r.transliteration}" | ${r.pronunciation} | Gem: ${r.gematria} (mod22=${r.ringMod22}) | ${marker} ${r.definition}`);
      }
      lines.push("=".repeat(80));
      return lines.join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        inputLetters: [...letters], inputWord, totalPermutations: frozenRows.length,
        validWordCount, gematria: totalGematria, ringMod22,
        rows: frozenRows.map((r) => ({
          permutationIndex: r.permutationIndex, orderLabel: r.orderLabel, direction: r.direction,
          word: r.word, normalizedWord: r.normalizedWord, transliteration: r.transliteration,
          pronunciation: r.pronunciation, gematria: r.gematria, ringMod22: r.ringMod22,
          coordinates: r.coordinates ? [...r.coordinates] : null, isValidWord: r.isValidWord,
          definition: r.definition, era: r.era, language: r.language,
        })),
      };
    },

    toDebugTable(): string {
      const header = "| # | Order | Dir            | Word       | Translit       | Pronun         | Gem   | Mod22 | Coordinates           | Valid | Era       | Definition";
      const divider = "|---|-------|----------------|------------|----------------|----------------|-------|-------|-----------------------|-------|-----------|---------------------------------";
      const body = frozenRows.map((r) => {
        const idx = String(r.permutationIndex + 1).padEnd(2);
        const order = r.orderLabel.padEnd(5);
        const dir = r.direction.padEnd(14);
        const word = r.word.padEnd(10);
        const translit = r.transliteration.padEnd(14);
        const pronun = r.pronunciation.padEnd(14);
        const gem = String(r.gematria).padStart(5);
        const mod = String(r.ringMod22).padStart(5);
        const coordStr = r.coordinates ? r.coordinates.map((c) => `(${c[0]},${c[1]})`).join("➔") : "None";
        const coords = coordStr.padEnd(21);
        const valid = (r.isValidWord ? "YES" : "NO").padEnd(5);
        const era = r.era.padEnd(9);
        return `| ${idx} | ${order} | ${dir} | ${word} | ${translit} | ${pronun} | ${gem} | ${mod} | ${coords} | ${valid} | ${era} | ${r.definition}`;
      });
      return [header, divider, ...body].join("\n");
    },
  };
}
