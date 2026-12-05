/**
 * @file shem-hamephorash-classifier.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/shem-hamephorash-classifier
 * @description
 * Pure functional, deterministic implementation of the Shem HaMephorash
 * 72-Triad Catalog & Nodal Classifier Quad, operating at Step 38g of the 50-step
 * deciphering lifecycle (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The 72 Names of God (Shem HaMephorash, שם המפורש) are derived from Exodus 14:19–21,
 * where each of the three consecutive verses contains exactly 72 letters in the Masoretic text.
 * The verses are layered into a $3 \times 72$ boustrophedon matrix where:
 * - Row 1 (Exodus 14:19): Written forward ($0 \dots 71$).
 * - Row 2 (Exodus 14:20): Written in boustrophedon / reversed orientation ($71 \dots 0$).
 * - Row 3 (Exodus 14:21): Written forward ($0 \dots 71$).
 *
 * Each column $j \in [0..71]$ yields a unique 3-letter vertical triad:
 * $$\text{Triad}_j = \begin{pmatrix} v_{19}[j] \\ v_{20}[71 - j] \\ v_{21}[j] \end{pmatrix} \in (\mathbb{Z}/22\mathbb{Z})^3$$
 *
 * Four-Quadrant Factorisation ($72 = 4 \times 18$):
 * The catalog factorises symmetrically into four 18-name quadrants corresponding to the four letters
 * of the Tetragrammaton ($\text{יהוה}$):
 * - Names 1..18: Quadrant `"Yod"` ($\text{י}$)
 * - Names 19..36: Quadrant `"He1"` ($\text{ה}_1$)
 * - Names 37..54: Quadrant `"Vav"` ($\text{ו}$)
 * - Names 55..72: Quadrant `"He2"` ($\text{ה}_2$)
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant-time table and hash-index lookup.
 * - Space Complexity: $O(1)$ constant precomputed static memory allocation.
 */

import {
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_GEMATRIA_VALUES,
} from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import type {
  ShemQuadrant,
  ShemNameEntry,
  ShemClassificationResult,
  ClassifyShemTriadFn,
  ShemHaMephorashClassifierFn,
} from "./shem-hamephorash-classifier.types.ts";

/**
 * Exodus 14:19 consonantal text (forward orientation, 72 letters).
 */
export const EXODUS_14_19 =
  "ויסעמלאךהאלהיםההלךלפנימחנהישראלוילךמאחריהםויסעעמודהענןמפניהםויעמדמאחריהם";

/**
 * Exodus 14:20 consonantal text (72 letters, read boustrophedon / reversed).
 */
export const EXODUS_14_20 =
  "ויבאביןמחנהמצריםוביןמחנהישראלויהיהענןוהחשךויאראתהלילהולאקרבזהאלזהכלהלילה";

/**
 * Exodus 14:21 consonantal text (forward orientation, 72 letters).
 */
export const EXODUS_14_21 =
  "ויטמשהאתידועלהיםויולךיהוהאתהיםברוחקדיםעזהכלהלילהוישםאתהיםלחרבהויבקעוהמים";

/**
 * Coordinate final letter (sofit) consolidation map to base alphabet ordinals.
 */
const SOFIT_TO_BASE_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10,
  "ם": 12,
  "ן": 13,
  "ף": 16,
  "ץ": 17,
});

/**
 * Terminal position sofit glyph mapping for classical Hebrew orthography.
 */
const SOFIT_TERMINAL_GLYPHS: Readonly<Record<number, string>> = Object.freeze({
  10: "ך",
  12: "ם",
  13: "ן",
  16: "ף",
  17: "ץ",
});

/**
 * Euclidean non-negative modulo reduction for Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param n Integer value.
 * @returns Non-negative residue in $[0..21]$.
 */
function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Resolves a Hebrew character (standard or sofit) to its base ordinal $0..21$.
 *
 * @param ch Hebrew character glyph.
 * @returns Integer ordinal in $0..21$, or -1 if unmapped.
 */
function charToOrdinal(ch: string): number {
  const sofitOrdinal = SOFIT_TO_BASE_ORDINAL_MAP[ch];
  if (sofitOrdinal !== undefined) {
    return sofitOrdinal;
  }
  return STANDARD_HEBREW_ALPHABET_22.indexOf(ch);
}

/**
 * Converts a 3-element coordinate vector in $\mathbb{Z}/22\mathbb{Z}$ to surface Hebrew text,
 * applying terminal sofit forms to the third consonant where appropriate.
 *
 * @param v 3-element vector tuple.
 * @returns 3-letter Hebrew string.
 */
function vectorToHebrewText(v: readonly [number, number, number]): string {
  const c0 = STANDARD_HEBREW_ALPHABET_22[v[0]] ?? "";
  const c1 = STANDARD_HEBREW_ALPHABET_22[v[1]] ?? "";
  const c2 = SOFIT_TERMINAL_GLYPHS[v[2]] ?? STANDARD_HEBREW_ALPHABET_22[v[2]] ?? "";
  return `${c0}${c1}${c2}`;
}

/**
 * Calculates the standard Mispar Hechrachi gematria of a 3-element triad vector.
 *
 * @param v 3-element vector tuple.
 * @returns Sum of Mispar Hechrachi values.
 */
function calculateTriadGematria(v: readonly [number, number, number]): number {
  const g0 = STANDARD_GEMATRIA_VALUES[v[0]] ?? 0;
  const g1 = STANDARD_GEMATRIA_VALUES[v[1]] ?? 0;
  const g2 = STANDARD_GEMATRIA_VALUES[v[2]] ?? 0;
  return g0 + g1 + g2;
}

/**
 * Immutable implementation of the ShemClassificationResult interface.
 */
class ShemClassificationResultImpl implements ShemClassificationResult {
  readonly index: number;
  readonly canonicalName: string;
  readonly matchedText: string;
  readonly isDirectMatch: boolean;
  readonly isPermutationMatch: boolean;
  readonly quadrant: ShemQuadrant;
  readonly gematria: number;

  constructor(
    index: number,
    canonicalName: string,
    matchedText: string,
    isDirectMatch: boolean,
    isPermutationMatch: boolean,
    quadrant: ShemQuadrant,
    gematria: number
  ) {
    this.index = index;
    this.canonicalName = canonicalName;
    this.matchedText = matchedText;
    this.isDirectMatch = isDirectMatch;
    this.isPermutationMatch = isPermutationMatch;
    this.quadrant = quadrant;
    this.gematria = gematria;
    Object.freeze(this);
  }

  toString(): string {
    return `ShemClassification(Name #${this.index}: ${this.canonicalName}, quadrant=${this.quadrant})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      index: this.index,
      canonicalName: this.canonicalName,
      matchedText: this.matchedText,
      isDirectMatch: this.isDirectMatch,
      isPermutationMatch: this.isPermutationMatch,
      quadrant: this.quadrant,
      gematria: this.gematria,
    };
  }
}

/**
 * Builds the canonical 72 Names of God from Exodus 14:19–21 boustrophedon alignment.
 *
 * @returns Deeply frozen array of exactly 72 ShemNameEntry records.
 */
function buildShemHaMephorashCatalog(): readonly ShemNameEntry[] {
  const entries: ShemNameEntry[] = [];

  for (let i = 0; i < 72; i++) {
    const char1 = EXODUS_14_19[i] ?? "";
    const char2 = EXODUS_14_20[71 - i] ?? "";
    const char3 = EXODUS_14_21[i] ?? "";

    const o1 = charToOrdinal(char1);
    const o2 = charToOrdinal(char2);
    const o3 = charToOrdinal(char3);

    const vector: readonly [number, number, number] = Object.freeze([o1, o2, o3]);
    const name = vectorToHebrewText(vector);
    const gematria = calculateTriadGematria(vector);

    const quadrant: ShemQuadrant =
      i < 18 ? "Yod" : i < 36 ? "He1" : i < 54 ? "Vav" : "He2";

    entries.push(
      Object.freeze({
        index: i + 1,
        name,
        vector,
        gematria,
        quadrant,
      })
    );
  }

  return Object.freeze(entries);
}

/**
 * The canonical, deeply frozen catalog of all 72 Divine Names of Exodus 14.
 */
export const SHEM_HAMEPHORASH_CATALOG: readonly ShemNameEntry[] =
  buildShemHaMephorashCatalog();

/**
 * Hash map for $O(1)$ constant-time direct vector lookup.
 * Key: "v0,v1,v2" -> first ShemNameEntry matching in order $1 \dots 72$.
 */
const DIRECT_VECTOR_MAP: ReadonlyMap<string, ShemNameEntry> = (() => {
  const map = new Map<string, ShemNameEntry>();
  for (const entry of SHEM_HAMEPHORASH_CATALOG) {
    const key = `${entry.vector[0]},${entry.vector[1]},${entry.vector[2]}`;
    if (!map.has(key)) {
      map.set(key, entry);
    }
  }
  return map;
})();

/**
 * Hash map for $O(1)$ constant-time permutation (anagram) lookup.
 * Key: sorted "s0,s1,s2" -> first ShemNameEntry matching in order $1 \dots 72$.
 */
const PERMUTATION_VECTOR_MAP: ReadonlyMap<string, ShemNameEntry> = (() => {
  const map = new Map<string, ShemNameEntry>();
  for (const entry of SHEM_HAMEPHORASH_CATALOG) {
    const sorted = [entry.vector[0], entry.vector[1], entry.vector[2]].sort(
      (a, b) => a - b
    );
    const key = `${sorted[0]},${sorted[1]},${sorted[2]}`;
    if (!map.has(key)) {
      map.set(key, entry);
    }
  }
  return map;
})();

/**
 * Returns the immutable catalog of all 72 Divine Names of Exodus 14:19–21.
 *
 * @returns Deeply frozen array containing strictly 72 ShemNameEntry items.
 *
 * @example
 * ```typescript
 * import { getShemHaMephorashCatalog } from "@geometry/matrix-sdk";
 *
 * const catalog = getShemHaMephorashCatalog();
 * console.log(catalog.length); // 72
 * console.log(catalog[0].name); // "והו"
 * ```
 */
export function getShemHaMephorashCatalog(): readonly ShemNameEntry[] {
  return SHEM_HAMEPHORASH_CATALOG;
}

/**
 * Classifies a candidate 3-letter triad against the 72 Names of God (Shem HaMephorash).
 *
 * Algorithmic Flow:
 * 1. Normalizes the input (string or numeric vector) into a 3-element coordinate tuple in $\mathbb{Z}/22\mathbb{Z}$.
 * 2. Checks for direct vector match in $O(1)$ time via precomputed hash index.
 * 3. If no direct match exists, checks for anagram permutation match in $O(1)$ time.
 * 4. Returns deeply frozen ShemClassificationResult or `null` if no match is found.
 *
 * Complexity:
 * - Time: $O(1)$ constant time lookup.
 * - Space: $O(1)$ constant space allocation.
 *
 * @param triad Triliteral consonant vector in $\mathbb{Z}/22\mathbb{Z}$ or 3-character Hebrew string.
 * @returns ShemClassificationResult if matched directly or via permutation; otherwise `null`.
 *
 * @example
 * ```typescript
 * import { classifyShemTriad } from "@geometry/matrix-sdk";
 *
 * // Direct match
 * const direct = classifyShemTriad("והו");
 * console.log(direct?.index); // 1
 * console.log(direct?.isDirectMatch); // true
 *
 * // Anagram permutation match
 * const perm = classifyShemTriad("הוו");
 * console.log(perm?.index); // 1
 * console.log(perm?.isPermutationMatch); // true
 * console.log(perm?.canonicalName); // "והו"
 * ```
 */
export const classifyShemTriad: ClassifyShemTriadFn = (
  triad: readonly number[] | string
): ShemClassificationResult | null => {
  let v0: number;
  let v1: number;
  let v2: number;
  let matchedText: string;

  if (typeof triad === "string") {
    if (triad.length !== 3) {
      return null;
    }

    const o0 = charToOrdinal(triad[0] ?? "");
    const o1 = charToOrdinal(triad[1] ?? "");
    const o2 = charToOrdinal(triad[2] ?? "");

    if (o0 < 0 || o1 < 0 || o2 < 0) {
      return null;
    }

    v0 = o0;
    v1 = o1;
    v2 = o2;
    matchedText = triad;
  } else if (Array.isArray(triad)) {
    if (triad.length !== 3) {
      return null;
    }

    const n0 = triad[0];
    const n1 = triad[1];
    const n2 = triad[2];

    if (
      typeof n0 !== "number" ||
      typeof n1 !== "number" ||
      typeof n2 !== "number" ||
      !Number.isFinite(n0) ||
      !Number.isFinite(n1) ||
      !Number.isFinite(n2) ||
      !Number.isInteger(n0) ||
      !Number.isInteger(n1) ||
      !Number.isInteger(n2)
    ) {
      return null;
    }

    v0 = safeMod22(n0);
    v1 = safeMod22(n1);
    v2 = safeMod22(n2);
    matchedText = vectorToHebrewText([v0, v1, v2]);
  } else {
    return null;
  }

  // 1. Direct match check (O(1))
  const directKey = `${v0},${v1},${v2}`;
  const directEntry = DIRECT_VECTOR_MAP.get(directKey);
  if (directEntry !== undefined) {
    return new ShemClassificationResultImpl(
      directEntry.index,
      directEntry.name,
      matchedText,
      true,
      false,
      directEntry.quadrant,
      directEntry.gematria
    );
  }

  // 2. Permutation (anagram) match check (O(1))
  const sorted = [v0, v1, v2].sort((a, b) => a - b);
  const permKey = `${sorted[0]},${sorted[1]},${sorted[2]}`;
  const permEntry = PERMUTATION_VECTOR_MAP.get(permKey);
  if (permEntry !== undefined) {
    return new ShemClassificationResultImpl(
      permEntry.index,
      permEntry.name,
      matchedText,
      false,
      true,
      permEntry.quadrant,
      permEntry.gematria
    );
  }

  return null;
};

/**
 * Architectural pipeline alias for classifyShemTriad.
 */
export const shemHaMephorashClassifier: ShemHaMephorashClassifierFn = classifyShemTriad;
