/**
 * Universal Linguistic Matrix Model (ULMM) - 4D Gray Code Ribbon Operator
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Computes a 16-step closed Hamiltonian cycle visiting every vertex 0..15 exactly once
 * with Hamming distance strictly 1 at every consecutive step and cycle closure.
 * Adheres strictly to the Matrix Multiplication Paradigm:
 * - Permutation matrix P maps canon coordinates to Hamiltonian ribbon order: v_sigma = P · v
 * - Total gematria sum via bilinear contraction: 1^T · v_sigma = 3916
 * - When startAtKeystone is true (default), sequence anchors at Keystone Tav (index 2).
 */

import { matrixVectorMultiply } from "../../matrix-engine/index.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";
import {
  CANONICAL_GRAY_CODE_CYCLE,
  GRAY_CODE_RIBBON_SUM,
  KEYSTONE_INDEX,
  type Compute4DGrayCodeRibbonInput,
  type Compute4DGrayCodeRibbonParams,
  type GrayCodeRibbonResult,
} from "./compute-4d-gray-code-ribbon.types.ts";
import type { TesseractVertex4D } from "../get-tesseract-vertices/index.ts";

/**
 * Type guard for parameter object.
 */
function isParamsObject(input: unknown): input is Compute4DGrayCodeRibbonParams {
  return typeof input === "object" && input !== null;
}

/**
 * Computes a 16-step closed Hamiltonian cycle on the 4D hypercube.
 *
 * Dual invocation support:
 * - Positional: compute4DGrayCodeRibbon(startAtKeystone?, vertices?)
 * - Parameter object: compute4DGrayCodeRibbon({ startAtKeystone?, vertices? })
 *
 * @param arg1 boolean flag or parameter object.
 * @param arg2 optional Tesseract vertices array.
 * @returns Immutable GrayCodeRibbonResult.
 */
export function compute4DGrayCodeRibbon(
  params?: Compute4DGrayCodeRibbonParams
): GrayCodeRibbonResult;
export function compute4DGrayCodeRibbon(
  startAtKeystone?: boolean,
  vertices?: readonly TesseractVertex4D[]
): GrayCodeRibbonResult;
export function compute4DGrayCodeRibbon(
  arg1?: Compute4DGrayCodeRibbonInput,
  arg2?: readonly TesseractVertex4D[]
): GrayCodeRibbonResult {
  let startAtKeystone = true;
  let vertices: readonly TesseractVertex4D[] | undefined;

  if (typeof arg1 === "boolean") {
    startAtKeystone = arg1;
    vertices = arg2;
  } else if (isParamsObject(arg1)) {
    startAtKeystone = arg1.startAtKeystone ?? true;
    vertices = arg1.vertices;
  } else if (arg1 === undefined && arg2 !== undefined) {
    vertices = arg2;
  }

  const verts = vertices ?? getTesseractVertices();

  const baseCycle = CANONICAL_GRAY_CODE_CYCLE;
  let sequence: readonly number[];

  if (startAtKeystone) {
    const keystoneIdxInCycle = baseCycle.indexOf(KEYSTONE_INDEX);
    sequence = Object.freeze([
      ...baseCycle.slice(keystoneIdxInCycle),
      ...baseCycle.slice(0, keystoneIdxInCycle),
    ]);
  } else {
    sequence = baseCycle;
  }

  const ribbonVertices = Object.freeze(sequence.map((i) => verts[i]!));
  const letters = Object.freeze(sequence.map((i) => verts[i]!.char));

  // Build 16x16 permutation matrix P where P[i][j] = 1 if sequence[i] === j
  const permutationMatrix: readonly (readonly number[])[] = Object.freeze(
    Array.from({ length: 16 }, (_, i) =>
      Object.freeze(
        Array.from({ length: 16 }, (_, j) => (sequence[i] === j ? 1 : 0))
      )
    )
  );

  const rawValues = verts.map((v) => v.value);

  // Permute values via matrix-vector multiplication: v_sigma = P · v
  const permutedValues = matrixVectorMultiply({
    matrix: permutationMatrix,
    vector: rawValues,
    mode: "matrix-vector",
  });
  const values = Object.freeze(permutedValues);

  // Total gematria sum via 1^T · v_sigma
  const totalContraction = matrixVectorMultiply({
    matrix: [Array.from({ length: 16 }, () => 1)],
    vector: values,
    mode: "matrix-vector",
  });
  const totalGematriaSum = totalContraction[0] ?? GRAY_CODE_RIBBON_SUM;

  // Verify consecutive transitions have Hamming distance 1
  let allStepsHammingOne = true;
  for (let i = 0; i < 15; i++) {
    const diff = sequence[i]! ^ sequence[i + 1]!;
    if (diff === 0 || (diff & (diff - 1)) !== 0) {
      allStepsHammingOne = false;
      break;
    }
  }

  // Verify cycle closure
  const closureDiff = sequence[15]! ^ sequence[0]!;
  const isHamiltonianCycle =
    allStepsHammingOne && closureDiff > 0 && (closureDiff & (closureDiff - 1)) === 0;

  return {
    sequence,
    vertices: ribbonVertices,
    letters,
    values,
    isHamiltonianCycle,
    allStepsHammingOne,
    totalGematriaSum,
    startsAtKeystone: sequence[0] === KEYSTONE_INDEX,
  };
}
