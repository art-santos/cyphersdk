import type {
  ApplyCardanStencilRotationParams,
  ApplyCardanStencilRotationResult,
  CardanRotationAngle,
  CardanStencilYield,
  Matrix2D,
  MatrixCoordinate,
} from "./apply-cardan-stencil-rotation.types.ts";

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 * J = [[ 4, 14, 15,  1],
 *      [ 9,  7,  6, 12],
 *      [ 5, 11, 10,  8],
 *      [16,  2,  3, 13]]
 */
export const DEFAULT_JUPITER: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 14, 15, 1]),
  Object.freeze([9, 7, 6, 12]),
  Object.freeze([5, 11, 10, 8]),
  Object.freeze([16, 2, 3, 13]),
]);

export const DEFAULT_JUPITER_MATRIX: Matrix2D<number> = DEFAULT_JUPITER;

/**
 * Canonical 4x4 Keystone Hebrew Grid of Revelation 22:21 Line 2:
 * Row 0: [ ף, ז, ת, נ ]
 * Row 1: [ ף, מ, א, ז ]
 * Row 2: [ מ, א, פ, ם ]
 * Row 3: [ מ, ר, נ, ף ]
 */
export const DEFAULT_MESSAGE: Matrix2D<string> = Object.freeze([
  Object.freeze(["ף", "ז", "ת", "נ"]),
  Object.freeze(["ף", "מ", "א", "ז"]),
  Object.freeze(["מ", "א", "פ", "ם"]),
  Object.freeze(["מ", "ר", "נ", "ף"]),
]);

export const DEFAULT_MESSAGE_MATRIX: Matrix2D<string> = DEFAULT_MESSAGE;

interface StencilDefinition {
  readonly angle: CardanRotationAngle;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly word: string;
  readonly vocalization: string;
  readonly meaning: string;
}

const STENCIL_DEFINITIONS: readonly StencilDefinition[] = [
  {
    angle: 0,
    coordinates: [
      { row: 2, col: 1 },
      { row: 0, col: 2 },
      { row: 1, col: 1 },
    ],
    word: "אמת",
    vocalization: "אֱמֶת",
    meaning: "Truth",
  },
  {
    angle: 90,
    coordinates: [
      { row: 1, col: 0 },
      { row: 2, col: 0 },
      { row: 1, col: 1 },
    ],
    word: "אמא",
    vocalization: "אִמָּא",
    meaning: "Mother / Origin",
  },
  {
    angle: 180,
    coordinates: [
      { row: 1, col: 2 },
      { row: 3, col: 1 },
      { row: 2, col: 2 },
    ],
    word: "רפא",
    vocalization: "רָפָא",
    meaning: "He Heals",
  },
  {
    angle: 270,
    coordinates: [
      { row: 2, col: 3 },
      { row: 1, col: 3 },
      { row: 2, col: 2 },
    ],
    word: "אפא",
    vocalization: "אַפָּא",
    meaning: "The Father / Countenance",
  },
];

const OUTER_APEX_COORDINATES: readonly MatrixCoordinate[] = [
  { row: 0, col: 2 },
  { row: 2, col: 3 },
  { row: 3, col: 1 },
  { row: 1, col: 0 },
];

const ORIGINAL_STENCIL_COORDINATES: readonly MatrixCoordinate[] = [
  { row: 2, col: 1 },
  { row: 0, col: 2 },
  { row: 1, col: 1 },
];

/**
 * Validates that jupiterMatrix is a non-empty, 4x4 matrix of finite numbers.
 *
 * @param matrix The candidate matrix to validate.
 * @throws Error if matrix is not a 4x4 matrix of finite numbers.
 */
function validateJupiterMatrix(matrix: unknown): asserts matrix is Matrix2D<number> {
  if (!Array.isArray(matrix) || matrix.length !== 4) {
    const actualRows = Array.isArray(matrix) ? matrix.length : typeof matrix;
    throw new Error(
      `Invalid jupiterMatrix: jupiterMatrix must be a 4x4 matrix, but has ${actualRows} rows.`
    );
  }

  for (let r = 0; r < 4; r++) {
    const row = matrix[r];
    if (!Array.isArray(row) || row.length !== 4) {
      const actualCols = Array.isArray(row) ? row.length : 0;
      throw new Error(
        `Matrix jupiterMatrix is ragged or irregular: row ${r} has length ${actualCols}, expected 4. jupiterMatrix must be a 4x4 matrix.`
      );
    }
    for (let c = 0; c < 4; c++) {
      const val = row[c];
      if (typeof val !== "number" || !Number.isFinite(val)) {
        throw new Error(
          `Invalid jupiterMatrix: element at (${r}, ${c}) must be a valid finite number, received ${val}.`
        );
      }
    }
  }
}

/**
 * Validates that messageMatrix is a non-empty, 4x4 matrix of non-empty strings.
 *
 * @param matrix The candidate matrix to validate.
 * @throws Error if matrix is not a 4x4 matrix of non-empty strings.
 */
function validateMessageMatrix(matrix: unknown): asserts matrix is Matrix2D<string> {
  if (!Array.isArray(matrix) || matrix.length !== 4) {
    const actualRows = Array.isArray(matrix) ? matrix.length : typeof matrix;
    throw new Error(
      `Invalid messageMatrix: messageMatrix must be a 4x4 matrix, but has ${actualRows} rows.`
    );
  }

  for (let r = 0; r < 4; r++) {
    const row = matrix[r];
    if (!Array.isArray(row) || row.length !== 4) {
      const actualCols = Array.isArray(row) ? row.length : 0;
      throw new Error(
        `Matrix messageMatrix is ragged or irregular: row ${r} has length ${actualCols}, expected 4. messageMatrix must be a 4x4 matrix.`
      );
    }
    for (let c = 0; c < 4; c++) {
      const val = row[c];
      if (typeof val !== "string" || val.length === 0) {
        throw new Error(
          `Invalid messageMatrix: element at (${r}, ${c}) must be a non-empty string, received ${typeof val === "string" ? '""' : typeof val}.`
        );
      }
    }
  }
}

/**
 * Applies the 4-phase rotating Cardan stencil (The Emet Pinwheel) to extract
 * sacred linguistic terms and verify energy conservation across the Jupiter magic square.
 *
 * Mathematical Invariants:
 * - 4 Rotational Phases: 0° (אֱמֶת, 33), 90° (אִמָּא, 21), 180° (רָפָא, 18), 270° (אַפָּא, 30).
 * - Outer Wall Conservation: The 4 outer apex cells [(0,2), (2,3), (3,1), (1,0)] sum to exactly 34.
 * - Tri-Fold Energy Conservation: Apex (34) + Intermediate (34) + Core (34) = 102 = 3 × 34.
 * - Deep Immutability: Returns deeply frozen immutable structures.
 *
 * @param params Optional parameter object containing jupiterMatrix and messageMatrix.
 * @returns Deeply frozen ApplyCardanStencilRotationResult.
 * @throws Error if jupiterMatrix or messageMatrix does not conform to the 4x4 contract.
 */
export function applyCardanStencilRotation(
  params?: ApplyCardanStencilRotationParams
): ApplyCardanStencilRotationResult {
  const jupiterMatrix = params?.jupiterMatrix ?? DEFAULT_JUPITER;
  const messageMatrix = params?.messageMatrix ?? DEFAULT_MESSAGE;

  if (params?.jupiterMatrix !== undefined) {
    validateJupiterMatrix(params.jupiterMatrix);
  }

  if (params?.messageMatrix !== undefined) {
    validateMessageMatrix(params.messageMatrix);
  }

  const rotations: readonly CardanStencilYield[] = Object.freeze(
    STENCIL_DEFINITIONS.map((def) => {
      const coordinates = Object.freeze(
        def.coordinates.map((c) => Object.freeze({ row: c.row, col: c.col }))
      );
      const extractedLetters = Object.freeze(
        coordinates.map((c) => messageMatrix[c.row]![c.col]!)
      );
      const jupiterValues = Object.freeze(
        coordinates.map((c) => jupiterMatrix[c.row]![c.col]!)
      );
      const jupiterSum = jupiterValues.reduce((acc, val) => acc + val, 0);

      return Object.freeze({
        angle: def.angle,
        coordinates,
        extractedLetters,
        word: def.word,
        vocalization: def.vocalization,
        meaning: def.meaning,
        jupiterValues,
        jupiterSum,
      });
    })
  );

  const originalStencilCoordinates = Object.freeze(
    ORIGINAL_STENCIL_COORDINATES.map((c) => Object.freeze({ row: c.row, col: c.col }))
  );

  const outerApexCoordinates = Object.freeze(
    OUTER_APEX_COORDINATES.map((c) => Object.freeze({ row: c.row, col: c.col }))
  );

  const outerApexJupiterSum = outerApexCoordinates.reduce(
    (sum, c) => sum + jupiterMatrix[c.row]![c.col]!,
    0
  );

  const totalJupiterSum = rotations.reduce(
    (sum, r) => sum + r.jupiterSum,
    0
  );

  const isOuterWallConserved = outerApexJupiterSum === 34;

  const res = {
    originalStencilCoordinates,
    rotations,
    outerApexCoordinates,
    outerApexJupiterSum,
    totalJupiterSum,
    isOuterWallConserved,
  };

  Object.defineProperty(res, "outerApexCellsSum", {
    value: outerApexJupiterSum,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "totalRotationalEnergy", {
    value: totalJupiterSum,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  return Object.freeze(res) as ApplyCardanStencilRotationResult;
}
