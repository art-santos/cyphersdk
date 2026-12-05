/**
 * @file generate-fractal-until.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/generate-fractal-until
 * @description
 * Strict TypeScript type definitions and contracts for the Target Sequence Convergence
 * Generator Quad, operating at Step 38n of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical & Algorithmic Foundations:
 * Transforms the forward fractal matrix generator into an automated inverse search engine,
 * systematically exploring parameter tuples $(d, a, s, b)$ where:
 * - $d \in [1..\text{maxDepth}]$: Recursive Miluy d'Miluy IFS expansion depth.
 * - $a \in \{\text{SAG}, \text{AV}, \text{MAH}, \text{BAN}\}$: Lurianic Tetragrammaton avatars.
 * - $s \in \mathcal{S}$: Candidate Hebrew seed words in Ring $\mathbb{Z}/22\mathbb{Z}$.
 * - $b \in \{\text{false}, \text{true}\}$: Chiral Boustrophedon alternating row reflection.
 *
 * Sieve Optimization:
 * Employs an $O(1)$ constant-time void parity and Cantor ternary address sieve to eliminate
 * sterile seeds and unviable branch coordinates before allocating the $9 \times 9$ matrix canvas.
 *
 * Complexity:
 * - Time Complexity: $O(K \cdot (N^2 + R \cdot S \cdot 3! \cdot \log L))$ worst case, where $K \le \text{maxIterations}$,
 *   halting in $O(1)$ steps when target sequence converges early.
 * - Space Complexity: $O(N^2)$ deeply frozen matrix and ray snapshot allocations.
 */

import type { ChainedPhrase } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts";
import type { TetragrammatonAvatarType } from "../quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts";

/**
 * Configuration options governing the goal-directed fractal convergence search.
 */
export interface GenerateUntilOptions {
  /**
   * Maximum recursion depth for fractal expansions.
   * Bounds the search to $k \in [1..\text{maxDepth}]$.
   * @default 3
   */
  readonly maxDepth?: number;

  /**
   * Maximum total iterations before aborting search to prevent infinite loops.
   * @default 1000
   */
  readonly maxIterations?: number;

  /**
   * Whether to halt search immediately upon encountering the first matching sequence.
   * @default true
   */
  readonly stopOnFirstMatch?: boolean;

  /**
   * Whether to evaluate multiset permutations ($3! = 6$) of 3-letter triad slots.
   * @default true
   */
  readonly allowPermutations?: boolean;

  /**
   * Optional custom candidate seed list to search over.
   */
  readonly candidateSeeds?: readonly string[];

  /**
   * Alias for candidateSeeds.
   */
  readonly seedWords?: readonly string[];

  /**
   * Optional subset of Tetragrammaton avatars to evaluate.
   * @default ["SAG", "AV", "MAH", "BAN"]
   */
  readonly avatars?: readonly TetragrammatonAvatarType[];

  /**
   * Optional explicit toggle for Chiral Boustrophedon row reflection.
   * If omitted, searches both unreflected and reflected topologies.
   */
  readonly useBoustrophedon?: boolean;
}

/**
 * Summary record of the continuous linear geodesic ray containing the winning word sequence.
 */
export interface MatchedRaySummary {
  /** Deterministic identifier of the matched ray (e.g. `"horizontal-0"`, `"vertical-3"`). */
  readonly id: string;
  /** Geometric trajectory classification. */
  readonly type: "horizontal" | "vertical" | "main-diagonal" | "anti-diagonal";
  /** 0-indexed sequence index within the ray's trajectory category. */
  readonly index: number;
  /** Sequence of Cartesian matrix coordinates $(r_i, c_i)$ traversed by this ray. */
  readonly coordinates: readonly { readonly row: number; readonly col: number }[];
  /** Assembled surface text discovered along the ray. */
  readonly assembledText: string;
}

/**
 * Deeply immutable result container returned upon convergence or exhaustion of the fractal search.
 *
 * @example
 * ```typescript
 * import { generateFractalUntil, type GenerateUntilResult } from "@geometry/matrix-sdk";
 *
 * const result: GenerateUntilResult = generateFractalUntil(["ידו", "הוי"], {
 *   maxDepth: 2,
 *   stopOnFirstMatch: true,
 * });
 *
 * if (result.found) {
 *   console.log(`Found after ${result.iterations} steps at depth ${result.depth}`);
 *   console.log(`Winning avatar: ${result.avatar}, seed: ${result.winningSeed}`);
 *   console.log(`Ray: ${result.matchedRay?.id}`);
 * }
 * ```
 */
export interface GenerateUntilResult {
  /** Whether the target sequence of keys was successfully discovered. */
  readonly found: boolean;
  /** Total number of search iterations evaluated before termination. */
  readonly iterations: number;
  /** The fractal expansion depth level at which the match was located (or terminal depth). */
  readonly depth: number;
  /** The primary Hebrew seed word that generated the winning matrix canvas. */
  readonly winningSeed: string;
  /** The Lurianic Tetragrammaton avatar expansion active during convergence. */
  readonly avatar: TetragrammatonAvatarType;
  /** Whether Chiral Boustrophedon alternating row reflection was applied. */
  readonly wasBoustrophedonWoven: boolean;
  /** Summary of the winning geodesic ray, if found. */
  readonly matchedRay?: MatchedRaySummary;
  /** The complete chained phrase record matching the requested keys, if found. */
  readonly discoveredPhrase?: ChainedPhrase;
  /** Whether the winning ray trajectory intersects any Rule-of-Thirds power points. */
  readonly intersectsPowerPoints: boolean;
  /** Cartesian coordinates of any power points intersected: $(3, 3), (3, 6), (6, 3), (6, 6)$. */
  readonly powerPointCoordinates: readonly { readonly row: number; readonly col: number }[];
  /** Frozen snapshot of the $9 \times 9$ modular matrix canvas, if converged. */
  readonly matrixSnapshot?: readonly (readonly number[])[];
  /** Cantor ternary address coordinate of the search branch. */
  readonly cantorAddress?: string;

  /**
   * Exports the winning matrix and highlighted ray trajectory to standalone SVG markup.
   *
   * @param options Styling options for cell size and ray highlighting.
   * @returns Complete valid XML SVG markup string.
   */
  toSvg(options?: { readonly cellSize?: number; readonly highlightColor?: string }): string;

  /**
   * Exports the discovery state as an executable DecipheringRecipe JSON record for deterministic replay.
   *
   * @param recipeName Optional human-readable recipe label.
   * @returns Deeply frozen DecipheringRecipe dictionary.
   */
  toRecipe(recipeName?: string): Record<string, unknown>;

  /**
   * Formats the result container into a concise DevEx inspection string.
   */
  toString(): string;

  /**
   * Serializes the result container into a plain JSON-compatible dictionary.
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Functional contract for the target sequence convergence generator.
 */
export type GenerateFractalUntilFn = (
  targetKeys: readonly string[],
  options?: GenerateUntilOptions
) => GenerateUntilResult;
