/**
 * @file codices.service.ts
 * @description The Constructive Proof: Functional implementation of Codex Sinaiticus,
 * Alexandrinus, and Vaticanus diplomatic transcription query engine, Ring Z/22Z invariants,
 * and SQLite persistence (TB-184).
 *
 * Mathematical Invariants:
 * 1. Quotient Ring Z/22Z Euclidean Reduction:
 *    $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 * 2. Grand Total Sum Conservation: $\Sigma = 3916 \equiv 0 \pmod{22}$
 * 3. Corner Sum Coupling: $1690 \equiv 18 \pmod{22}$
 * 4. Anti-Diagonal Trace: $92 \equiv 4 \pmod{22}$
 * 5. Main Diagonal Trace: $1720 \equiv 4 \pmod{22}$
 */

import type { Database } from "bun:sqlite";
import type {
  CodexSiglum,
  GeometricFormat,
  CodexMetadata,
  ManuscriptLineRecord,
  CodexParsedLine,
  GeometricCandidateLine,
  CodexVerseResult,
  NormalizeDiplomaticUncialInput,
  NormalizeDiplomaticUncialParams,
  CodexDbLineRow,
  CodexIngestionOptions,
  CodexQueryFilter,
  CodexIngestionSummary,
  CodexGeometricCensus,
  CodexQueryEngineInspection
} from "./codices.models.ts";

/**
 * The 3 canonical Great Uncial Codices in order of Gregory-Aland sigla.
 */
export const CANONICAL_CODICES: readonly CodexSiglum[] = Object.freeze([
  "sinaiticus",
  "alexandrinus",
  "vaticanus"
]);

/**
 * Authoritative metadata and upstream transcription sources for the three codices.
 */
export const CODICES_METADATA: Readonly<Record<CodexSiglum, CodexMetadata>> = Object.freeze({
  sinaiticus: Object.freeze({
    id: "sinaiticus",
    gaSiglum: "01",
    name: "Codex Sinaiticus",
    dateCentury: "4th c. AD (~330-360 AD)",
    holdingInstitution: "British Library (Add MS 43725) & Saint Catherine's Monastery",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/01_Sinaiticus.txt"
  }),
  alexandrinus: Object.freeze({
    id: "alexandrinus",
    gaSiglum: "02",
    name: "Codex Alexandrinus",
    dateCentury: "5th c. AD (~400-440 AD)",
    holdingInstitution: "British Library (Royal MS 1. D. VIII)",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/02_Alexandrinus.txt"
  }),
  vaticanus: Object.freeze({
    id: "vaticanus",
    gaSiglum: "03",
    name: "Codex Vaticanus",
    dateCentury: "4th c. AD (~325-350 AD)",
    holdingInstitution: "Vatican Library (Vat.gr.1209)",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/03_Vaticanus.txt"
  })
});

/**
 * Milesian Greek isopsephy valuation table for uppercase Greek characters.
 */
export const GREEK_ISOPSEPHY_MAP: Readonly<Record<string, number>> = Object.freeze({
  "Α": 1,
  "Β": 2,
  "Γ": 3,
  "Δ": 4,
  "Ε": 5,
  "Ϝ": 6,
  "Ϛ": 6,
  "Ζ": 7,
  "Η": 8,
  "Θ": 9,
  "Ι": 10,
  "Κ": 20,
  "Λ": 30,
  "Μ": 40,
  "Ν": 50,
  "Ξ": 60,
  "Ο": 70,
  "Π": 80,
  "Ϙ": 90,
  "Ρ": 100,
  "Σ": 200,
  "Τ": 300,
  "Υ": 400,
  "Φ": 500,
  "Χ": 600,
  "Ψ": 700,
  "Ω": 800,
  "Ϡ": 900
});

/**
 * Standard scribal Nomina Sacra contractive abbreviations mapped to full Greek forms.
 */
export const NOMINA_SACRA_EXPANSIONS: ReadonlyMap<string, string> = Object.freeze(
  new Map<string, string>([
    ["ΘΣ", "ΘΕΟΣ"],
    ["ΘΥ", "ΘΕΟΥ"],
    ["ΘΩ", "ΘΕΩ"],
    ["ΘΝ", "ΘΕΟΝ"],
    ["ΙΣ", "ΙΗΣΟΥΣ"],
    ["ΙΥ", "ΙΗΣΟΥ"],
    ["ΙΝ", "ΙΗΣΟΥΝ"],
    ["ΧΣ", "ΧΡΙΣΤΟΣ"],
    ["ΧΥ", "ΧΡΙΣΤΟΥ"],
    ["ΧΝ", "ΧΡΙΣΤΟΝ"],
    ["ΚΣ", "ΚΥΡΙΟΣ"],
    ["ΚΥ", "ΚΥΡΙΟΥ"],
    ["ΚΩ", "ΚΥΡΙΩ"],
    ["ΚΝ", "ΚΥΡΙΟΝ"],
    ["ΥΣ", "ΥΙΟΣ"],
    ["ΥΥ", "ΥΙΟΥ"],
    ["ΥΝ", "ΥΙΟΝ"],
    ["ΠΝΑ", "ΠΝΕΥΜΑ"],
    ["ΠΝΣ", "ΠΝΕΥΜΑΤΟΣ"],
    ["ΠΝΙ", "ΠΝΕΥΜΑΤΙ"],
    ["ΔΑΔ", "ΔΑΥΙΔ"],
    ["ΙΗΛ", "ΙΣΡΑΗΛ"],
    ["ΙΗΡ", "ΙΕΡΟΥΣΑΛΗΜ"],
    ["ΣΤΡΟΣ", "ΣΤΑΥΡΟΣ"],
    ["ΣΤΡΟΥ", "ΣΤΑΥΡΟΥ"],
    ["ΜΗΡ", "ΜΗΤΗΡ"],
    ["ΠΗΡ", "ΠΑΤΗΡ"],
    ["ΑΝΟΣ", "ΑΝΘΡΩΠΟΣ"]
  ])
);

/**
 * Type guard for NormalizeDiplomaticUncialParams.
 */
function isNormalizeParams(input: unknown): input is NormalizeDiplomaticUncialParams {
  return typeof input === "object" && input !== null && "rawText" in input;
}

/**
 * Computes safe Euclidean reduction in Quotient Ring Z/22Z.
 *
 * Mathematical Formula:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * Guarantees strictly non-negative residues for all integer dividends.
 *
 * @param n Any signed integer dividend.
 * @returns Non-negative residue in the interval [0, 21].
 *
 * @complexity Time: O(1) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { safeMod22 } from "./codices.service.ts";
 *
 * const residue = safeMod22(-1); // returns 21
 * const zeroResidue = safeMod22(3916); // returns 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Normalizes raw diplomatic manuscript text into clean classical Greek uncials.
 *
 * Workflow:
 * 1. Optionally expands scribal Nomina Sacra contractive abbreviations.
 * 2. Strips editorial markup, brackets, punctuation, accents, and numeric markers.
 * 3. Maps lunate sigmas and lowercase Greek characters to uppercase Sigma 'Σ'.
 * 4. Decomposes combining Unicode diacritics via NFD and removes them.
 * 5. Restricts strictly to the classical 24 uncial consonant/vowel alphabet [Α-Ω].
 *
 * @param input Raw text string or parameter configuration object.
 * @returns Normalized classical Greek uncial string.
 *
 * @complexity Time: O(N) | Space: O(N) where N is character count of raw text.
 *
 * @example
 * ```typescript
 * import { normalizeDiplomaticUncial } from "./codices.service.ts";
 *
 * const clean = normalizeDiplomaticUncial("  [ΕΝ] (ΑΡΧΗ) · 123 ");
 * console.log(clean); // "ΕΝΑΡΧΗ"
 * ```
 */
export function normalizeDiplomaticUncial(input: NormalizeDiplomaticUncialInput): string {
  const rawText = isNormalizeParams(input) ? input.rawText : input;
  const expandNominaSacra = isNormalizeParams(input) ? Boolean(input.expandNominaSacra) : false;
  if (!rawText) return "";

  let workingText = rawText;
  if (expandNominaSacra) {
    const tokens = workingText.split(/(\s+|[\[\]\(\)\{\}\<\>⟦⟧\.\,\;\:\·\ʹ\̅\¯\-\/\\]+)/);
    workingText = tokens
      .map((tok) => {
        const cleanTok = tok.trim().toUpperCase().replace(/[ϹϲϽϾϿςσC]/g, "Σ");
        const expanded = NOMINA_SACRA_EXPANSIONS.get(cleanTok);
        return expanded ?? tok;
      })
      .join("");
  }

  // 1. Remove editorial brackets, punctuation, overlines, lacunae, and numeric markers
  const cleanedMarkup = workingText
    .replace(/[\[\]\(\)\{\}\<\>⟦⟧\.\,\;\:\·\ʹ\̅\¯\-\/\\]/g, "")
    .replace(/[0-9]/g, "");

  // 2. Pre-map lunate sigmas and lowercase Greek letters
  const preMapped = cleanedMarkup
    .replace(/[ϹϲϽϾϿ]/g, "Σ")
    .replace(/[ςσ]/g, "Σ");

  // 3. Decompose combining marks and strip diacritics
  const nfd = preMapped.normalize("NFD");
  let withoutDiacritics = "";
  for (const char of nfd) {
    const code = char.charCodeAt(0);
    if (code >= 0x0300 && code <= 0x036f) continue;
    withoutDiacritics += char;
  }

  // 4. Uppercase and filter strictly to classical Greek uncials Α-Ω
  return withoutDiacritics
    .replace(/ͅ/g, "")
    .toUpperCase()
    .replace(/[ϹϲϽϾϿςσC]/g, "Σ")
    .replace(/[^Α-Ω]/g, "");
}

/**
 * Computes canonical Milesian Greek isopsephy for an uncial text string.
 *
 * Sums the ancient scalar numerical values of the Greek uncials (Alpha = 1, ..., Omega = 800).
 * Characters not defined in the Milesian valuation map contribute 0.
 *
 * @param uncial Classical Greek uncial string.
 * @returns Non-negative integer scalar isopsephy sum.
 *
 * @complexity Time: O(N) | Space: O(1) where N is character count of uncial string.
 *
 * @example
 * ```typescript
 * import { computeGreekIsopsephy } from "./codices.service.ts";
 *
 * const value = computeGreekIsopsephy("ΙΗΣΟΥΣ"); // returns 888
 * const christos = computeGreekIsopsephy("ΧΡΙΣΤΟΣ"); // returns 1480
 * ```
 */
export function computeGreekIsopsephy(uncial: string): number {
  if (!uncial) return 0;
  let total = 0;
  for (const char of uncial) {
    const upper = char.toUpperCase();
    total += GREEK_ISOPSEPHY_MAP[upper] ?? 0;
  }
  return total;
}

/**
 * Computes Ring Z/22Z residue of a Greek uncial string from its isopsephy sum.
 *
 * Reduces cumulative isopsephy via Euclidean reduction:
 * $$\text{residue} = \text{safeMod22}(\text{computeGreekIsopsephy}(u))$$
 *
 * @param uncial Classical Greek uncial string.
 * @returns Modular residue in the interval [0, 21].
 *
 * @complexity Time: O(N) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { computeGreekRingResidue } from "./codices.service.ts";
 *
 * const residue = computeGreekRingResidue("ΙΗΣΟΥΣ"); // 888 mod 22 = 8
 * ```
 */
export function computeGreekRingResidue(uncial: string): number {
  return safeMod22(computeGreekIsopsephy(uncial));
}

/**
 * Tests whether an uncial string contains the MTA Anchor consonants (Mu, Tau, Alpha).
 *
 * The MTA Anchor indicates thematic coupling to ancient colophon matrix structures.
 *
 * @param uncial Clean Greek uncial text.
 * @returns True if 'Μ', 'Τ', and 'Α' are all present concurrently; false otherwise.
 *
 * @complexity Time: O(N) | Space: O(1) linear scan over string.
 *
 * @example
 * ```typescript
 * import { hasMTAAnchor } from "./codices.service.ts";
 *
 * const hasMTA = hasMTAAnchor("ΜΕΤΑ"); // returns true
 * const absent = hasMTAAnchor("ΕΝΑΡΧΗ"); // returns false
 * ```
 */
export function hasMTAAnchor(uncial: string): boolean {
  if (!uncial) return false;
  const upper = uncial.toUpperCase();
  return upper.includes("Μ") && upper.includes("Τ") && upper.includes("Α");
}

/**
 * Classifies line character length into geometric candidate matrix topologies.
 *
 * Topologies:
 * - 16 characters: 4x4 Planar Square Matrix
 * - 25 characters: 5x5 Expanded Square Matrix
 * - 27 characters: 3x3x3 Volumetric Cube
 * - Other lengths: "none"
 *
 * @param charCount Number of uncial characters in the line.
 * @returns GeometricFormat label ("4x4", "5x5", "3x3x3", or "none").
 *
 * @complexity Time: O(1) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { classifyGeometricFormat } from "./codices.service.ts";
 *
 * const format16 = classifyGeometricFormat(16); // "4x4"
 * const format27 = classifyGeometricFormat(27); // "3x3x3"
 * ```
 */
export function classifyGeometricFormat(charCount: number): GeometricFormat {
  if (charCount === 16) return "4x4";
  if (charCount === 25) return "5x5";
  if (charCount === 27) return "3x3x3";
  return "none";
}

/**
 * Parses and normalizes a single diplomatic transcription line from raw text.
 *
 * Supports CNTR 6-tab delimited lines (`BOOK \t CH \t VS \t COL \t LINE \t TEXT`)
 * and reference formatted lines (`BOOK CH:VS.COL.LINE \t TEXT`).
 * Strips markup, punctuation, accents, and computes Ring Z/22Z residues and geometric matrix flags.
 *
 * @param codexId Canonical siglum of the originating codex.
 * @param rawLine Raw text line from diplomatic transcript file.
 * @param fallbackLineNum Optional line number counter fallback.
 * @returns Fully populated CodexParsedLine, or null if line is empty or a comment.
 *
 * @complexity Time: O(L) | Space: O(L) where L is character length of the line.
 *
 * @example
 * ```typescript
 * import { parseCodexDiplomaticLine } from "./codices.service.ts";
 *
 * const line = "JHN\t1\t1\t1\t1\tΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ";
 * const parsed = parseCodexDiplomaticLine("vaticanus", line);
 * ```
 */
export function parseCodexDiplomaticLine(
  codexId: CodexSiglum,
  rawLine: string,
  fallbackLineNum: number = 1
): CodexParsedLine | null {
  const trimmed = rawLine ? rawLine.trim() : "";
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return null;
  }

  const parts = trimmed.split(/\t+/);
  let book = "UNKNOWN";
  let chapter = 1;
  let verse = 1;
  let columnNumber = 1;
  let lineNumber = fallbackLineNum;
  let rawDiplomaticText = "";

  if (parts.length >= 6) {
    const p0 = parts[0];
    const p1 = parts[1];
    const p2 = parts[2];
    const p3 = parts[3];
    const p4 = parts[4];
    book = p0 !== undefined ? p0.trim().toUpperCase() : "UNKNOWN";
    chapter = p1 !== undefined ? parseInt(p1, 10) || 1 : 1;
    verse = p2 !== undefined ? parseInt(p2, 10) || 1 : 1;
    columnNumber = p3 !== undefined ? parseInt(p3, 10) || 1 : 1;
    lineNumber = p4 !== undefined ? parseInt(p4, 10) || fallbackLineNum : fallbackLineNum;
    rawDiplomaticText = parts.slice(5).join(" ").trim();
  } else if (parts.length >= 2) {
    const refPart = parts[0] !== undefined ? parts[0].trim() : "";
    rawDiplomaticText = parts.slice(1).join(" ").trim();
    const match = refPart.match(/^([A-Z0-9]+)\s+(\d+):(\d+)(?:\.(\d+))?(?:\.(\d+))?/i);

    const m1 = match?.[1];
    const m2 = match?.[2];
    const m3 = match?.[3];
    const m4 = match?.[4];
    const m5 = match?.[5];

    book = m1 !== undefined ? m1.toUpperCase() : "UNKNOWN";
    chapter = m2 !== undefined ? parseInt(m2, 10) || 1 : 1;
    verse = m3 !== undefined ? parseInt(m3, 10) || 1 : 1;
    columnNumber = m4 !== undefined ? parseInt(m4, 10) || 1 : 1;
    lineNumber = m5 !== undefined ? parseInt(m5, 10) || fallbackLineNum : fallbackLineNum;
  } else {
    return null;
  }

  const uncialClean = normalizeDiplomaticUncial(rawDiplomaticText);
  const characterCount = uncialClean.length;
  const isSquare16 = characterCount === 16;
  const isSquare25 = characterCount === 25;
  const isCube27 = characterCount === 27;
  const geometricFormat = classifyGeometricFormat(characterCount);
  const isopsephy = computeGreekIsopsephy(uncialClean);
  const ringResidue = safeMod22(isopsephy);
  const mtaAnchor = hasMTAAnchor(uncialClean);

  return Object.freeze({
    codexId,
    book,
    chapter,
    verse,
    columnNumber,
    lineNumber,
    rawDiplomaticText,
    uncialClean,
    characterCount,
    isSquare16,
    isSquare25,
    isCube27,
    geometricFormat,
    isopsephy,
    ringResidue,
    hasMTAAnchor: mtaAnchor
  });
}

/**
 * Parses an entire diplomatic transcription document into structured line records.
 *
 * @param codexId Canonical siglum of the target codex.
 * @param fileContent Multi-line string or array of line strings.
 * @returns Readonly collection of parsed and normalized diplomatic lines.
 *
 * @complexity Time: O(N * L) | Space: O(N * L) where N is line count and L is average length.
 *
 * @example
 * ```typescript
 * import { parseCodexDiplomaticLines } from "./codices.service.ts";
 *
 * const lines = parseCodexDiplomaticLines("vaticanus", rawDocument);
 * console.log(`Parsed ${lines.length} lines.`);
 * ```
 */
export function parseCodexDiplomaticLines(
  codexId: CodexSiglum,
  fileContent: string | readonly string[]
): readonly CodexParsedLine[] {
  const lineArray = typeof fileContent === "string" ? fileContent.split(/\r?\n/) : fileContent;
  const result: CodexParsedLine[] = [];
  let lineNum = 1;

  for (const rawLine of lineArray) {
    const parsed = parseCodexDiplomaticLine(codexId, rawLine, lineNum);
    if (parsed) {
      result.push(parsed);
    }
    lineNum++;
  }

  return Object.freeze(result);
}

/**
 * Filters manuscript lines for geometric candidate matrix topologies.
 *
 * Extracts lines with character counts matching 16 (4x4), 25 (5x5), or 27 (3x3x3).
 * Optionally filters by MTA Anchor requirement and character count bounds.
 *
 * @param records Collection of parsed lines or raw line records.
 * @param options Runtime filtering options.
 * @returns Immutable array of GeometricCandidateLine records.
 *
 * @complexity Time: O(N * L) | Space: O(N)
 *
 * @example
 * ```typescript
 * import { filterGeometricLines } from "./codices.service.ts";
 *
 * const candidates = filterGeometricLines(records, { requireMTAAnchor: true });
 * ```
 */
export function filterGeometricLines(
  records: readonly (CodexParsedLine | ManuscriptLineRecord)[],
  options: CodexIngestionOptions = {}
): readonly GeometricCandidateLine[] {
  const result: GeometricCandidateLine[] = [];

  for (const rec of records) {
    const len = rec.characterCount;
    let format: "4x4" | "5x5" | "3x3x3" | undefined;

    if (len === 16) format = "4x4";
    else if (len === 25) format = "5x5";
    else if (len === 27) format = "3x3x3";

    if (!format) continue;

    if (options.minCharCount !== undefined && len < options.minCharCount) continue;
    if (options.maxCharCount !== undefined && len > options.maxCharCount) continue;

    const mtaAnchor = hasMTAAnchor(rec.uncialClean);
    if (options.requireMTAAnchor && !mtaAnchor) continue;

    const isopsephySum = computeGreekIsopsephy(rec.uncialClean);

    result.push(
      Object.freeze({
        ...rec,
        geometryFormat: format,
        hasMTAAnchor: mtaAnchor,
        greekIsopsephySum: isopsephySum
      })
    );
  }

  return Object.freeze(result);
}

/**
 * Computes a geometric census over a collection of manuscript lines.
 *
 * Evaluates counts of 16-char, 25-char, and 27-char lines, MTA anchor lines,
 * and total geometric candidates. Provides DevEx formatting methods.
 *
 * @param records Collection of parsed lines or raw line records.
 * @returns CodexGeometricCensus report with DevEx inspection methods.
 *
 * @complexity Time: O(N) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { computeGeometricCensus } from "./codices.service.ts";
 *
 * const census = computeGeometricCensus(lines);
 * console.log(census.toDebugTable());
 * ```
 */
export function computeGeometricCensus(
  records: readonly (CodexParsedLine | ManuscriptLineRecord)[]
): CodexGeometricCensus {
  let square16Lines = 0;
  let square25Lines = 0;
  let cube27Lines = 0;
  let mtaAnchorLines = 0;
  let geometricCandidates = 0;

  for (const r of records) {
    const len = r.characterCount;
    const isGeom = len === 16 || len === 25 || len === 27;
    if (len === 16) square16Lines++;
    if (len === 25) square25Lines++;
    if (len === 27) cube27Lines++;
    if (isGeom) geometricCandidates++;

    if (hasMTAAnchor(r.uncialClean)) {
      mtaAnchorLines++;
    }
  }

  const totalLines = records.length;

  return {
    totalLines,
    square16Lines,
    square25Lines,
    cube27Lines,
    mtaAnchorLines,
    geometricCandidates,

    toString(): string {
      return [
        "=== CODEX GEOMETRIC CENSUS ===",
        `Total Lines: ${totalLines}`,
        `Square 16 (4x4): ${square16Lines}`,
        `Square 25 (5x5): ${square25Lines}`,
        `Cube 27 (3x3x3): ${cube27Lines}`,
        `MTA Anchor Lines: ${mtaAnchorLines}`,
        `Geometric Candidates: ${geometricCandidates}`
      ].join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        totalLines,
        square16Lines,
        square25Lines,
        cube27Lines,
        mtaAnchorLines,
        geometricCandidates
      };
    },

    toDebugTable(): string {
      const colMetric = 26;
      const colValue = 12;

      const header = `| ${"METRIC".padEnd(colMetric)} | ${"VALUE".padEnd(colValue)} |`;
      const sep = `|${"-".repeat(colMetric + 2)}|${"-".repeat(colValue + 2)}|`;

      const rows = [
        `| ${"Total Lines".padEnd(colMetric)} | ${String(totalLines).padEnd(colValue)} |`,
        `| ${"Square 16 (4x4)".padEnd(colMetric)} | ${String(square16Lines).padEnd(colValue)} |`,
        `| ${"Square 25 (5x5)".padEnd(colMetric)} | ${String(square25Lines).padEnd(colValue)} |`,
        `| ${"Cube 27 (3x3x3)".padEnd(colMetric)} | ${String(cube27Lines).padEnd(colValue)} |`,
        `| ${"MTA Anchor Lines".padEnd(colMetric)} | ${String(mtaAnchorLines).padEnd(colValue)} |`,
        `| ${"Geometric Candidates".padEnd(colMetric)} | ${String(geometricCandidates).padEnd(colValue)} |`
      ];

      return [sep, header, sep, ...rows, sep].join("\n");
    }
  };
}

/**
 * Aggregates manuscript lines into DevEx diagnostics, ring residue distributions, and geometry census.
 *
 * @param records Collection of parsed lines or raw line records.
 * @param codexId Target codex identifier or "all".
 * @returns Summary object implementing .toString(), .toJSON(), and .toDebugTable().
 *
 * @complexity Time: O(N) | Space: O(K) where K is number of unique residue buckets and books.
 *
 * @example
 * ```typescript
 * import { createCodicesSummary } from "./codices.service.ts";
 *
 * const summary = createCodicesSummary(lines, "sinaiticus");
 * console.log(summary.toDebugTable());
 * ```
 */
export function createCodicesSummary(
  records: readonly (CodexParsedLine | ManuscriptLineRecord)[],
  codexId: CodexSiglum | "all" = "all"
): CodexIngestionSummary {
  let square16Count = 0;
  let square25Count = 0;
  let cube27Count = 0;
  let mtaAnchorCount = 0;
  const moduloCounts: Record<number, number> = {};
  const bookDist: Record<string, number> = {};

  for (const r of records) {
    const count = r.characterCount;
    if (count === 16) square16Count++;
    if (count === 25) square25Count++;
    if (count === 27) cube27Count++;

    if (hasMTAAnchor(r.uncialClean)) {
      mtaAnchorCount++;
    }

    const isopsephy = computeGreekIsopsephy(r.uncialClean);
    const residue = safeMod22(isopsephy);
    moduloCounts[residue] = (moduloCounts[residue] ?? 0) + 1;

    bookDist[r.book] = (bookDist[r.book] ?? 0) + 1;
  }

  const frozenModulo = Object.freeze({ ...moduloCounts });
  const frozenBooks = Object.freeze({ ...bookDist });
  const total = records.length;

  return {
    codexId,
    totalProcessed: total,
    square16Count,
    square25Count,
    cube27Count,
    mtaAnchorCount,
    moduloRingCounts: frozenModulo,
    bookDistribution: frozenBooks,

    toString(): string {
      return [
        "=== CODICES INGESTION SUMMARY ===",
        `Codex Siglum: ${codexId}`,
        `Total Processed: ${total}`,
        `Square 16 (4x4): ${square16Count}`,
        `Square 25 (5x5): ${square25Count}`,
        `Cube 27 (3x3x3): ${cube27Count}`,
        `MTA Anchors Detected: ${mtaAnchorCount}`,
        `Unique Books: ${Object.keys(frozenBooks).length}`
      ].join("\n");
    },

    toJSON(): Record<string, unknown> {
      return {
        codexId,
        totalProcessed: total,
        square16Count,
        square25Count,
        cube27Count,
        mtaAnchorCount,
        moduloRingCounts: frozenModulo,
        bookDistribution: frozenBooks
      };
    },

    toDebugTable(): string {
      const colMetric = 24;
      const colValue = 12;

      const header = `| ${"METRIC".padEnd(colMetric)} | ${"VALUE".padEnd(colValue)} |`;
      const sep = `|${"-".repeat(colMetric + 2)}|${"-".repeat(colValue + 2)}|`;

      const rows = [
        `| ${"Codex Scope".padEnd(colMetric)} | ${String(codexId).padEnd(colValue)} |`,
        `| ${"Total Lines".padEnd(colMetric)} | ${String(total).padEnd(colValue)} |`,
        `| ${"Square 16 (4x4)".padEnd(colMetric)} | ${String(square16Count).padEnd(colValue)} |`,
        `| ${"Square 25 (5x5)".padEnd(colMetric)} | ${String(square25Count).padEnd(colValue)} |`,
        `| ${"Cube 27 (3x3x3)".padEnd(colMetric)} | ${String(cube27Count).padEnd(colValue)} |`,
        `| ${"MTA Anchor Lines".padEnd(colMetric)} | ${String(mtaAnchorCount).padEnd(colValue)} |`
      ];

      return [sep, header, sep, ...rows, sep].join("\n");
    }
  };
}

/**
 * In-memory offline query engine for manuscript codices.
 *
 * Provides deterministic, zero-network querying over loaded manuscript lines,
 * geometric matrix candidate filtering, verse aggregation, and DevEx diagnostics.
 */
export class CodexQueryEngine implements CodexQueryEngineInspection {
  private _lines: CodexParsedLine[] = [];

  /**
   * Initializes the engine with optional initial line records.
   *
   * @param initialLines Optional collection of parsed or unparsed manuscript lines.
   */
  constructor(initialLines: readonly (CodexParsedLine | ManuscriptLineRecord)[] = []) {
    if (initialLines.length > 0) {
      this.loadLines(initialLines);
    }
  }

  /**
   * Loads line records into the query engine.
   *
   * @param records Collection of line records to ingest into memory.
   * @returns Self instance for method chaining.
   *
   * @complexity Time: O(N) | Space: O(N)
   */
  loadLines(records: readonly (CodexParsedLine | ManuscriptLineRecord)[]): this {
    for (const r of records) {
      if ("geometricFormat" in r && "ringResidue" in r) {
        this._lines.push(r as CodexParsedLine);
      } else {
        const count = r.characterCount;
        const isopsephy = computeGreekIsopsephy(r.uncialClean);
        const parsed: CodexParsedLine = Object.freeze({
          ...r,
          isSquare16: count === 16,
          isSquare25: count === 25,
          isCube27: count === 27,
          geometricFormat: classifyGeometricFormat(count),
          isopsephy,
          ringResidue: safeMod22(isopsephy),
          hasMTAAnchor: hasMTAAnchor(r.uncialClean)
        });
        this._lines.push(parsed);
      }
    }
    return this;
  }

  /**
   * Parses and ingests a raw diplomatic transcription document.
   *
   * @param codexId Canonical siglum of the originating codex.
   * @param content Raw document text or array of lines.
   * @returns Self instance for method chaining.
   *
   * @complexity Time: O(N * L) | Space: O(N * L)
   */
  loadDiplomaticText(codexId: CodexSiglum, content: string | readonly string[]): this {
    const parsed = parseCodexDiplomaticLines(codexId, content);
    this.loadLines(parsed);
    return this;
  }

  /**
   * Returns all loaded manuscript lines.
   */
  getAllLines(): readonly CodexParsedLine[] {
    return Object.freeze([...this._lines]);
  }

  /**
   * Returns total count of loaded lines.
   */
  getLineCount(): number {
    return this._lines.length;
  }

  /**
   * Queries loaded lines matching criteria filters.
   *
   * Supports filtering by codexId, book, chapter, verse, columnNumber, lineNumber,
   * geometric matrices only, specific geometric format, MTA anchor, ring residue,
   * character count range, limit, and offset.
   *
   * @param filter Filter criteria object.
   * @returns Readonly array of matching CodexParsedLine records.
   *
   * @complexity Time: O(N) | Space: O(M) where M is matched line count.
   *
   * @example
   * ```typescript
   * const jhnLines = engine.query({ book: "JHN", chapter: 1, verse: 1 });
   * ```
   */
  query(filter: CodexQueryFilter = {}): readonly CodexParsedLine[] {
    let result = this._lines.filter((line) => {
      if (filter.codexId !== undefined && line.codexId !== filter.codexId) return false;
      if (filter.book !== undefined && line.book !== filter.book.toUpperCase()) return false;
      if (filter.chapter !== undefined && line.chapter !== filter.chapter) return false;
      if (filter.verse !== undefined && line.verse !== filter.verse) return false;
      if (filter.columnNumber !== undefined && line.columnNumber !== filter.columnNumber) return false;
      if (filter.lineNumber !== undefined && line.lineNumber !== filter.lineNumber) return false;

      if (filter.geometricOnly) {
        if (line.geometricFormat === "none") return false;
      }
      if (filter.geometricFormat !== undefined && line.geometricFormat !== filter.geometricFormat) {
        return false;
      }
      if (filter.requireMTAAnchor && !line.hasMTAAnchor) {
        return false;
      }
      if (filter.minCharCount !== undefined && line.characterCount < filter.minCharCount) {
        return false;
      }
      if (filter.maxCharCount !== undefined && line.characterCount > filter.maxCharCount) {
        return false;
      }
      if (filter.ringResidue !== undefined && line.ringResidue !== filter.ringResidue) {
        return false;
      }
      return true;
    });

    if (filter.offset !== undefined && filter.offset > 0) {
      result = result.slice(filter.offset);
    }
    if (filter.limit !== undefined && filter.limit >= 0) {
      result = result.slice(0, filter.limit);
    }

    return Object.freeze(result);
  }

  /**
   * Retrieves all lines for a specific biblical verse and combines their uncial text.
   *
   * @param codexId Canonical siglum.
   * @param book Book abbreviation (e.g., "JHN", "REV").
   * @param chapter Chapter number.
   * @param verse Verse number.
   * @returns CodexVerseResult record.
   *
   * @complexity Time: O(N) | Space: O(L)
   *
   * @example
   * ```typescript
   * const verse = engine.getVerse("vaticanus", "JHN", 1, 1);
   * console.log(verse.combinedUncial);
   * ```
   */
  getVerse(
    codexId: CodexSiglum,
    book: string,
    chapter: number,
    verse: number
  ): CodexVerseResult {
    const targetBook = book.toUpperCase();
    const matchingLines = this._lines
      .filter(
        (l) =>
          l.codexId === codexId &&
          l.book === targetBook &&
          l.chapter === chapter &&
          l.verse === verse
      )
      .sort((a, b) => a.lineNumber - b.lineNumber);

    const combinedUncial = matchingLines.map((l) => l.uncialClean).join("");

    return Object.freeze({
      codexId,
      book: targetBook,
      chapter,
      verse,
      lines: Object.freeze(matchingLines),
      combinedUncial
    });
  }

  /**
   * Filters geometric matrix candidate lines from loaded lines.
   *
   * @param options Runtime ingestion and filtering options.
   * @returns Readonly array of GeometricCandidateLine records.
   */
  filterGeometric(options: CodexIngestionOptions = {}): readonly GeometricCandidateLine[] {
    return filterGeometricLines(this._lines, options);
  }

  /**
   * Generates summary statistics and DevEx diagnostics for loaded lines.
   *
   * @param codexId Target codex scope or "all".
   * @returns CodexIngestionSummary report.
   */
  getSummary(codexId: CodexSiglum | "all" = "all"): CodexIngestionSummary {
    const targetLines =
      codexId === "all" ? this._lines : this._lines.filter((l) => l.codexId === codexId);
    return createCodicesSummary(targetLines, codexId);
  }

  /**
   * Computes geometric census metrics over all loaded lines.
   */
  getCensus(): CodexGeometricCensus {
    return computeGeometricCensus(this._lines);
  }

  /**
   * DevEx string representation of the query engine state.
   */
  toString(): string {
    return `[CodexQueryEngine] Loaded Lines: ${this._lines.length}`;
  }

  /**
   * DevEx JSON representation of the query engine state.
   */
  toJSON(): Record<string, unknown> {
    return {
      engine: "CodexQueryEngine",
      lineCount: this._lines.length
    };
  }

  /**
   * DevEx tabular view of the query engine state.
   */
  toDebugTable(): string {
    const colMetric = 24;
    const colValue = 12;
    const header = `| ${"METRIC".padEnd(colMetric)} | ${"VALUE".padEnd(colValue)} |`;
    const sep = `|${"-".repeat(colMetric + 2)}|${"-".repeat(colValue + 2)}|`;
    const rows = [
      `| ${"Total Loaded Lines".padEnd(colMetric)} | ${String(this._lines.length).padEnd(colValue)} |`
    ];
    return [sep, header, sep, ...rows, sep].join("\n");
  }
}

/**
 * Initializes the manuscripts SQLite database schema and performance indices.
 *
 * Configures WAL mode, manuscripts table, and manuscript_lines table with reference
 * and character count indices.
 *
 * @param db Active Bun SQLite database connection.
 *
 * @complexity Time: O(1) DDL | Space: O(1)
 *
 * @example
 * ```typescript
 * import { Database } from "bun:sqlite";
 * import { initManuscriptsDatabase } from "./codices.service.ts";
 *
 * const db = new Database(":memory:");
 * initManuscriptsDatabase(db);
 * ```
 */
export function initManuscriptsDatabase(db: Database): void {
  db.run("PRAGMA journal_mode = WAL;");
  db.run(`
    CREATE TABLE IF NOT EXISTS manuscripts (
      id TEXT PRIMARY KEY,
      ga_siglum TEXT NOT NULL,
      name TEXT NOT NULL,
      date_century TEXT NOT NULL,
      holding_institution TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS manuscript_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codex_id TEXT NOT NULL REFERENCES manuscripts(id),
      book TEXT NOT NULL,
      chapter INTEGER NOT NULL,
      verse INTEGER NOT NULL,
      column_num INTEGER NOT NULL,
      line_num INTEGER NOT NULL,
      line_id TEXT,
      raw_text TEXT NOT NULL,
      uncial_clean TEXT NOT NULL,
      char_count INTEGER NOT NULL,
      is_square_16 INTEGER NOT NULL,
      is_square_25 INTEGER NOT NULL,
      is_cube_27 INTEGER NOT NULL
    );
  `);

  db.run("CREATE INDEX IF NOT EXISTS idx_lines_ref ON manuscript_lines(codex_id, book, chapter, verse);");
  db.run("CREATE INDEX IF NOT EXISTS idx_lines_geom ON manuscript_lines(codex_id, char_count);");
}

/**
 * Seeds canonical metadata for the three Great Uncial Codices into the manuscripts table.
 *
 * Idempotently inserts or replaces archival records for Codex Sinaiticus (01),
 * Codex Alexandrinus (02), and Codex Vaticanus (03).
 *
 * @param db Active Bun SQLite database connection.
 *
 * @complexity Time: O(1) inserts 3 records | Space: O(1)
 *
 * @example
 * ```typescript
 * import { Database } from "bun:sqlite";
 * import { seedManuscriptsMetadata } from "./codices.service.ts";
 *
 * const db = new Database(":memory:");
 * seedManuscriptsMetadata(db);
 * ```
 */
export function seedManuscriptsMetadata(db: Database): void {
  const insertStmt = db.prepare(`
    INSERT OR REPLACE INTO manuscripts (
      id, ga_siglum, name, date_century, holding_institution
    ) VALUES (
      $id, $ga_siglum, $name, $date_century, $holding_institution
    )
  `);

  const tx = db.transaction((metas: readonly CodexMetadata[]) => {
    for (const m of metas) {
      insertStmt.run({
        $id: m.id,
        $ga_siglum: m.gaSiglum,
        $name: m.name,
        $date_century: m.dateCentury,
        $holding_institution: m.holdingInstitution
      });
    }
  });

  tx(Object.values(CODICES_METADATA));
}

/**
 * Converts a typed manuscript line record into an immutable database row representation.
 *
 * @param record Manuscript line or parsed codex line.
 * @returns Strongly-typed CodexDbLineRow record.
 *
 * @complexity Time: O(1) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { toDbLineRow } from "./codices.service.ts";
 *
 * const row = toDbLineRow(parsedLine);
 * ```
 */
export function toDbLineRow(
  record: CodexParsedLine | ManuscriptLineRecord
): CodexDbLineRow {
  const charCount = record.characterCount;
  return {
    codex_id: record.codexId,
    book: record.book,
    chapter: record.chapter,
    verse: record.verse,
    column_num: record.columnNumber,
    line_num: record.lineNumber,
    raw_text: record.rawDiplomaticText,
    uncial_clean: record.uncialClean,
    char_count: charCount,
    is_square_16: charCount === 16 ? 1 : 0,
    is_square_25: charCount === 25 ? 1 : 0,
    is_cube_27: charCount === 27 ? 1 : 0
  };
}

/**
 * Persists a batch of manuscript lines into SQLite in an atomic transaction.
 *
 * @param db Active Bun SQLite database connection.
 * @param records Collection of line records to persist.
 * @returns Number of rows successfully inserted.
 *
 * @complexity Time: O(N) in atomic transaction | Space: O(1)
 *
 * @example
 * ```typescript
 * import { ingestCodexBatch } from "./codices.service.ts";
 *
 * const count = ingestCodexBatch(db, lines);
 * ```
 */
export function ingestCodexBatch(
  db: Database,
  records: readonly (CodexParsedLine | ManuscriptLineRecord)[]
): number {
  if (records.length === 0) return 0;

  const insert = db.prepare(`
    INSERT INTO manuscript_lines (
      codex_id, book, chapter, verse, column_num, line_num,
      raw_text, uncial_clean, char_count, is_square_16, is_square_25, is_cube_27
    ) VALUES (
      $codexId, $book, $chapter, $verse, $columnNumber, $lineNumber,
      $rawDiplomaticText, $uncialClean, $characterCount, $is16, $is25, $is27
    )
  `);

  const tx = db.transaction((rows: readonly (CodexParsedLine | ManuscriptLineRecord)[]) => {
    let count = 0;
    for (const r of rows) {
      const is16 = r.characterCount === 16 ? 1 : 0;
      const is25 = r.characterCount === 25 ? 1 : 0;
      const is27 = r.characterCount === 27 ? 1 : 0;

      insert.run({
        $codexId: r.codexId,
        $book: r.book,
        $chapter: r.chapter,
        $verse: r.verse,
        $columnNumber: r.columnNumber,
        $lineNumber: r.lineNumber,
        $rawDiplomaticText: r.rawDiplomaticText,
        $uncialClean: r.uncialClean,
        $characterCount: r.characterCount,
        $is16: is16,
        $is25: is25,
        $is27: is27
      });
      count++;
    }
    return count;
  });

  return tx(records);
}

/**
 * Backwards-compatible insertion adapter delegating to ingestCodexBatch.
 *
 * @param db Active Bun SQLite database connection.
 * @param records Collection of manuscript line records.
 *
 * @complexity Time: O(N) | Space: O(1)
 *
 * @example
 * ```typescript
 * import { insertManuscriptLines } from "./codices.service.ts";
 *
 * insertManuscriptLines(db, lines);
 * ```
 */
export function insertManuscriptLines(
  db: Database,
  records: readonly ManuscriptLineRecord[]
): void {
  ingestCodexBatch(db, records);
}

interface DbLineQueryRow {
  codex_id: string;
  book: string;
  chapter: number;
  verse: number;
  column_num: number;
  line_num: number;
  raw_text: string;
  uncial_clean: string;
  char_count: number;
}

/**
 * Queries lines for a specific verse from SQLite and combines continuous uncial text.
 *
 * @param db Active Bun SQLite database connection.
 * @param codexId Target codex siglum.
 * @param book Target book abbreviation.
 * @param chapter Chapter number.
 * @param verse Verse number.
 * @returns CodexVerseResult record.
 *
 * @complexity Time: O(K) where K is matching line count | Space: O(K)
 *
 * @example
 * ```typescript
 * import { queryCodexVerseDb } from "./codices.service.ts";
 *
 * const verse = queryCodexVerseDb(db, "vaticanus", "JHN", 1, 1);
 * console.log(verse.combinedUncial);
 * ```
 */
export function queryCodexVerseDb(
  db: Database,
  codexId: CodexSiglum,
  book: string,
  chapter: number,
  verse: number
): CodexVerseResult {
  const rows = db.query(`
    SELECT codex_id, book, chapter, verse, column_num, line_num, raw_text, uncial_clean, char_count
    FROM manuscript_lines
    WHERE codex_id = ? AND book = ? AND chapter = ? AND verse = ?
    ORDER BY line_num ASC
  `).all(codexId, book.toUpperCase(), chapter, verse) as DbLineQueryRow[];

  const lines: ManuscriptLineRecord[] = rows.map((r) => ({
    codexId: r.codex_id as CodexSiglum,
    book: r.book,
    chapter: r.chapter,
    verse: r.verse,
    columnNumber: r.column_num,
    lineNumber: r.line_num,
    rawDiplomaticText: r.raw_text,
    uncialClean: r.uncial_clean,
    characterCount: r.char_count
  }));

  const combinedUncial = lines.map((l) => l.uncialClean).join("");

  return Object.freeze({
    codexId,
    book: book.toUpperCase(),
    chapter,
    verse,
    lines: Object.freeze(lines),
    combinedUncial
  });
}
