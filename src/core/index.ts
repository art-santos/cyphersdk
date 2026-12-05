/**
 * Core Domain Vectors & Multi-Alphabet Translation Subsystem for @geometry/matrix-sdk.
 *
 * Provides fundamental 1D numerical vectors (CipherWord), 2D batch collections (WordGroup),
 * multi-alphabet translation entities (Phrase), and high-level string parsers (newPhrase).
 *
 * @module @geometry/matrix-sdk/core
 */

export { CipherWord, safeMod22, type CipherWordInterface } from "./cipher-word/index.ts";
export {
  WordGroup,
  filterValidWordGroup,
  filterValid,
  type WordGroupInterface,
  type WordGroupDimensions,
  type WordGroupInput,
  type WordGroupFilterValidOptions,
  type FilterValidWordGroupFn,
} from "./word-group/index.ts";
export { Phrase, type PhraseInterface, type AlphabetTarget } from "./phrase/index.ts";
export {
  newPhrase,
  type NewPhraseOptions,
  type AlphabetMode,
  type NewPhraseFn,
} from "./new-phrase-factory/index.ts";
export {
  Grid,
  type Coordinate,
  type GridData,
  type CoordinateGenerator,
  type CellOverlayTuple,
  type GridInterface,
} from "./grid/index.ts";
