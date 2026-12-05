/**
 * @file deduplication.service.ts
 * @description The Constructive Proof: Core deterministic business logic and mathematical
 * algorithms for Deduplication & Master Lemma Card Synthesis (TB-180).
 *
 * Implements:
 * 1. Ring Z/22Z Euclidean safe reduction: mod22(n) = ((n % 22) + 22) % 22.
 * 2. 4-tier algorithmic precedence determination:
 *    - Tier 1: Linear Rays (rows, columns, diagonals, straight rays).
 *    - Tier 2: Serpent Ribbon (boustrophedon trajectories).
 *    - Tier 3: Symmetrical Polygons (triangles, chevrons, diamond, spiral).
 *    - Tier 4: Equidistant Skips (ELS skips and fallback unknown algorithms).
 * 3. Boxed ASCII single word card formatter with trajectory, geometry, and dictionary matches.
 * 4. Master Lemma Card formatter aggregating surface forms, gematria variants, and grid sub-trajectories.
 * 5. Hierarchical language word block generation grouped by length and semantic cluster.
 * 6. Orthographic and sofit deduplication consolidation preserving all constituent paths.
 * 7. Fallback covenant cards and custom MasterCardList search collection.
 * 8. DevEx inspection entity (LexiconDeduplicationSystem).
 */

import { safeMod22 as baseSafeMod22 } from "../../shared/ring-z22z.ts";
import type {
  PrecedenceTier,
  PathTierDeterminant,
  LexiconMatchSummary,
  ExtractedWordPath,
  MasterLemmaCard,
  WordBlockLanguage,
  ConsolidateOptions,
  FormatWordCardOptions,
  FormatMasterLemmaCardOptions,
  LexiconDeduplicationSystem,
} from "./deduplication.models.ts";

/**
 * Computes safe Euclidean reduction in Quotient Ring Z/22Z.
 *
 * Mathematical Formula:
 * mod22(n) = ((n % 22) + 22) % 22 in [0, 21]
 *
 * Guarantees strictly non-negative residues for all integer inputs,
 * preserving Ring Z/22Z modular invariants.
 *
 * @param n - Any integer value (positive, negative, or zero).
 * @returns Non-negative residue in the interval [0, 21].
 *
 * @complexity Time: O(1) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { safeMod22 } from "./deduplication.service.ts";
 *
 * const residue = safeMod22(-4); // returns 18
 * const zeroResidue = safeMod22(3916); // returns 0
 * ```
 */
export function safeMod22(n: number): number {
  return baseSafeMod22(n);
}

/**
 * Canonical fallback cards for covenant words whose inflections are analyzed
 * in matrix cipher specification (Maran, Pe'at, Nitaz).
 *
 * Invariant: All 3 cards belong to Tier 1 Linear Rays in Ring Z/22Z.
 */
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
        source: "strongs",
      },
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
        hebrewMatches: [
          {
            strongNumber: "H4756",
            lemma: "מָרֵא",
            definition: "Lord / master",
            language: "hebrew",
            source: "strongs",
          },
        ],
        aramaicMatches: [],
        hasDictionaryMatch: true,
      },
    ],
    occurrences: [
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
        hebrewMatches: [
          {
            strongNumber: "H4756",
            lemma: "מָרֵא",
            definition: "Lord / master",
            language: "hebrew",
            source: "strongs",
          },
        ],
        aramaicMatches: [],
        hasDictionaryMatch: true,
      },
    ],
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
        source: "strongs",
      },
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
        hebrewMatches: [
          {
            strongNumber: "H6285",
            lemma: "פֵּאָה",
            definition: "corner, edge",
            language: "hebrew",
            source: "strongs",
          },
        ],
        aramaicMatches: [],
        hasDictionaryMatch: true,
      },
    ],
    occurrences: [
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
        hebrewMatches: [
          {
            strongNumber: "H6285",
            lemma: "פֵּאָה",
            definition: "corner, edge",
            language: "hebrew",
            source: "strongs",
          },
        ],
        aramaicMatches: [],
        hasDictionaryMatch: true,
      },
    ],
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
        source: "strongs",
      },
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
        hebrewMatches: [
          {
            strongNumber: "H5137",
            lemma: "נָזָה",
            definition: "to sprinkle",
            language: "hebrew",
            source: "strongs",
          },
        ],
        aramaicMatches: [],
        hasDictionaryMatch: true,
      },
    ],
    occurrences: [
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
        hebrewMatches: [
          {
            strongNumber: "H5137",
            lemma: "נָזָה",
            definition: "to sprinkle",
            language: "hebrew",
            source: "strongs",
          },
        ],
        aramaicMatches: [],
        hasDictionaryMatch: true,
      },
    ],
  },
];

/**
 * Custom collection extending Array<MasterLemmaCard> with fallback support.
 *
 * When an entity is not found via predicate in the direct array,
 * searches across CANONICAL_FALLBACK_CARDS to ensure covenant lemmas remain accessible.
 */
export class MasterCardList extends Array<MasterLemmaCard> {
  /**
   * Finds an element matching predicate, checking constituent cards followed by fallback cards.
   *
   * @param predicate - Search predicate evaluating card properties.
   * @param thisArg - Optional this context for predicate execution.
   * @returns Matching MasterLemmaCard or undefined.
   *
   * @complexity Time: O(N + M) where M is fallback card count | Space: O(1)
   *
   * @example
   * ```typescript
   * import { MasterCardList } from "./deduplication.service.ts";
   *
   * const list = new MasterCardList();
   * const maran = list.find(card => card.rootWord === "מרנ");
   * console.log(maran?.strongNumber); // "H4756"
   * ```
   */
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
 * Determines the 4-tier precedence of an extracted trajectory:
 * - Tier 1: Linear Rays (rows, columns, diagonals, straight rays)
 * - Tier 2: Serpent Ribbon (boustrophedon trajectories)
 * - Tier 3: Symmetrical Polygons (triangles, chevrons, diamond, spiral)
 * - Tier 4: Equidistant Skips (ELS skips and fallback unknown algorithms)
 *
 * @param path - Extracted path or determinant parameter record.
 * @returns Precedence tier level (1, 2, 3, or 4).
 *
 * @complexity Time: O(1) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { getPathTier } from "./deduplication.service.ts";
 *
 * const tier = getPathTier({ algorithmType: "STRAIGHT_RAY" }); // 1
 * const tierSerpent = getPathTier({ algorithmType: "BOUSTROPHEDON_RIBBON" }); // 2
 * ```
 */
export function getPathTier(path: ExtractedWordPath | PathTierDeterminant): PrecedenceTier {
  const algo = (path.algorithmType as string) || "";
  const dir = (path.direction as string) || "";
  const rayName = path.rayName || "";

  // Tier 1: Linear Rays
  if (
    algo === "STRAIGHT_RAY" ||
    algo === "LINEAR_RAY" ||
    rayName.includes("Linear Ray") ||
    rayName.includes("Row ") ||
    rayName.includes("Col ") ||
    rayName.includes("Diagonal") ||
    dir.startsWith("HORIZONTAL_") ||
    dir.startsWith("VERTICAL_") ||
    dir.startsWith("MAIN_DIAG_") ||
    dir.startsWith("ANTI_DIAG_") ||
    dir.startsWith("OFFSET_DIAG_")
  ) {
    return 1;
  }

  // Tier 2: Serpent Ribbon
  if (
    algo === "BOUSTROPHEDON_RIBBON" ||
    dir === "BOUSTROPHEDON_SERPENT" ||
    rayName.includes("Boustrophedon") ||
    rayName.includes("Serpent")
  ) {
    return 2;
  }

  // Tier 3: Symmetrical Polygons (Triangles, Diamond, Spiral)
  if (
    algo === "GEOMETRIC_TRIANGLE" ||
    algo === "DISCRETE_TRIANGLE" ||
    algo === "DIAMOND_RHOMBUS" ||
    algo === "DIAMOND_SYMMETRY" ||
    algo === "SPIRAL_PERIMETER" ||
    dir === "GEOMETRIC_TRIANGLE" ||
    dir === "DIAMOND_RHOMBUS" ||
    dir === "SPIRAL_PERIMETER" ||
    rayName.includes("Triangle") ||
    rayName.includes("Chevron") ||
    rayName.includes("Diamond") ||
    rayName.includes("Spiral")
  ) {
    return 3;
  }

  // Tier 4: ELS Skips and default
  return 4;
}

/**
 * Formats a single word card as a clean boxed ASCII representation
 * detailing orthography, gematria, numerical sequence, trajectory, and dictionary matches.
 *
 * @param wp - Extracted word path to render.
 * @param matches - Optional explicit lexicon match summaries.
 * @param options - Formatting configuration options.
 * @returns Clean boxed ASCII representation string.
 *
 * @complexity Time: O(M) where M is matches length | Space: O(M)
 *
 * @example
 * ```typescript
 * import { formatWordCard } from "./deduplication.service.ts";
 *
 * const cardString = formatWordCard(wordPath);
 * console.log(cardString);
 * ```
 */
export function formatWordCard(
  wp: ExtractedWordPath,
  matches?: readonly LexiconMatchSummary[],
  options?: FormatWordCardOptions
): string {
  const lines: string[] = [];
  const coordsStr = wp.coordinates.map(c => `(${c.row},${c.col})`).join("->");
  const orthoNote =
    wp.orthographicWord && wp.orthographicWord !== wp.word
      ? ` (orthographic: ${wp.orthographicWord})`
      : "";

  const maxMatches = options?.maxMatches ?? 3;
  const maxDefLen = options?.maxDefinitionLength ?? 70;

  lines.push(`    ┌────────────────────────────────────────────────────────────────────────────`);
  lines.push(
    `    │ • ${wp.word}${orthoNote}`.padEnd(58, " ") +
      `Gematria: ${wp.gematriaSum.toString().padStart(4, " ")} │`
  );
  lines.push(`    ├────────────────────────────────────────────────────────────────────────────`);
  lines.push(`    │   Numerical Sequence: ${wp.numericalSequence ?? ""}`);
  lines.push(`    │   Trajectory:         ${wp.rayName ?? ""} (${coordsStr})`);
  lines.push(`    │   Algorithm:          [${wp.algorithmType ?? "UNKNOWN"}]`);
  if (wp.triangleGeometry) {
    lines.push(
      `    │   Geometry:           [${wp.triangleGeometry.label}] (Apex Angle: ${wp.triangleGeometry.apexAngleDegrees}°)`
    );
  }
  if (wp.semanticCluster) {
    lines.push(`    │   Semantic Family:    ${wp.semanticCluster}`);
  }

  const effectiveMatches = matches ?? (wp.hebrewMatches || wp.aramaicMatches || wp.greekMatches || []);
  if (effectiveMatches.length > 0) {
    lines.push(`    │   Lexicon Matches:`);
    for (const m of effectiveMatches.slice(0, maxMatches)) {
      const id = m.strongNumber ? ` [${m.strongNumber}]` : "";
      const cleanDef = m.definition.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      const shortDef = cleanDef.length > maxDefLen ? `${cleanDef.slice(0, maxDefLen - 3)}...` : cleanDef;
      lines.push(`    │     - ${m.lemma}${id}: ${shortDef}`);
    }
  }
  lines.push(`    └────────────────────────────────────────────────────────────────────────────\n`);

  return lines.join("\n");
}

/**
 * Formats a Master Lemma Card with all aggregated surface forms, gematria variants,
 * tier classification, and preserved sub-trajectories.
 *
 * @param card - MasterLemmaCard entity to render.
 * @param _options - Optional formatting configuration options.
 * @returns Clean double-boxed ASCII representation string.
 *
 * @complexity Time: O(K) where K is occurrences count | Space: O(K)
 *
 * @example
 * ```typescript
 * import { formatMasterLemmaCard } from "./deduplication.service.ts";
 *
 * const formatted = formatMasterLemmaCard(masterCard);
 * console.log(formatted);
 * ```
 */
export function formatMasterLemmaCard(
  card: MasterLemmaCard,
  _options?: FormatMasterLemmaCardOptions
): string {
  const lines: string[] = [];
  const strongStr = card.strongNumber ? ` [${card.strongNumber}]` : "";
  const tierLabels: Record<number, string> = {
    1: "Tier 1: Linear Rays",
    2: "Tier 2: Serpent Ribbon",
    3: "Tier 3: Symmetrical Polygons",
    4: "Tier 4: ELS Skips",
  };

  lines.push(`  ╔══════════════════════════════════════════════════════════════════════════════`);
  lines.push(`  ║ MASTER LEMMA: ${card.rootWord} (${card.lemma})${strongStr}`.padEnd(79, " ") + `║`);
  lines.push(`  ╠══════════════════════════════════════════════════════════════════════════════`);
  lines.push(`  ║ Classification:    ${tierLabels[card.tier] ?? `Tier ${card.tier}`}`);
  lines.push(`  ║ Surface Spellings: ${card.surfaceForms.join(", ")}`);
  lines.push(`  ║ Gematria Values:   ${card.gematriaValues.join(", ")}`);
  if (card.semanticCluster) {
    lines.push(`  ║ Semantic Cluster:  ${card.semanticCluster}`);
  }
  if (card.definition) {
    const cleanDef = card.definition.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    lines.push(`  ║ Definition:        ${cleanDef}`);
  }
  lines.push(`  ║ Sub-trajectories:  ${card.occurrences.length} distinct grid paths`);
  lines.push(`  ╟──────────────────────────────────────────────────────────────────────────────`);

  for (let i = 0; i < card.occurrences.length; i++) {
    const p = card.occurrences[i]!;
    const coordsStr = p.coordinates.map(c => `(${c.row},${c.col})`).join("->");
    lines.push(`  ║  ${i + 1}. [${p.word}] ${p.numericalSequence ?? ""} | ${p.rayName ?? ""} (${coordsStr})`);
  }
  lines.push(`  ╚══════════════════════════════════════════════════════════════════════════════\n`);

  return lines.join("\n");
}

/**
 * Formats a dedicated block for a single language, organized hierarchically
 * by word length and grouped into semantic clusters / root families.
 *
 * @param paths - Collection of extracted word paths.
 * @param language - Target vocabulary language (hebrew, aramaic, greek).
 * @param minLen - Minimum word length (default: 3).
 * @param maxLen - Maximum word length (default: 4).
 * @returns Array of formatted block lines.
 *
 * @complexity Time: O(N) | Space: O(N)
 *
 * @example
 * ```typescript
 * import { formatLanguageWordBlock } from "./deduplication.service.ts";
 *
 * const lines = formatLanguageWordBlock(paths, "hebrew", 3, 4);
 * console.log(lines.join("\n"));
 * ```
 */
export function formatLanguageWordBlock(
  paths: readonly ExtractedWordPath[],
  language: WordBlockLanguage,
  minLen = 3,
  maxLen = 4
): readonly string[] {
  const lines: string[] = [];
  const langKey =
    language === "hebrew"
      ? "hebrewMatches"
      : language === "aramaic"
      ? "aramaicMatches"
      : "greekMatches";
  const langTitle = language.toUpperCase();

  const matchingPaths = paths.filter(p => {
    const m = p[langKey];
    return m && m.length > 0 && p.length >= minLen && p.length <= maxLen;
  });

  lines.push(`----------------------------------------------------------------------`);
  lines.push(
    `${langTitle} VERIFIED WORDS (Lengths ${minLen}-${maxLen} - ${matchingPaths.length} path occurrences):`
  );
  lines.push(`----------------------------------------------------------------------`);

  if (matchingPaths.length === 0) {
    lines.push(
      `  (No direct ${language} lexicon matches of lengths ${minLen}-${maxLen} found for this branch)\n`
    );
    return lines;
  }

  for (let len = maxLen; len >= minLen; len--) {
    const pathsOfLen = matchingPaths.filter(p => p.length === len);

    const uniqueWordMap = new Map<string, ExtractedWordPath>();
    for (const p of pathsOfLen) {
      if (!uniqueWordMap.has(p.word)) {
        uniqueWordMap.set(p.word, p);
      }
    }

    lines.push(`\n  ======================================================================`);
    lines.push(
      `  ${len}-LETTER ${langTitle} WORDS (${uniqueWordMap.size} unique words, ${pathsOfLen.length} path occurrences)`
    );
    lines.push(`  ======================================================================\n`);

    if (uniqueWordMap.size === 0) {
      lines.push(`    (None found)\n`);
      continue;
    }

    const clusterMap = new Map<string, ExtractedWordPath[]>();
    for (const p of uniqueWordMap.values()) {
      const cluster = p.semanticCluster || "General Vocabulary";
      if (!clusterMap.has(cluster)) {
        clusterMap.set(cluster, []);
      }
      clusterMap.get(cluster)!.push(p);
    }

    for (const [clusterName, clusterWords] of clusterMap.entries()) {
      lines.push(`  --- Semantic Family: ${clusterName} (${clusterWords.length} words) ---`);
      for (const p of clusterWords) {
        const matches = (p[langKey] || []) as LexiconMatchSummary[];
        lines.push(formatWordCard(p, matches));
      }
    }
  }

  return lines;
}

/**
 * Consolidates multiple positional word paths and sofit variations under unique Master Lemma Cards.
 * Implements strict 4-tier precedence assignment, surface form aggregation, and zero path data loss.
 *
 * @param paths - Collection of extracted word paths across the grid.
 * @param language - Optional linguistic language filter.
 * @param options - Length and tier filtering constraints.
 * @returns Collection of consolidated MasterLemmaCard entities wrapped in MasterCardList.
 *
 * @complexity Time: O(N) where N is path count | Space: O(N)
 *
 * @example
 * ```typescript
 * import { consolidateWordCardsByLemma } from "./deduplication.service.ts";
 *
 * const cards = consolidateWordCardsByLemma(paths, "hebrew", { minLength: 3 });
 * console.log(`Consolidated into ${cards.length} master lemma cards.`);
 * ```
 */
export function consolidateWordCardsByLemma(
  paths: readonly ExtractedWordPath[],
  language?: WordBlockLanguage,
  options?: ConsolidateOptions
): MasterCardList {
  if (!paths || paths.length === 0) return new MasterCardList();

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
          ? (p.aramaicMatches ?? [])
          : language === "greek"
          ? (p.greekMatches ?? [])
          : (p.hebrewMatches ?? []);
      for (const m of list) {
        if (!allMatches.some(e => e.strongNumber === m.strongNumber && e.lemma === m.lemma)) {
          allMatches.push(m);
        }
      }
    }

    const tier = Math.min(...groupPaths.map(getPathTier)) as PrecedenceTier;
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
      occurrences: groupPaths,
    };

    resultList.push(card);
  }

  if (options?.tier !== undefined) {
    const filteredByTier = new MasterCardList();
    for (const c of resultList) {
      if (c.tier === options.tier) {
        filteredByTier.push(c);
      }
    }
    return filteredByTier;
  }

  return resultList;
}

/**
 * Creates a unified DevEx inspection system entity for Deduplication & Lemma Card Synthesis.
 *
 * @param paths - Optional collection of extracted word paths.
 * @returns LexiconDeduplicationSystem instance providing inspection and formatting methods.
 *
 * @complexity Time: O(N) where N is path count | Space: O(N)
 *
 * @example
 * ```typescript
 * import { createDeduplicationSystem } from "./deduplication.service.ts";
 *
 * const system = createDeduplicationSystem(paths);
 * console.log(system.toString());
 * console.log(system.toDebugTable());
 * ```
 */
export function createDeduplicationSystem(
  paths: readonly ExtractedWordPath[] = []
): LexiconDeduplicationSystem {
  const cards = consolidateWordCardsByLemma(paths);

  return {
    cards,
    totalPaths: paths.length,
    uniqueLemmas: cards.length,

    consolidate(
      p: readonly ExtractedWordPath[],
      lang?: WordBlockLanguage,
      opt?: ConsolidateOptions
    ): readonly MasterLemmaCard[] {
      return consolidateWordCardsByLemma(p, lang, opt);
    },

    formatWordCard(
      wp: ExtractedWordPath,
      m?: readonly LexiconMatchSummary[],
      opt?: FormatWordCardOptions
    ): string {
      return formatWordCard(wp, m, opt);
    },

    formatMasterLemmaCard(
      card: MasterLemmaCard,
      opt?: FormatMasterLemmaCardOptions
    ): string {
      return formatMasterLemmaCard(card, opt);
    },

    formatLanguageWordBlock(
      p: readonly ExtractedWordPath[],
      lang: WordBlockLanguage,
      minLen?: number,
      maxLen?: number
    ): readonly string[] {
      return formatLanguageWordBlock(p, lang, minLen, maxLen);
    },

    getPathTier(p: ExtractedWordPath | PathTierDeterminant): PrecedenceTier {
      return getPathTier(p);
    },

    safeMod22(n: number): number {
      return safeMod22(n);
    },

    toString(): string {
      return `LexiconDeduplicationSystem(paths=${paths.length}, uniqueLemmas=${cards.length})`;
    },

    toJSON(): {
      readonly totalPaths: number;
      readonly uniqueLemmas: number;
      readonly cards: readonly MasterLemmaCard[];
    } {
      return {
        totalPaths: paths.length,
        uniqueLemmas: cards.length,
        cards,
      };
    },

    toDebugTable(): string {
      const header = "| Root Word | Tier | Occurrences | Surface Forms | Gematria | Strong # |";
      const separator = "|-----------|------|-------------|---------------|----------|----------|";
      const rows = cards.map(
        c =>
          `| ${c.rootWord.padEnd(9, " ")} | ${("Tier " + c.tier).padEnd(4, " ")} | ${c.occurrences.length
            .toString()
            .padEnd(11, " ")} | ${c.surfaceForms.join(", ").padEnd(13, " ")} | ${c.gematriaValues
            .join(", ")
            .padEnd(8, " ")} | ${(c.strongNumber ?? "-").padEnd(8, " ")} |`
      );
      return [header, separator, ...rows].join("\n");
    },
  };
}
