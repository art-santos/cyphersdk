# Pre-Compiled Zero-Discovery Context: TB-145 Chiral Boustrophedon Weave Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `chiralBoustrophedonWeave` operates at **Step 38h (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It introduces alternating directional scans across matrix tiers, reproducing the ancient chiral folding of the Shem HaMephorash.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { weaveBoustrophedon, type BoustrophedonWeaveResult } from "@geometry/matrix-sdk";

// 1. Weave 3x3 matrix alternating odd rows
const woven: BoustrophedonWeaveResult = weaveBoustrophedon([
  [1, 2, 3],
  [4, 5, 6], // will reverse to [6, 5, 4]
  [7, 8, 9]
]);
console.log(woven.matrix[1]); // [6, 5, 4]

// 2. Involution verification (double weave restores original)
const restored = weaveBoustrophedon(woven.matrix);
console.log(restored.matrix[1]); // [4, 5, 6]

// 3. Inspection formatters
console.log(woven.toString()); // "BoustrophedonWeave(3x3, reversedRows=[1])"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The Boustrophedon alternating row reflection formula: $M'[r, :] = \begin{cases} M[r, :] & r \text{ even} \\ \text{reverse}(M[r, :]) & r \text{ odd} \end{cases}$.
- Involution property proof: $W(W(M)) \equiv M$.
- Complexity: $O(R \times C)$ linear time.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`chiral-boustrophedon-weave.types.ts`)
```typescript
export interface BoustrophedonWeaveOptions {
  readonly axis?: "rows" | "columns"; // default: "rows"
}

export interface BoustrophedonWeaveResult {
  readonly matrix: readonly (readonly number[])[];
  readonly reversedIndices: readonly number[];
  readonly axis: "rows" | "columns";
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type WeaveBoustrophedonFn = (
  matrix: readonly (readonly number[])[],
  options?: BoustrophedonWeaveOptions
) => BoustrophedonWeaveResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Deep Immutability:** All rows and matrices frozen with `Object.freeze()`.
3. **Purity:** Does not mutate original matrix in place.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/index.ts`
