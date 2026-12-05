# Pre-Compiled Zero-Discovery Context: TB-16 `isolateFirstLetter` Optics Quad (Rashei Tevot)

- **Target Workspace:** `geometry/src/core/optics/isolate-first-letter/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `isolateFirstLetter` serves as the **Acrostic Projection Optic (Step 11: Matrix Optics & Topology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE isolateFirstLetter SITS                       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `Phrase.toMatrix()` / `WordGroup.toMatrix()` (2D rectangular or ragged matrices)    │
│                                                                                        │
│ 2. Step 11: Acrostic Initial Column Extraction:                                        │
│    `isolateFirstLetter(matrix)` projects column 0 across all word rows                 │
│    $$\mathbf{a}_{\text{first}} = (w_{0,0}, w_{1,0}, \dots, w_{m-1, 0})$$               │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Rashei Tevot Classical Hebrew Acrostic Solvers (Kabbalistic acrostics)          │
│    ├── Keystone Root Pattern Discovery (validating covenant word headers)             │
│    └── Cryptanalytic Frequency Profiling on initial character distributions            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In Hebrew scribal cryptanalysis, *Rashei Tevot* (רָאשֵׁי תֵּבוֹת, "heads of words") extracts the initial letter of every word in a passage to reveal an enciphered root or divine epithet. Mathematically, it corresponds to the projection $\pi_0: \mathcal{M}_{m \times n} \to \mathbb{Z}^m$ mapping each row vector $\mathbf{w}_i$ to its initial coordinate $w_{i,0}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect generic, type-safe optical lenses that operate cleanly on numbers, strings, or `WordGroup` instances.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { isolateFirstLetter, WordGroup } from "@geometry/matrix-sdk";

// 1. Extracting Acrostic Letters from Numerical Matrix
const matrix = [
  [2, 20, 1],   // ברא
  [1, 12, 5],   // אלה
  [10, 21, 15]  // יתה
];
const acrostic = isolateFirstLetter(matrix);
console.log(acrostic); // [2, 1, 10] (Bet, Alef, Yod)

// 2. Handling Ragged Matrices and Empty Rows
const ragged = [[1, 2], [], [3, 4, 5]];
const safeAcrostic = isolateFirstLetter(ragged, { skipEmptyRows: true });
console.log(safeAcrostic); // [1, 3]

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const residues = acrostic.map(n => ((n % 22) + 22) % 22);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `isolate-first-letter/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: Vector projection $\mathbf{a}_{\text{first}} = (w_{0,0}, w_{1,0}, \dots, w_{m-1, 0})$ where $w_{i,0} = M_{i,0}$.
- Asymptotic time and space complexities ($O(m)$ where $m$ is the row count).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`isolate-first-letter.types.ts`)

```typescript
/**
 * Configuration options for letter isolation optics.
 */
export interface IsolateLetterOptions {
  /** If true, rows with length 0 are skipped rather than returning undefined. Default false. */
  readonly skipEmptyRows?: boolean;
}

/**
 * Pure functional contract for isolating the first element (column 0) of every row.
 */
export type IsolateFirstLetterFn = <T>(
  matrix: readonly (readonly T[])[],
  options?: IsolateLetterOptions
) => readonly T[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Boundary Safety:** If a row is empty and `skipEmptyRows` is false, it is safely omitted or throws a typed error according to options.
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned array is frozen using `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/optics/isolate-first-letter/`
  - Types: `geometry/src/core/optics/isolate-first-letter/isolate-first-letter.types.ts`
  - Tests: `geometry/src/core/optics/isolate-first-letter/isolate-first-letter.test.ts`
  - Pure Implementation: `geometry/src/core/optics/isolate-first-letter/isolate-first-letter.ts`
  - Barrel Export: `geometry/src/core/optics/isolate-first-letter/index.ts`
