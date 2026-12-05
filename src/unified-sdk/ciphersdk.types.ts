import type { Phrase } from "../core/phrase/phrase.ts";
import type { WordGroup } from "../core/word-group/word-group.ts";
import type { CipherWord } from "../core/cipher-word/cipher-word.ts";
import type { NewPhraseOptions } from "../core/new-phrase-factory/new-phrase-factory.types.ts";
import type { DecipheringRecipe, RecipeExecutionResult } from "../recipes/index.ts";
import type { LibSqlSession } from "../temporal/libsql-session-provisioner/libsql-session-provisioner.types.ts";
import type { BranchingHistoryEngine } from "../temporal/branching-history/branching-history.ts";
import type {
  ImportVerseOptions,
  ImportedVerse,
  CodexSiglum,
} from "../features/codices-manuscripts/verse-importer/verse-importer.models.ts";
import type { CoreSdkMethods } from "./methods/core.methods.ts";
import type { MatrixSdkMethods } from "./methods/matrix.methods.ts";
import type { CiphersSdkMethods } from "./methods/ciphers.methods.ts";
import type { LinguisticsSdkMethods } from "./methods/linguistics.methods.ts";
import type { GeometrySdkMethods } from "./methods/geometry.methods.ts";
import type { CodicesSdkMethods } from "./methods/codices.methods.ts";
import type { SharedSdkMethods } from "./methods/shared.methods.ts";

export type { ImportVerseOptions, ImportedVerse, CodexSiglum };

/**
 * Configuration options for constructing a CipherSDK instance.
 *
 * Mathematical & Ring Semantics:
 * Specifies the modular alphabet ring base $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$)
 * and the filesystem persistence directory for isolated SQLite event sourcing graphs.
 */
export interface CipherSDKConfig {
  /** Default modular ring base for Hebrew alphabet (default: 22). */
  readonly defaultModulus?: number;
  /** Storage directory for persistent SQLite sessions (default: "./data/ciphers"). */
  readonly defaultStorageDir?: string;
}

/**
 * Fully resolved, deeply frozen configuration active on a CipherSDK instance.
 */
export interface ResolvedCipherSDKConfig {
  /** Resolved modular ring base (guaranteed >= 1). */
  readonly defaultModulus: number;
  /** Resolved filesystem directory path for SQLite databases. */
  readonly defaultStorageDir: string;
}

/**
 * Options supplied to open an isolated cryptanalysis session.
 */
export interface OpenSessionOptions {
  /** Unique identifier of the cipher artifact under analysis. */
  readonly cipherId: string;
  /** Optional directory path overriding defaultStorageDir for file-backed sessions. */
  readonly baseDir?: string;
  /** If true, creates an ephemeral in-memory database (:memory:) without disk writes. */
  readonly inMemory?: boolean;
}

/**
 * Comprehensive public interface defining the full capabilities of CipherSDK.
 *
 * Implements Step 50 of the 50-step deciphering lifecycle:
 * Consolidates text ingestion, 2D matrix domain vectors, Directed Acyclic Graph (DAG)
 * branching hypotheses, isolated SQLite event sourcing, and executable recipe pipelines
 * under a single unified, fluent API.
 */
export interface ICipherSDK
  extends CoreSdkMethods,
    MatrixSdkMethods,
    CiphersSdkMethods,
    LinguisticsSdkMethods,
    GeometrySdkMethods,
    CodicesSdkMethods,
    SharedSdkMethods {
  /** SDK release version string. */
  readonly version: string;
  /** Active configuration descriptor. */
  readonly config: ResolvedCipherSDKConfig;

  /**
   * Constructs a normalized Phrase entity from Hebrew text.
   *
   * @param text Raw Hebrew or multi-alphabet input text.
   * @param options Parsing options (niqqud stripping, sofit normalization, alphabet mode).
   * @returns Fully initialized, immutable `Phrase` instance.
   */
  newPhrase(text: string, options?: NewPhraseOptions): Phrase;

  /**
   * Constructs a WordGroup 2D matrix collection from words or 2D numbers.
   *
   * @param words 2D matrix of numbers or array of CipherWord instances.
   * @returns Fully initialized, immutable `WordGroup` instance.
   */
  newWordGroup(words: readonly (readonly number[])[] | readonly CipherWord[]): WordGroup;

  /**
   * Constructs a 1D CipherWord numerical vector.
   *
   * @param values Numerical ordinal vector in Ring $\mathbb{Z}/22\mathbb{Z}$.
   * @returns Fully initialized, immutable `CipherWord` instance.
   */
  newCipherWord(values: readonly number[]): CipherWord;

  /**
   * Boots an isolated, persistent SQLite cryptanalysis session.
   *
   * @param options Session configuration options.
   * @returns Fully provisioned, deeply frozen `LibSqlSession` handle.
   */
  openSession(options: OpenSessionOptions): Promise<LibSqlSession>;

  /**
   * Initializes an in-memory branching hypothesis DAG engine.
   *
   * @param cipherId Unique identifier of the cipher artifact.
   * @returns Initialized `BranchingHistoryEngine` set to "main" branch.
   */
  newBranchingTree(cipherId: string): BranchingHistoryEngine;

  /**
   * Dynamically executes a DecipheringRecipe pipeline against an input matrix.
   *
   * @param recipe Validated declarative deciphering recipe.
   * @param inputMatrix 2D numerical input matrix in Ring $\mathbb{Z}/22\mathbb{Z}$.
   * @returns Complete execution result with step-by-step audit logs.
   */
  runRecipe(
    recipe: DecipheringRecipe,
    inputMatrix: readonly (readonly number[])[]
  ): Promise<RecipeExecutionResult>;

  /**
   * Imports a biblical verse (versicle) or specific physical manuscript line from Codex Sinaiticus,
   * Vaticanus, or Alexandrinus. Defaults to Codex Sinaiticus.
   *
   * Supports flexible invocations:
   * - `cyphersdk.importVerse("REV", 22, 21, 2)` (Revelation 22:21 Line 2)
   * - `cyphersdk.importVerse("REV", "22:21", 2)`
   * - `cyphersdk.importVerse("REV 22:21", 2)`
   * - `cyphersdk.importVerse({ book: "REV", chapter: 22, verse: 21, line: 2 })`
   *
   * @param optionsOrBook Parameter options record or book name/reference string.
   * @param arg2 Chapter number, versicle string, or verse number.
   * @param arg3 Verse number or line number.
   * @param arg4 Line number or codex identifier.
   * @param arg5 Codex identifier.
   * @returns Fully resolved `ImportedVerse` result record.
   */
  importVerse(options: ImportVerseOptions): ImportedVerse;
  importVerse(
    book: string,
    versicle: number | string,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;
  importVerse(
    book: string,
    chapter: number,
    verse: number,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;

  /**
   * Alias for `importVerse` matching academic terminology ("versicle").
   */
  importVersicle(options: ImportVerseOptions): ImportedVerse;
  importVersicle(
    book: string,
    versicle: number | string,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;
  importVersicle(
    book: string,
    chapter: number,
    verse: number,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;

  /**
   * Returns a formatted SDK diagnostic summary string.
   */
  toString(): string;
}
