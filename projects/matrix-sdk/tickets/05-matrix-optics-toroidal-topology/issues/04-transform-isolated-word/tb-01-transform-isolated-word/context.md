# Pre-Compiled Zero-Discovery Context: TB-19 `transformIsolatedWord` Optics Quad

- **Target Workspace:** `geometry/src/core/optics/transform-isolated-word/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `transformIsolatedWord` serves as the **Pure Functional Optic Lens / Matrix Updater (Step 14: Matrix Optics & Topology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE transformIsolatedWord SITS                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `Phrase.toMatrix()` / `WordGroup.toMatrix()` (2D matrix of word vectors)            │
│                                                                                        │
│ 2. Step 14: Pure Functional Lens Update:                                               │
│    `transformIsolatedWord(matrix, k, f)` updates row $k$ with morphism $f$             │
│    $$\mathbf{w}'_i = f(\mathbf{w}_i) \text{ for } i=k, \quad \mathbf{w}_i \text{ otherwise}$$ │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Targeted Word-Level Ciphers (e.g. Atbash on a single key word)                  │
│    ├── Morphological Variant Substitution in Phrase Matrices (Qeri-Ketiv insertion)   │
│    └── Cryptanalytic Hypothesis Branching (forking matrix states per word change)      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Rather than mutating matrix arrays in-place (which violates mathematical purity), `transformIsolatedWord` acts as a functional lens (`effect/Array` or immutable array updater). It applies a transformation morphism strictly to a single targeted word row vector while preserving all other rows by reference, returning a fresh deeply-frozen matrix.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect composable, immutable matrix lenses with negative row indexing and type safety.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { transformIsolatedWord } from "@geometry/matrix-sdk";

// 1. Transforming an Isolated Word Row
const matrix = [
  [1, 13, 20],   // Row 0
  [12, 11, 4]    // Row 1
];

// Inverting Row 0 via Atbash (23 - x in Ring Z/22Z)
const updated = transformIsolatedWord(matrix, 0, word =>
  word.map(val => 23 - val)
);
console.log(updated[0]); // [22, 10, 3] (Row 0 transformed)
console.log(updated[1]); // [12, 11, 4] (Row 1 preserved)

// 2. Negative Row Index Support (-1 for last word)
const updatedLast = transformIsolatedWord(matrix, -1, word =>
  [...word].reverse()
);
console.log(updatedLast[1]); // [4, 11, 12]

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const residues = updatedLast[1].map(n => ((n % 22) + 22) % 22);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `transform-isolated-word/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: Functional lens morphism $M' = \text{updateAt}(M, k, f)$.
- Asymptotic time and space complexities ($O(m + L_k)$ where $m$ is row count and $L_k$ is the target row length).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`transform-isolated-word.types.ts`)

```typescript
/**
 * Transformation function signature applied to a single word row vector.
 */
export type WordTransformFn<T> = (word: readonly T[]) => readonly T[];

/**
 * Pure functional contract for transforming a targeted row in a 2D matrix.
 */
export type TransformIsolatedWordFn = <T>(
  matrix: readonly (readonly T[])[],
  rowIndex: number,
  transformFn: WordTransformFn<T>
) => readonly (readonly T[])[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Negative Index Normalization:** Negative indices wrap from the end (e.g. `-1` refers to `matrix.length - 1`).
2. **Out-of-Bounds Invariant:** If `rowIndex` is out of bounds, returns a shallow copy of the matrix without throwing.
3. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
4. **Deep Immutability:** Returned matrix and transformed row are frozen using `Object.freeze()`.
5. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
6. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/optics/transform-isolated-word/`
  - Types: `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.types.ts`
  - Tests: `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.test.ts`
  - Pure Implementation: `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.ts`
  - Barrel Export: `geometry/src/core/optics/transform-isolated-word/index.ts`
