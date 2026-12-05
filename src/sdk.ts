/**
 * @file Master CipherSDK Client & Global cyphersdk Singleton
 * @module @geometry/matrix-sdk/sdk
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Unified Master SDK Client)
 *
 * The master `CipherSDK` class and pre-instantiated `cyphersdk` singleton serve as the
 * unified developer entry point for the `@geometry/matrix-sdk` package. Step 50 unifies all
 * 49 prior lifecycle subsystems—encompassing text normalization, linguistic morphology,
 * matrix optics, statistical profilers, 60 historical cipher paradigms, pattern search sieves,
 * branching hypothesis DAGs, and declarative recipe pipelines.
 *
 * ### Mathematical Foundations: Ring $\mathbb{Z}/22\mathbb{Z}$ Preservation
 *
 * All operations over the canonical 22-letter Hebrew alphabet space are strictly bounded
 * in the quotient ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Global Invariants preserved across the client facade:
 * 1. **Mathematical Invariant Total:** $\Sigma = \sum_{i,j} M_{i,j} = 3916$
 * 2. **Corner Diagonal Coupling:** Corner sum $1690$ matches Greek diagonal plaintext
 * 3. **Anti-Diagonal Symmetry:** Anti-diagonal sum $92$ matches "נאם" and "מאן"
 * 4. **Deep Immutability:** All entities returned by factory methods are deeply frozen
 *
 * @example
 * ```typescript
 * import { cyphersdk, CipherSDK } from "./sdk.ts";
 *
 * // 1. Ingest Hebrew text
 * const phrase = cyphersdk.newPhrase("בראשית ברא אלהים");
 * console.log(phrase.wordCount); // 3
 *
 * // 2. Construct 2D word group matrix
 * const group = cyphersdk.newWordGroup([[1, 2, 3], [4, 5, 6]]);
 * console.log(group.dimensions.isRectangular); // true
 *
 * // 3. Branching hypothesis DAG
 * const tree = cyphersdk.newBranchingTree("qumran-01");
 * tree.fork("hypothesis-caesar");
 * ```
 */

// IMPLEMENTER INSTRUCTIONS:
// 1. Maintain complete offline purity: no external network requests permitted.
// 2. Preserve frozen signature contracts defined in ciphersdk.types.ts.
// 3. Adhere to Zero-Any Governance: zero instances of untyped references.
// 4. Adhere to Zero Suppression: zero type-checking suppression directives.
// 5. Provide comprehensive TSDoc annotations on all properties and methods.

import { Phrase } from "./core/phrase/phrase.ts";
import { WordGroup } from "./core/word-group/word-group.ts";
import { CipherWord } from "./core/cipher-word/cipher-word.ts";
import { newPhrase as createPhrase } from "./core/new-phrase-factory/new-phrase-factory.ts";
import type { NewPhraseOptions } from "./core/new-phrase-factory/new-phrase-factory.types.ts";
import { executeRecipe } from "./recipes/recipe-executor/recipe-executor.ts";
import type { DecipheringRecipe, RecipeExecutionResult } from "./recipes/index.ts";
import { provisionLibSqlSession } from "./temporal/libsql-session-provisioner/libsql-session-provisioner.ts";
import type { LibSqlSession } from "./temporal/libsql-session-provisioner/libsql-session-provisioner.types.ts";
import { BranchingHistoryEngine } from "./temporal/branching-history/branching-history.ts";
import {
  importVerse as loadVerse,
  importVersicle as loadVersicle,
} from "./features/codices-manuscripts/verse-importer/verse-importer.service.ts";
import type {
  ImportVerseOptions,
  ImportedVerse,
  CodexSiglum,
} from "./features/codices-manuscripts/verse-importer/verse-importer.models.ts";
import type {
  CipherSDKConfig,
  ICipherSDK,
  OpenSessionOptions,
  ResolvedCipherSDKConfig,
} from "./unified-sdk/ciphersdk.types.ts";
import { coreSdkMethods } from "./unified-sdk/methods/core.methods.ts";
import { matrixSdkMethods } from "./unified-sdk/methods/matrix.methods.ts";
import { ciphersSdkMethods } from "./unified-sdk/methods/ciphers.methods.ts";
import { linguisticsSdkMethods } from "./unified-sdk/methods/linguistics.methods.ts";
import { geometrySdkMethods } from "./unified-sdk/methods/geometry.methods.ts";
import { codicesSdkMethods } from "./unified-sdk/methods/codices.methods.ts";
import { sharedSdkMethods } from "./unified-sdk/methods/shared.methods.ts";

export { loadVerse as importVerse, loadVersicle as importVersicle };
export type { ImportVerseOptions, ImportedVerse, CodexSiglum };

export interface CipherSDK extends ICipherSDK {}

/**
 * Master client class consolidating all cryptanalytic tools, matrix transformations,
 * session managers, and hypothesis history engines into a unified API.
 */
export class CipherSDK implements ICipherSDK {
  /**
   * Release version string matching package specifications.
   */
  public readonly version: string = "1.0.0";

  /**
   * Active, deeply frozen configuration for this client instance.
   */
  public readonly config: ResolvedCipherSDKConfig;

  /**
   * Constructs a new CipherSDK instance with optional custom settings.
   *
   * Step-by-Step Logic:
   * 1. Resolves defaultModulus (defaults to 22 for Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$).
   * 2. Resolves defaultStorageDir (defaults to "./data/ciphers").
   * 3. Freezes resolved configuration record defensively.
   *
   * Algorithmic Complexity:
   * - Time: $O(1)$ constant time.
   * - Space: $O(1)$ configuration object allocation.
   *
   * @param config Optional configuration overrides for modular arithmetic and persistence paths.
   *
   * @example
   * ```typescript
   * import { CipherSDK } from "./sdk.ts";
   *
   * const customSdk = new CipherSDK({
   *   defaultModulus: 27,
   *   defaultStorageDir: "./custom/storage",
   * });
   * console.log(customSdk.config.defaultModulus); // 27
   * ```
   */
  public constructor(config?: CipherSDKConfig) {
    const resolved: ResolvedCipherSDKConfig = {
      defaultModulus: config?.defaultModulus ?? 22,
      defaultStorageDir: config?.defaultStorageDir ?? "./data/ciphers",
    };
    this.config = Object.freeze(resolved);
  }

  /**
   * Constructs a normalized Phrase entity from raw text.
   *
   * Mathematical & Linguistic Algorithm:
   * 1. Strips Unicode Niqqud diacritics: $s \mapsto s \setminus \{ c \in \text{Unicode} \mid \text{0x0591} \le c \le \text{0x05C7} \}$.
   * 2. Normalizes terminal Sofit letters to base forms when enabled: $\text{Sofit}(c) \mapsto c_{\text{base}}$.
   * 3. Projects characters into alphabet ring ordinals $\mathcal{D} = [1, m]$.
   *
   * Algorithmic Complexity:
   * - Time: $O(N)$ where $N$ is input string character length.
   * - Space: $O(N)$ to allocate word vectors and 2D numerical matrix.
   *
   * @param text Raw natural language string in Hebrew, Greek, or Latin script.
   * @param options Parsing configuration options.
   * @returns Fully initialized, immutable `Phrase` instance.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * const phrase = cyphersdk.newPhrase("בראשית ברא אלהים");
   * console.log(phrase.wordCount); // 3
   * console.log(phrase.letterCount); // 14
   * ```
   */
  public newPhrase(text: string, options?: NewPhraseOptions): Phrase {
    return createPhrase(text, options);
  }

  /**
   * Constructs a WordGroup 2D matrix collection from an array of words or numerical rows.
   *
   * Mathematical Algorithm:
   * Organizes individual 1D word vectors $\mathbf{w}_i \in \mathbb{Z}^{k_i}$ into a composite
   * 2D matrix $W = [\mathbf{w}_0, \mathbf{w}_1, \dots, \mathbf{w}_{m-1}]$ with deep immutability.
   *
   * Algorithmic Complexity:
   * - Time: $O(\sum k_i)$ where $k_i$ is length of word row $i$.
   * - Space: $O(\sum k_i)$ for immutable array allocation.
   *
   * @param words 2D matrix of numbers or array of CipherWord instances.
   * @returns Fully initialized, immutable `WordGroup` instance.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * const group = cyphersdk.newWordGroup([[1, 2, 3], [4, 5, 6]]);
   * console.log(group.wordCount); // 2
   * console.log(group.dimensions.isRectangular); // true
   * ```
   */
  public newWordGroup(words: readonly (readonly number[])[] | readonly CipherWord[]): WordGroup {
    return new WordGroup(words);
  }

  /**
   * Constructs a 1D CipherWord numerical vector.
   *
   * Mathematical Algorithm:
   * Wraps an ordinal sequence $(w_0, w_1, \dots, w_{k-1}) \in \mathbb{Z}^k$ in Ring $\mathbb{Z}/22\mathbb{Z}$
   * into a deeply frozen immutable vector.
   *
   * Algorithmic Complexity:
   * - Time: $O(k)$ where $k$ is vector length.
   * - Space: $O(k)$ for defensive array clone and freeze.
   *
   * @param values Numerical values or letter ordinals in Ring $\mathbb{Z}/22\mathbb{Z}$.
   * @returns Fully initialized, immutable `CipherWord` instance.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * const word = cyphersdk.newCipherWord([1, 13, 20]);
   * console.log(word.length); // 3
   * console.log(word.toArray()); // [1, 13, 20]
   * ```
   */
  public newCipherWord(values: readonly number[]): CipherWord {
    return new CipherWord(values);
  }

  /**
   * Boots an isolated, persistent or in-memory SQLite cryptanalysis session.
   *
   * Relational Architecture:
   * Provisions a dedicated `@libsql/client` connection executing against either
   * `${baseDir}/cipher-${cipherId}.db` or volatile `:memory:`. Immediately runs DDL
   * migration bootstrap to ensure tables (`TransformationEventRecord`, `BranchRecord`)
   * and views (`transformation_events`, `cipher_branches`) are queryable.
   *
   * Algorithmic Complexity:
   * - Time: $O(1)$ client connection and schema bootstrap execution.
   * - Space: $O(1)$ connection descriptor handle.
   *
   * @param options Provisioning options including cipherId, baseDir override, and inMemory flag.
   * @returns Fully provisioned, deeply frozen `LibSqlSession` handle.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * const session = await cyphersdk.openSession({
   *   cipherId: "isaiah-40",
   *   inMemory: true,
   * });
   * const res = await session.client.execute("SELECT count(*) as count FROM transformation_events");
   * console.log(res.rows[0]?.count); // 0
   * await session.close();
   * ```
   */
  public async openSession(options: OpenSessionOptions): Promise<LibSqlSession> {
    const baseDir = options.baseDir ?? this.config.defaultStorageDir;
    return provisionLibSqlSession({
      cipherId: options.cipherId,
      baseDir,
      inMemory: options.inMemory,
    });
  }

  /**
   * Initializes an in-memory branching hypothesis Directed Acyclic Graph (DAG) engine.
   *
   * Mathematical & DAG Semantics:
   * Tracks transformation lineage as a directed graph $G = (V, E)$ where vertices
   * represent transformation snapshots and edges represent causal derivation.
   *
   * Algorithmic Complexity:
   * - Time: $O(1)$ engine initialization.
   * - Space: $O(1)$ initial DAG vertex allocation.
   *
   * @param cipherId Unique identifier of the target cipher artifact.
   * @returns Initialized `BranchingHistoryEngine` set to "main" branch.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * const tree = cyphersdk.newBranchingTree("scroll-07");
   * console.log(tree.currentBranch); // "main"
   * tree.fork("caesar-hypothesis");
   * console.log(tree.listBranches()); // ["main", "caesar-hypothesis"]
   * ```
   */
  public newBranchingTree(cipherId: string): BranchingHistoryEngine {
    return new BranchingHistoryEngine({ cipherId });
  }

  /**
   * Dynamically executes a DecipheringRecipe pipeline against an input matrix.
   *
   * Mathematical & Verification Semantics:
   * Iteratively executes each recipe transformation step in Ring $\mathbb{Z}/22\mathbb{Z}$:
   * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
   * Audits intermediate matrices against declared invariants (determinant, grand total, trace, Frobenius diff).
   *
   * Algorithmic Complexity:
   * - Time: $O(S \times R \times C)$ where $S$ is step count and $R \times C$ is matrix dimensions.
   * - Space: $O(S \times R \times C)$ for step execution records and audit trace.
   *
   * @param recipe Validated declarative deciphering recipe.
   * @param inputMatrix 2D numerical input matrix in Ring $\mathbb{Z}/22\mathbb{Z}$.
   * @returns Complete execution result with step-by-step audit logs.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * const recipe = {
   *   schemaVersion: "1.0.0" as const,
   *   id: "caesar-01",
   *   name: "Caesar Shift",
   *   steps: [{ stepNumber: 1, operation: "caesarShift" as const, parameters: { shift: 3 } }],
   * };
   * const result = await cyphersdk.runRecipe(recipe, [[0, 1], [2, 3]]);
   * console.log(result.finalMatrix); // [[3, 4], [5, 6]]
   * ```
   */
  public async runRecipe(
    recipe: DecipheringRecipe,
    inputMatrix: readonly (readonly number[])[]
  ): Promise<RecipeExecutionResult> {
    return executeRecipe(recipe, inputMatrix);
  }

  /**
   * Imports a biblical verse (versicle) or specific physical manuscript line from Codex Sinaiticus,
   * Vaticanus, or Alexandrinus. Defaults to Codex Sinaiticus.
   *
   * @param optionsOrBook Parameter options record or book string.
   * @param arg2 Chapter number, versicle string, or verse number.
   * @param arg3 Verse number or line number.
   * @param arg4 Line number or codex identifier.
   * @param arg5 Codex identifier.
   * @returns Fully resolved `ImportedVerse` result record.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * // 1. Import Revelation 22:21 Line 2 (16 chars, 4x4 Keystone Matrix)
   * const line2 = cyphersdk.importVerse("REV", 22, 21, 2);
   * console.log(line2.text); // "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ"
   * console.log(line2.isSquare16); // true
   *
   * // 2. Import Revelation 22:21 Line 1 (27 chars, 3x3x3 Cube of Grace)
   * const line1 = cyphersdk.importVerse("REV", 22, 21, 1);
   * console.log(line1.text); // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ"
   * console.log(line1.isCube27); // true
   * ```
   */
  public importVerse(options: ImportVerseOptions): ImportedVerse;
  public importVerse(
    book: string,
    versicle: number | string,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;
  public importVerse(
    book: string,
    chapter: number,
    verse: number,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;
  public importVerse(
    arg1: string | ImportVerseOptions,
    arg2?: number | string,
    arg3?: number | string,
    arg4?: number | CodexSiglum,
    arg5?: CodexSiglum
  ): ImportedVerse {
    if (typeof arg1 === "object" && arg1 !== null) {
      return loadVerse(arg1);
    }
    if (typeof arg2 === "number" && typeof arg3 === "number") {
      return loadVerse(
        arg1,
        arg2,
        arg3,
        typeof arg4 === "number" ? arg4 : undefined,
        typeof arg4 === "string" ? arg4 : arg5
      );
    }
    return loadVerse(
      arg1,
      arg2 ?? 1,
      typeof arg3 === "number" ? arg3 : undefined,
      typeof arg4 === "string" ? arg4 : undefined
    );
  }

  /**
   * Alias for `importVerse` matching academic terminology ("versicle").
   */
  public importVersicle(options: ImportVerseOptions): ImportedVerse;
  public importVersicle(
    book: string,
    versicle: number | string,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;
  public importVersicle(
    book: string,
    chapter: number,
    verse: number,
    line?: number,
    codexId?: CodexSiglum
  ): ImportedVerse;
  public importVersicle(
    arg1: string | ImportVerseOptions,
    arg2?: number | string,
    arg3?: number | string,
    arg4?: number | CodexSiglum,
    arg5?: CodexSiglum
  ): ImportedVerse {
    if (typeof arg1 === "object" && arg1 !== null) {
      return loadVersicle(arg1);
    }
    if (typeof arg2 === "number" && typeof arg3 === "number") {
      return loadVersicle(
        arg1,
        arg2,
        arg3,
        typeof arg4 === "number" ? arg4 : undefined,
        typeof arg4 === "string" ? arg4 : arg5
      );
    }
    return loadVersicle(
      arg1,
      arg2 ?? 1,
      typeof arg3 === "number" ? arg3 : undefined,
      typeof arg4 === "string" ? arg4 : undefined
    );
  }

  /**
   * Returns a formatted SDK diagnostic summary string.
   *
   * @returns Human-readable diagnostic description of SDK version and configuration.
   *
   * @example
   * ```typescript
   * import { cyphersdk } from "./sdk.ts";
   *
   * console.log(cyphersdk.toString());
   * // "CipherSDK v1.0.0 [Modulus: 22, Storage: ./data/ciphers]"
   * ```
   */
  public toString(): string {
    return `CipherSDK v${this.version} [Modulus: ${this.config.defaultModulus}, Storage: ${this.config.defaultStorageDir}]`;
  }
}

// Mount all unified functional methods onto CipherSDK prototype
Object.assign(
  CipherSDK.prototype,
  coreSdkMethods,
  matrixSdkMethods,
  ciphersSdkMethods,
  linguisticsSdkMethods,
  geometrySdkMethods,
  codicesSdkMethods,
  sharedSdkMethods
);

/**
 * Pre-instantiated global singleton instance of CipherSDK configured with canonical defaults.
 *
 * Defaults:
 * - `defaultModulus`: 22 (Canonical Hebrew alphabet quotient ring $\mathbb{Z}/22\mathbb{Z}$)
 * - `defaultStorageDir`: "./data/ciphers"
 */
export const cyphersdk: CipherSDK = new CipherSDK();
