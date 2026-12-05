/**
 * @file phrases.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for Phrases & Continuous Eulerian Circuit Graph Migration (TB-181).
 *
 * Models 2D Cartesian matrix coordinates, the 10-node closed Eulerian circuit graph,
 * 4 continuous unbroken Hamiltonian serpent ribbons, the canonical 46 chained phrases catalog,
 * dynamic contiguous word chaining, document formatting, and DevEx system inspection contracts.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * 2D planar matrix coordinate representing zero-indexed (row, col) in M_{R x C}.
 */
export interface MatrixCoordinate {
  readonly row: number;
  readonly col: number;
}

/**
 * Alternate coordinate representation { r, c } for backwards compatibility.
 */
export interface MatrixCoordinateAlt {
  readonly r: number;
  readonly c: number;
}

/**
 * Coordinate representation as a 2-element tuple [row, col].
 */
export type CoordinateTuple = readonly [number, number];

/**
 * Supported flexible coordinate input representations.
 */
export type MatrixCoordinateInput =
  | MatrixCoordinate
  | CoordinateTuple
  | MatrixCoordinateAlt;

/**
 * Parameter contract for calculateCoordinateDistance.
 */
export interface CalculateCoordinateDistanceParams {
  readonly c1: MatrixCoordinateInput;
  readonly c2: MatrixCoordinateInput;
}

/**
 * Handoff type between consecutive nodes in the Eulerian circuit or chained ribbons.
 * EXACT: distance 0 (identical physical cell).
 * ADJACENT: distance 1 (King-connected Chebyshev neighbor).
 */
export type EulerianHandoffType = "EXACT" | "ADJACENT";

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
 * Directed transition between two consecutive nodes in the Eulerian circuit.
 */
export interface EulerianTransition {
  readonly fromStep: number;
  readonly toStep: number;
  readonly distance: number;
  readonly fromCoord: MatrixCoordinate;
  readonly toCoord: MatrixCoordinate;
  readonly handoffType: EulerianHandoffType;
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
 * Constituent Hebrew word formed along a continuous Hamiltonian ribbon path.
 */
export interface HamiltonianConstituentWord {
  readonly word: string;
  readonly meaning?: string;
  readonly coordinates?: readonly MatrixCoordinate[];
}

/**
 * Single Hamiltonian sentence ribbon traversal across the matrix.
 */
export interface HamiltonianSentence {
  readonly id: "reverseRow" | "reverseCol" | "forwardCol" | "centralCore" | string;
  readonly name: string;
  readonly letters: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly hebrewSentence?: string;
  readonly translation?: string;
  readonly constituentWords?: readonly HamiltonianConstituentWord[];
}

/**
 * Complete collection of the 4 canonical Hamiltonian sentences.
 */
export interface HamiltonianSentencesResult {
  readonly reverseRow: HamiltonianSentence;
  readonly reverseCol: HamiltonianSentence;
  readonly forwardCol: HamiltonianSentence;
  readonly centralCore: HamiltonianSentence;
}

/**
 * Parameter object for generateHamiltonianSentences.
 */
export interface GenerateHamiltonianSentencesParams {
  readonly matrix?: readonly (readonly string[])[] | string[][];
}

/**
 * Single chained phrase pairing in the canonical catalog.
 */
export interface CanonicalCatalogPair {
  readonly word1: string;
  readonly word2: string;
  readonly phraseHebrew: string;
  readonly combinedPhrase: string;
  readonly gematria: number;
  readonly linkCoordinate: MatrixCoordinate;
  readonly linkDescription: string;
  readonly linkCoordinateDescription: string;
  readonly relationship: string;
  readonly syntacticRelationship: string;
}

/**
 * Type alias for CanonicalCatalogPair.
 */
export type CanonicalChainedPhrase = CanonicalCatalogPair;

/**
 * Parameter object for getCanonical46ChainedPhrases.
 */
export interface GetCanonical46ChainedPhrasesParams {
  readonly filterByWord?: string;
  readonly filterByCoordinate?: MatrixCoordinateInput;
}

/**
 * Directed handoff between two consecutive words in a contiguous chain.
 */
export interface ContiguousTransition {
  readonly fromWord: string;
  readonly toWord: string;
  readonly distance: number;
  readonly fromCoord: MatrixCoordinate;
  readonly toCoord: MatrixCoordinate;
}

/**
 * Contiguous multi-word chain sequence.
 */
export interface ContiguousChain {
  readonly words: readonly string[];
  readonly totalGematria: number;
  readonly path: readonly MatrixCoordinate[];
  readonly transitions: readonly ContiguousTransition[];
  readonly phraseHebrew?: string;
}

/**
 * Configuration options for searching contiguous chains.
 */
export interface ContiguousChainOptions {
  readonly minChainLength?: number;
  readonly maxChainLength?: number;
  readonly maxDistance?: number;
  readonly mustIntersect?: MatrixCoordinateInput;
  readonly allowedOrientations?: readonly string[];
}

/**
 * General interface for word path inputs (from ray tracing, keystone, or mock objects).
 */
export interface WordPathLike {
  readonly word: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly gematriaSum?: number;
  readonly gematria?: number;
  readonly orthographicWord?: string;
  readonly direction?: string;
  readonly algorithmType?: string;
}

/**
 * Parameter object for findContiguousChains.
 */
export interface FindContiguousChainsParams {
  readonly wordPaths: readonly WordPathLike[];
  readonly options?: ContiguousChainOptions;
}

/**
 * Parameter object for formatPhrasesDocument.
 */
export interface FormatPhrasesDocumentParams {
  readonly template?: string;
}

/**
 * Parameter object for exportPhrasesDocument.
 */
export interface ExportPhrasesDocumentParams {
  readonly targetPaths?: readonly string[];
  readonly content?: string;
}

/**
 * Result type for exportPhrasesDocument.
 */
export type ExportPhrasesDocumentResult = readonly string[];

/**
 * Structured JSON representation of the Phrases & Eulerian system.
 */
export interface PhrasesEulerianSystemJSON {
  readonly circuit: EulerianCircuitResult;
  readonly hamiltonian: HamiltonianSentencesResult;
  readonly canonical46Count: number;
  readonly canonical46GematriaSum: number;
  readonly residueZ22: number;
}

/**
 * DevEx inspection interface for the Phrases & Eulerian system.
 */
export interface PhrasesEulerianSystemInspection {
  toString(): string;
  toJSON(): PhrasesEulerianSystemJSON;
  toDebugTable(): string;
}

/**
 * Parameter object for createPhrasesEulerianSystem.
 */
export interface CreatePhrasesEulerianSystemParams {
  readonly matrix?: readonly (readonly string[])[] | string[][];
}
