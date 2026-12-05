# Pre-Compiled Zero-Discovery Context: TB-35 Pairwise Partition Involution Quad (Kama Sutra)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Pairwise Partition Involution (Kama Sutra) occupies **Step 36** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE KAMA SUTRA SITS                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC confirms monoalphabetic substitution)        │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 1 — Monoalphabetic & Modular Involutions:                        │
│   ├── Step 31: Single Step Shift (Caesar / Avgad)                                      │
│   ├── Step 32: Reciprocal Affine Reflection (Atbash)                                   │
│   ├── Step 33: Bipartite Block Shift (Albam)                                           │
│   ├── Step 34: Paired Subgroup Involution (Achbi)                                      │
│   ├── Step 35: Complementary Tens Equivalence (Atbah)                                  │
│   ├── Step 36: Pairwise Partition Involution (Kama Sutra) (THIS COMPONENT)             │
│   └── Step 37: General Modular Affine Mapping                                          │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Hebrew Phonetic Soundex, Negative Sieve)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Identifies monoalphabetic substitution characteristics.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexical Sieve (Steps 41–45): Tests arbitrary pair partitions against ancient lexicons.
- Branching Hypothesis Tree (Steps 46–50): Records reciprocal pair substitution branches.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  pairwisePartitionInvolution, 
  PairwisePartitionInvolutionCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const pairs: readonly (readonly [string, string])[] = [
  ["א", "ש"], ["ב", "ת"], ["ג", "ר"], ["ד", "ק"]
];
const cipher = new PairwisePartitionInvolutionCipher(pairs, { strictDisjointCheck: true });

// Or from numerical token pairs in Ring Z/22Z:
const numPairs: readonly (readonly [number, number])[] = [[0, 20], [1, 21], [2, 19]];
const numCipher = PairwisePartitionInvolutionCipher.fromNumericalPairs(numPairs, 22);

// 2. Self-Inversion Guarantee (Involution: f(f(x)) === x)
const plaintext = "אבגד";
const ciphertext = cipher.transform(plaintext);          // "שתרק"
const recovered = cipher.transform(ciphertext);          // "אבגד" (Exact involution)

// 3. Vector Transformations
const word = new CipherWord([0, 1]); // א, ב
const encWord = numCipher.transformWord(word); // ש, ת

// 4. Native Iterable Ergonomics
// Iterates over all partition pairs
for (const [a, b] of cipher) {
  console.log(`Partition pair: ${a} <-> ${b}`);
}

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "PairwisePartitionInvolutionCipher(pairs=4, unmapped='identity')"
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `pairwise-partition-involution.types.ts` and `pairwise-partition-involution.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Invariant Proofs

### 1. General Pairwise Partition Formulation
Let $\Sigma$ be an alphabet and $\mathcal{P} = \{(a_1, b_1), \dots, (a_k, b_k)\}$ be disjoint 2-element subsets of $\Sigma$ where $a_i \ne b_i$ and $\{a_i, b_i\} \cap \{a_j, b_j\} = \emptyset$ for $i \ne j$.
The permutation $\pi: \Sigma \to \Sigma$ defined by:
$$\pi(x) = \begin{cases} b_i & \text{if } x = a_i \\ a_i & \text{if } x = b_i \\ x & \text{otherwise (identity fallback)} \end{cases}$$

### 2. Involution Theorem Proof
Since all pairs are disjoint 2-cycles:
$$\pi(\pi(x)) = x \quad \forall x \in \Sigma$$
Hence $\pi \equiv \pi^{-1}$.

---

## 5. Pre-Extracted Type Contracts (`pairwise-partition-involution.types.ts`)

```typescript
export interface PairwiseOptions {
  readonly strictDisjointCheck?: boolean; // default true
  readonly unmappedFallback?: 'identity' | 'throw'; // default 'identity'
  readonly modulus?: number; // default 22
}

export interface PairwisePartitionInvolutionCipherInterface<T extends number | string> extends Iterable<readonly [T, T]> {
  readonly pairs: readonly (readonly [T, T])[];
  readonly pairCount: number;
  readonly isInvolution: boolean;

  transform(input: string): string;
  transformVector(input: readonly number[]): readonly number[];
  transformWord<W>(word: W): W;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Disjoint Pair Validation:** Throw `OverlappingPairError` if any symbol appears in multiple pairs when `strictDisjointCheck` is enabled.
4. **Self-Inversion Invariant:** `transform(transform(x)) === x` must hold for all inputs.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/`
  - Types: `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/index.ts`
