/**
 * @file pattern-discovery.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Pattern Discovery & Negative Elimination Sieve Migration (TB-182).
 *
 * Models:
 * - 4-tier cryptographic confidence hierarchy (Linear Rays, Serpent Ribbon, Symmetrical Polygons, ELS Skips).
 * - 0-indexed Cartesian coordinates and coordinate tuples in M_{R x C}.
 * - Lemma cards, trash items, and forensic elimination requests.
 * - Topological keystone junctions and intersection degrees.
 * - Circuit inversion pairs under 180° point reflection across Z/22Z.
 * - Reusable working pattern templates and coordinate paths.
 * - Core algebraic conservation laws (Grand Total 3916, Corners 1690, Traces, Laplace Determinants).
 * - Number-theoretic harmonies (Fibonacci 11/19, Triangular 88, Prime Delta 37).
 * - Symmetrical polygon structures and balance scores.
 * - Continuous closed Eulerian circuit graph validation contracts.
 * - Unified cipher fingerprints and multi-vector authenticity certificates.
 * - DevEx system inspection interfaces (.toString, .toJSON, .toDebugTable).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 4-Tier cryptographic confidence hierarchy:
 * - Tier 1: Primary Linear Rays (rows, columns, corner diagonals).
 * - Tier 2: Continuous 16-cell Serpent Ribbon (Hamiltonian paths).
 * - Tier 3: Symmetrical Geometric Polygons (triangles, chevrons, diamond, spiral).
 * - Tier 4: Equidistant Letter Sequences (ELS interval skips).
 */
export type PrecedenceTier = 1 | 2 | 3 | 4;

/**
 * 0-indexed Cartesian coordinate tuple [row, col] on the cipher matrix grid.
 */
export type CoordinateTuple = readonly [row: number, col: number];

/**
 * 0-indexed Cartesian planar coordinate object { row, col }.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Flexible matrix coordinate representation supporting tuple or object forms.
 */
export type MatrixCoordinateInput = CoordinateTuple | MatrixCoordinate;

/**
 * Geometric word candidate card tracked across the deciphering lifecycle (Step 43).
 */
export interface LemmaCard {
  /** Deterministic identifier for the lemma card. */
  readonly id: string;
  /** Extracted textual lemma token (Hebrew, Aramaic, or Greek). */
  readonly word: string;
  /** Ordered sequence of 0-indexed Cartesian coordinates in grid geometry. */
  readonly coordinates: readonly (CoordinateTuple | MatrixCoordinate)[];
  /** Cumulative isopsephy or Mispar Gadol valuation sum of the lemma. */
  readonly gematria: number;
  /** Cryptographic confidence tier (1: Linear Rays, 2: Serpent Ribbon, 3: Polygons, 4: ELS). */
  readonly tier?: PrecedenceTier;
}

/**
 * Request payload for eliminating a candidate card into trash storage.
 */
export interface TrashDumpRequest {
  /** Unique identifier of candidate card to eliminate. */
  readonly id: string;
  /** Forensic justification documenting the elimination decision. */
  readonly reason: string;
}

/**
 * Audit record of an eliminated lemma card discarded into trash storage.
 */
export interface TrashItem {
  /** Deep snapshot of the discarded lemma candidate card. */
  readonly card: LemmaCard;
  /** Rationale and forensic context documenting why the card was eliminated. */
  readonly reason: string;
  /** Epoch timestamp (in milliseconds) at which elimination occurred. */
  readonly timestamp: number;
}

/**
 * Public interface defining the candidate elimination sieve state machine.
 */
export interface EliminationSieveInterface {
  /** Total count of unique cards tracked across surviving and trash partitions. */
  readonly totalLoadedCount: number;
  /** Cardinality of the active surviving candidate collection. */
  readonly survivingCount: number;
  /** Cardinality of the discarded trash candidate collection. */
  readonly trashCount: number;

  /** Ingests candidate lemma cards into active partition. */
  loadCandidates(cards: readonly LemmaCard[]): EliminationSieveInterface;
  /** Partitions designated cards from surviving to trash with forensic context. */
  dumpTrash(requests: readonly TrashDumpRequest[]): EliminationSieveInterface;
  /** Restores designated cards from trash back to active surviving partition. */
  restore(ids: readonly string[]): EliminationSieveInterface;
  /** Queries active surviving candidate cards as an immutable snapshot. */
  getSurvivingCards(): readonly LemmaCard[];
  /** Queries discarded audit records as an immutable snapshot. */
  getTrashDump(): readonly TrashItem[];
  /** Evaluates whether card ID resides in active surviving partition. */
  hasSurviving(id: string): boolean;
}

/**
 * Keystone junction node indicating spatial intersection degree and passing paths.
 */
export interface KeystoneJunction {
  /** 0-indexed Cartesian coordinate tuple [row, col] of the intersection hub. */
  readonly coordinate: CoordinateTuple;
  /** Nodal intersection degree D(r, c) = count of distinct intersecting lemma cards. */
  readonly degree: number;
  /** Unique identifiers for lemma cards intersecting at this coordinate. */
  readonly intersectingCardIds: readonly string[];
}

/**
 * Configuration options for keystone junction detection.
 */
export interface KeystoneOptions {
  /** Minimum intersection degree required to qualify as a keystone junction (default: 3). */
  readonly minDegree?: number;
}

/**
 * Matched pair of lemma cards related by 180° central point reflection.
 */
export interface InversionPair {
  /** The reference candidate lemma card in the pairing. */
  readonly primaryCard: LemmaCard;
  /** The centrally inverted partner card satisfying 180° point reflection. */
  readonly invertedCard: LemmaCard;
  /** True if both lemma cards have identical gematria valuation sums. */
  readonly isExactSumMatch: boolean;
  /** True if gematria difference is congruent to zero modulo configured modulus. */
  readonly isModuloMatch: boolean;
  /** Absolute difference between gematria values of the two paired cards. */
  readonly sumDelta: number;
}

/**
 * Configuration options for circuit inversion matching across matrix grids.
 */
export interface InversionMatcherOptions {
  /** Spatial dimensions of the host matrix grid as [rows, cols]. */
  readonly gridDimensions: readonly [rows: number, cols: number];
  /** Optional modulus for congruence verification (default: 22). */
  readonly modulus?: number;
}

/**
 * Single directed or undirected coordinate path within a working pattern template.
 */
export interface PatternTemplatePath {
  /** Deterministic identifier of the path originating from the surviving lemma card. */
  readonly id: string;
  /** Ordered sequence of 0-indexed Cartesian coordinates [row, col]. */
  readonly coordinates: readonly CoordinateTuple[];
  /** Expected cumulative gematria / isopsephy sum along the coordinate path. */
  readonly expectedGematria?: number;
}

/**
 * Reusable geometric circuit pattern template specification.
 */
export interface WorkingPatternTemplate {
  /** Unique deterministic identifier for the working pattern template. */
  readonly id: string;
  /** Spatial dimensions [rows, cols] of target cipher matrix grid. */
  readonly dimensions: readonly [rows: number, cols: number];
  /** Array of geometric coordinate paths surviving negative selection. */
  readonly paths: readonly PatternTemplatePath[];
  /** Detected keystone intersection hub coordinates. */
  readonly keystones: readonly CoordinateTuple[];
  /** Total count of surviving coordinate paths. */
  readonly totalPathCount: number;
}

/**
 * Comprehensive algebraic invariants verification report (Step 44).
 */
export interface AlgebraicInvariantsReport {
  /** Grand total sum of all matrix elements: sum_{i,j} M_{i,j}. */
  readonly grandTotal: number;
  /** Four corners sum: M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1}. */
  readonly fourCornersSum: number;
  /** Main diagonal trace: sum_{i} M_{i,i}. */
  readonly mainDiagonalTrace: number;
  /** Anti-diagonal trace: sum_{i} M_{i, N-1-i}. */
  readonly antiDiagonalTrace: number;
  /** Vector of individual row sums. */
  readonly rowSums: readonly number[];
  /** Vector of individual column sums. */
  readonly colSums: readonly number[];
  /** Concentric perimeter outer wall sum (12 cells in 4x4 matrix). */
  readonly outerWallSum: number;
  /** Concentric sanctuary inner throne sum (4 center cells in 4x4 matrix). */
  readonly innerThroneSum: number;
  /** Exact integer matrix determinant. */
  readonly determinant: number;
  /** Modular determinant reduced into [0, 21] in Ring Z/22Z. */
  readonly modularDeterminantZ22: number;
  /** True if grand total equals canonical constant 3916. */
  readonly isGrandTotalPreserved: boolean;
  /** True if four corners sum equals canonical constant 1690. */
  readonly isCornersCoupled: boolean;
  /** True if anti-diagonal trace equals canonical constant 92. */
  readonly isAntiDiagonalCoupled: boolean;
  /** True if tri-matrix pole symmetry (1690 and 92) is conserved across axes. */
  readonly isPoleRotatedCongruent: boolean;
}

/**
 * Number-theoretic harmonies and Fibonacci relationships report (Step 44).
 */
export interface NumberTheoreticHarmoniesReport {
  /** Evaluated grand total sum. */
  readonly grandTotal: number;
  /** 11th Fibonacci number: F_11 = 89. */
  readonly fibonacci11: number;
  /** Product: 44 * F_11 = 44 * 89 = 3916. */
  readonly factor44xF11: number;
  /** 88th Triangular number: T_88 = (88 * 89) / 2 = 3916. */
  readonly triangular88: number;
  /** 19th Fibonacci number: F_19 = 4181. */
  readonly fibonacci19: number;
  /** Canonical 10-node closed Eulerian circuit total gematria: 4144. */
  readonly eulerianCircuitGematria: number;
  /** Invariant prime difference: 4181 - 4144 = 37. */
  readonly primeDifference37: number;
  /** Prime factorization factors of the grand total. */
  readonly primeFactors: readonly number[];
  /** Euclidean residue of grand total in Ring Z/22Z. */
  readonly residueZ22: number;
}

/**
 * Polygonal geometric symmetry structure.
 */
export interface PolygonSymmetry {
  /** Symmetrical polygon category. */
  readonly type: "triangle" | "diamond" | "chevron" | "spiral" | "central-inversion";
  /** Descriptive textual summary of the detected symmetry. */
  readonly description: string;
  /** Confidence / balance valuation score for this symmetry in [0.0, 1.0]. */
  readonly symmetryScore: number;
  /** Constituent coordinates participating in the symmetry. */
  readonly coordinates: readonly CoordinateTuple[];
}

/**
 * Geometric polygon symmetries analysis report.
 */
export interface PolygonSymmetryReport {
  /** Array of detected polygonal symmetries. */
  readonly symmetries: readonly PolygonSymmetry[];
  /** Overall normalized symmetry balance score in [0.0, 1.0]. */
  readonly symmetryBalanceScore: number;
}

/**
 * Continuous closed Eulerian circuit graph validation result.
 */
export interface EulerianCircuitValidation {
  /** True if sequence forms a closed loop (origin equals terminal). */
  readonly isClosedLoop: boolean;
  /** Total count of nodes in the evaluated circuit. */
  readonly nodeCount: number;
  /** Cumulative gematria sum across all circuit nodes. */
  readonly totalGematria: number;
  /** Starting coordinate tuple [row, col]. */
  readonly origin: CoordinateTuple;
  /** Terminating coordinate tuple [row, col]. */
  readonly terminal: CoordinateTuple;
  /** True if all consecutive step handoffs satisfy Chebyshev distance <= 1. */
  readonly isChebyshevContinuous: boolean;
  /** Maximum Chebyshev step distance observed between consecutive nodes. */
  readonly maxStepDistance: number;
}

/**
 * Authenticity confidence tier for candidate matrix fingerprint.
 */
export type ConfidenceTier = "GOLD" | "SILVER" | "BRONZE" | "REJECTED";

/**
 * Composite cryptographic and geometric fingerprint of a deciphered matrix (Step 45).
 */
export interface CipherFingerprint {
  /** Deterministic unique identifier for the fingerprint. */
  readonly id: string;
  /** Unix epoch timestamp in milliseconds when fingerprint was computed. */
  readonly timestamp: number;
  /** SHA-256 digest of algebraic invariant components. */
  readonly algebraicSignature: string;
  /** SHA-256 digest of geometric symmetry components. */
  readonly geometricSignature: string;
  /** Grand total sum of the candidate matrix. */
  readonly grandTotal: number;
  /** Four corners sum of the candidate matrix. */
  readonly fourCornersSum: number;
  /** Anti-diagonal trace of the candidate matrix. */
  readonly antiDiagonalTrace: number;
  /** Maximum keystone nodal intersection degree observed. */
  readonly maxKeystoneDegree: number;
  /** True if a valid closed Eulerian circuit was validated. */
  readonly hasEulerianCircuit: boolean;
  /** Normalized symmetry balance score in [0.0, 1.0]. */
  readonly symmetryBalanceScore: number;
  /** Weighted composite authenticity score in [0.0, 1.0]. */
  readonly compositeScore: number;
  /** True if candidate matrix passes strict authenticity threshold (>= 0.85). */
  readonly isAuthentic: boolean;
  /** Classified confidence tier (GOLD >= 0.95, SILVER >= 0.85, BRONZE >= 0.70, REJECTED). */
  readonly confidenceTier: ConfidenceTier;
}

/**
 * Options for generating a cipher fingerprint.
 */
export interface FingerprintOptions {
  /** The 2D numeric matrix grid. */
  readonly matrix: readonly (readonly number[])[];
  /** Optional candidate lemma cards for keystone degree computation. */
  readonly cards?: readonly LemmaCard[];
  /** Optional pattern template paths for Eulerian circuit verification. */
  readonly paths?: readonly PatternTemplatePath[];
}

/**
 * Serializable JSON snapshot of the Pattern Discovery & Negative Sieve system.
 */
export interface PatternDiscoverySystemJSON {
  /** Count of surviving candidate cards in the negative sieve. */
  readonly sieveSurvivingCount: number;
  /** Count of discarded candidate cards in trash storage. */
  readonly sieveTrashCount: number;
  /** Core algebraic invariants verification report. */
  readonly algebraicInvariants: AlgebraicInvariantsReport;
  /** Number-theoretic harmonies report. */
  readonly numberHarmonies: NumberTheoreticHarmoniesReport;
  /** Unified cipher fingerprint and authenticity certificate. */
  readonly fingerprint: CipherFingerprint;
}

/**
 * DevEx inspection interface contract for Pattern Discovery & Negative Sieve.
 */
export interface PatternDiscoverySystemInspection {
  /** Returns human-readable diagnostic overview. */
  toString(): string;
  /** Returns pure JSON serializable snapshot. */
  toJSON(): PatternDiscoverySystemJSON;
  /** Returns tabular inspection string for CLI / logging. */
  toDebugTable(): string;
}

/**
 * Configuration options for instantiating the PatternDiscoverySystem.
 */
export interface CreatePatternDiscoverySystemParams {
  /** Numerical matrix grid (defaults to canonical 4x4 matrix if omitted). */
  readonly matrix?: readonly (readonly number[])[];
  /** Initial candidate lemma cards to load into the elimination sieve. */
  readonly cards?: readonly LemmaCard[];
  /** Geometric coordinate paths for pattern template and Eulerian analysis. */
  readonly paths?: readonly PatternTemplatePath[];
}
