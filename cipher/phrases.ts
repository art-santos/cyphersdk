/**
 * Contiguous Phrasal Engine & Eulerian Loop (Saga 4 / Phase 4).
 *
 * Implements:
 * 1. 10-node closed Eulerian circuit starting and ending at (0,3)נ with total gematria 4144.
 * 2. 4 continuous Hamiltonian serpent sentences (16-cell unbroken ribbons).
 * 3. Canonical catalog of 46 chained phrases with physical matrix coordinate handoffs.
 * 4. Dynamic contiguous chaining engine with Chebyshev distance metric (<= 1).
 * 5. Full canonical phrases document formatting and file export.
 *
 * Backwards compatibility facade delegating to geometry/src/phrases/.
 */

export {
  // Eulerian Circuit
  EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
  EULERIAN_CIRCUIT_NODE_COUNT,
  FIBONACCI_19,
  FIBONACCI_DELTA_37,
  verifyEulerianCircuit,

  // Chebyshev Distance Metric
  calculateCoordinateDistance,

  // Continuous Hamiltonian Sentences
  CANONICAL_PHRASES_HEBREW_MATRIX,
  HAMILTONIAN_REVERSE_ROW_LETTERS,
  HAMILTONIAN_REVERSE_COL_LETTERS,
  HAMILTONIAN_FORWARD_COL_LETTERS,
  HAMILTONIAN_CENTRAL_CORE_LETTERS,
  HAMILTONIAN_REVERSE_ROW_HEBREW,
  HAMILTONIAN_REVERSE_COL_HEBREW,
  HAMILTONIAN_FORWARD_COL_HEBREW,
  HAMILTONIAN_CENTRAL_CORE_HEBREW,
  REVERSE_ROW_COORDINATES,
  REVERSE_COL_COORDINATES,
  FORWARD_COL_COORDINATES,
  CENTRAL_CORE_COORDINATES,
  generateHamiltonianSentences,

  // Canonical 46 Chained Phrases
  CANONICAL_46_CHAINED_PHRASES_COUNT,
  CANONICAL_46_CHAINED_PHRASES,
  getCanonical46ChainedPhrases,
  computeCanonical46GematriaSum,

  // Dynamic Contiguous Chaining Engine
  findContiguousChains,

  // Phrases Document Formatter & Exporter
  CANONICAL_PHRASES_DOCUMENT_TEMPLATE,
  formatPhrasesDocument,
  DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS,
  exportPhrasesDocument,
} from "../src/phrases/index.ts";

export type {
  // Coordinate Types
  MatrixCoordinate,
  CalculateCoordinateDistanceParams,
  CalculateCoordinateDistanceResult,

  // Eulerian Circuit Types
  EulerianCircuitNode,
  EulerianTransition,
  EulerianCircuitResult,
  VerifyEulerianCircuitParams,
  VerifyEulerianCircuitResult,

  // Hamiltonian Sentences Types
  HamiltonianConstituentWord,
  HamiltonianSentence,
  HamiltonianSentencesResult,
  GenerateHamiltonianSentencesParams,

  // Canonical 46 Phrases Types
  CanonicalCatalogPair,
  CanonicalChainedPhrase,
  GetCanonical46ChainedPhrasesParams,

  // Contiguous Chaining Types
  ContiguousTransition,
  ContiguousChain,
  ContiguousChainResult,
  ContiguousChainOptions,
  WordPathLike,
  FindContiguousChainsParams,

  // Document Formatting & Export Types
  FormatPhrasesDocumentParams,
  FormatPhrasesDocumentResult,
  ExportPhrasesDocumentParams,
  ExportPhrasesDocumentResult,
} from "../src/phrases/index.ts";
