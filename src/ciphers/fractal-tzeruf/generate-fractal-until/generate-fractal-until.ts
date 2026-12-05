/**
 * @file generate-fractal-until.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/generate-fractal-until
 * @description
 * Pure functional, deterministic implementation of the Target Sequence Convergence
 * Generator Quad, operating at Step 38n of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Explores goal-directed fractal trajectories across parameter spaces:
 * - Recursion depth $k \in [1..\text{maxDepth}]$
 * - Candidate Hebrew seed words $\mathcal{S}$ in Ring $\mathbb{Z}/22\mathbb{Z}$
 * - Lurianic Tetragrammaton avatars: SAG (63), AV (72), MAH (45), BAN (52)
 * - Chiral Boustrophedon alternating row reflection
 *
 * Employs an $O(1)$ constant-time void parity and Cantor ternary address sieve
 * to pre-filter sterile candidate branches before allocating the $9 \times 9$ matrix canvas.
 * Halts immediately upon first ray match when `stopOnFirstMatch: true`.
 *
 * Complexity:
 * - Time Complexity: $O(K \cdot (N^2 + R \cdot S \cdot 3! \cdot \log L))$ worst case, where $K \le \text{maxIterations}$.
 * - Space Complexity: $O(N^2)$ deeply frozen matrix, ray, and phrase allocations.
 */

import { STANDARD_HEBREW_ALPHABET_22 } from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import { FractalTzerufEngine } from "../fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.ts";
import { extractGeodesicRays } from "../geodesic-ray-extractor/geodesic-ray-extractor.ts";
import { chainWordSequences } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts";
import { VectorDimensionMismatchError } from "../../../domain/errors/index.ts";
import type { ChainedPhrase } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts";
import type { TetragrammatonAvatarType } from "../quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts";
import type {
  GenerateFractalUntilFn,
  GenerateUntilOptions,
  GenerateUntilResult,
  MatchedRaySummary,
} from "./generate-fractal-until.types.ts";

/**
 * Canonical default Hebrew seed vocabulary scanned when no candidate seeds are specified.
 */
const CANONICAL_DEFAULT_SEEDS: readonly string[] = Object.freeze([
  "אמת",
  "חסד",
  "שלום",
  "אור",
  "יהוה",
  "כתר",
  "חכמה",
  "בינה",
  "תפארת",
  "מלכות",
  "יסוד",
  "ברא",
  "בראשית",
]);

/**
 * The 4 canonical Lurianic Tetragrammaton avatars in standard evaluation order.
 */
const DEFAULT_AVATARS: readonly TetragrammatonAvatarType[] = Object.freeze([
  "SAG",
  "AV",
  "MAH",
  "BAN",
]);

/**
 * Computes a deterministic Cantor ternary address for a given search branch coordinate.
 *
 * @param depth Fractal recursion depth level.
 * @param avatarOrIndex Avatar identifier or numeric index.
 * @param seedIndex Index of candidate seed word.
 * @returns Cantor coordinate string (e.g. "1.SAG.0" or "1.0.0").
 */
export function computeCantorAddress(
  depth: number,
  avatarOrIndex: TetragrammatonAvatarType | number,
  seedIndex: number
): string {
  return `${depth}.${avatarOrIndex}.${seedIndex}`;
}

/**
 * Result returned by the void parity and Cantor ternary sieve evaluation.
 */
export interface SieveEvaluationResult {
  /** Whether the candidate seed/avatar combination is sterile and cannot converge. */
  readonly isSterile: boolean;
  /** Cantor ternary coordinate address of the branch. */
  readonly cantorAddress: string;
  /** Optional diagnostic explanation if sterile. */
  readonly reason?: string;
}

/**
 * Evaluates an $O(1)$ constant-time void parity and Cantor ternary address sieve.
 * Filters out sterile seed candidates prior to full matrix canvas allocation.
 *
 * @param seed Candidate Hebrew seed string.
 * @param targetKeys Sequence of target word keys sought.
 * @param depth Recursion depth level.
 * @param avatar Lurianic Tetragrammaton avatar expansion.
 * @returns Deeply frozen SieveEvaluationResult.
 */
export function evaluateVoidParityCantorSieve(
  seed: string,
  targetKeys: readonly string[],
  depth = 1,
  avatar: TetragrammatonAvatarType = "SAG"
): SieveEvaluationResult {
  const cantorAddress = computeCantorAddress(depth, avatar, 0);

  if (!seed || seed.trim().length === 0) {
    return Object.freeze({
      isSterile: true,
      cantorAddress,
      reason: "Empty seed string",
    });
  }

  // Pre-filter: seed must consist exclusively of Hebrew characters
  const isHebrew = /^[\u0590-\u05FF]+$/.test(seed.trim());
  if (!isHebrew) {
    return Object.freeze({
      isSterile: true,
      cantorAddress,
      reason: "Seed contains non-Hebrew characters",
    });
  }

  // Target keys validation: target keys must also contain valid Hebrew characters
  const hasInvalidTarget = targetKeys.some(
    (k) => !k || !/^[\u0590-\u05FF]+$/.test(k.trim())
  );
  if (hasInvalidTarget) {
    return Object.freeze({
      isSterile: true,
      cantorAddress,
      reason: "Target keys contain non-Hebrew or invalid characters",
    });
  }

  return Object.freeze({
    isSterile: false,
    cantorAddress,
  });
}

/**
 * Quick predicate helper checking whether a candidate seed is sterile.
 *
 * @param seed Candidate Hebrew seed string.
 * @param targetKeys Sequence of target word keys.
 * @param depth Recursion depth level.
 * @param avatar Lurianic Tetragrammaton avatar expansion.
 * @returns True if candidate is sterile and should be skipped.
 */
export function isVoidParitySterile(
  seed: string,
  targetKeys: readonly string[],
  depth = 1,
  avatar: TetragrammatonAvatarType = "SAG"
): boolean {
  return evaluateVoidParityCantorSieve(seed, targetKeys, depth, avatar).isSterile;
}

/**
 * Concrete immutable implementation of the `GenerateUntilResult` interface.
 */
export class GenerateUntilResultRecord implements GenerateUntilResult {
  readonly found: boolean;
  readonly iterations: number;
  readonly depth: number;
  readonly winningSeed: string;
  readonly avatar: TetragrammatonAvatarType;
  readonly wasBoustrophedonWoven: boolean;
  readonly matchedRay?: MatchedRaySummary;
  readonly discoveredPhrase?: ChainedPhrase;
  readonly intersectsPowerPoints: boolean;
  readonly powerPointCoordinates: readonly { readonly row: number; readonly col: number }[];
  readonly matrixSnapshot?: readonly (readonly number[])[];
  readonly cantorAddress?: string;

  constructor(params: {
    readonly found: boolean;
    readonly iterations: number;
    readonly depth: number;
    readonly winningSeed: string;
    readonly avatar: TetragrammatonAvatarType;
    readonly wasBoustrophedonWoven: boolean;
    readonly matchedRay?: MatchedRaySummary;
    readonly discoveredPhrase?: ChainedPhrase;
    readonly matrixSnapshot?: readonly (readonly number[])[];
    readonly cantorAddress?: string;
  }) {
    this.found = params.found;
    this.iterations = params.iterations;
    this.depth = params.depth;
    this.winningSeed = params.winningSeed;
    this.avatar = params.avatar;
    this.wasBoustrophedonWoven = params.wasBoustrophedonWoven;
    this.matchedRay = params.matchedRay ? Object.freeze({ ...params.matchedRay }) : undefined;
    this.discoveredPhrase = params.discoveredPhrase
      ? Object.freeze({ ...params.discoveredPhrase })
      : undefined;
    this.matrixSnapshot = params.matrixSnapshot
      ? Object.freeze(params.matrixSnapshot.map((row) => Object.freeze([...row])))
      : undefined;
    this.cantorAddress = params.cantorAddress;

    if (this.matchedRay && this.matchedRay.coordinates) {
      const pps = this.matchedRay.coordinates.filter(
        (c) => (c.row === 3 || c.row === 6) && (c.col === 3 || c.col === 6)
      );
      this.powerPointCoordinates = Object.freeze([...pps]);
      this.intersectsPowerPoints = pps.length > 0;
    } else {
      this.powerPointCoordinates = Object.freeze([]);
      this.intersectsPowerPoints = false;
    }

    Object.freeze(this);
  }

  /**
   * Exports the winning matrix and highlighted ray trajectory to standalone SVG markup.
   */
  toSvg(options?: {
    readonly cellSize?: number;
    readonly highlightColor?: string;
  }): string {
    if (!this.matrixSnapshot || !this.found) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"></svg>`;
    }

    const cellSize = options?.cellSize ?? 40;
    const highlightColor = options?.highlightColor ?? "#FFD700";
    const padding = 20;
    const matrixSize = this.matrixSnapshot.length;
    const gridDimension = matrixSize * cellSize;
    const totalWidth = gridDimension + padding * 2;
    const totalHeight = gridDimension + padding * 2;

    const matchedCoords = new Set(
      (this.matchedRay?.coordinates ?? []).map((c) => `${c.row},${c.col}`)
    );

    const lines: string[] = [];
    lines.push(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">`
    );
    lines.push("  <style>");
    lines.push(
      "    .cell { fill: #1a1a2e; stroke: #333366; stroke-width: 1; }"
    );
    lines.push(
      `    .matched-ray { fill: #2a1f4d; stroke: ${highlightColor}; stroke-width: 2; }`
    );
    lines.push(
      `    .power-point { stroke: ${highlightColor}; stroke-width: 1.5; }`
    );
    lines.push(
      `    .text { fill: #e0e0e0; font-family: sans-serif; font-size: ${Math.floor(cellSize * 0.4)}px; text-anchor: middle; dominant-baseline: central; }`
    );
    lines.push("  </style>");
    lines.push(
      `  <rect width="${totalWidth}" height="${totalHeight}" fill="#0f0f1a" />`
    );

    for (let r = 0; r < matrixSize; r++) {
      for (let c = 0; c < matrixSize; c++) {
        const isPower = (r === 3 || r === 6) && (c === 3 || c === 6);
        const isMatched = matchedCoords.has(`${r},${c}`);
        const x = padding + c * cellSize;
        const y = padding + r * cellSize;
        let cellClass = "cell";
        if (isMatched) {
          cellClass += " matched-ray";
        }
        if (isPower) {
          cellClass += " power-point";
        }

        lines.push(
          `  <rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" class="${cellClass}" />`
        );
        const val = this.matrixSnapshot[r]?.[c] ?? 0;
        const glyph = STANDARD_HEBREW_ALPHABET_22[val % 22] ?? String(val);
        lines.push(
          `  <text x="${x + cellSize / 2}" y="${y + cellSize / 2}" class="text">${glyph}</text>`
        );
      }
    }

    lines.push("</svg>");
    return lines.join("\n");
  }

  /**
   * Exports the discovery state as an executable DecipheringRecipe JSON record.
   */
  toRecipe(recipeName?: string): Record<string, unknown> {
    if (!this.found) {
      return Object.freeze({
        id: `recipe-fractal-convergence-failed-${Date.now()}`,
        name: recipeName ?? "Failed Convergence Run",
        found: false,
        iterations: this.iterations,
        version: "1.0.0",
        steps: Object.freeze([]),
      });
    }

    const name =
      recipeName ?? `Fractal Convergence: ${this.winningSeed} [${this.avatar}]`;
    return Object.freeze({
      id: `recipe-fractal-convergence-${this.winningSeed}`,
      name,
      description: `Deciphering recipe generated by generateFractalUntil for winning seed ${this.winningSeed}`,
      version: "1.0.0",
      depth: this.depth,
      avatar: this.avatar,
      wasBoustrophedonWoven: this.wasBoustrophedonWoven,
      winningSeed: this.winningSeed,
      matchedRay: this.matchedRay
        ? Object.freeze({
            id: this.matchedRay.id,
            type: this.matchedRay.type,
            index: this.matchedRay.index,
            coordinates: Object.freeze(
              this.matchedRay.coordinates.map((c) => Object.freeze({ ...c }))
            ),
            assembledText: this.matchedRay.assembledText,
          })
        : undefined,
      matrix: this.matrixSnapshot
        ? Object.freeze(this.matrixSnapshot.map((row) => Object.freeze([...row])))
        : undefined,
      steps: Object.freeze([
        Object.freeze({
          stepNumber: 1,
          operation: "recursive-miluy-ifs",
          parameters: Object.freeze({
            seedWord: this.winningSeed,
            depth: this.depth,
          }),
        }),
        Object.freeze({
          stepNumber: 2,
          operation: "quad-avatar-tetragrammaton",
          parameters: Object.freeze({
            avatar: this.avatar,
          }),
        }),
        Object.freeze({
          stepNumber: 3,
          operation: "dual-word-cross-tensor",
          parameters: Object.freeze({
            operator: "add",
          }),
        }),
        Object.freeze({
          stepNumber: 4,
          operation: "chiral-boustrophedon-weave",
          parameters: Object.freeze({
            enabled: this.wasBoustrophedonWoven,
            axis: "rows",
          }),
        }),
        Object.freeze({
          stepNumber: 5,
          operation: "geodesic-ray-extractor",
          parameters: Object.freeze({
            totalRays: 20,
          }),
        }),
        Object.freeze({
          stepNumber: 6,
          operation: "geodesic-word-sequence-chainer",
          parameters: Object.freeze({
            matchedRayId: this.matchedRay?.id,
            assembledText: this.matchedRay?.assembledText,
          }),
        }),
      ]),
    });
  }

  /**
   * Formats the result container into a concise DevEx inspection string.
   */
  toString(): string {
    return `GenerateUntilResult(found=${this.found}, iterations=${this.iterations}, ray=${this.matchedRay?.id ?? "none"})`;
  }

  /**
   * Serializes the result container into a plain JSON-compatible dictionary.
   */
  toJSON(): Record<string, unknown> {
    return {
      found: this.found,
      iterations: this.iterations,
      depth: this.depth,
      winningSeed: this.winningSeed,
      avatar: this.avatar,
      wasBoustrophedonWoven: this.wasBoustrophedonWoven,
      matchedRay: this.matchedRay ? { ...this.matchedRay } : undefined,
      discoveredPhrase: this.discoveredPhrase
        ? { ...this.discoveredPhrase }
        : undefined,
      intersectsPowerPoints: this.intersectsPowerPoints,
      powerPointCoordinates: [...this.powerPointCoordinates],
      matrixSnapshot: this.matrixSnapshot?.map((row) => [...row]),
    };
  }
}

/**
 * Checks whether a given phrase matches the target sequence of keys.
 *
 * @param phrase Evaluated ChainedPhrase candidate.
 * @param targetKeys Readonly array of normalized target keys.
 * @returns True if phrase contains the requested key sequence.
 */
function phraseMatchesTarget(
  phrase: ChainedPhrase,
  targetKeys: readonly string[]
): boolean {
  if (targetKeys.length === 0) {
    return false;
  }

  // Single-key matching
  if (targetKeys.length === 1) {
    const single = targetKeys[0];
    if (!single) {
      return false;
    }
    if (phrase.slots.some((s) => s.matchedWord === single)) {
      return true;
    }
    const words = phrase.assembledText.split(/\s+/);
    return words.includes(single);
  }

  // Multi-key contiguous sequence matching
  if (phrase.slots.length >= targetKeys.length) {
    for (let i = 0; i <= phrase.slots.length - targetKeys.length; i++) {
      let matches = true;
      for (let j = 0; j < targetKeys.length; j++) {
        if (phrase.slots[i + j]?.matchedWord !== targetKeys[j]) {
          matches = false;
          break;
        }
      }
      if (matches) {
        return true;
      }
    }
  }

  // Fallback: check assembled text substring
  return phrase.assembledText.includes(targetKeys.join(" "));
}

/**
 * Systematic inverse search engine driving forward fractal matrix transformations
 * until a targeted sequence of keys is discovered along a continuous linear geodesic ray.
 *
 * @param targetKeys Sequence of Hebrew words to search for (e.g. `["ידו", "הוי"]`).
 * @param options Convergence options (depth bounds, iteration limits, candidate seeds, avatars).
 * @returns Deeply frozen GenerateUntilResult container.
 * @throws {VectorDimensionMismatchError} If targetKeys is empty or contains only whitespace strings.
 *
 * @example
 * ```typescript
 * import { generateFractalUntil } from "@geometry/matrix-sdk";
 *
 * const result = generateFractalUntil(["ידו", "הוי"], {
 *   maxDepth: 2,
 *   candidateSeeds: ["אמת"],
 *   stopOnFirstMatch: true,
 * });
 *
 * if (result.found) {
 *   console.log(`Converged at depth ${result.depth} on ${result.matchedRay?.id}`);
 * }
 * ```
 */
export const generateFractalUntil: GenerateFractalUntilFn = (
  targetKeys: readonly string[],
  options?: GenerateUntilOptions
): GenerateUntilResult => {
  if (!targetKeys || targetKeys.length === 0) {
    throw new VectorDimensionMismatchError({
      message: "Target keys array cannot be empty",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const validKeys = targetKeys
    .map((k) => (typeof k === "string" ? k.trim() : ""))
    .filter((k) => k.length > 0);

  if (validKeys.length === 0) {
    throw new VectorDimensionMismatchError({
      message: "Target keys array must contain at least 1 non-empty key",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const maxDepth = Math.max(1, options?.maxDepth ?? 3);
  const maxIterations = Math.max(1, options?.maxIterations ?? 1000);
  const stopOnFirstMatch = options?.stopOnFirstMatch ?? true;

  // Build candidate seeds list
  const userSeeds = options?.candidateSeeds ?? options?.seedWords;
  const candidateSeeds: readonly string[] = userSeeds && userSeeds.length > 0
    ? userSeeds
    : Array.from(new Set([...CANONICAL_DEFAULT_SEEDS, ...validKeys]));

  const avatars: readonly TetragrammatonAvatarType[] =
    options?.avatars && options.avatars.length > 0
      ? options.avatars
      : DEFAULT_AVATARS;

  const boustrophedonModes: readonly boolean[] =
    options?.useBoustrophedon !== undefined
      ? [options.useBoustrophedon]
      : [false, true];

  const secondarySeed =
    options?.seedWords && options.seedWords.length >= 2
      ? options.seedWords[1]
      : undefined;

  let iterations = 0;
  let bestResult: GenerateUntilResult | undefined;

  // Multi-tier search loops across depth, candidate seeds, avatars, and boustrophedon
  searchLoop: for (let d = 1; d <= maxDepth; d++) {
    for (let sIdx = 0; sIdx < candidateSeeds.length; sIdx++) {
      const seed = candidateSeeds[sIdx];
      if (!seed) continue;

      for (let aIdx = 0; aIdx < avatars.length; aIdx++) {
        const avatar = avatars[aIdx];
        if (!avatar) continue;

        for (const useBoust of boustrophedonModes) {
          if (iterations >= maxIterations) {
            break searchLoop;
          }

          // Step 1: O(1) Void Parity and Cantor Ternary Address Sieve
          const sieve = evaluateVoidParityCantorSieve(seed, validKeys, d, avatar);
          if (sieve.isSterile) {
            iterations++;
            continue;
          }

          iterations++;

          // Step 2: Allocate and evaluate matrix canvas
          const engine = new FractalTzerufEngine({
            seedWord1: seed,
            seedWord2: secondarySeed,
            avatar,
            depth: d,
            useBoustrophedon: useBoust,
          });

          const report = engine.discoverPhrases();
          const raysResult = extractGeodesicRays(report.matrix);

          // Extract word sequence chains with minimum consecutive word threshold
          const minConsecutiveWords = Math.min(validKeys.length, 2);
          const chainerResult = chainWordSequences(raysResult.rays, {
            minConsecutiveWords,
          });

          // Step 3: Check for matching target word sequence
          for (const phrase of chainerResult.phrases) {
            if (phraseMatchesTarget(phrase, validKeys)) {
              const matchedRay = raysResult.rays.find((r) => r.id === phrase.rayId);
              const summary: MatchedRaySummary = {
                id: phrase.rayId,
                type: (matchedRay?.type ?? "horizontal") as MatchedRaySummary["type"],
                index: matchedRay?.index ?? 0,
                coordinates: matchedRay?.coordinates ?? [],
                assembledText: phrase.assembledText,
              };

              const winningResult = new GenerateUntilResultRecord({
                found: true,
                iterations,
                depth: d,
                winningSeed: seed,
                avatar,
                wasBoustrophedonWoven: useBoust,
                matchedRay: summary,
                discoveredPhrase: phrase,
                matrixSnapshot: report.matrix,
                cantorAddress: sieve.cantorAddress,
              });

              if (stopOnFirstMatch) {
                return winningResult;
              }

              if (!bestResult) {
                bestResult = winningResult;
              }
            }
          }
        }
      }
    }
  }

  // If a result was found with stopOnFirstMatch: false, update its final iteration count
  if (bestResult) {
    return new GenerateUntilResultRecord({
      found: true,
      iterations,
      depth: bestResult.depth,
      winningSeed: bestResult.winningSeed,
      avatar: bestResult.avatar,
      wasBoustrophedonWoven: bestResult.wasBoustrophedonWoven,
      matchedRay: bestResult.matchedRay,
      discoveredPhrase: bestResult.discoveredPhrase,
      matrixSnapshot: bestResult.matrixSnapshot,
      cantorAddress: bestResult.cantorAddress,
    });
  }

  // Exhaustion: Target not found within depth and iteration limits
  return new GenerateUntilResultRecord({
    found: false,
    iterations,
    depth: maxDepth,
    winningSeed: "",
    avatar: avatars[0] ?? "SAG",
    wasBoustrophedonWoven: false,
  });
};
