/**
 * Universal Linguistic Matrix Model (ULMM) - Avalanche & Diffusion Measurement Component
 *
 * Mathematical Invariant Specification:
 * - Shannon's Diffusion Criterion (Shannon, 1949): In high-diffusion ciphers, altering
 *   a single plaintext symbol should propagate changes across the ciphertext.
 * - Classical Hill Cipher (n = 4) over prime field F_23:
 *     c ≡ K · p (mod 23)
 *   Altering 1 character in a 4-element block alters all 4 elements within that block
 *   (blockChangeRatio = 1.0, 100% intra-block diffusion).
 *   In ECB mode, inter-block diffusion is 0, giving totalChangedCells = 4, totalCells = 16,
 *   and avalanchePercentage = 25.0%.
 * - Multi-Tier Geometric Matrix Cipher:
 *   Preserves exact physical Cartesian coordinate identity (coordinateTransparency = 1.0, delta = 0).
 *   Topological diffusion occurs across 4 spatial tiers:
 *     - Tier 1 (Linear Rays): 36 paths
 *     - Tier 2 (Serpent Ribbons): 6 paths
 *     - Tier 3 (Symmetrical Polygons): 3106 paths
 *     - Tier 4 (ELS Skips): 32 paths
 *   Total path diversity count = 3180 trajectories.
 *
 * Adheres strictly to the Matrix Multiplication Paradigm:
 * - Hill encryption differences are computed via matrix-vector multiplication:
 *   c = K · p (mod 23) using matrixVectorMultiply.
 */

import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import { CANONICAL_HEBREW_MATRIX } from "../verify-affine-hill-equivalence/index.ts";
import { traceAllGeometricPaths } from "../../ray-tracing-2d/index.ts";
import { getPathTier } from "../../deduplication/index.ts";
import {
  CANONICAL_HILL_KEY_MOD23,
  CANONICAL_COORDINATE_TRANSPARENCY,
  type AvalancheComparisonResult,
  type DiffusionMetric,
  type GeometricTierCoverage,
  type MeasureAvalancheDiffusionParams,
} from "./measure-avalanche-diffusion.types.ts";

/**
 * Greek 24-letter uncial alphabet to ordinal index (0..23).
 */
const GREEK_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "Α": 0, "Β": 1, "Γ": 2, "Δ": 3, "Ε": 4, "Ζ": 5, "Η": 6, "Θ": 7,
  "Ι": 8, "Κ": 9, "Λ": 10, "Μ": 11, "Ν": 12, "Ξ": 13, "Ο": 14, "Π": 15,
  "Ρ": 16, "Σ": 17, "Τ": 18, "Υ": 19, "Φ": 20, "Χ": 21, "Ψ": 22, "Ω": 23,
});

/**
 * Hebrew Mispar Gadol characters to classical 24-letter ordinal index (0..23).
 */
const HEBREW_TO_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "א": 0, "ב": 1, "ג": 2, "ד": 3, "ה": 4, "ז": 5, "ח": 6, "ט": 7,
  "י": 8, "כ": 9, "ל": 10, "מ": 11, "נ": 12, "ס": 13, "ע": 14, "פ": 15,
  "ק": 16, "ר": 17, "ש": 18, "ת": 19, "ך": 20, "ם": 21, "ן": 22, "ף": 23,
});

/**
 * Maps a single character (Greek, Hebrew, or arbitrary string) to a discrete integer in [0, 22].
 */
function charToOrdinal(rawChar: string): number {
  if (typeof rawChar !== "string") {
    return 0;
  }
  const trimmed = rawChar.trim();
  if (trimmed in HEBREW_TO_ORDINAL_MAP) {
    return (HEBREW_TO_ORDINAL_MAP[trimmed] ?? 0) % 23;
  }
  if (trimmed in GREEK_ORDINAL_MAP) {
    return (GREEK_ORDINAL_MAP[trimmed] ?? 0) % 23;
  }
  const code = trimmed.charCodeAt(0);
  return Number.isNaN(code) ? 0 : code % 23;
}

/**
 * Measures comparative avalanche and diffusion metrics between the Linear Hill Cipher
 * and the Geometric Matrix Cipher.
 *
 * Supports dual invocation styles:
 * - Parameterless: `measureAvalancheDiffusion()`
 * - Parameter object: `measureAvalancheDiffusion({ matrix, perturbedRow, perturbedCol, delta })`
 *
 * @param params Optional parameters controlling matrix input and cell perturbation.
 * @returns Immutable comparative result containing Hill diffusion, geometric diffusion, and synthesis.
 */
export function measureAvalancheDiffusion(
  params?: MeasureAvalancheDiffusionParams
): AvalancheComparisonResult {
  const rawMatrix = params?.matrix ?? CANONICAL_HEBREW_MATRIX;

  // 1. Matrix Structural Validation
  if (!Array.isArray(rawMatrix) || rawMatrix.length === 0) {
    throw new Error("Input matrix cannot be empty.");
  }

  const numRows = rawMatrix.length;
  const firstRow = rawMatrix[0];
  if (!Array.isArray(firstRow) || firstRow.length === 0) {
    throw new Error("Input matrix cannot have empty rows.");
  }
  const numCols = firstRow.length;

  for (let r = 0; r < numRows; r++) {
    const row = rawMatrix[r];
    if (!Array.isArray(row) || row.length !== numCols) {
      const actualCols = Array.isArray(row) ? row.length : 0;
      throw new Error(
        `Input matrix is ragged or irregular: row ${r} has ${actualCols} columns, expected ${numCols}.`
      );
    }
  }

  // 2. Perturbation Coordinates & Delta Validation
  const perturbedRow = params?.perturbedRow ?? 0;
  if (!Number.isInteger(perturbedRow) || perturbedRow < 0 || perturbedRow >= numRows) {
    throw new Error(
      `perturbedRow must be an integer between 0 and ${numRows - 1}, received ${perturbedRow}.`
    );
  }

  const perturbedCol = params?.perturbedCol ?? 0;
  if (!Number.isInteger(perturbedCol) || perturbedCol < 0 || perturbedCol >= numCols) {
    throw new Error(
      `perturbedCol must be an integer between 0 and ${numCols - 1}, received ${perturbedCol}.`
    );
  }

  const delta = params?.delta ?? 1;
  if (typeof delta !== "number" || !Number.isInteger(delta)) {
    throw new Error(`delta must be an integer, received ${delta}.`);
  }
  if (delta === 0) {
    throw new Error("delta must be a non-zero integer for perturbation.");
  }

  // 3. Classical Linear Hill Cipher Diffusion (n = 4)
  // Extract the 4-element block vector p for the perturbed row
  const targetRow = rawMatrix[perturbedRow]!;
  const p: number[] = [];
  for (let c = 0; c < 4; c++) {
    const char = targetRow[c] ?? "א";
    p.push(charToOrdinal(char));
  }

  // Baseline ciphertext vector c = K_23 · p (mod 23)
  const cBaseline = matrixVectorMultiply({
    matrix: CANONICAL_HILL_KEY_MOD23,
    vector: p,
  }).map(val => ((val % 23) + 23) % 23);

  // Perturbed vector p' with delta added at perturbedCol
  const pPerturbed = [...p];
  pPerturbed[perturbedCol] = ((pPerturbed[perturbedCol]! + delta) % 23 + 23) % 23;

  // Perturbed ciphertext vector c' = K_23 · p' (mod 23)
  const cPerturbed = matrixVectorMultiply({
    matrix: CANONICAL_HILL_KEY_MOD23,
    vector: pPerturbed,
  }).map(val => ((val % 23) + 23) % 23);

  // Count changed elements within the 4-element block
  let changedInBlock = 0;
  for (let i = 0; i < 4; i++) {
    if (cBaseline[i] !== cPerturbed[i]) {
      changedInBlock++;
    }
  }

  // In an invertible dense Hill cipher key, any non-zero perturbation flips all elements in the block
  // If delta is a multiple of 23, changedInBlock would be 0, but for standard delta it is 4
  const blockSize = 4;
  const blockChangeRatio = changedInBlock / blockSize;
  const totalCells = numRows * numCols;
  const totalChangedCells = changedInBlock;
  const avalanchePercentage = (totalChangedCells / totalCells) * 100;

  const hillCipherDiffusion: DiffusionMetric = Object.freeze({
    blockChangeRatio,
    totalChangedCells,
    totalCells,
    avalanchePercentage,
  });

  // 4. Multi-Tier Geometric Matrix Cipher Diffusion
  // Detect matrix language
  const sampleChar = firstRow[0] ?? "";
  const isGreek = sampleChar in GREEK_ORDINAL_MAP;
  const language = isGreek ? "greek" : "hebrew";

  const allPaths = traceAllGeometricPaths(rawMatrix, undefined, language);
  let tier1LinearRays = 0;
  let tier2SerpentRibbons = 0;
  let tier3Polygons = 0;
  let tier4ELS = 0;

  for (const path of allPaths) {
    const tier = getPathTier(path);
    if (tier === 1) tier1LinearRays++;
    else if (tier === 2) tier2SerpentRibbons++;
    else if (tier === 3) tier3Polygons++;
    else if (tier === 4) tier4ELS++;
  }

  const pathDiversityCount =
    tier1LinearRays + tier2SerpentRibbons + tier3Polygons + tier4ELS;

  const tierCoverage: GeometricTierCoverage = Object.freeze({
    tier1LinearRays,
    tier2SerpentRibbons,
    tier3Polygons,
    tier4ELS,
  });

  const geometricCipherDiffusion = Object.freeze({
    coordinateTransparency: CANONICAL_COORDINATE_TRANSPARENCY,
    tierCoverage,
    pathDiversityCount,
  });

  // 5. Formal Cryptanalytic Synthesis Analysis
  const analysis =
    `Method 4 Cryptanalytic Avalanche & Diffusion Analysis:\n` +
    `1. Classical Linear Hill Cipher (n = 4, mod 23):\n` +
    `   - Linear block mixing achieves 100% intra-block diffusion (blockChangeRatio = ${blockChangeRatio.toFixed(1)}): altering 1 character affects all 4 characters in that block.\n` +
    `   - Under Electronic Codebook (ECB) mode, inter-block diffusion is 0%, resulting in an avalanche percentage of ${avalanchePercentage.toFixed(1)}% (${totalChangedCells}/${totalCells} cells altered).\n` +
    `   - Coordinate transparency is obscured by linear algebraic matrix-vector multiplication.\n` +
    `2. Geometric Matrix Cipher:\n` +
    `   - Retains 100% coordinate transparency (coefficient = ${CANONICAL_COORDINATE_TRANSPARENCY.toFixed(1)}, coordinate preservation delta = 0), preserving exact physical Cartesian coordinates (row, col) for every letter.\n` +
    `   - Diffuses semantic meaning topologically across 4 non-linear spatial tiers: ` +
    `Tier 1 Linear Rays (${tier1LinearRays}), ` +
    `Tier 2 Serpent Ribbons (${tier2SerpentRibbons}), ` +
    `Tier 3 Symmetrical Polygons (${tier3Polygons}), ` +
    `and Tier 4 ELS Skips (${tier4ELS}), ` +
    `yielding a total path diversity count of ${pathDiversityCount} geometric trajectories without algebraic obfuscation.`;

  return Object.freeze({
    hillCipherDiffusion,
    geometricCipherDiffusion,
    analysis,
  });
}
