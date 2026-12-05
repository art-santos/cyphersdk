/**
 * @file phrases.schema.ts
 * @description Boundary validation schemas for Phrases & Continuous Eulerian Circuit Graph Migration (TB-181).
 *
 * Implements strict Effect Schemas defining data entering and exiting the boundary layer:
 * - 2D Matrix coordinates, tuples, and alternate representations
 * - 10-node closed Eulerian circuit graph nodes and transitions
 * - Continuous unbroken Hamiltonian serpent ribbon sentences
 * - Canonical 46 chained phrases catalog pairings
 * - Dynamic contiguous multi-word chaining models and options
 * - Zero business logic. Zero type-checking suppressions.
 */

import { Schema } from "effect";

/**
 * Effect Schema for a 2D matrix coordinate (row, col).
 */
export const MatrixCoordinateSchema = Schema.Struct({
  row: Schema.Number,
  col: Schema.Number,
});

export type MatrixCoordinateDecoded = Schema.Schema.Type<typeof MatrixCoordinateSchema>;

/**
 * Effect Schema for alternate coordinate { r, c }.
 */
export const MatrixCoordinateAltSchema = Schema.Struct({
  r: Schema.Number,
  c: Schema.Number,
});

export type MatrixCoordinateAltDecoded = Schema.Schema.Type<typeof MatrixCoordinateAltSchema>;

/**
 * Effect Schema for coordinate tuple [row, col].
 */
export const CoordinateTupleSchema = Schema.Tuple(Schema.Number, Schema.Number);

export type CoordinateTupleDecoded = Schema.Schema.Type<typeof CoordinateTupleSchema>;

/**
 * Effect Schema for flexible coordinate representation.
 */
export const MatrixCoordinateInputSchema = Schema.Union(
  MatrixCoordinateSchema,
  CoordinateTupleSchema,
  MatrixCoordinateAltSchema
);

export type MatrixCoordinateInputDecoded = Schema.Schema.Type<typeof MatrixCoordinateInputSchema>;

/**
 * Effect Schema for Eulerian handoff type: EXACT or ADJACENT.
 */
export const EulerianHandoffTypeSchema = Schema.Literal("EXACT", "ADJACENT");

export type EulerianHandoffTypeDecoded = Schema.Schema.Type<typeof EulerianHandoffTypeSchema>;

/**
 * Effect Schema for a single node in the 10-step Eulerian circuit.
 */
export const EulerianCircuitNodeSchema = Schema.Struct({
  step: Schema.Number,
  word: Schema.String,
  hebrewText: Schema.optional(Schema.String),
  transliteration: Schema.optional(Schema.String),
  translation: Schema.optional(Schema.String),
  gematria: Schema.Number,
  coordinates: Schema.Array(MatrixCoordinateSchema),
  startCoord: Schema.optional(MatrixCoordinateSchema),
  endCoord: Schema.optional(MatrixCoordinateSchema),
  geometryType: Schema.optional(Schema.String),
  distanceToNext: Schema.optional(Schema.Number),
});

export type EulerianCircuitNodeDecoded = Schema.Schema.Type<typeof EulerianCircuitNodeSchema>;

/**
 * Effect Schema for a directed transition between consecutive circuit nodes.
 */
export const EulerianTransitionSchema = Schema.Struct({
  fromStep: Schema.Number,
  toStep: Schema.Number,
  distance: Schema.Number,
  fromCoord: MatrixCoordinateSchema,
  toCoord: MatrixCoordinateSchema,
  handoffType: EulerianHandoffTypeSchema,
});

export type EulerianTransitionDecoded = Schema.Schema.Type<typeof EulerianTransitionSchema>;

/**
 * Effect Schema for the complete Eulerian circuit verification result.
 */
export const EulerianCircuitResultSchema = Schema.Struct({
  nodes: Schema.Array(EulerianCircuitNodeSchema),
  totalGematria: Schema.Number,
  isClosedLoop: Schema.Boolean,
  originCoord: MatrixCoordinateSchema,
  terminalCoord: MatrixCoordinateSchema,
  fullPhraseHebrew: Schema.optional(Schema.String),
  fullPhraseEnglish: Schema.optional(Schema.String),
  transitions: Schema.optional(Schema.Array(EulerianTransitionSchema)),
});

export type EulerianCircuitResultDecoded = Schema.Schema.Type<typeof EulerianCircuitResultSchema>;

/**
 * Effect Schema for a constituent word in a Hamiltonian sentence.
 */
export const HamiltonianConstituentWordSchema = Schema.Struct({
  word: Schema.String,
  meaning: Schema.optional(Schema.String),
  coordinates: Schema.optional(Schema.Array(MatrixCoordinateSchema)),
});

export type HamiltonianConstituentWordDecoded = Schema.Schema.Type<typeof HamiltonianConstituentWordSchema>;

/**
 * Effect Schema for a continuous Hamiltonian sentence ribbon.
 */
export const HamiltonianSentenceSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  letters: Schema.String,
  coordinates: Schema.Array(MatrixCoordinateSchema),
  hebrewSentence: Schema.optional(Schema.String),
  translation: Schema.optional(Schema.String),
  constituentWords: Schema.optional(Schema.Array(HamiltonianConstituentWordSchema)),
});

export type HamiltonianSentenceDecoded = Schema.Schema.Type<typeof HamiltonianSentenceSchema>;

/**
 * Effect Schema for the collection of 4 Hamiltonian sentences.
 */
export const HamiltonianSentencesResultSchema = Schema.Struct({
  reverseRow: HamiltonianSentenceSchema,
  reverseCol: HamiltonianSentenceSchema,
  forwardCol: HamiltonianSentenceSchema,
  centralCore: HamiltonianSentenceSchema,
});

export type HamiltonianSentencesResultDecoded = Schema.Schema.Type<typeof HamiltonianSentencesResultSchema>;

/**
 * Effect Schema for a single chained phrase pairing in the canonical catalog.
 */
export const CanonicalCatalogPairSchema = Schema.Struct({
  word1: Schema.String,
  word2: Schema.String,
  phraseHebrew: Schema.String,
  combinedPhrase: Schema.String,
  gematria: Schema.Number,
  linkCoordinate: MatrixCoordinateSchema,
  linkDescription: Schema.String,
  linkCoordinateDescription: Schema.String,
  relationship: Schema.String,
  syntacticRelationship: Schema.String,
});

export type CanonicalCatalogPairDecoded = Schema.Schema.Type<typeof CanonicalCatalogPairSchema>;

/**
 * Effect Schema for filtering canonical 46 chained phrases.
 */
export const GetCanonical46ChainedPhrasesParamsSchema = Schema.Struct({
  filterByWord: Schema.optional(Schema.String),
  filterByCoordinate: Schema.optional(MatrixCoordinateInputSchema),
});

export type GetCanonical46ChainedPhrasesParamsDecoded = Schema.Schema.Type<typeof GetCanonical46ChainedPhrasesParamsSchema>;

/**
 * Effect Schema for directed transitions in contiguous chains.
 */
export const ContiguousTransitionSchema = Schema.Struct({
  fromWord: Schema.String,
  toWord: Schema.String,
  distance: Schema.Number,
  fromCoord: MatrixCoordinateSchema,
  toCoord: MatrixCoordinateSchema,
});

export type ContiguousTransitionDecoded = Schema.Schema.Type<typeof ContiguousTransitionSchema>;

/**
 * Effect Schema for a contiguous multi-word chain sequence.
 */
export const ContiguousChainSchema = Schema.Struct({
  words: Schema.Array(Schema.String),
  totalGematria: Schema.Number,
  path: Schema.Array(MatrixCoordinateSchema),
  transitions: Schema.Array(ContiguousTransitionSchema),
  phraseHebrew: Schema.optional(Schema.String),
});

export type ContiguousChainDecoded = Schema.Schema.Type<typeof ContiguousChainSchema>;

/**
 * Effect Schema for search options in finding contiguous chains.
 */
export const ContiguousChainOptionsSchema = Schema.Struct({
  minChainLength: Schema.optional(Schema.Number),
  maxChainLength: Schema.optional(Schema.Number),
  maxDistance: Schema.optional(Schema.Number),
  mustIntersect: Schema.optional(MatrixCoordinateInputSchema),
  allowedOrientations: Schema.optional(Schema.Array(Schema.String)),
});

export type ContiguousChainOptionsDecoded = Schema.Schema.Type<typeof ContiguousChainOptionsSchema>;

/**
 * Effect Schema for generalized word path inputs.
 */
export const WordPathLikeSchema = Schema.Struct({
  word: Schema.String,
  coordinates: Schema.Array(MatrixCoordinateSchema),
  gematriaSum: Schema.optional(Schema.Number),
  gematria: Schema.optional(Schema.Number),
  orthographicWord: Schema.optional(Schema.String),
  direction: Schema.optional(Schema.String),
  algorithmType: Schema.optional(Schema.String),
});

export type WordPathLikeDecoded = Schema.Schema.Type<typeof WordPathLikeSchema>;
