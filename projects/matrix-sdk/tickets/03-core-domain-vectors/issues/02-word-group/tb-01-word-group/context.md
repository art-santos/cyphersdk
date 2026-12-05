# Pre-Compiled Zero-Discovery Context: TB-08 `WordGroup` 2D Matrix Quad

- **Target Workspace:** `geometry/src/core/word-group/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `WordGroup` is the **core 2D batch collection entity**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE WordGroup SITS                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Text Ingestion & Parsing:                                                           │
│    cyphersdk.newPhrase("בְּרֵאשִׁית בָּרָא אֱלֹהִים") ──► Returns `Phrase` instance    │
│                                                                                        │
│ 2. Tokenization & Vector Decomposition:                                                │
│    Phrase decomposes words into `WordGroup` (2D batch) composed of `CipherWord` (1D)   │
│                                                                                        │
│ 3. Downstream Consumers of WordGroup:                                                  │
│    ├── Matrix Ciphers: Playfair, Hill, Two-Square, Four-Square, Columnar Transposition │
│    ├── Matrix Optics: isolateFirstLetter (Rashei Tevot), isolateLastLetter (Sofei)    │
│    ├── Linguistic Filtration: WordGroup.filterValid() via Hebrew Lexical Dictionary    │
│    └── Geometric Pattern Engine: Keystone junctions, Eulerian circuits, D4 symmetries   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`WordGroup` bridges individual 1D numerical vectors (`CipherWord`) and 2D matrix transformations. It is not merely an array wrapper; it is the **fundamental container for multi-word cryptographic messages**.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { WordGroup, CipherWord } from "@geometry/matrix-sdk";

// 1. Flexible Construction Overloads
const group1 = new WordGroup([[1, 13, 20], [12, 11, 4]]); // from 2D numbers
const group2 = WordGroup.fromWords([                      // from CipherWord instances
  new CipherWord([1, 13, 20]),
  new CipherWord([12, 11, 4])
]);
const group3 = WordGroup.fromMatrix([                     // from matrix rows
  [1, 2, 3],
  [4, 5, 6]
]);

// 2. Fluent Chaining & Transformations
const shifted = group1
  .mapWords(w => w.shift(1))                              // transforms each word independently
  .filterWords(w => w.length >= 3);                       // filters words matching predicate

// 3. Matrix & Vector Conversions
const matrix = group1.toMatrix();                         // readonly (readonly number[])[]
const words = group1.toWords();                           // readonly CipherWord[]
const flat = group1.flatten();                            // readonly number[]
const padded = group1.padToRectangular(22);               // pads ragged rows to rectangular grid

// 4. Dimensional Inspection
const dims = group1.dimensions;
// { rows: 2, cols: [3, 3], isRectangular: true, maxCol: 3, minCol: 3 }

// 5. Iterable Ergonomics
for (const word of group1) {
  console.log(word.values);                               // native for...of support
}
const firstWord = group1.at(0);                           // CipherWord | undefined

// 6. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
// Safe modulo formula: ((n % 22) + 22) % 22
const safeFirstCell = ((matrix[0][0] % 22) + 22) % 22; // 1 (Alef)
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation.
- Algorithmic complexity ($O(n)$, $O(rows \times cols)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`word-group.types.ts`)

```typescript
import type { CipherWord } from "../cipher-word/index.ts";

/**
 * Dimensional profile of a WordGroup instance.
 */
export interface WordGroupDimensions {
  /** Total number of word rows. */
  readonly rows: number;
  /** Length of each individual word row. */
  readonly cols: readonly number[];
  /** True if all word rows have identical length. */
  readonly isRectangular: boolean;
  /** Maximum row length in the group. */
  readonly maxCol: number;
  /** Minimum row length in the group. */
  readonly minCol: number;
}

/**
 * Input accepted by the WordGroup constructor.
 */
export type WordGroupInput =
  | readonly (readonly number[])[]
  | readonly CipherWord[];

/**
 * Public interface defining the complete contract of the WordGroup domain entity.
 */
export interface WordGroupInterface extends Iterable<CipherWord> {
  /** Internal raw 2D numerical array (deep frozen). */
  readonly words: readonly (readonly number[])[];
  /** Total number of words in the group. */
  readonly wordCount: number;
  /** Total number of letters/numbers across all words. */
  readonly totalLetterCount: number;
  /** True if the group contains zero words. */
  readonly isEmpty: boolean;
  /** Dimensional characteristics of the word group. */
  readonly dimensions: WordGroupDimensions;

  /**
   * Retrieves the CipherWord at the specified index.
   * Supports negative indices (e.g. -1 for the last word).
   */
  at(index: number): CipherWord | undefined;

  /**
   * Retrieves the CipherWord at the specified index.
   */
  getWord(index: number): CipherWord | undefined;

  /**
   * Returns true if a word exists at the given index.
   */
  hasIndex(index: number): boolean;

  /**
   * Transforms each CipherWord using a mapping function and returns a new WordGroup.
   */
  mapWords(fn: (word: CipherWord, index: number) => CipherWord): WordGroupInterface;

  /**
   * Filters words according to a predicate and returns a new WordGroup.
   */
  filterWords(predicate: (word: CipherWord, index: number) => boolean): WordGroupInterface;

  /**
   * Returns a shallow slice of words wrapped in a new WordGroup.
   */
  slice(start?: number, end?: number): WordGroupInterface;

  /**
   * Flattens all word vectors into a single continuous 1D array of numbers.
   */
  flatten(): readonly number[];

  /**
   * Exports the raw 2D numerical matrix: readonly (readonly number[])[].
   */
  toMatrix(): readonly (readonly number[])[];

  /**
   * Exports the words as an array of CipherWord instances.
   */
  toWords(): readonly CipherWord[];

  /**
   * Pads all rows to the maximum row length using the specified pad value (default 22 / Tav).
   * Ensures the resulting WordGroup is strictly rectangular.
   */
  padToRectangular(padValue?: number): WordGroupInterface;

  /**
   * Formats the WordGroup as a clean diagnostic string.
   * e.g., "WordGroup(2 words: [1, 13, 20], [12, 11, 4])"
   */
  toString(): string;

  /**
   * Formats the WordGroup as a JSON-serializable 2D array.
   */
  toJSON(): readonly (readonly number[])[];
}
```

---

## 5. Pre-Extracted Neighboring Contracts (`CipherWord`)

From `geometry/src/core/cipher-word/cipher-word.types.ts`:

```typescript
export interface CipherWordInterface {
  readonly values: readonly number[];
  readonly length: number;
  at(index: number): number | undefined;
  shift(delta: number, modulus?: number): CipherWordInterface;
  slice(start?: number, end?: number): CipherWordInterface;
  reverse(): CipherWordInterface;
  equals(other: CipherWordInterface): boolean;
  toArray(): readonly number[];
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Deep Immutability:** Internal arrays are frozen using `Object.freeze()`. Mutations from the outside are completely impossible.
4. **Input Defense:** Constructor clones incoming arrays defensively before freezing.
5. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
6. **Deterministic Testing:** Test suites verify behavioral edge cases: empty groups, single-word groups, ragged matrices, and negative index lookups.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/core/word-group/`
  - Types: `geometry/src/core/word-group/word-group.types.ts`
  - Tests: `geometry/src/core/word-group/word-group.test.ts`
  - Pure Implementation: `geometry/src/core/word-group/word-group.ts`
  - Barrel Export: `geometry/src/core/word-group/index.ts`
- Neighboring Reference:
  - `geometry/src/core/cipher-word/index.ts`
  - `geometry/src/domain/errors/index.ts`
