/**
 * @file geodesic-word-sequence-chainer.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer
 * @description
 * Pure functional, deterministic implementation of the Geodesic Word Sequence Chainer Quad,
 * operating at Step 38k of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Evaluates multiset branch permutations across contiguous 3-letter consonant slots of
 * continuous linear geodesic rays traversing a $9 \times 9$ fractal grid.
 *
 * Algorithmic Flow:
 * 1. Partitions each ray $R$ into three 3-letter slots: $S_0 = R[0..2], S_1 = R[3..5], S_2 = R[6..8]$.
 * 2. Permutes each slot multiset via `permuteTriad` ($3! = 6$ branches in $\mathbb{Z}/22\mathbb{Z}$).
 * 3. Queries candidate words against the historical Hebrew lexicon database (`geometry/data/lexicon.db`).
 * 4. Chains consecutive valid word matches into multi-word phrases (2-word partial chains or complete 3-word sentences).
 * 5. Computes composite Mispar Hechrachi gematria and flags keystone phrases piercing Rule-of-Thirds power points.
 *
 * Complexity:
 * - Time Complexity: $O(R \cdot S \cdot 3! \cdot \text{lookup})$ bounded time, where $R \le 20$ rays,
 *   $S = 3$ slots, $3! = 6$ permutations, and SQLite indexed lookup $O(\log L)$.
 * - Space Complexity: $O(P)$ deeply frozen chained phrase records in memory.
 */

import { getLexicon } from "../../../../dictionary.ts";
import { permuteTriad } from "../triad-tzeruf-permutation/triad-tzeruf-permutation.ts";
import type {
  GeodesicRay,
  GeodesicRaySlot,
} from "../geodesic-ray-extractor/geodesic-ray-extractor.types.ts";
import type {
  ChainedPhrase,
  ChainedPhraseSlot,
  ChainWordSequencesFn,
  GeodesicChainerOptions,
  GeodesicChainerResult,
  GeodesicWordSequenceChainerFn,
} from "./geodesic-word-sequence-chainer.types.ts";

/**
 * Checks whether a given slot's Cartesian coordinates intersect any Rule-of-Thirds power point.
 *
 * @param slot Geodesic ray slot candidate.
 * @returns True if any coordinate is $(3, 3), (3, 6), (6, 3), (6, 6)$.
 */
function slotIntersectsPowerPoint(slot: GeodesicRaySlot | undefined): boolean {
  if (!slot || !slot.coordinates) {
    return false;
  }
  return slot.coordinates.some(
    (c) => (c.row === 3 || c.row === 6) && (c.col === 3 || c.col === 6)
  );
}

/**
 * Computes the Cartesian product of an array of arrays.
 *
 * @param arrays Array of candidate item arrays.
 * @returns Array of all combination sequences.
 */
function cartesianProduct<T>(arrays: readonly (readonly T[])[]): T[][] {
  if (arrays.length === 0) {
    return [];
  }
  return arrays.reduce<T[][]>(
    (acc, curr) => {
      const result: T[][] = [];
      for (const a of acc) {
        for (const b of curr) {
          result.push([...a, b]);
        }
      }
      return result;
    },
    [[]]
  );
}

/**
 * Immutable implementation record for GeodesicChainerResult.
 */
export class GeodesicChainerResultRecord implements GeodesicChainerResult {
  readonly totalRaysScanned: number;
  readonly totalPhrasesDiscovered: number;
  readonly phrases: readonly ChainedPhrase[];
  readonly completePhrases: readonly ChainedPhrase[];
  readonly keystonePhrases: readonly ChainedPhrase[];

  constructor(totalRaysScanned: number, phrases: readonly ChainedPhrase[]) {
    this.totalRaysScanned = totalRaysScanned;
    this.totalPhrasesDiscovered = phrases.length;
    this.phrases = Object.freeze([...phrases]);
    this.completePhrases = Object.freeze(
      this.phrases.filter((p) => p.isCompleteThreeWordPhrase)
    );
    this.keystonePhrases = Object.freeze(
      this.phrases.filter((p) => p.intersectsPowerPoint)
    );
    Object.freeze(this);
  }

  /**
   * Formats the result into a human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * result.toString(); // "GeodesicChainerResult(totalRays=20, phrases=14, keystone=4)"
   * ```
   */
  toString(): string {
    return `GeodesicChainerResult(totalRays=${this.totalRaysScanned}, phrases=${this.totalPhrasesDiscovered}, keystone=${this.keystonePhrases.length})`;
  }

  /**
   * Serializes the result into a plain JSON-compatible dictionary.
   */
  toJSON(): Record<string, unknown> {
    return {
      totalRaysScanned: this.totalRaysScanned,
      totalPhrasesDiscovered: this.totalPhrasesDiscovered,
      phrases: this.phrases.map((phrase) => ({
        rayId: phrase.rayId,
        rayType: phrase.rayType,
        rayIndex: phrase.rayIndex,
        slots: phrase.slots.map((slot) => ({
          slotIndex: slot.slotIndex,
          matchedWord: slot.matchedWord,
          matches: [...slot.matches],
          gematria: slot.gematria,
        })),
        assembledText: phrase.assembledText,
        isCompleteThreeWordPhrase: phrase.isCompleteThreeWordPhrase,
        isPartialChain: phrase.isPartialChain,
        intersectsPowerPoint: phrase.intersectsPowerPoint,
        totalGematria: phrase.totalGematria,
      })),
      completePhrases: this.completePhrases.map((phrase) => ({
        rayId: phrase.rayId,
        rayType: phrase.rayType,
        rayIndex: phrase.rayIndex,
        assembledText: phrase.assembledText,
        totalGematria: phrase.totalGematria,
      })),
      keystonePhrases: this.keystonePhrases.map((phrase) => ({
        rayId: phrase.rayId,
        rayType: phrase.rayType,
        rayIndex: phrase.rayIndex,
        assembledText: phrase.assembledText,
        totalGematria: phrase.totalGematria,
      })),
    };
  }
}

/**
 * Evaluates candidate slot permutations along geodesic rays, validates them against the
 * local Hebrew lexicon database, and chains consecutive matches into multi-word phrases.
 *
 * @param rays Readonly collection of continuous linear geodesic rays.
 * @param options Optional chainer configuration (e.g. minimum consecutive word threshold).
 * @returns Deeply frozen GeodesicChainerResult.
 *
 * @example
 * ```typescript
 * import { chainWordSequences } from "@geometry/matrix-sdk";
 *
 * const result = chainWordSequences(extractedRays);
 * console.log(result.totalPhrasesDiscovered);
 * for (const phrase of result.completePhrases) {
 *   console.log(phrase.assembledText, phrase.totalGematria);
 * }
 * ```
 */
export const chainWordSequences: ChainWordSequencesFn = (
  rays: readonly GeodesicRay[],
  options?: GeodesicChainerOptions
): GeodesicChainerResult => {
  const minConsecutiveWords = options?.minConsecutiveWords ?? 2;
  const discoveredPhrases: ChainedPhrase[] = [];
  const lex = getLexicon();

  for (const ray of rays) {
    if (!ray || !ray.slots) {
      continue;
    }

    // For each slot (0, 1, 2), find all valid lexicon word matches
    const slot0Words: ChainedPhraseSlot[] = [];
    const slot1Words: ChainedPhraseSlot[] = [];
    const slot2Words: ChainedPhraseSlot[] = [];

    for (const slot of ray.slots) {
      if (!slot || !slot.vector || slot.vector.length !== 3) {
        continue;
      }
      const slotIndex = slot.slotIndex;
      const targetSlotList =
        slotIndex === 0
          ? slot0Words
          : slotIndex === 1
          ? slot1Words
          : slotIndex === 2
          ? slot2Words
          : null;
      if (!targetSlotList) {
        continue;
      }

      const permResult = permuteTriad(slot.vector);
      for (const perm of permResult.permutations) {
        const matches = lex.lookupWord(perm.text, "hebrew");
        if (matches.length > 0) {
          const slotMatch: ChainedPhraseSlot = Object.freeze({
            slotIndex,
            matchedWord: perm.text,
            matches: Object.freeze([...matches]),
            gematria: perm.gematria,
          });
          targetSlotList.push(slotMatch);
        }
      }
    }

    // Identify maximal contiguous segments of indices with valid words
    const hasWords = [
      slot0Words.length > 0,
      slot1Words.length > 0,
      slot2Words.length > 0,
    ];

    const segments: Array<{ start: number; end: number }> = [];
    let segStart = -1;
    for (let i = 0; i < 3; i++) {
      if (hasWords[i]) {
        if (segStart === -1) {
          segStart = i;
        }
      } else {
        if (segStart !== -1) {
          segments.push({ start: segStart, end: i - 1 });
          segStart = -1;
        }
      }
    }
    if (segStart !== -1) {
      segments.push({ start: segStart, end: 2 });
    }

    // For each segment meeting minConsecutiveWords, build cartesian product of phrases
    for (const seg of segments) {
      const length = seg.end - seg.start + 1;
      if (length < minConsecutiveWords) {
        continue;
      }

      const slotLists: ChainedPhraseSlot[][] = [];
      for (let s = seg.start; s <= seg.end; s++) {
        const list =
          s === 0 ? slot0Words : s === 1 ? slot1Words : s === 2 ? slot2Words : [];
        slotLists.push(list);
      }

      const combinations = cartesianProduct(slotLists);
      for (const combo of combinations) {
        const assembledText = combo.map((s) => s.matchedWord).join(" ");
        const isCompleteThreeWordPhrase = combo.length === 3;
        const isPartialChain = combo.length < 3;
        const totalGematria = combo.reduce((acc, s) => acc + s.gematria, 0);
        const intersectsPowerPoint = Boolean(
          ray.intersectsPowerPoint ||
          combo.some((s) => slotIntersectsPowerPoint(ray.slots[s.slotIndex]))
        );

        const phrase: ChainedPhrase = Object.freeze({
          rayId: ray.id,
          rayType: ray.type,
          rayIndex: ray.index,
          slots: Object.freeze([...combo]),
          assembledText,
          isCompleteThreeWordPhrase,
          isPartialChain,
          intersectsPowerPoint,
          totalGematria,
        });

        discoveredPhrases.push(phrase);
      }
    }
  }

  return new GeodesicChainerResultRecord(rays.length, discoveredPhrases);
};

/**
 * Functional component alias for `chainWordSequences`.
 */
export const geodesicWordSequenceChainer: GeodesicWordSequenceChainerFn = chainWordSequences;
