/**
 * Universal Linguistic Matrix Model (ULMM) - Avalanche & Diffusion Measurement Types
 *
 * Models parameter and result contracts for comparative diffusion cryptanalysis
 * between the Classical Linear Hill Cipher (Lester S. Hill, 1929) and the
 * Geometric Matrix Cipher (Revelation 22:21 Keystone Dual-Seal Engine).
 *
 * Mathematical Invariant Reference:
 * - Method 4: Diffusion & Avalanche Effect Comparison (HILL_CIPHER_ANALYSIS.md)
 * - Shannon's Diffusion Criterion (Shannon, 1949)
 * - Strict Avalanche Criterion (SAC)
 */

/**
 * Metric capturing localized and global diffusion for a block cipher.
 */
export interface DiffusionMetric {
  /**
   * Proportion of elements within the affected block altered by a single-element perturbation.
   * In an invertible Hill cipher of block size n, blockChangeRatio = 1.0 (100% block diffusion).
   */
  readonly blockChangeRatio: number;

  /**
   * Total number of altered cells across the entire grid under ECB mode.
   * For an unchained 4x4 matrix with block size n=4, totalChangedCells = 4.
   */
  readonly totalChangedCells: number;

  /**
   * Total number of cells in the matrix grid (e.g. 16 for a 4x4 matrix).
   */
  readonly totalCells: number;

  /**
   * Percentage of total grid cells altered by a single-element perturbation.
   * avalanchePercentage = (totalChangedCells / totalCells) * 100 (e.g. 25.0% for 4x4 ECB Hill cipher).
   */
  readonly avalanchePercentage: number;
}

/**
 * Breakdown of geometric trajectory coverage across the 4 canonical spatial tiers.
 */
export interface GeometricTierCoverage {
  /**
   * Tier 1: Linear Rays (Horizontal, Vertical, Diagonals, Offset Diagonals).
   * Canonical count: 36 rays.
   */
  readonly tier1LinearRays: number;

  /**
   * Tier 2: Serpent Ribbon (Boustrophedon paths traversing all 16 cells).
   * Canonical count: 6 paths.
   */
  readonly tier2SerpentRibbons: number;

  /**
   * Tier 3: Symmetrical Polygons (Triangles, Diamond Rhombus, Spirals).
   * Canonical count: 3106 paths (3096 discrete triangles + 6 diamond symmetries + 4 spiral perimeters).
   */
  readonly tier3Polygons: number;

  /**
   * Tier 4: Equidistant Letter Sequences (ELS skips +2, +3, +5, +7).
   * Canonical count: 32 paths.
   */
  readonly tier4ELS: number;
}

/**
 * Metric capturing the non-linear topological diffusion of the Geometric Matrix Cipher.
 */
export interface GeometricCipherDiffusion {
  /**
   * Degree of physical coordinate preservation (0.0 = completely obscured, 1.0 = 100% transparent).
   * In Geometric Matrix Cipher, coordinateTransparency = 1.0 because exact Cartesian coordinates are preserved.
   */
  readonly coordinateTransparency: number;

  /**
   * Distribution of geometric trajectories across the 4 spatial tiers.
   */
  readonly tierCoverage: GeometricTierCoverage;

  /**
   * Total diversity count of discrete geometric paths across all 4 tiers (canonical sum = 3180).
   */
  readonly pathDiversityCount: number;
}

/**
 * Result contract comparing classical Hill cipher diffusion against geometric matrix diffusion.
 */
export interface AvalancheComparisonResult {
  /**
   * Diffusion metrics for the Classical Linear Hill Cipher (n = 4).
   */
  readonly hillCipherDiffusion: DiffusionMetric;

  /**
   * Topological diffusion metrics for the Multi-Tier Geometric Matrix Cipher.
   */
  readonly geometricCipherDiffusion: {
    readonly coordinateTransparency: number;
    readonly tierCoverage: {
      readonly tier1LinearRays: number;
      readonly tier2SerpentRibbons: number;
      readonly tier3Polygons: number;
      readonly tier4ELS: number;
    };
    readonly pathDiversityCount: number;
  };

  /**
   * Formal cryptanalytic synthesis comparing algebraic block mixing vs. spatial geometric diffusion.
   */
  readonly analysis: string;
}

/**
 * Parameter contract for measuring avalanche and diffusion characteristics.
 * All fields are optional and default to canonical Keystone 4x4 matrix parameters.
 */
export interface MeasureAvalancheDiffusionParams {
  /**
   * Input 4x4 character matrix to analyze. Defaults to CANONICAL_HEBREW_MATRIX.
   */
  readonly matrix?: readonly (readonly string[])[];

  /**
   * 0-indexed row index of the cell to perturb. Defaults to 0.
   */
  readonly perturbedRow?: number;

  /**
   * 0-indexed column index of the cell to perturb. Defaults to 0.
   */
  readonly perturbedCol?: number;

  /**
   * Integer delta displacement applied to the perturbed cell in ordinal space. Defaults to 1.
   */
  readonly delta?: number;
}

/**
 * Type alias for the measurement result matching AvalancheComparisonResult.
 */
export type MeasureAvalancheDiffusionResult = AvalancheComparisonResult;

/**
 * Canonical Hill Cipher diffusion metric for a 4x4 grid in ECB mode.
 */
export const CANONICAL_HILL_DIFFUSION: DiffusionMetric = Object.freeze({
  blockChangeRatio: 1.0,
  totalChangedCells: 4,
  totalCells: 16,
  avalanchePercentage: 25.0,
});

/**
 * Canonical 4-tier trajectory coverage counts for the 4x4 Geometric Matrix Cipher.
 */
export const CANONICAL_GEOMETRIC_TIER_COVERAGE: GeometricTierCoverage = Object.freeze({
  tier1LinearRays: 36,
  tier2SerpentRibbons: 6,
  tier3Polygons: 3106,
  tier4ELS: 32,
});

/**
 * Canonical total path diversity count across all 4 tiers (36 + 6 + 3106 + 32 = 3180).
 */
export const CANONICAL_PATH_DIVERSITY_COUNT = 3180;

/**
 * Canonical coordinate transparency coefficient (1.0 = 100% preservation, delta = 0).
 */
export const CANONICAL_COORDINATE_TRANSPARENCY = 1.0;

/**
 * Canonical 4x4 Hill Key Matrix recovered over F_23 (HILL_CIPHER_ANALYSIS.md Section 3.1).
 * K_23 ≡ H · P^{-1} (mod 23).
 */
export const CANONICAL_HILL_KEY_MOD23: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([11, 14, 9, 15]),
  Object.freeze([15, 22, 7, 3]),
  Object.freeze([21, 11, 21, 21]),
  Object.freeze([16, 4, 8, 15]),
]);
