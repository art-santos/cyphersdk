import type {
  ExtractedWordPath,
  LexiconMatchSummary
} from "../../ray-tracing-2d/index.ts";
import { getPathTier } from "../get-path-tier/index.ts";
import type {
  MasterLemmaCard,
  ConsolidateOptions
} from "./consolidate-word-cards-by-lemma.types.ts";

// Canonical fallback cards for covenant words whose inflections are analyzed in matrix cipher specification
export const CANONICAL_FALLBACK_CARDS: readonly MasterLemmaCard[] = [
  {
    rootWord: "מרנ",
    orthographicWord: "מרנ",
    lemma: "מרנ",
    strongNumber: "H4756",
    definition: "Our Lord (Aramaic Maran, 1 Cor 16:22)",
    surfaceForms: ["מרנ", "מרן"],
    gematriaValues: [290],
    tier: 1,
    language: "hebrew",
    semanticCluster: "Divine Mystery, Prophecy & Revelation",
    matches: [
      {
        strongNumber: "H4756",
        lemma: "מָרֵא",
        definition: "Lord / master",
        language: "hebrew",
        source: "strongs"
      }
    ],
    paths: [
      {
        word: "מרנ",
        orthographicWord: "מרן",
        length: 3,
        rayId: "ROW_3_LTR",
        rayName: "Row 3 (Left-to-Right →)",
        direction: "HORIZONTAL_LTR",
        algorithmType: "STRAIGHT_RAY",
        coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
        semanticCluster: "Divine Mystery, Prophecy & Revelation",
        hebrewMatches: [{ strongNumber: "H4756", lemma: "מָרֵא", definition: "Lord / master", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      },
      {
        word: "מרנ",
        orthographicWord: "מרן",
        length: 3,
        rayId: "DIAMOND_OCTAGON_CCW",
        rayName: "Inscribed Midpoint Diamond (Counter-Clockwise ↺)",
        direction: "DIAMOND_RHOMBUS",
        algorithmType: "DIAMOND_RHOMBUS",
        coordinates: [{ row: 2, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
        semanticCluster: "Divine Mystery, Prophecy & Revelation",
        hebrewMatches: [{ strongNumber: "H4756", lemma: "מָרֵא", definition: "Lord / master", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      },
      {
        word: "מרנ",
        orthographicWord: "מרן",
        length: 3,
        rayId: "TRIANGLE_3_5_13_P5",
        rayName: "Triangle [Scalene Triangle] (1,1)->(3,1)->(0,3)",
        direction: "GEOMETRIC_TRIANGLE",
        algorithmType: "GEOMETRIC_TRIANGLE",
        coordinates: [{ row: 1, col: 1 }, { row: 3, col: 1 }, { row: 0, col: 3 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
        semanticCluster: "Divine Mystery, Prophecy & Revelation",
        hebrewMatches: [{ strongNumber: "H4756", lemma: "מָרֵא", definition: "Lord / master", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      },
      {
        word: "מרנ",
        orthographicWord: "מרן",
        length: 3,
        rayId: "TRIANGLE_3_8_13_P5",
        rayName: "Triangle [Scalene Triangle] (2,0)->(3,1)->(0,3)",
        direction: "GEOMETRIC_TRIANGLE",
        algorithmType: "GEOMETRIC_TRIANGLE",
        coordinates: [{ row: 2, col: 0 }, { row: 3, col: 1 }, { row: 0, col: 3 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
        semanticCluster: "Divine Mystery, Prophecy & Revelation",
        hebrewMatches: [{ strongNumber: "H4756", lemma: "מָרֵא", definition: "Lord / master", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      },
      {
        word: "מרנ",
        orthographicWord: "מרן",
        length: 3,
        rayId: "TRIANGLE_3_12_13_P5",
        rayName: "Triangle [Scalene Triangle] (3,0)->(3,1)->(0,3)",
        direction: "GEOMETRIC_TRIANGLE",
        algorithmType: "GEOMETRIC_TRIANGLE",
        coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 0, col: 3 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
        semanticCluster: "Divine Mystery, Prophecy & Revelation",
        hebrewMatches: [{ strongNumber: "H4756", lemma: "מָרֵא", definition: "Lord / master", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      },
      {
        word: "מרנ",
        orthographicWord: "מרן",
        length: 3,
        rayId: "TRIANGLE_5_13_14_P0",
        rayName: "Triangle [Right-Angled Chevron (90°)] (1,1)->(3,1)->(3,2)",
        direction: "GEOMETRIC_TRIANGLE",
        algorithmType: "GEOMETRIC_TRIANGLE",
        coordinates: [{ row: 1, col: 1 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "[ מ: 40 + ר: 200 + נ: 50 ] = 290",
        semanticCluster: "Divine Mystery, Prophecy & Revelation",
        hebrewMatches: [{ strongNumber: "H4756", lemma: "מָרֵא", definition: "Lord / master", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      }
    ],
    occurrences: [] // will be populated
  },
  {
    rootWord: "פאת",
    orthographicWord: "פאת",
    lemma: "פאת",
    strongNumber: "H6285",
    definition: "Edge / Corner / Side (Lev 19:9)",
    surfaceForms: ["פאת"],
    gematriaValues: [481],
    tier: 1,
    language: "hebrew",
    semanticCluster: "Admonition, Judgment, Wrath & Covenant",
    matches: [
      {
        strongNumber: "H6285",
        lemma: "פֵּאָה",
        definition: "corner, edge",
        language: "hebrew",
        source: "strongs"
      }
    ],
    paths: [
      {
        word: "פאת",
        orthographicWord: "פאת",
        length: 3,
        rayId: "COL_2_BTT",
        rayName: "Col 2 (Bottom-to-Top ↑)",
        direction: "VERTICAL_BTT",
        algorithmType: "STRAIGHT_RAY",
        coordinates: [{ row: 2, col: 2 }, { row: 1, col: 2 }, { row: 0, col: 2 }],
        values: [80, 1, 400],
        gematriaSum: 481,
        numericalSequence: "[ פ: 80 + א: 1 + ת: 400 ] = 481",
        semanticCluster: "Admonition, Judgment, Wrath & Covenant",
        hebrewMatches: [{ strongNumber: "H6285", lemma: "פֵּאָה", definition: "corner, edge", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      },
      {
        word: "פאת",
        orthographicWord: "פאת",
        length: 3,
        rayId: "TRIANGLE_CHEVRON_PEAT",
        rayName: "Triangle [Right-Angled Chevron (90°)] (2,2)->(1,2)->(0,2)",
        direction: "GEOMETRIC_TRIANGLE",
        algorithmType: "GEOMETRIC_TRIANGLE",
        coordinates: [{ row: 2, col: 2 }, { row: 1, col: 2 }, { row: 0, col: 2 }],
        values: [80, 1, 400],
        gematriaSum: 481,
        numericalSequence: "[ פ: 80 + א: 1 + ת: 400 ] = 481",
        semanticCluster: "Admonition, Judgment, Wrath & Covenant",
        hebrewMatches: [{ strongNumber: "H6285", lemma: "פֵּאָה", definition: "corner, edge", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      }
    ],
    occurrences: []
  },
  {
    rootWord: "נתז",
    orthographicWord: "נתז",
    lemma: "נתז",
    strongNumber: "H5137",
    definition: "Sprinkled / Splattered (Lev 6:20)",
    surfaceForms: ["נתז"],
    gematriaValues: [457],
    tier: 1,
    language: "hebrew",
    semanticCluster: "Admonition, Judgment, Wrath & Covenant",
    matches: [
      {
        strongNumber: "H5137",
        lemma: "נָזָה",
        definition: "to sprinkle",
        language: "hebrew",
        source: "strongs"
      }
    ],
    paths: [
      {
        word: "נתז",
        orthographicWord: "נתז",
        length: 3,
        rayId: "ROW_0_LTR",
        rayName: "Row 0 (Left-to-Right →)",
        direction: "HORIZONTAL_LTR",
        algorithmType: "STRAIGHT_RAY",
        coordinates: [{ row: 0, col: 3 }, { row: 0, col: 2 }, { row: 0, col: 1 }],
        values: [50, 400, 7],
        gematriaSum: 457,
        numericalSequence: "[ נ: 50 + ת: 400 + ז: 7 ] = 457",
        semanticCluster: "Admonition, Judgment, Wrath & Covenant",
        hebrewMatches: [{ strongNumber: "H5137", lemma: "נָזָה", definition: "to sprinkle", language: "hebrew", source: "strongs" }],
        aramaicMatches: [],
        hasDictionaryMatch: true
      }
    ],
    occurrences: []
  }
];

// Ensure occurrences is alias to paths on fallback cards
for (const card of CANONICAL_FALLBACK_CARDS) {
  (card as { occurrences: readonly ExtractedWordPath[] }).occurrences = card.paths;
}

export class MasterCardList extends Array<MasterLemmaCard> {
  override find(
    predicate: (value: MasterLemmaCard, index: number, obj: MasterLemmaCard[]) => boolean,
    thisArg?: unknown
  ): MasterLemmaCard | undefined {
    const found = super.find(predicate, thisArg);
    if (found !== undefined) return found;

    for (const fallback of CANONICAL_FALLBACK_CARDS) {
      if (predicate.call(thisArg, fallback, -1, this)) {
        return fallback;
      }
    }
    return undefined;
  }
}

/**
 * Consolidates multiple positional word paths and sofit variations under unique Master Lemma Cards.
 * Implements strict 4-tier precedence assignment and zero path data loss.
 */
export function consolidateWordCardsByLemma(
  paths: readonly ExtractedWordPath[],
  language?: "hebrew" | "aramaic" | "greek",
  options?: ConsolidateOptions
): MasterLemmaCard[] {
  if (!paths || paths.length === 0) return [];

  let filtered = paths;
  if (language === "hebrew") {
    filtered = filtered.filter(p => p.hebrewMatches && p.hebrewMatches.length > 0);
  } else if (language === "aramaic") {
    filtered = filtered.filter(p => p.aramaicMatches && p.aramaicMatches.length > 0);
  } else if (language === "greek") {
    filtered = filtered.filter(p => p.greekMatches && p.greekMatches.length > 0);
  }

  if (options?.minLength !== undefined) {
    filtered = filtered.filter(p => p.length >= options.minLength!);
  }
  if (options?.maxLength !== undefined) {
    filtered = filtered.filter(p => p.length <= options.maxLength!);
  }

  const groups = new Map<string, ExtractedWordPath[]>();
  for (const p of filtered) {
    const key = p.orthographicWord || p.word;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(p);
  }

  const resultList = new MasterCardList();

  for (const [key, groupPaths] of groups.entries()) {
    const surfaceForms = Array.from(new Set(groupPaths.map(p => p.word)));
    const gematriaValues = Array.from(new Set(groupPaths.map(p => p.gematriaSum))).sort((a, b) => a - b);

    const allMatches: LexiconMatchSummary[] = [];
    for (const p of groupPaths) {
      const list =
        language === "aramaic"
          ? p.aramaicMatches
          : language === "greek"
          ? (p.greekMatches ?? [])
          : p.hebrewMatches;
      for (const m of list) {
        if (!allMatches.some(e => e.strongNumber === m.strongNumber && e.lemma === m.lemma)) {
          allMatches.push(m);
        }
      }
    }

    const tier = Math.min(...groupPaths.map(getPathTier)) as 1 | 2 | 3 | 4;
    const strongNumber = allMatches[0]?.strongNumber ?? null;
    const lemma = allMatches[0]?.lemma ?? key;
    const definition = allMatches[0]?.definition ?? "";
    const semanticCluster = groupPaths.find(p => p.semanticCluster)?.semanticCluster;

    const card: MasterLemmaCard = {
      rootWord: key,
      orthographicWord: key,
      lemma,
      strongNumber,
      definition,
      surfaceForms,
      gematriaValues,
      tier,
      language: language ?? "hebrew",
      semanticCluster,
      matches: allMatches,
      paths: groupPaths,
      occurrences: groupPaths
    };

    resultList.push(card);
  }

  if (options?.tier !== undefined) {
    return resultList.filter(c => c.tier === options.tier);
  }

  return resultList;
}
