# Pre-Compiled Zero-Discovery Context: TB-141 Dual-Word Cross-Tensor Generator Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `dualWordCrossTensor` operates at **Step 38d (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It constructs the 2D matrix canvas that marries two independent linguistic streams into a unified coordinate grid.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { generateDualWordMatrix, type DualWordMatrixResult } from "@geometry/matrix-sdk";

// 1. Cross two 3-letter triads into a 3x3 macro matrix
const matrix3x3: DualWordMatrixResult = generateDualWordMatrix("אמת", "חסד", {
  operator: "add"
});
console.log(matrix3x3.dimensions); // { rows: 3, cols: 3 }
console.log(matrix3x3.matrix);     // [[7, 14, 3], [19, 4, 15], [6, 13, 2]]

// 2. Cross two 9-letter fractal vectors into a 9x9 matrix
const matrix9x9 = generateDualWordMatrix(nineLetterVec1, nineLetterVec2);
console.log(matrix9x9.dimensions); // { rows: 9, cols: 9 }

// 3. Inspection formatters
console.log(matrix3x3.toString()); // "DualWordMatrix(3x3, operator=add, grandSum=83)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The outer-product tensor formula: $M_{i,j} = (a_i \star b_j) \pmod{22}$.
- Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation guarantees.
- Complexity: $O(R \times C)$ time and space.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`dual-word-cross-tensor.types.ts`)
```typescript
export type MatrixOperator = "add" | "subtract" | "multiply";

export interface DualWordMatrixOptions {
  readonly operator?: MatrixOperator; // default: "add"
}

export interface DualWordMatrixResult {
  readonly word1: readonly number[];
  readonly word2: readonly number[];
  readonly dimensions: { readonly rows: number; readonly cols: number };
  readonly matrix: readonly (readonly number[])[];
  readonly operator: MatrixOperator;
  readonly grandSum: number;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type GenerateDualWordMatrixFn = (
  word1: readonly number[] | string,
  word2: readonly number[] | string,
  options?: DualWordMatrixOptions
) => DualWordMatrixResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Safe Modulo:** Negative numbers strictly reduced via `((n % 22) + 22) % 22`.
3. **Deep Freezing:** All rows and matrices frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/index.ts`
