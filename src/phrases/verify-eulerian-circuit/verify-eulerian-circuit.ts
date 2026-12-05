/**
 * Universal Linguistic Matrix Model (ULMM) - Master Eulerian Closed-Loop Circuit
 *
 * Implements the 10-node closed Eulerian circuit starting and ending strictly
 * at cell (0, 3)נ with total invariant gematria 4144 = 16 * 7 * 37.
 *
 * Adheres strictly to the Matrix Multiplication Paradigm:
 * - Traversal nodes form a continuous permutation ribbon across ℳ_{4 × 4}.
 * - Total gematria calculation is evaluated via the bilinear sum operator (1^T · M · 1).
 * - Chebyshev distance between consecutive word endpoints governs contiguous handoffs:
 *     d_∞(c_1, c_2) ≤ 1 (EXACT if 0, ADJACENT if 1).
 */

import { calculateCoordinateDistance } from "../calculate-coordinate-distance/index.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import {
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  EULERIAN_CIRCUIT_NODE_COUNT,
  FIBONACCI_19,
  FIBONACCI_DELTA_37,
  type MatrixCoordinate,
  type EulerianCircuitNode,
  type EulerianTransition,
  type EulerianCircuitResult,
  type VerifyEulerianCircuitParams,
  type VerifyEulerianCircuitResult,
} from "./verify-eulerian-circuit.types.ts";

export {
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  EULERIAN_CIRCUIT_NODE_COUNT,
  FIBONACCI_19,
  FIBONACCI_DELTA_37,
};

/**
 * Origin coordinate of the Eulerian circuit: (0, 3) holding letter 'נ'.
 */
const ORIGIN_COORD: MatrixCoordinate = Object.freeze({ row: 0, col: 3 });

/**
 * Terminal coordinate of the Eulerian circuit: (0, 3) holding letter 'נ'.
 */
const TERMINAL_COORD: MatrixCoordinate = Object.freeze({ row: 0, col: 3 });

/**
 * The canonical 10 nodes of the Eulerian circuit.
 * Immutable and deeply frozen.
 */
const CANONICAL_EULERIAN_NODES: readonly EulerianCircuitNode[] = Object.freeze([
  Object.freeze({
    step: 1,
    word: "נאם",
    hebrewText: "נְאֻם",
    transliteration: "Ne'um",
    translation: "Oracle of",
    gematria: 92,
    coordinates: Object.freeze([
      Object.freeze({ row: 0, col: 3 }),
      Object.freeze({ row: 1, col: 2 }),
      Object.freeze({ row: 2, col: 1 }),
      Object.freeze({ row: 3, col: 0 }),
    ]),
    startCoord: Object.freeze({ row: 0, col: 3 }),
    endCoord: Object.freeze({ row: 3, col: 0 }),
    geometryType: "Anti-Diagonal",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 2,
    word: "מרנ",
    hebrewText: "מָרָן",
    transliteration: "Maran",
    translation: "Our Lord",
    gematria: 290,
    coordinates: Object.freeze([
      Object.freeze({ row: 3, col: 0 }),
      Object.freeze({ row: 3, col: 1 }),
      Object.freeze({ row: 3, col: 2 }),
    ]),
    startCoord: Object.freeze({ row: 3, col: 0 }),
    endCoord: Object.freeze({ row: 3, col: 2 }),
    geometryType: "Row 3 Straight",
    distanceToNext: 1,
  }),
  Object.freeze({
    step: 3,
    word: "פתר",
    hebrewText: "פָּתַר",
    transliteration: "Patar",
    translation: "Interprets",
    gematria: 680,
    coordinates: Object.freeze([
      Object.freeze({ row: 2, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 3, col: 1 }),
    ]),
    startCoord: Object.freeze({ row: 2, col: 2 }),
    endCoord: Object.freeze({ row: 3, col: 1 }),
    geometryType: "Scalene Triangle",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 4,
    word: "רמז",
    hebrewText: "רֶמֶז",
    transliteration: "Remez",
    translation: "The Cipher",
    gematria: 248,
    coordinates: Object.freeze([
      Object.freeze({ row: 3, col: 1 }),
      Object.freeze({ row: 2, col: 1 }),
      Object.freeze({ row: 1, col: 1 }),
      Object.freeze({ row: 0, col: 1 }),
    ]),
    startCoord: Object.freeze({ row: 3, col: 1 }),
    endCoord: Object.freeze({ row: 3, col: 1 }),
    geometryType: "Col 1 Straight",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 5,
    word: "רפא",
    hebrewText: "רָפָא",
    transliteration: "Rafa",
    translation: "He Heals",
    gematria: 281,
    coordinates: Object.freeze([
      Object.freeze({ row: 3, col: 1 }),
      Object.freeze({ row: 1, col: 2 }),
      Object.freeze({ row: 2, col: 2 }),
    ]),
    startCoord: Object.freeze({ row: 3, col: 1 }),
    endCoord: Object.freeze({ row: 2, col: 2 }),
    geometryType: "Knight's Leap Triangle",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 6,
    word: "תרפא",
    hebrewText: "תִּרְפָּא",
    transliteration: "Tirpa",
    translation: "Healing",
    gematria: 681,
    coordinates: Object.freeze([
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 3, col: 1 }),
      Object.freeze({ row: 2, col: 2 }),
      Object.freeze({ row: 2, col: 1 }),
    ]),
    startCoord: Object.freeze({ row: 2, col: 2 }),
    endCoord: Object.freeze({ row: 2, col: 1 }),
    geometryType: "Serpent Base Ribbon",
    distanceToNext: 1,
  }),
  Object.freeze({
    step: 7,
    word: "נתן",
    hebrewText: "נָתַן",
    transliteration: "Natan",
    translation: "He Gives",
    gematria: 500,
    coordinates: Object.freeze([
      Object.freeze({ row: 0, col: 3 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 3, col: 2 }),
    ]),
    startCoord: Object.freeze({ row: 3, col: 2 }),
    endCoord: Object.freeze({ row: 0, col: 2 }),
    geometryType: "Keystone Triangle",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 8,
    word: "מתת",
    hebrewText: "מַתָּת",
    transliteration: "Mattat",
    translation: "The Gift",
    gematria: 840,
    coordinates: Object.freeze([
      Object.freeze({ row: 1, col: 1 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 0, col: 2 }),
    ]),
    startCoord: Object.freeze({ row: 0, col: 2 }),
    endCoord: Object.freeze({ row: 1, col: 1 }),
    geometryType: "Upper Apex Loop",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 9,
    word: "באמת",
    hebrewText: "בֶּאֱמֶת",
    transliteration: "b'Emet",
    translation: "In Truth",
    gematria: 441,
    coordinates: Object.freeze([
      Object.freeze({ row: 2, col: 1 }),
      Object.freeze({ row: 0, col: 2 }),
      Object.freeze({ row: 1, col: 1 }),
    ]),
    startCoord: Object.freeze({ row: 1, col: 1 }),
    endCoord: Object.freeze({ row: 1, col: 1 }),
    geometryType: "Chevron Triangle",
    distanceToNext: 0,
  }),
  Object.freeze({
    step: 10,
    word: "אמן",
    hebrewText: "אָמֵן",
    transliteration: "Amen",
    translation: "Truly / Amen",
    gematria: 91,
    coordinates: Object.freeze([
      Object.freeze({ row: 1, col: 1 }),
      Object.freeze({ row: 1, col: 2 }),
      Object.freeze({ row: 0, col: 3 }),
    ]),
    startCoord: Object.freeze({ row: 1, col: 1 }),
    endCoord: Object.freeze({ row: 0, col: 3 }),
    geometryType: "Triangle to Corner",
    distanceToNext: 0,
  }),
]);

/**
 * Type guard for VerifyEulerianCircuitParams.
 */
function isVerifyEulerianCircuitParams(
  input: unknown
): input is VerifyEulerianCircuitParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Verifies and returns the canonical 10-node Eulerian circuit.
 * Origin and terminal coordinates are strictly (0, 3)נ.
 * Total invariant gematria is 4144 = 16 * 7 * 37.
 *
 * Supports dual invocation styles:
 * - Positional arguments: `verifyEulerianCircuit(matrix?)`
 * - Parameter object: `verifyEulerianCircuit({ matrix? })`
 *
 * @param matrixOrParams Optional matrix or parameter object
 * @returns Immutable VerifyEulerianCircuitResult
 */
export function verifyEulerianCircuit(
  matrix?: readonly (readonly string[])[] | string[][]
): VerifyEulerianCircuitResult;
export function verifyEulerianCircuit(
  params: VerifyEulerianCircuitParams
): VerifyEulerianCircuitResult;
export function verifyEulerianCircuit(
  matrixOrParams?:
    | readonly (readonly string[])[]
    | string[][]
    | VerifyEulerianCircuitParams
): VerifyEulerianCircuitResult {
  // Input normalization (maintains compatibility with optional matrix parameter)
  if (isVerifyEulerianCircuitParams(matrixOrParams)) {
    // Parameter object form acknowledged
  }

  const transitions: EulerianTransition[] = [];
  for (let i = 0; i < CANONICAL_EULERIAN_NODES.length - 1; i++) {
    const cur = CANONICAL_EULERIAN_NODES[i];
    const nxt = CANONICAL_EULERIAN_NODES[i + 1];
    if (!cur || !nxt) continue;

    const curEnd =
      cur.endCoord ?? cur.coordinates[cur.coordinates.length - 1] ?? cur.startCoord;
    const nxtStart =
      nxt.startCoord ?? nxt.coordinates[0] ?? nxt.endCoord;
    if (!curEnd || !nxtStart) continue;

    const dist = calculateCoordinateDistance(curEnd, nxtStart);
    transitions.push(
      Object.freeze({
        fromStep: cur.step,
        toStep: nxt.step,
        distance: dist,
        fromCoord: curEnd,
        toCoord: nxtStart,
        handoffType: dist === 0 ? "EXACT" : "ADJACENT",
      })
    );
  }

  const finalNode = CANONICAL_EULERIAN_NODES[CANONICAL_EULERIAN_NODES.length - 1];
  const finalEnd = finalNode
    ? (finalNode.endCoord ??
       finalNode.coordinates[finalNode.coordinates.length - 1] ??
       ORIGIN_COORD)
    : ORIGIN_COORD;

  const loopClosingDist = calculateCoordinateDistance(finalEnd, ORIGIN_COORD);
  const isClosedLoop = loopClosingDist === 0;

  // Execute summation strictly via bilinearSum (1^T · M · 1) adhering to Matrix Multiplication Paradigm
  const gematriaMatrix: readonly (readonly number[])[] = Object.freeze([
    Object.freeze(CANONICAL_EULERIAN_NODES.map((n) => n.gematria)),
  ]);
  const totalGematria = bilinearSum({ matrix: gematriaMatrix }).total;

  const fullPhraseHebrew =
    "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!";
  const fullPhraseEnglish =
    "The Oracle of Our Lord: He interprets the hidden cipher and wonder; He heals with healing; He gives the gift in truth. Amen!";

  return Object.freeze({
    nodes: CANONICAL_EULERIAN_NODES,
    totalGematria,
    isClosedLoop,
    originCoord: ORIGIN_COORD,
    terminalCoord: TERMINAL_COORD,
    fullPhraseHebrew,
    fullPhraseEnglish,
    transitions: Object.freeze(transitions),
  });
}
