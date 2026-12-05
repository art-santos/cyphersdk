# Pre-Compiled Zero-Discovery Context: TB-18 `isolateCenterLetter` Optics Quad (Toch Tevot)

- **Target Workspace:** `geometry/src/core/optics/isolate-center-letter/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `isolateCenterLetter` serves as the **Medial Kernel Projection Optic (Step 13: Matrix Optics & Topology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE isolateCenterLetter SITS                      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `Phrase.toMatrix()` / `WordGroup.toMatrix()` (Ragged or rectangular matrices)       │
│                                                                                        │
│ 2. Step 13: Medial Kernel Extraction (Toch Tevot):                                     │
│    `isolateCenterLetter(matrix)` extracts median character per row:                    │
│    $$c_i = \lfloor L_i / 2 \rfloor \quad \text{or} \quad \lfloor (L_i - 1) / 2 \rfloor$$ │
│    $$\mathbf{a}_{\text{center}} = (w_{0, c_0}, w_{1, c_1}, \dots, w_{m-1, c_{m-1}})$$  │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Toch Tevot Cabalistic Central Kernel Analyzers (extracting interior keys)       │
│    ├── Symmetrical Polygon Detection (palindromic & concentric ray tracing)            │
│    └── Cryptanalytic Median Profiling across odd/even word lengths                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In esoteric cryptanalysis, *Toch Tevot* (תּוֹךְ תֵּבוֹת, "insides/middles of words") extracts the center or median letter of each word. For an odd-length word of length $2k+1$, the median is uniquely at index $k$. For an even-length word of length $2k$, convention permits selecting either the upper median index $k$ (default) or lower median $k-1$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect clean median calculations with options for odd/even parity handling and immutability.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { isolateCenterLetter } from "@geometry/matrix-sdk";

// 1. Extracting Center Letters from Odd and Even Words
const matrix = [
  [1, 13, 20],      // length 3 (odd) -> center index 1 -> 13 (Mem)
  [2, 20, 1, 21]    // length 4 (even) -> default upper median index 2 -> 1 (Alef)
];
const center = isolateCenterLetter(matrix);
console.log(center); // [13, 1]

// 2. Using Lower Median Option for Even Length Words
const lowerCenter = isolateCenterLetter(matrix, { lowerMedian: true });
console.log(lowerCenter); // [13, 20] (lower median for row 2 is index 1 -> 20)

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const residues = center.map(n => ((n % 22) + 22) % 22);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `isolate-center-letter/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: Medial index $c_i = \lfloor L_i / 2 \rfloor$ (upper median) or $\lfloor (L_i - 1) / 2 \rfloor$ (lower median), vector $\mathbf{a}_{\text{center}} = (w_{0, c_0}, \dots, w_{m-1, c_{m-1}})$.
- Asymptotic time and space complexities ($O(m)$ where $m$ is row count).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`isolate-center-letter.types.ts`)

```typescript
/**
 * Configuration options for center letter isolation optics.
 */
export interface CenterLetterOptions {
  /** If true, for even-length rows use lower median floor((L-1)/2); if false, use upper median floor(L/2). Default false. */
  readonly lowerMedian?: boolean;
  /** If true, rows with length 0 are skipped rather than returning undefined. Default false. */
  readonly skipEmptyRows?: boolean;
}

/**
 * Pure functional contract for isolating the center/median element of every row.
 */
export type IsolateCenterLetterFn = <T>(
  matrix: readonly (readonly T[])[],
  options?: CenterLetterOptions
) => readonly T[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Parity Determinism:** For odd $L$, upper and lower medians are mathematically identical: $\lfloor (2k+1)/2 \rfloor = k = \lfloor 2k/2 \rfloor$.
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned array is frozen using `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/optics/isolate-center-letter/`
  - Types: `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.types.ts`
  - Tests: `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.test.ts`
  - Pure Implementation: `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.ts`
  - Barrel Export: `geometry/src/core/optics/isolate-center-letter/index.ts`
