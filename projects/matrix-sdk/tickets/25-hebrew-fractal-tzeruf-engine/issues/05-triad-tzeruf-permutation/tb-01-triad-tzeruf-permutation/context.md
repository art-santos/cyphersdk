# Pre-Compiled Zero-Discovery Context: TB-142 Triad Tzeruf Permutation Engine Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `triadTzerufPermutation` operates at **Step 38e (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It powers the combinatorial exploration of all letter permutations ($3! = 6$) for every triad in the fractal matrix before lexicon verification.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { permuteTriad, type PermuteTriadResult } from "@geometry/matrix-sdk";

// 1. Permute distinct triad [0, 11, 16] (אלף)
const result: PermuteTriadResult = permuteTriad("אלף");
console.log(result.count); // 6
console.log(result.permutations.map(p => p.text));
// ["אלף", "אפל", "לאף", "לפא", "פאל", "פלא"]

// 2. Permute multiset triad with repeated letters [12, 9, 12] (מים)
const waterResult = permuteTriad("מים");
console.log(waterResult.count); // 3 ("מים", "ממי", "ימם")

// 3. Inspection formatters
console.log(result.toString()); // "PermuteTriadResult(source=אלף, unique=6, gematria=111)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The multinomial permutation formula: $P(S) = \frac{N!}{\prod k_i!}$.
- Complexity: $O(3! \cdot 3) = O(1)$ constant-bounded time.
- Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preserving mappings.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`triad-tzeruf-permutation.types.ts`)
```typescript
export interface TriadPermutationRecord {
  readonly vector: readonly [number, number, number];
  readonly text: string;
  readonly gematria: number;
}

export interface PermuteTriadResult {
  readonly sourceVector: readonly [number, number, number];
  readonly sourceText: string;
  readonly count: number;
  readonly permutations: readonly TriadPermutationRecord[];
  readonly gematria: number;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type PermuteTriadFn = (
  triad: readonly number[] | string
) => PermuteTriadResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Multiset deduplication:** Prunes redundant permutations for repeated letters.
3. **Deep Freezing:** All result arrays and records deeply frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/index.ts`
