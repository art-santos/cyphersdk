import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";
import type { MatrixCoordinate } from "../../ray-tracing-2d/trace-geometric-rays/index.ts";

export type { Matrix2D, MatrixCoordinate };

/**
 * Valid angular rotations for the Cardan stencil pinwheel (in degrees clockwise).
 * Evaluates the 4 discrete rotational phases: 0°, 90°, 180°, and 270°.
 */
export type CardanRotationAngle = 0 | 90 | 180 | 270;

/**
 * Encapsulates the linguistic and mathematical yield extracted at an individual
 * Cardan stencil rotation angle.
 */
export interface CardanStencilYield {
  readonly angle: CardanRotationAngle;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly extractedLetters: readonly string[];
  readonly word: string;
  readonly vocalization: string;
  readonly meaning: string;
  readonly jupiterValues: readonly number[];
  readonly jupiterSum: number;
}

/**
 * Parameter contract for applying the Cardan stencil rotation pipeline.
 * Accepts optional Jupiter 34 magic square and decrypted message character matrices.
 */
export interface ApplyCardanStencilRotationParams {
  readonly jupiterMatrix?: Matrix2D<number>;
  readonly messageMatrix?: Matrix2D<string>;
}

/**
 * Result contract returned by applyCardanStencilRotation (The Emet Pinwheel).
 * Encapsulates original stencil coordinates, 4 rotation yields (Emet, Imma, Rafa, Appa),
 * outer apex coordinates, conserved apex Jupiter sum (34), total Jupiter energy (102 = 3 × 34),
 * and whether the outer wall conservation holds.
 */
export interface ApplyCardanStencilRotationResult {
  readonly originalStencilCoordinates: readonly MatrixCoordinate[]; // [(2,1), (0,2), (1,1)]
  readonly rotations: readonly CardanStencilYield[]; // 4 yields: Emet (33), Imma (21), Rafa (18), Appa (30)
  readonly outerApexCoordinates: readonly MatrixCoordinate[];      // [(0,2), (2,3), (3,1), (1,0)]
  readonly outerApexJupiterSum: number;                             // 34 (15 + 8 + 2 + 9 = 34)
  readonly outerApexCellsSum?: number;
  readonly totalJupiterSum: number;                                 // 102 (33 + 21 + 18 + 30 = 102 = 3 × 34)
  readonly totalRotationalEnergy?: number;
  readonly isOuterWallConserved: boolean;
}
