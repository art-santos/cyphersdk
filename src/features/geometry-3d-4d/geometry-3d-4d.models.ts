/**
 * @file geometry-3d-4d.models.ts
 * @description Axiomatic type definitions for 3D Cube and 4D Tesseract geometry.
 *
 * Models 3-tensors, 4D hypercubes, temple facet partitions, and keystone hyper-crosses.
 * Zero runtime code. Zero external dependencies.
 */

/**
 * 3D integer coordinate $(z, y, x)$ within a $3 \times 3 \times 3$ cube tensor.
 */
export interface Cube3DCoordinate {
  /** Depth slice index $z \in \{0, 1, 2\}$. */
  readonly z: number;
  /** Vertical row index $y \in \{0, 1, 2\}$. */
  readonly y: number;
  /** Horizontal column index $x \in \{0, 1, 2\}$. */
  readonly x: number;
}

/**
 * Planar bilinear layer sums and cumulative total for a $3 \times 3 \times 3$ cube.
 */
export interface Cube3DLayerSums {
  /** Bilinear sum of Layer 0 ($z=0$): $1^T \cdot M_0 \cdot 1$. */
  readonly layer0: number;
  /** Bilinear sum of Layer 1 ($z=1$): $1^T \cdot M_1 \cdot 1$. */
  readonly layer1: number;
  /** Bilinear sum of Layer 2 ($z=2$): $1^T \cdot M_2 \cdot 1$. */
  readonly layer2: number;
  /** Grand total summation of all 27 elements: $L_0 + L_1 + L_2$. */
  readonly grandTotal: number;
}

/**
 * Descriptive metadata for a directed space diagonal traversing the centroid $(1, 1, 1)$.
 */
export interface SpaceDiagonalInfo {
  readonly id: string;
  readonly name: string;
  readonly sum: number;
  readonly chars: readonly string[];
  readonly characters: readonly string[];
  readonly path: string;
  readonly word: string;
  readonly length: number;
  readonly coordinates: readonly Cube3DCoordinate[];
  readonly values: readonly number[];
  readonly numericalSequence: string;
  readonly direction: "FORWARD" | "REVERSE";
  readonly axis: number;
}

/**
 * Complete set of space diagonals for a 3D cube.
 */
export type SpaceDiagonalsResult = readonly SpaceDiagonalInfo[];

/**
 * 4D Cartesian vector coordinate $(w, z, y, x) \in \mathbb{R}^4$.
 */
export type Vector4D = readonly [number, number, number, number];

/**
 * Individual vertex of a 4D hypercube $Q_4$.
 */
export interface TesseractVertex4D {
  /** 0-indexed vertex identifier $\in [0, 15]$. */
  readonly index?: number;
  /** 4D coordinate tuple. */
  readonly coords: Vector4D;
  /** Ancient letter symbol assigned to this vertex. */
  readonly char: string;
  /** Numerical gematria value of the character. */
  readonly value: number;
  /** 4-bit binary coordinate representation (e.g. "0010"). */
  readonly binaryCoords?: string;
}

/**
 * 3-Cell Cubic Hyper-Facet of the 4D Tesseract ($x_i = \pm 1$).
 */
export interface TempleHyperFacet {
  /** Dimension axis label ("X", "Y", "Z", "W"). */
  readonly axis: string;
  /** Normal orientation sign ($+1$ or $-1$). */
  readonly sign: number;
  /** The 8 vertex indices belonging to this boundary hypercube. */
  readonly vertexIndices: readonly number[];
  /** Optional descriptive label. */
  readonly label?: string;
}

/**
 * Inner Sanctuary (Throne Room) partition in the 4D Tesseract.
 */
export interface TempleSanctuaryPartition {
  /** The 4 vertex indices $\{5, 6, 9, 10\}$. */
  readonly indices: readonly number[];
  /** Character glyphs of the Inner Sanctuary. */
  readonly chars: readonly string[];
  /** Raw gematria sum before Keter transfer ($122$). */
  readonly rawSum: number;
  /** Applied Keter transfer constant ($620$). */
  readonly keterTransfer: number;
  /** Consecrated gematria sum: $122 + 620 = 742$. */
  readonly consecratedSum: number;
  /** Center of mass centroid vector: $(0, 0, 0, 0)$. */
  readonly centroid: Vector4D;
}

/**
 * Outer Wall partition in the 4D Tesseract.
 */
export interface TempleOuterWallPartition {
  /** The 12 vertex indices of the Outer Wall. */
  readonly indices: readonly number[];
  /** Character glyphs of the Outer Wall. */
  readonly chars: readonly string[];
  /** Raw gematria sum before Keter transfer ($3794$). */
  readonly rawSum: number;
  /** Consecrated gematria sum: $3794 - 620 = 3174$. */
  readonly consecratedSum: number;
  /** Center of mass centroid vector: $(0, 0, 0, 0)$. */
  readonly centroid: Vector4D;
}

/**
 * Full Temple Facet Partition Result of the 4D Tesseract.
 */
export interface TempleFacetPartition {
  /** Inner Sanctuary partition metrics. */
  readonly innerSanctuary: TempleSanctuaryPartition;
  /** Outer Wall partition metrics. */
  readonly outerWall: TempleOuterWallPartition;
  /** Conserved grand total sum: $742 + 3174 = 3916$. */
  readonly grandTotalSum: number;
  /** Verification boolean asserting $\Sigma = 3916$. */
  readonly isConserved: boolean;
  /** Optional boundary hyper-facets. */
  readonly hyperFacets?: readonly TempleHyperFacet[];
}

/**
 * Result of the Keystone 4D Hyper-Cross calculation centered at Tav (index 2).
 */
export interface KeystoneHyperCrossResult {
  /** Canonical vertex index of Keystone Tav ($2$). */
  readonly keystoneIndex: number;
  /** 4D binary coordinates of Keystone Tav: $(0, 0, 1, 0)$. */
  readonly keystoneCoords: readonly [number, number, number, number];
  /** Keystone character glyph ('ת'). */
  readonly keystoneChar: string;
  /** Numerical gematria value of Keystone Tav ($400$). */
  readonly keystoneValue: number;
  /** Degree in 4D hypercube graph ($4$). */
  readonly degree: number;
  /** Indices of the 4 orthogonal neighbors: $[3, 0, 6, 10]$. */
  readonly neighborIndices: readonly number[];
  /** Character glyphs of the 4 neighbors: ['נ', 'ף', 'א', 'פ']. */
  readonly neighborChars: readonly string[];
  /** Gematria values of the 4 neighbors: $[50, 800, 1, 80]$. */
  readonly neighborValues: readonly number[];
  /** Sum of the 4 orthogonal neighbors: $50 + 800 + 1 + 80 = 931$. */
  readonly neighborSum: number;
  /** Total hyper-cross sum: $400 + 931 = 1331 = 11^3$. */
  readonly totalHyperCrossSum: number;
  /** Total sum alias. */
  readonly totalSum: number;
  /** True if total sum equals $11^3 = 1331$. */
  readonly isCubeOfEleven: boolean;
  /** True if hyper-cross satisfies Cube of Eleven invariant. */
  readonly isHyperCrossCube: boolean;
}
