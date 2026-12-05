# Pre-Compiled Zero-Discovery Context: TB-11 Core Domain Facade Barrel Export

- **Target Workspace:** `geometry/src/core/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `geometry/src/core/index.ts` serves as the **Core Domain Facade Seam (Steps 1–5: Ingestion & Normalization)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Core Domain Facade SITS                       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [PUBLIC CORE FACADE: `geometry/src/core/index.ts`]                                      │
│                                                                                        │
│ 1. Unified Primitives Exported:                                                        │
│    ├── `CipherWord`: 1D character vector                                               │
│    ├── `WordGroup`: 2D batch collection entity                                         │
│    ├── `Phrase`: Multi-alphabet text & matrix entity                                   │
│    └── `newPhrase`: Canonical parser and ingestion factory                             │
│                                                                                        │
│ 2. Downstream Consumers Across the 50-Step Lifecycle:                                  │
│    ├── Steps 6–10: Morphology (`src/linguistics/`)                                     │
│    ├── Steps 11–18: Matrix Optics & Topology (`src/core/optics/`)                      │
│    ├── Steps 19–30: Cryptanalysis & Profiling (`src/ciphers/profiling/`)               │
│    ├── Steps 31–40: Historical Ciphers (`src/ciphers/`)                                │
│    └── Steps 46–50: Unified SDK Client (`src/client/`)                                 │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The core facade ensures that external SDK consumers and internal cryptographic modules import domain primitives through a single, stable architectural seam rather than traversing deep internal folder structures.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect single-line imports of all foundational primitives with complete TypeScript autocomplete and zero circular dependencies.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  CipherWord,
  WordGroup,
  Phrase,
  newPhrase,
  type CipherWordInterface,
  type WordGroupInterface,
  type PhraseInterface
} from "@geometry/matrix-sdk";

// 1. Fluent End-to-End Pipeline
const phrase: Phrase = newPhrase("אמת ויציב");
const group: WordGroup = phrase.toWordGroup();
const firstWord: CipherWord = group.at(0)!;

// 2. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
// Formula: ((n % 22) + 22) % 22
const shiftedWord = firstWord.shift(3, 22);
console.log(shiftedWord.toString()); // "CipherWord([4, 16, 1])"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

The facade barrel in `geometry/src/core/index.ts` must feature comprehensive module-level TSDoc documentation outlining the core domain vector architecture, Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic, and runnable `@example` blocks.

---

## 4. Pre-Extracted Export Declarations (`geometry/src/core/index.ts`)

```typescript
/**
 * 1D Numerical Word Vector Quad
 */
export { CipherWord } from "./cipher-word/index.ts";
export type {
  CipherWordInterface
} from "./cipher-word/index.ts";

/**
 * 2D Batch Word Collection Quad
 */
export { WordGroup } from "./word-group/index.ts";
export type {
  WordGroupInterface,
  WordGroupDimensions,
  WordGroupInput
} from "./word-group/index.ts";

/**
 * Multi-Alphabet Text & Matrix Representation Quad
 */
export { Phrase } from "./phrase/index.ts";
export type {
  PhraseInterface,
  AlphabetTarget
} from "./phrase/index.ts";

/**
 * Canonical Ingestion & Parsing Factory Quad
 */
export { newPhrase } from "./new-phrase-factory/index.ts";
export type {
  NewPhraseOptions,
  AlphabetMode,
  NewPhraseFn
} from "./new-phrase-factory/index.ts";
```

---

## 5. Architectural Guardrails & Invariants

1. **Acyclic Barrel Guarantee:** Zero circular dependencies between submodules.
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Facade Barrel: `geometry/src/core/index.ts`
- Verification Test: `geometry/src/core/core-facade.test.ts`
- Source Submodules:
  - `geometry/src/core/cipher-word/index.ts`
  - `geometry/src/core/word-group/index.ts`
  - `geometry/src/core/phrase/index.ts`
  - `geometry/src/core/new-phrase-factory/index.ts`
