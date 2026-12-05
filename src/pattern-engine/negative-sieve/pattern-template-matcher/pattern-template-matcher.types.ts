import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";
import type { KeystoneJunction } from "../keystone-junction-detector/keystone-junction-detector.types.ts";

/**
 * Single directed or undirected coordinate path within a working pattern template.
 * Encapsulates the unique identifier of the originating word ray, the spatial coordinate
 * trajectory across the matrix grid, and the expected gematria valuation sum.
 *
 * Mathematical Properties:
 * - `coordinates` tracks the ordered sequence of 0-indexed Cartesian coordinates $[row, col]$.
 * - `expectedGematria` preserves the target isopsephy / Mispar Gadol valuation sum for congruence tests.
 * - Deeply immutable structure via `Object.freeze()`.
 *
 * @example
 * ```typescript
 * const path: PatternTemplatePath = {
 *   id: "ray-01",
 *   coordinates: [[0, 0], [0, 1], [0, 2]],
 *   expectedGematria: 441,
 * };
 * ```
 */
export interface PatternTemplatePath {
  /**
   * Deterministic identifier of the path originating from the surviving lemma card.
   */
  readonly id: string;

  /**
   * Ordered sequence of 0-indexed Cartesian coordinates $[row, col]$ in the spatial grid.
   */
  readonly coordinates: readonly Coordinate[];

  /**
   * Expected cumulative gematria / isopsephy sum along the coordinate path.
   */
  readonly expectedGematria?: number;
}

/**
 * Reusable geometric circuit pattern template specification.
 * Synthesized at Step 43 of the 50-step deciphering lifecycle following negative selection.
 * Encapsulates surviving geometric paths, keystone nodal junction coordinates, and grid dimensions
 * in a format suitable for export to executable JSON deciphering recipes.
 *
 * Mathematical Invariants:
 * - `dimensions`: Spatial bounding box $[R, C]$ where $R > 0$ and $C > 0$.
 * - `totalPathCount`: Exactly matches `paths.length`.
 * - Deep Immutability: Every instance and nested collection is frozen via `Object.freeze()`.
 * - JSON Serializable: All fields serialize cleanly to standard JSON without circular references or non-serializable objects.
 *
 * @example
 * ```typescript
 * const template: WorkingPatternTemplate = {
 *   id: "template-genesis-4x4",
 *   dimensions: [4, 4],
 *   paths: [
 *     { id: "ray-01", coordinates: [[0, 0], [0, 1], [0, 2]], expectedGematria: 441 }
 *   ],
 *   keystones: [[0, 0]],
 *   totalPathCount: 1,
 * };
 * ```
 */
export interface WorkingPatternTemplate {
  /**
   * Unique deterministic identifier for the working pattern template.
   */
  readonly id: string;

  /**
   * Spatial dimensions $[rows, cols]$ of the target cipher matrix grid.
   */
  readonly dimensions: readonly [rows: number, cols: number];

  /**
   * Array of geometric coordinate paths surviving negative selection.
   */
  readonly paths: readonly PatternTemplatePath[];

  /**
   * Array of 0-indexed Cartesian coordinates $[row, col]$ identifying keystone junction hubs.
   */
  readonly keystones: readonly Coordinate[];

  /**
   * Total count of geometric paths embedded in this template ($|\text{paths}|$).
   */
  readonly totalPathCount: number;
}

/**
 * Evaluation options for template matching against candidate matrices.
 */
export interface MatchPatternOptions {
  /**
   * Optional modulus $m > 0$ for modular congruence matching in the ring $\mathbb{Z}/m\mathbb{Z}$
   * (e.g., $m = 22$ for Hebrew alphabet isopsephy modulo arithmetic).
   * When specified, a path is considered satisfied if:
   * $$(\text{actualSum} - \text{expectedGematria}) \equiv 0 \pmod m$$
   */
  readonly modulo?: number;
}

/**
 * Forensic audit result of testing a candidate matrix against a pattern template.
 * Quantifies topological and arithmetic congruence across all paths in the template.
 *
 * Mathematical Properties & Invariants:
 * - Congruence Score Calculation:
 *   $$S = \begin{cases} 1.0 & \text{if } |\text{paths}| = 0 \\ \frac{|\text{satisfied paths}|}{|\text{total paths}|} & \text{otherwise} \end{cases}$$
 *   where $S \in [0.0, 1.0]$.
 * - Congruence Boolean:
 *   $$\text{isCongruent} \iff S === 1.0 \text{ and } \text{missingPathCount} === 0$$
 * - Path Count Conservation:
 *   $$\text{satisfiedPathCount} + \text{missingPathCount} = \text{totalPathCount}$$
 * - Deep Immutability: Deep-frozen via `Object.freeze()`.
 *
 * @example
 * ```typescript
 * const result: TemplateMatchResult = {
 *   templateId: "template-genesis-4x4",
 *   isCongruent: true,
 *   congruenceScore: 1.0,
 *   satisfiedPathCount: 2,
 *   missingPathCount: 0,
 *   extractedSums: [441, 1690],
 * };
 * ```
 */
export interface TemplateMatchResult {
  /**
   * Identifier of the pattern template against which candidate matrix was evaluated.
   */
  readonly templateId: string;

  /**
   * True if every path in the template is satisfied by the candidate matrix (`congruenceScore === 1.0`).
   */
  readonly isCongruent: boolean;

  /**
   * Normalized structural congruence score in the closed interval $[0.0, 1.0]$.
   */
  readonly congruenceScore: number;

  /**
   * Count of template paths whose extracted matrix cell sums satisfied expected gematria valuations.
   */
  readonly satisfiedPathCount: number;

  /**
   * Count of template paths whose extracted matrix cell sums failed to satisfy expected gematria valuations.
   */
  readonly missingPathCount: number;

  /**
   * Ordered sequence of cell value sums extracted from the candidate matrix corresponding to each path.
   */
  readonly extractedSums: readonly number[];
}

/**
 * Payload record required to export surviving geometric circuits into a working pattern template.
 */
export interface ExportTemplatePayload {
  /**
   * Deterministic identifier to assign to the exported working pattern template.
   */
  readonly id: string;

  /**
   * Grid dimensions $[rows, cols]$ of the host matrix cipher.
   */
  readonly dimensions: readonly [rows: number, cols: number];

  /**
   * Collection of candidate lemma cards that survived the negative selection elimination sieve.
   */
  readonly survivingCards: readonly LemmaCard[];

  /**
   * Optional collection of detected keystone junction intersection hubs.
   */
  readonly keystoneJunctions?: readonly KeystoneJunction[];
}

/**
 * Public function contract for exporting surviving geometric circuits into a working pattern template.
 *
 * @param payload - Input specification containing template id, dimensions, surviving cards, and keystones
 * @returns Deeply frozen {@link WorkingPatternTemplate} instance
 */
export type ExportPatternTemplateFn = (
  payload: ExportTemplatePayload
) => WorkingPatternTemplate;

/**
 * Public function contract for evaluating candidate matrix congruence against a working pattern template.
 *
 * @param matrix - 2D rectangular numerical array candidate
 * @param template - Working pattern template specification
 * @param options - Optional evaluation parameters such as modular congruence modulo
 * @returns Deeply frozen {@link TemplateMatchResult} evaluation record
 * @throws {MatrixDimensionError} If candidate matrix dimensions do not strictly match template dimensions
 */
export type MatchPatternTemplateFn = (
  matrix: readonly (readonly number[])[],
  template: WorkingPatternTemplate,
  options?: MatchPatternOptions
) => TemplateMatchResult;
