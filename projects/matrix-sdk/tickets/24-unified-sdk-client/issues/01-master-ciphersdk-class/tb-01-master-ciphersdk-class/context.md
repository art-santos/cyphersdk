# Pre-Compiled Zero-Discovery Context: TB-133 Master CipherSDK Class & cyphersdk Singleton

- **Target Workspace**: `@geometry/matrix-sdk` (`src/unified-sdk/` and `src/sdk.ts`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `CipherSDK` operates at **Step 50 (Persistence, Export & Unified SDK Client: Master Client & Global Singleton)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Master CipherSDK SITS                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Key Regularity)               │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│ Steps 46–49: Persistence, Branching Tree, Recipes & Visualizer Plugins                 │
│                                                                                        │
│ Step 50: Unified Master CipherSDK Client (cyphersdk) ◄── [THIS COMPONENT]              │
│   ├── Unifies All 60 Operational Ciphers Across 8 Classical Paradigms                  │
│   ├── Unifies All 5 Advanced Cryptanalytic Systems                                     │
│   ├── Unifies Ephemeral & Persistent Session Provisioning                              │
│   └── Global Convenient Singleton Instance `cyphersdk`                                 │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── All 49 Prior Deciphering Lifecycle Subsystems & Components                       │
│ Downstream Consumers:                                                                  │
│   ├── External Application Developers consuming `@geometry/matrix-sdk`                 │
│   ├── Interactive Terminal REPL & CLI Tools                                            │
│   └── Verification Test Suites (E2E & Public Seams)                                   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The master `CipherSDK` class and its pre-instantiated global singleton `cyphersdk` serve as the comprehensive, unified developer entrypoint. It consolidates all 60 operational historical ciphers, magic square solvers, statistical profilers, negative selection sieve, positive pattern engine, recipe runners, branching trees, and visualizer launchers into a single fluent API.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { cyphersdk, CipherSDK, type ICipherSDK } from "@geometry/matrix-sdk";

// 1. Text Ingestion & Word Parsing via Singleton
const phrase = cyphersdk.newPhrase("בראשית ברא אלהים");
console.log(phrase.wordCount); // 3
console.log(phrase.totalGematria); // Combined numerical sum

// 2. 2D Matrix Creation & Geometric Manipulation
const matrix = cyphersdk.newMatrix([
  [1, 14, 14, 4],
  [11, 7, 6, 9],
  [8, 10, 10, 5],
  [13, 2, 3, 15],
]);

// 3. Operational Cipher Transformations (Descriptive Names)
const atbashApplied = matrix.reciprocalAffineReflection(); // Atbash involution
const rotated = atbashApplied.turningGrilleMaskRotation({ angle: 90 }); // Cardan grille

// 4. Statistical Profiling & Key Discovery
const profile = cyphersdk.profile(phrase);
console.log(profile.indexOfCoincidence); // IoC metric
console.log(profile.chiSquaredUniform); // Chi-squared goodness of fit

// 5. Persistent Session Provisioning & Hypothesis Branching
const session = await cyphersdk.openSession({ cipherId: "qumran-scroll-01" });
session.fork("hypothesis-rotary");
session.record({ operation: "singleStepShift", shift: 3 });
console.log(session.listBranches().length); // 2
await session.close();

// 6. Interactive Visualization Launching
await matrix.show({ visualizer: "fractal" });
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method on `CipherSDK` and in `src/sdk.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation of the operation in Ring $\mathbb{Z}/22\mathbb{Z}$:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(N)$, $O(rows \times cols)$, etc.).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`src/unified-sdk/ciphersdk.types.ts`)

```typescript
import type { Phrase } from "../core/phrase/phrase.js";
import type { WordGroup } from "../core/word-group/word-group.js";
import type { CipherWord } from "../core/cipher-word/cipher-word.js";
import type { DecipheringRecipe, RecipeExecutionResult } from "../recipes/index.js";
import type { LibSqlSession } from "../temporal/libsql-session-provisioner/libsql-session-provisioner.types.js";
import type { BranchingHistoryEngine } from "../temporal/branching-history/branching-history.js";

/**
 * Configuration options for constructing a CipherSDK instance.
 */
export interface CipherSDKConfig {
  /** Default modular ring base for Hebrew alphabet (default: 22). */
  readonly defaultModulus?: number;
  /** Storage directory for persistent SQLite sessions (default: "./data/ciphers"). */
  readonly defaultStorageDir?: string;
}

/**
 * Comprehensive public interface defining the full capabilities of CipherSDK.
 */
export interface ICipherSDK {
  /** SDK release version string. */
  readonly version: string;
  /** Active configuration. */
  readonly config: CipherSDKConfig;

  /** Constructs a normalized Phrase entity from Hebrew text. */
  newPhrase(text: string): Phrase;

  /** Constructs a WordGroup 2D matrix collection from words or 2D numbers. */
  newWordGroup(words: readonly (readonly number[])[]): WordGroup;

  /** Constructs a 1D CipherWord numerical vector. */
  newCipherWord(values: readonly number[]): CipherWord;

  /** Boots an isolated, persistent SQLite cryptanalysis session. */
  openSession(options: { readonly cipherId: string; readonly inMemory?: boolean }): Promise<LibSqlSession>;

  /** Initializes an in-memory branching hypothesis DAG engine. */
  newBranchingTree(cipherId: string): BranchingHistoryEngine;

  /** Dynamically executes a DecipheringRecipe pipeline against input matrix. */
  runRecipe(
    recipe: DecipheringRecipe,
    inputMatrix: readonly (readonly number[])[]
  ): Promise<RecipeExecutionResult>;

  /** Returns formatted SDK diagnostic summary. */
  toString(): string;
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Descriptive Nomenclature Law**: All 60 pre-computer cipher methods are accessible via descriptive operational names.
4. **Offline Purity**: The entire SDK functions 100% offline without remote network access.
5. **Deep Immutability**: All returned domain entities are deeply frozen and immutable.

---

## 6. Exact File Paths
- Target Core SDK Files:
  - Master Class: `src/sdk.ts`
  - Public Barrel: `src/index.ts`
  - Integration Tests: `src/sdk.test.ts`
  - Types: `src/unified-sdk/ciphersdk.types.ts`
- Neighboring References:
  - `src/core/phrase/index.ts`
  - `src/recipes/index.ts`
  - `src/temporal/index.ts`
  - `src/visualization/index.ts`
