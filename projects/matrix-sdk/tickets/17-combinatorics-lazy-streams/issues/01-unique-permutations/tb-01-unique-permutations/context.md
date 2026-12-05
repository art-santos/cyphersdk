# Pre-Compiled Zero-Discovery Context: TB-96 Unique Permutations with Pruning Quad

- **Target Workspace:** `geometry/src/combinatorics/unique-permutations/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `uniquePermutations` sits at **Step 41 (Combinatorics & Multiset Anagram Permutations / Gilgul)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE uniquePermutations SITS                       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   ├── Step 42: [Linguistic Filtration] ──► Hebrew Soundex & local dictionary filters  │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Consonantal anagram roots, letter arrays from `CipherWord`, or numeric cell values from `Grid`.
- **Downstream Consumers:**
  - `vowelInterleaving`: Consonantal anagram sequences are subsequently interleaved with vowel points.
  - `lexicalDictionary`: Permutations are filtered against offline SQLite Hebrew lexicon.
  - `PatternEngine`: Permuted token sequences are tested for keystone junctions and Eulerian paths.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { uniquePermutations, type PermutationOptions } from "@geometry/matrix-sdk";

// 1. Permute multiset of numbers (e.g. [1, 2, 2])
const numericPerms = uniquePermutations([1, 2, 2]);
console.log(numericPerms);
// [
//   [1, 2, 2],
//   [2, 1, 2],
//   [2, 2, 1]
// ] (exactly 3! / 2! = 3 unique outcomes, no duplicates)

// 2. Permute Hebrew letter string (Gilgul)
const letterPerms = uniquePermutations(["א", "מ", "ת"]);
console.log(letterPerms.length);                          // 3! = 6 unique permutations

// 3. With Early-Limit Option
const options: PermutationOptions = { limit: 100 };
const limited = uniquePermutations([1, 2, 3, 4, 5], options);
console.log(limited.length);                              // 100
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical multiset permutation formula:
  $$\text{Unique Permutations}(S) = \frac{N!}{\prod_{i=1}^m k_i!}$$
- Heap's algorithm with duplicate subtree pruning.
- Algorithmic complexity ($O(N! / \prod k_i!)$ time and space).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`unique-permutations.types.ts`)

```typescript
/**
 * Configuration options for permutation generation.
 */
export interface PermutationOptions {
  /** Maximum number of permutations to return before terminating search. */
  readonly limit?: number;
}

/**
 * Public function contract for unique multiset permutations.
 */
export type UniquePermutationsFn = <T>(
  items: readonly T[],
  options?: PermutationOptions
) => readonly (readonly T[])[];
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Exact Multiset Count:** Generates exactly $\frac{N!}{\prod k_i!}$ permutations without duplicates when items contain repeating values.
2. **Defensive Immutability:** Input array is never modified. All output arrays are deep-frozen via `Object.freeze()`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/combinatorics/unique-permutations/`
  - Types: `geometry/src/combinatorics/unique-permutations/unique-permutations.types.ts`
  - Tests: `geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`
  - Implementation: `geometry/src/combinatorics/unique-permutations/unique-permutations.ts`
  - Barrel Export: `geometry/src/combinatorics/unique-permutations/index.ts`
