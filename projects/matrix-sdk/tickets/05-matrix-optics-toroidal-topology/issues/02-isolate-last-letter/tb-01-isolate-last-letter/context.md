# Pre-Compiled Zero-Discovery Context: TB-17 `isolateLastLetter` Optics Quad (Sofei Tevot)

- **Target Workspace:** `geometry/src/core/optics/isolate-last-letter/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `isolateLastLetter` serves as the **Telestic Projection Optic (Step 12: Matrix Optics & Topology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE isolateLastLetter SITS                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `Phrase.toMatrix()` / `WordGroup.toMatrix()` (Ragged or rectangular matrices)       │
│                                                                                        │
│ 2. Step 12: Telestic Terminal Column Extraction:                                       │
│    `isolateLastLetter(matrix)` projects terminal element $(L_i - 1)$ per row           │
│    $$\mathbf{a}_{\text{last}} = (w_{0, L_0 - 1}, w_{1, L_1 - 1}, \dots, w_{m-1, L_{m-1} - 1})$$ │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Sofei Tevot Classical Hebrew Telestic Solvers (Terminal hidden keywords)        │
│    ├── Keystone Boundary Verification (checking boundary letter symmetries)           │
│    └── Cryptanalytic Frequency Profiling on word-final letter distributions            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In ancient cryptanalysis and medieval cabalistic texts, *Sofei Tevot* (סוֹפֵי תֵּבוֹת, "ends of words") extracts the final letter of every word in a passage. Unlike rectangular matrices where the column index is constant, natural language words have variable row lengths $L_i$, requiring dynamic terminal indexing $w_{i, L_i - 1}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect robust terminal letter extraction across ragged matrices with type safety and immutability.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { isolateLastLetter } from "@geometry/matrix-sdk";

// 1. Extracting Telestic Letters from Numerical Matrix
const matrix = [
  [2, 20, 1],       // ברא -> terminal is 1 (Alef)
  [1, 12, 5, 10, 13] // אלהים -> terminal is 13 (Mem)
];
const telestic = isolateLastLetter(matrix);
console.log(telestic); // [1, 13]

// 2. Handling Ragged Arrays with Empty Rows
const ragged = [["ש", "ל", "ם"], [], ["ע", "ל"]];
const safeTelestic = isolateLastLetter(ragged, { skipEmptyRows: true });
console.log(safeTelestic); // ["ם", "ל"]

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const residues = telestic.map(n => ((n % 22) + 22) % 22);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `isolate-last-letter/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: Vector projection $\mathbf{a}_{\text{last}} = (w_{0, L_0 - 1}, \dots, w_{m-1, L_{m-1} - 1})$.
- Asymptotic time and space complexities ($O(m)$ where $m$ is row count).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`isolate-last-letter.types.ts`)

```typescript
/**
 * Configuration options for letter isolation optics.
 */
export interface IsolateLetterOptions {
  /** If true, rows with length 0 are skipped rather than throwing. Default false. */
  readonly skipEmptyRows?: boolean;
}

/**
 * Pure functional contract for isolating the last element (column L_i - 1) of every row.
 */
export type IsolateLastLetterFn = <T>(
  matrix: readonly (readonly T[])[],
  options?: IsolateLetterOptions
) => readonly T[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Ragged Support:** Correctly handles variable row lengths $L_i$ without requiring rectangular padding.
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned array is frozen using `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/optics/isolate-last-letter/`
  - Types: `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.types.ts`
  - Tests: `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.test.ts`
  - Pure Implementation: `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.ts`
  - Barrel Export: `geometry/src/core/optics/isolate-last-letter/index.ts`
