# Pre-Compiled Zero-Discovery Context: TB-140 Recursive Miluy d'Miluy IFS Engine Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `recursiveMiluyIfs` operates at **Step 38c (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It implements Barnsley's Iterated Function System (IFS) substitution rules across letter sequences, scaling length by $3^k$ across recursive depth levels.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { expandMiluyRecursive, type RecursiveMiluyResult } from "@geometry/matrix-sdk";

// 1. Recursive expansion of letter Aleph to depth 2 (9 letters)
const result: RecursiveMiluyResult = expandMiluyRecursive("א", { depth: 2 });
console.log(result.depth);      // 2
console.log(result.vector.length); // 9 (אלף למד פאה)
console.log(result.text);       // "אלפלמדפאה"

// 2. Depth 3 expansion (27 letters = 3x3x3 Cube volume)
const depth3 = expandMiluyRecursive("א", { depth: 3 });
console.log(depth3.vector.length); // 27

// 3. Inspection formatters
console.log(result.toString()); // "RecursiveMiluyResult(depth=2, length=9)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The fractal self-similarity substitution rule: $L(k) = L_0 \times 3^k$.
- Complexity: $O(L_0 \times 3^k)$ time and space.
- Bounded recursion depth invariants ($k \in [0..4]$).
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`recursive-miluy-ifs.types.ts`)
```typescript
export interface RecursiveMiluyNode {
  readonly char: number;
  readonly glyph: string;
  readonly depth: number;
  readonly children: readonly RecursiveMiluyNode[];
}

export interface RecursiveMiluyResult {
  readonly originalInput: readonly number[];
  readonly depth: number;
  readonly vector: readonly number[];
  readonly text: string;
  readonly rootNodes: readonly RecursiveMiluyNode[];
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export interface RecursiveMiluyOptions {
  readonly depth?: number; // default 1, max 4
}

export type ExpandMiluyRecursiveFn = (
  input: readonly number[] | string,
  options?: RecursiveMiluyOptions
) => RecursiveMiluyResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Bounds Protection:** Throws `RangeError` if depth $< 0$ or depth $> 4$.
3. **Deep Freezing:** Result object and arrays frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/index.ts`
