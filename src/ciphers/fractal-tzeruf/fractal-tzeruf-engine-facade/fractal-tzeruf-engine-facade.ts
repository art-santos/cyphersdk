/**
 * @file fractal-tzeruf-engine-facade.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade
 * @description
 * Pure functional, deterministic implementation of the Hebrew Fractal Tzeruf Engine Facade Quad,
 * operating at Step 38m of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Coordinates the 12 underlying discrete fractal, ray-tracing, permutation, and lexicon engines:
 * 1. Recursive Miluy d'Miluy IFS expansion: $L(k) = L_0 \times 3^k$ across Ring $\mathbb{Z}/22\mathbb{Z}$.
 * 2. Quad-Avatar Tetragrammaton generation: AV (72), SAG (63), MAH (45), BAN (52).
 * 3. Modular Cross-Tensor matrix generation: $M_{i,j} = ((a_i + b_j) \pmod{22} + 22) \pmod{22}$.
 * 4. Chiral Boustrophedon alternating row reflection: $M'[r, :] = \text{reverse}(M[r, :])$ for odd $r$.
 * 5. Geodesic Ray extraction: 20 linear rays (9 row, 9 col, 2 diag) partitioned into $[S_0, S_1, S_2]$.
 * 6. Triad Tzeruf multiset permutations: $3! = 6$ branches in $\mathbb{Z}/22\mathbb{Z}$.
 * 7. Lexicon validation: Querying `geometry/data/lexicon.db` for contiguous multi-word chains.
 * 8. Rule-of-Thirds Power Point detection at $(3, 3), (3, 6), (6, 3), (6, 6)$.
 *
 * Complexity:
 * - Time Complexity: $O(N^2 + R \cdot S \cdot 3! \cdot \log L)$ where $N = 9$, $R = 20$, $S = 3$,
 *   and $L$ is lexicon table cardinality.
 * - Space Complexity: $O(N^2 + P)$ deeply frozen matrix, ray, and chained phrase allocations.
 */

import { STANDARD_HEBREW_ALPHABET_22 } from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import { generateTetragrammatonAvatar } from "../quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.ts";
import { expandMiluyRecursive } from "../recursive-miluy-ifs/recursive-miluy-ifs.ts";
import { generateDualWordMatrix } from "../dual-word-cross-tensor/dual-word-cross-tensor.ts";
import { weaveBoustrophedon } from "../chiral-boustrophedon-weave/chiral-boustrophedon-weave.ts";
import { extractGeodesicRays } from "../geodesic-ray-extractor/geodesic-ray-extractor.ts";
import { chainWordSequences } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts";
import type { ChainedPhrase } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts";
import type { TetragrammatonAvatarType } from "../quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts";
import type {
  FractalTzerufBuilderInterface,
  FractalTzerufEngineConfig,
  FractalTzerufEngineFacadeFn,
  FractalTzerufEngineInterface,
  FractalTzerufReport,
} from "./fractal-tzeruf-engine-facade.types.ts";

/**
 * WeakMap cache maintaining deterministic, immutable discovery reports for frozen engine instances.
 */
const reportCache = new WeakMap<FractalTzerufEngine, FractalTzerufReport>();

/**
 * Pure helper resolving an input Hebrew string into a deterministic 9-element consonant ordinal vector
 * in Ring $\mathbb{Z}/22\mathbb{Z}$ via recursive Miluy d'Miluy IFS expansion.
 *
 * @param word Hebrew surface string.
 * @param depth Expansion depth ($k \ge 1$).
 * @returns Frozen 9-element array of integers in $[0..21]$.
 */
function resolveVector(word: string, depth: number): readonly number[] {
  let v: readonly number[] = expandMiluyRecursive(word, {
    depth: Math.max(1, depth),
  }).vector;

  while (v.length < 9) {
    v = expandMiluyRecursive(v, { depth: 1 }).vector;
  }

  return Object.freeze([...v.slice(0, 9)]);
}

/**
 * Concrete immutable implementation of the `FractalTzerufReport` interface.
 */
export class FractalTzerufReportRecord implements FractalTzerufReport {
  readonly config: FractalTzerufEngineConfig;
  readonly matrixSize: number;
  readonly matrix: readonly (readonly number[])[];
  readonly totalPhrasesDiscovered: number;
  readonly phrases: readonly ChainedPhrase[];
  readonly keystonePhrases: readonly ChainedPhrase[];

  constructor(
    config: FractalTzerufEngineConfig,
    matrix: readonly (readonly number[])[],
    phrases: readonly ChainedPhrase[],
    keystonePhrases: readonly ChainedPhrase[]
  ) {
    this.config = Object.freeze({ ...config });
    this.matrixSize = matrix.length;
    this.matrix = Object.freeze(matrix.map((row) => Object.freeze([...row])));
    this.totalPhrasesDiscovered = phrases.length;
    this.phrases = Object.freeze([...phrases]);
    this.keystonePhrases = Object.freeze([...keystonePhrases]);
    Object.freeze(this);
  }

  /**
   * Exports the matrix canvas, cell values, and discovered ray trajectories to standalone SVG markup.
   */
  toSvg(options?: {
    readonly cellSize?: number;
    readonly highlightColor?: string;
  }): string {
    const cellSize = options?.cellSize ?? 40;
    const highlightColor = options?.highlightColor ?? "#FFD700";
    const padding = 20;
    const gridDimension = this.matrixSize * cellSize;
    const totalWidth = gridDimension + padding * 2;
    const totalHeight = gridDimension + padding * 2;

    const lines: string[] = [];
    lines.push(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">`
    );
    lines.push("  <style>");
    lines.push(
      "    .cell { fill: #1a1a2e; stroke: #333366; stroke-width: 1; }"
    );
    lines.push(
      `    .power-point { fill: #2d1b4e; stroke: ${highlightColor}; stroke-width: 2; }`
    );
    lines.push(
      `    .text { fill: #e0e0e0; font-family: sans-serif; font-size: ${Math.floor(cellSize * 0.4)}px; text-anchor: middle; dominant-baseline: central; }`
    );
    lines.push("  </style>");
    lines.push(
      `  <rect width="${totalWidth}" height="${totalHeight}" fill="#0f0f1a" />`
    );

    for (let r = 0; r < this.matrixSize; r++) {
      for (let c = 0; c < this.matrixSize; c++) {
        const isPower = (r === 3 || r === 6) && (c === 3 || c === 6);
        const x = padding + c * cellSize;
        const y = padding + r * cellSize;
        const cellClass = isPower ? "power-point" : "cell";
        lines.push(
          `  <rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" class="${cellClass}" />`
        );

        const val = this.matrix[r]?.[c] ?? 0;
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
   * Exports the discovery report as a Ticket 22 DecipheringRecipe JSON record.
   */
  toRecipe(recipeName?: string): Record<string, unknown> {
    const name =
      recipeName ??
      `Fractal Tzeruf Discovery: ${this.config.seedWord1}${this.config.seedWord2 ? ` / ${this.config.seedWord2}` : ""}`;

    return Object.freeze({
      id: `recipe-fractal-tzeruf-${this.config.seedWord1}`,
      name,
      description: `Deciphering recipe generated by FractalTzerufEngine for seed ${this.config.seedWord1}${this.config.seedWord2 ? ` / ${this.config.seedWord2}` : ""}`,
      version: "1.0.0",
      matrixSize: this.matrixSize,
      matrix: this.matrix.map((row) => Object.freeze([...row])),
      steps: Object.freeze([
        Object.freeze({
          stepNumber: 1,
          operation: "recursive-miluy-ifs",
          parameters: Object.freeze({
            seedWord1: this.config.seedWord1,
            seedWord2: this.config.seedWord2,
            depth: this.config.depth ?? 1,
          }),
        }),
        Object.freeze({
          stepNumber: 2,
          operation: "dual-word-cross-tensor",
          parameters: Object.freeze({
            operator: "add",
            avatar: this.config.avatar ?? "SAG",
          }),
        }),
        Object.freeze({
          stepNumber: 3,
          operation: "chiral-boustrophedon-weave",
          parameters: Object.freeze({
            enabled: this.config.useBoustrophedon ?? false,
            axis: "rows",
          }),
        }),
        Object.freeze({
          stepNumber: 4,
          operation: "geodesic-ray-extractor",
          parameters: Object.freeze({
            totalRays: 20,
          }),
        }),
        Object.freeze({
          stepNumber: 5,
          operation: "geodesic-word-sequence-chainer",
          parameters: Object.freeze({
            totalPhrasesDiscovered: this.totalPhrasesDiscovered,
            keystonePhrasesCount: this.keystonePhrases.length,
          }),
        }),
      ]),
      metadata: Object.freeze({
        totalPhrasesDiscovered: this.totalPhrasesDiscovered,
        keystonePhrasesCount: this.keystonePhrases.length,
        config: Object.freeze({ ...this.config }),
      }),
    });
  }

  /**
   * Formats the report into a human-readable DevEx inspection string.
   */
  toString(): string {
    const seed = this.config.seedWord2
      ? `${this.config.seedWord1}/${this.config.seedWord2}`
      : this.config.seedWord1;
    return `FractalTzerufReport(seed=${seed}, depth=${this.config.depth ?? 1}, phrases=${this.totalPhrasesDiscovered}, keystone=${this.keystonePhrases.length})`;
  }

  /**
   * Serializes the report into a plain JSON-compatible dictionary.
   */
  toJSON(): Record<string, unknown> {
    return {
      config: { ...this.config },
      matrixSize: this.matrixSize,
      matrix: this.matrix.map((row) => [...row]),
      totalPhrasesDiscovered: this.totalPhrasesDiscovered,
      phrases: this.phrases.map((phrase) => ({
        rayId: phrase.rayId,
        rayType: phrase.rayType,
        rayIndex: phrase.rayIndex,
        assembledText: phrase.assembledText,
        totalGematria: phrase.totalGematria,
        isCompleteThreeWordPhrase: phrase.isCompleteThreeWordPhrase,
        isPartialChain: phrase.isPartialChain,
        intersectsPowerPoint: phrase.intersectsPowerPoint,
        slots: phrase.slots.map((slot) => ({
          slotIndex: slot.slotIndex,
          matchedWord: slot.matchedWord,
          gematria: slot.gematria,
          matches: [...slot.matches],
        })),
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
 * Fluent builder class for assembling and instantiating `FractalTzerufEngine` instances.
 *
 * @example
 * ```typescript
 * const engine = FractalTzerufEngine.builder()
 *   .withSeedWords("אמת", "חסד")
 *   .withAvatar("SAG")
 *   .withDepth(2)
 *   .withBoustrophedon(true)
 *   .build();
 * ```
 */
export class FractalTzerufBuilder implements FractalTzerufBuilderInterface {
  private seedWord1 = "אמת";
  private seedWord2?: string;
  private avatar: TetragrammatonAvatarType = "SAG";
  private depth = 1;
  private useBoustrophedon = false;

  constructor(initialConfig?: Partial<FractalTzerufEngineConfig>) {
    if (initialConfig) {
      if (initialConfig.seedWord1 !== undefined) {
        this.seedWord1 = initialConfig.seedWord1;
      }
      if (initialConfig.seedWord2 !== undefined) {
        this.seedWord2 = initialConfig.seedWord2;
      }
      if (initialConfig.avatar !== undefined) {
        this.avatar = initialConfig.avatar;
      }
      if (initialConfig.depth !== undefined) {
        this.depth = initialConfig.depth;
      }
      if (initialConfig.useBoustrophedon !== undefined) {
        this.useBoustrophedon = initialConfig.useBoustrophedon;
      }
    }
  }

  /**
   * Sets the primary seed word.
   */
  withSeedWord(word: string): this {
    this.seedWord1 = word;
    return this;
  }

  /**
   * Sets the primary and optional secondary seed words.
   */
  withSeedWords(word1: string, word2?: string): this {
    this.seedWord1 = word1;
    this.seedWord2 = word2;
    return this;
  }

  /**
   * Sets dual words for cross-tensor grid generation.
   */
  withDualWords(word1: string, word2: string): this {
    this.seedWord1 = word1;
    this.seedWord2 = word2;
    return this;
  }

  /**
   * Selects the Lurianic Tetragrammaton avatar (AV, SAG, MAH, BAN).
   */
  withAvatar(avatar: TetragrammatonAvatarType): this {
    this.avatar = avatar;
    return this;
  }

  /**
   * Sets the recursive Miluy IFS expansion depth ($k \ge 1$).
   */
  withDepth(depth: number): this {
    this.depth = depth;
    return this;
  }

  /**
   * Toggles chiral boustrophedon alternating row reflection.
   */
  withBoustrophedon(useBoustrophedon = true): this {
    this.useBoustrophedon = useBoustrophedon;
    return this;
  }

  /**
   * Instantiates and freezes the configured FractalTzerufEngine.
   */
  build(): FractalTzerufEngine {
    return new FractalTzerufEngine({
      seedWord1: this.seedWord1,
      seedWord2: this.seedWord2,
      avatar: this.avatar,
      depth: this.depth,
      useBoustrophedon: this.useBoustrophedon,
    });
  }
}

/**
 * High-level unified facade orchestrating the Hebrew Fractal Tzeruf Engine pipeline.
 *
 * Implements the builder pattern via `FractalTzerufEngine.builder()`, direct instantiation
 * via `new FractalTzerufEngine(config)` or `FractalTzerufEngine.create(config)`.
 *
 * @example
 * ```typescript
 * const engine = FractalTzerufEngine.builder()
 *   .withSeedWords("אמת", "חסד")
 *   .withAvatar("SAG")
 *   .withDepth(2)
 *   .withBoustrophedon(true)
 *   .build();
 *
 * const report = engine.discoverPhrases();
 * console.log(report.totalPhrasesDiscovered);
 * ```
 */
export class FractalTzerufEngine implements FractalTzerufEngineInterface {
  readonly config: FractalTzerufEngineConfig;

  constructor(config: FractalTzerufEngineConfig) {
    this.config = Object.freeze({
      seedWord1: config.seedWord1,
      seedWord2: config.seedWord2,
      avatar: config.avatar ?? "SAG",
      depth: config.depth ?? 1,
      useBoustrophedon: config.useBoustrophedon ?? false,
    });
    Object.freeze(this);
  }

  /**
   * Creates a new fluent builder initialized with optional configuration.
   */
  static builder(
    initialConfig?: Partial<FractalTzerufEngineConfig>
  ): FractalTzerufBuilder {
    return new FractalTzerufBuilder(initialConfig);
  }

  /**
   * Functional factory method creating an engine instance from configuration.
   */
  static create(config: FractalTzerufEngineConfig): FractalTzerufEngine {
    return new FractalTzerufEngine(config);
  }

  /**
   * Computes the end-to-end deciphering pipeline and returns a frozen discovery report.
   */
  private computeDiscoveryReport(): FractalTzerufReport {
    const depth = this.config.depth ?? 1;
    const v1 = resolveVector(this.config.seedWord1, depth);

    let v2: readonly number[];
    if (this.config.seedWord2) {
      v2 = resolveVector(this.config.seedWord2, depth);
    } else {
      const avatarRec = generateTetragrammatonAvatar(
        this.config.avatar ?? "SAG"
      );
      v2 = Object.freeze([...avatarRec.letterVector.slice(0, 9)]);
    }

    const crossTensorResult = generateDualWordMatrix(v1, v2, {
      operator: "add",
    });
    let matrix = crossTensorResult.matrix;

    if (this.config.useBoustrophedon) {
      matrix = weaveBoustrophedon(matrix, { axis: "rows" }).matrix;
    }

    const raysResult = extractGeodesicRays(matrix);
    const chainerResult = chainWordSequences(raysResult.rays);

    return new FractalTzerufReportRecord(
      this.config,
      matrix,
      chainerResult.phrases,
      chainerResult.keystonePhrases
    );
  }

  /**
   * Executes continuous word phrase discovery across the fractal canvas.
   */
  discoverPhrases(): FractalTzerufReport {
    let cached = reportCache.get(this);
    if (!cached) {
      cached = this.computeDiscoveryReport();
      reportCache.set(this, cached);
    }
    return cached;
  }

  /**
   * Formats the engine into a human-readable DevEx inspection string.
   */
  toString(): string {
    const seed = this.config.seedWord2
      ? `${this.config.seedWord1}/${this.config.seedWord2}`
      : this.config.seedWord1;
    const report = this.discoverPhrases();
    return `FractalTzerufEngine(seed=${seed}, depth=${this.config.depth ?? 1}, phrases=${report.totalPhrasesDiscovered})`;
  }

  /**
   * Serializes the engine state and discovery report into JSON.
   */
  toJSON(): Record<string, unknown> {
    const report = this.discoverPhrases();
    return {
      config: { ...this.config },
      report: report.toJSON(),
    };
  }
}

/**
 * Functional component alias executing the fractal deciphering pipeline directly from config.
 *
 * @param config Engine configuration parameters.
 * @returns Evaluated and frozen FractalTzerufReport.
 */
export const fractalTzerufEngineFacade: FractalTzerufEngineFacadeFn = (
  config: FractalTzerufEngineConfig
): FractalTzerufReport => {
  return new FractalTzerufEngine(config).discoverPhrases();
};
