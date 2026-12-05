import type { TriangleGeometry } from "../classify-triangle-geometry/index.ts";
import type {
  AlgorithmType,
  GeometricRay,
  MatrixCoordinate,
  RayDirection
} from "../trace-geometric-rays/index.ts";
import type { Lexicon } from "../../../dictionary.ts";

export interface LexiconMatchSummary {
  readonly strongNumber: string | null;
  readonly lemma: string;
  readonly definition: string;
  readonly language: "hebrew" | "aramaic" | "greek";
  readonly source: string;
}

export interface ExtractedWordPath {
  readonly word: string;
  readonly orthographicWord: string;
  readonly length: number;
  readonly rayId: string;
  readonly rayName: string;
  readonly direction: RayDirection;
  readonly algorithmType: AlgorithmType;
  readonly triangleGeometry?: TriangleGeometry;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly values: readonly number[];
  readonly gematriaSum: number;
  readonly numericalSequence: string;
  readonly semanticCluster?: string;
  readonly hebrewMatches: readonly LexiconMatchSummary[];
  readonly aramaicMatches: readonly LexiconMatchSummary[];
  readonly greekMatches?: readonly LexiconMatchSummary[];
  readonly hasDictionaryMatch: boolean;
}

export interface ExtractRayWordPathsOptions {
  readonly lookupLexicon?: boolean;
  readonly lexiconInstance?: Lexicon;
  readonly language?: "hebrew" | "greek";
}

export interface ExtractRayWordPathsParams {
  readonly rays: readonly GeometricRay[];
  readonly minLen?: number;
  readonly maxLen?: number;
  readonly options?: ExtractRayWordPathsOptions;
}
