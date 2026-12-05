# Pre-Compiled Zero-Discovery Context: TB-07 `CipherWord` 1D Numerical Vector Quad

- **Target Workspace:** `geometry/src/core/cipher-word/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `CipherWord` is the **primitive 1D numerical vector entity (Steps 1–5: Ingestion & Normalization)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE CipherWord SITS                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Text Ingestion & Parsing:                                                           │
│    `newPhrase` converts text words into individual `CipherWord` 1D numerical vectors   │
│                                                                                        │
│ 2. Batch Assembly:                                                                     │
│    Multiple `CipherWord` instances compose into `WordGroup` (2D matrix) and `Phrase`   │
│                                                                                        │
│ 3. Downstream Consumers of CipherWord:                                                 │
│    ├── Classical Monoalphabetic Involutions (Atbash, Albam, Caesar shifts)             │
│    ├── Polygraphic & Matrix Ciphers (Playfair, Hill, Two-Square vector blocks)         │
│    ├── Linguistic Spelling Variants (Plene/Defective mater lectionis insertion)        │
│    └── Cryptanalytic Profiling (Frequency Chi-Square, Autocorrelation lags)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`CipherWord` encapsulates a word as a discrete 1D vector of integers $\mathbf{w} = (w_0, w_1, \dots, w_{k-1}) \in \mathbb{Z}^k$ subject to alphabet ring arithmetic (such as Ring $\mathbb{Z}/22\mathbb{Z}$).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent API with constructor flexibility, immutable chaining, native array spread and iteration, safe modulo arithmetic, and inspection formatting.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { CipherWord } from "@geometry/matrix-sdk";

// 1. Flexible Construction
const word1 = new CipherWord([1, 13, 20]); // Alef, Mem, Resh
const word2 = CipherWord.from([12, 11, 4]); // Lamed, Kaf, Dalet

// 2. Fluent Chaining & Ring Z/22Z Modular Arithmetic
// Safe Hebrew modulo formula: ((n % 22) + 22) % 22
const caesarShifted = word1
  .shift(3) // Shifts each letter +3 mod 22
  .reverse(); // Reverses character vector

// 3. Native Iterable Ergonomics
for (const val of word1) {
  console.log("Letter ordinal:", val);
}
const spread = [...word1]; // [1, 13, 20]

// 4. Safe Element Access (Negative Index Support)
const firstLetter = word1.at(0); // 1
const lastLetter = word1.at(-1); // 20
const outOfBounds = word1.at(99); // undefined

// 5. Diagnostics & Serialization
console.log(word1.toString()); // "CipherWord([1, 13, 20])"
console.log(word1.toJSON()); // [1, 13, 20]
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every method and property in `cipher-word/` must feature exhaustive TSDoc comments containing:
- Mathematical equations in LaTeX (e.g. Ring $\mathbb{Z}/22\mathbb{Z}$ transformation: $w'_i = ((w_i + \delta) \pmod{22} + 22) \pmod{22}$).
- Asymptotic time and space complexities ($O(k)$ for length $k$).
- Parameter descriptions and immutable instance return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`cipher-word.types.ts`)

```typescript
/**
 * Safe Hebrew modulo Ring Z/22Z helper.
 * Computes ((n % 22) + 22) % 22.
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Public interface defining the complete contract of the CipherWord domain entity.
 */
export interface CipherWordInterface extends Iterable<number> {
  /** Internal raw numerical values (deep frozen). */
  readonly values: readonly number[];
  /** Number of characters/elements in the word vector. */
  readonly length: number;
  /** True if the word contains zero elements. */
  readonly isEmpty: boolean;

  /**
   * Retrieves the numerical value at the specified index.
   * Supports negative indices (e.g. -1 for the terminal character).
   */
  at(index: number): number | undefined;

  /**
   * Shifts all elements by delta in modular Ring Z/mZ (default m=22).
   * Adheres strictly to safe modulo: ((val + delta) % modulus + modulus) % modulus.
   */
  shift(delta: number, modulus?: number): CipherWordInterface;

  /**
   * Reverses the order of the numerical elements.
   */
  reverse(): CipherWordInterface;

  /**
   * Slices a sub-vector, returning a new CipherWord.
   */
  slice(start?: number, end?: number): CipherWordInterface;

  /**
   * Pure map transformation over elements, returning a new CipherWord.
   */
  map(fn: (val: number, index: number) => number): CipherWordInterface;

  /**
   * Compares equality with another CipherWord instance.
   */
  equals(other: CipherWordInterface): boolean;

  /**
   * Returns a copy of the numerical values as a standard JavaScript array.
   */
  toArray(): readonly number[];

  /**
   * Formats as a clean diagnostic string (e.g. "CipherWord([1, 13, 20])").
   */
  toString(): string;

  /**
   * JSON serialization format.
   */
  toJSON(): readonly number[];
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Deep Immutability:** Internal `values` array is frozen with `Object.freeze()`.
2. **Defensive Copying:** Constructor clones input arrays defensively.
3. **Safe Modulo Guarantee:** All modular shifts enforce Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/cipher-word/`
  - Types: `geometry/src/core/cipher-word/cipher-word.types.ts`
  - Tests: `geometry/src/core/cipher-word/cipher-word.test.ts`
  - Pure Implementation: `geometry/src/core/cipher-word/cipher-word.ts`
  - Barrel Export: `geometry/src/core/cipher-word/index.ts`
- Neighboring Reference:
  - `geometry/src/domain/errors/index.ts`
