/**
 * @file geometry-3d-4d.service.ts
 * @description Constructive proof and algorithms for 3D Cube and 4D Tesseract geometry.
 *
 * Implements planar bilinear layer reductions, directed space diagonals traversing
 * centroid $(1, 1, 1)$, 4D hypercube temple partitioning, and the Keystone Hyper-Cross.
 */

import { safeMod22 } from "../../shared/ring-z22z.ts";
import { compute3DLayerSums as baseLayerSums } from "../../cube-3d/compute-3d-layer-sums/compute-3d-layer-sums.ts";
import { computeSpaceDiagonals as baseSpaceDiagonals } from "../../cube-3d/compute-space-diagonals/compute-space-diagonals.ts";
import { partitionTesseractTemple as basePartitionTemple } from "../../tesseract-4d/partition-tesseract-temple/partition-tesseract-temple.ts";
import { computeKeystoneHyperCross as baseHyperCross } from "../../tesseract-4d/compute-keystone-hyper-cross/compute-keystone-hyper-cross.ts";
import type {
  Cube3DLayerSums,
  SpaceDiagonalsResult,
  TempleFacetPartition,
  KeystoneHyperCrossResult,
} from "./geometry-3d-4d.models.ts";

/**
 * Computes canonical Euclidean modulo residue in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Enforces non-negative bounded invariant:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Integer value.
 * @returns Bounded residue in $[0, 21]$.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { mod22 } from "./geometry-3d-4d.service.ts";
 *
 * console.log(mod22(-5)); // 17
 * ```
 */
export function mod22(n: number): number {
  return safeMod22(n);
}

/**
 * Computes planar layer sums and cumulative grand total for a $3 \times 3 \times 3$ character cube.
 *
 * Evaluates each layer as a planar bilinear form:
 * $$L_k = \mathbf{1}^T \cdot M_k \cdot \mathbf{1} \quad \text{for } k \in \{0, 1, 2\}$$
 *
 * @param cube 3D array of character symbols $[3][3][3]$.
 * @returns Immutable record containing layer0, layer1, layer2 sums and grandTotal.
 *
 * @complexity $O(1)$ over 27 fixed cells.
 *
 * @example
 * ```typescript
 * import { compute3DLayerSums } from "./geometry-3d-4d.service.ts";
 *
 * const cube = [
 *   [["Η", "Χ", "Α"], ["Ρ", "Ι", "Σ"], ["Τ", "Ο", "Υ"]],
 *   [["Κ", "Υ", "Ρ"], ["Ι", "Ο", "Υ"], ["Ι", "Η", "Σ"]],
 *   [["Ο", "Υ", "Χ"], ["Ρ", "Ι", "Σ"], ["Τ", "Ο", "Υ"]]
 * ];
 * const sums = compute3DLayerSums(cube);
 * console.log(sums.grandTotal);
 * ```
 */
export function compute3DLayerSums(
  cube: readonly (readonly (readonly string[])[])[]
): Cube3DLayerSums {
  return baseLayerSums(cube);
}

/**
 * Computes the 8 directed space diagonals traversing the centroid $(1, 1, 1)$ of a 3D cube.
 *
 * Evaluates diagonal summations as linear form contractions:
 * $$\text{sum} = \mathbf{1}^T \cdot \mathbf{v} = [1, 1, 1] \cdot [v_0, v_1, v_2]^T$$
 *
 * @param cube 3D character cube $[3][3][3]$.
 * @returns Array of the 8 directed space diagonals.
 *
 * @complexity $O(1)$ over the 4 principal spatial axes.
 *
 * @example
 * ```typescript
 * import { computeSpaceDiagonals } from "./geometry-3d-4d.service.ts";
 *
 * const diags = computeSpaceDiagonals(cube);
 * console.log(diags.length); // 8
 * ```
 */
export function computeSpaceDiagonals(
  cube: readonly (readonly (readonly string[])[])[]
): SpaceDiagonalsResult {
  return baseSpaceDiagonals(cube) as unknown as SpaceDiagonalsResult;
}

/**
 * Partitions the 16 tesseract vertices into the 4-cell Inner Sanctuary and 12-cell Outer Wall.
 *
 * Mathematical Invariants:
 * - Raw sums: Inner ($122$) + Outer ($3794$) = $3916$.
 * - Keter Transfer: $\Delta = 620$.
 * - Consecrated sums: Inner ($122 + 620 = 742$), Outer ($3794 - 620 = 3174$).
 * - Grand Total Conserved: $742 + 3174 = 3916$.
 *
 * @param input Optional vertices array or parameter object.
 * @returns Fully evaluated TempleFacetPartition structure.
 *
 * @complexity $O(1)$ over 16 tesseract vertices.
 *
 * @example
 * ```typescript
 * import { partitionTesseractTemple } from "./geometry-3d-4d.service.ts";
 *
 * const partition = partitionTesseractTemple();
 * console.log(partition.isConserved); // true
 * console.log(partition.innerSanctuary.consecratedSum); // 742
 * ```
 */
export function partitionTesseractTemple(
  input?: unknown
): TempleFacetPartition {
  return basePartitionTemple(input as Parameters<typeof basePartitionTemple>[0]) as unknown as TempleFacetPartition;
}

/**
 * Computes the 4D Keystone Hyper-Cross centered at Tav (index 2).
 *
 * Mathematical Invariants:
 * - Keystone Tav value: $400$.
 * - 4 orthogonal hypercube neighbors: $[3, 0, 6, 10]$ ('נ', 'ף', 'א', 'פ') summing to $931$.
 * - Total Hyper-Cross Sum: $400 + 931 = 1331 = 11^3$ (Cube of Eleven).
 *
 * @param input Optional vertices array or parameter object.
 * @returns KeystoneHyperCrossResult record.
 *
 * @complexity $O(1)$ matrix-vector graph adjacency contraction.
 *
 * @example
 * ```typescript
 * import { computeKeystoneHyperCross } from "./geometry-3d-4d.service.ts";
 *
 * const cross = computeKeystoneHyperCross();
 * console.log(cross.totalHyperCrossSum); // 1331
 * console.log(cross.isCubeOfEleven); // true
 * ```
 */
export function computeKeystoneHyperCross(
  input?: unknown
): KeystoneHyperCrossResult {
  return baseHyperCross(input as Parameters<typeof baseHyperCross>[0]) as unknown as KeystoneHyperCrossResult;
}
