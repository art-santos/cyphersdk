# Pre-Compiled Zero-Discovery Context: TB-149 Power Point Sierpinski Sieve Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `powerPointSierpinskiSieve` operates at **Step 38l (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It calculates the Rule-of-Thirds focal power points and isolates the 72 outer perimeter cells of the $9 \times 9$ Sierpinski carpet.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { applySierpinski72Sieve, type Sierpinski72Result } from "@geometry/matrix-sdk";

// 1. Sieve a 9x9 fractal matrix
const result: Sierpinski72Result = applySierpinski72Sieve(matrix9x9);
console.log(result.powerPoints.length); // 4 [(3,3), (3,6), (6,3), (6,6)]
console.log(result.perimeterCells.length); // 72
console.log(result.sanctuaryCells.length); // 9

// 2. Inspection formatters
console.log(result.toString()); // "Sierpinski72Result(perimeter=72, sanctuary=9, powerPoints=4)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The Sierpinski Carpet partition formula: $81 - 9 = 72$.
- The Rule-of-Thirds power point calculation: $(p_1, p_2) \in \{\lfloor N/3 \rfloor, \lfloor 2N/3 \rfloor\}^2$.
- Complexity: $O(N^2)$ linear time in matrix size.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`power-point-sierpinski-sieve.types.ts`)
```typescript
export interface PowerPointCoord {
  readonly row: number;
  readonly col: number;
  readonly label: string;
}

export interface SierpinskiCell {
  readonly row: number;
  readonly col: number;
  readonly value: number;
  readonly quadrantIndex: number;
}

export interface Sierpinski72Result {
  readonly matrixSize: number;
  readonly powerPoints: readonly PowerPointCoord[];
  readonly perimeterCells: readonly SierpinskiCell[];
  readonly sanctuaryCells: readonly SierpinskiCell[];
  readonly outerQuadrants: readonly (readonly SierpinskiCell[])[];
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type ApplySierpinski72SieveFn = (
  matrix: readonly (readonly number[])[]
) => Sierpinski72Result;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Cardinality Invariants:** Strictly 72 perimeter cells, 9 sanctuary cells, 4 power points.
3. **Deep Freezing:** All result arrays and records frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/index.ts`
