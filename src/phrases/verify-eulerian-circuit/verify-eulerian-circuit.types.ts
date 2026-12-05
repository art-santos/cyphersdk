/**
 * Universal Linguistic Matrix Model (ULMM) - Master Eulerian Closed-Loop Circuit Types
 *
 * In the contiguous phrasal engine:
 * - The 10-node Eulerian circuit is a directed graph traversing 14 cell edges
 *   with origin and terminal coordinates strictly at (0, 3)נ.
 * - Total invariant gematria is 4144 = 16 * 7 * 37.
 * - Connection to the 19th Fibonacci number F_19:
 *     F_19 = 4181 = 113 * 37
 *     F_19 - 4144 = 37 (the fundamental Genesis 1:1 prime factor).
 * - Every transition between consecutive nodes satisfies Chebyshev distance <= 1
 *   (strictly contiguous: either EXACT handoff with distance 0, or ADJACENT handoff with distance 1).
 */

import type { MatrixCoordinate } from "../calculate-coordinate-distance/index.ts";

export type { MatrixCoordinate };

/**
 * Total invariant gematria of the 10-node closed Eulerian circuit:
 * 4144 = 16 * 7 * 37.
 */
export const EULERIAN_CIRCUIT_TOTAL_GEMATRIA = 4144;

/**
 * Total number of nodes in the canonical Eulerian circuit: 10.
 */
export const EULERIAN_CIRCUIT_NODE_COUNT = 10;

/**
 * 19th Fibonacci number: F_19 = 4181 = 113 * 37.
 */
export const FIBONACCI_19 = 4181;

/**
 * Fundamental difference between F_19 and the Eulerian invariant:
 * 4181 - 4144 = 37.
 */
export const FIBONACCI_DELTA_37 = 37;

/**
 * Single node in the 10-step Eulerian circuit.
 */
export interface EulerianCircuitNode {
  readonly step: number;
  readonly word: string;
  readonly hebrewText?: string;
  readonly transliteration?: string;
  readonly translation?: string;
  readonly gematria: number;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly startCoord?: MatrixCoordinate;
  readonly endCoord?: MatrixCoordinate;
  readonly geometryType?: string;
  readonly distanceToNext?: number;
}

/**
 * Directed transition between two consecutive nodes in the circuit.
 */
export interface EulerianTransition {
  readonly fromStep: number;
  readonly toStep: number;
  readonly distance: number;
  readonly fromCoord: MatrixCoordinate;
  readonly toCoord: MatrixCoordinate;
  readonly handoffType: "EXACT" | "ADJACENT";
}

/**
 * Complete verification result for the 10-node Eulerian circuit.
 */
export interface EulerianCircuitResult {
  readonly nodes: readonly EulerianCircuitNode[];
  readonly totalGematria: number;
  readonly isClosedLoop: boolean;
  readonly originCoord: MatrixCoordinate;
  readonly terminalCoord: MatrixCoordinate;
  readonly fullPhraseHebrew?: string;
  readonly fullPhraseEnglish?: string;
  readonly transitions?: readonly EulerianTransition[];
}

/**
 * Parameter object for verifyEulerianCircuit.
 */
export interface VerifyEulerianCircuitParams {
  readonly matrix?: readonly (readonly string[])[] | string[][];
}

/**
 * Type alias representing the result of verifyEulerianCircuit.
 */
export type VerifyEulerianCircuitResult = EulerianCircuitResult;
