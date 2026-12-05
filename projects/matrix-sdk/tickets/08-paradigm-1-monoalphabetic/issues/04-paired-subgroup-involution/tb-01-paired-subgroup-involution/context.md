# Pre-Compiled Zero-Discovery Context: TB-33 Paired Subgroup Involution Quad (Achbi)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Paired Subgroup Involution (Achbi) occupies **Step 34** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE ACHBI SITS                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC confirms monoalphabetic substitution)        │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 1 — Monoalphabetic & Modular Involutions:                        │
│   ├── Step 31: Single Step Shift (Caesar / Avgad)                                      │
│   ├── Step 32: Reciprocal Affine Reflection (Atbash)                                   │
│   ├── Step 33: Bipartite Block Shift (Albam)                                           │
│   ├── Step 34: Paired Subgroup Involution (Achbi Involution) (THIS COMPONENT)          │
│   ├── Step 35: Complementary Tens Equivalence (Atbah)                                  │
│   └── Steps 36–37: Kama Sutra & General Modular Affine Mapping                         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Hebrew Phonetic Soundex, Negative Sieve)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Confirms monoalphabetic cipher behavior.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexical Sieve (Steps 41–45): Filters candidate plaintexts against Hebrew dictionary.
- Branching Hypothesis Tree (Steps 46–50): Records Achbi substitution branches.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  pairedSubgroupInvolution, 
  PairedSubgroupInvolutionCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const achbi = new PairedSubgroupInvolutionCipher(); // Canonical Hebrew Achbi involution
const customAchbi = PairedSubgroupInvolutionCipher.fromSubgroupPairs([
  [0, 7], [1, 8], [2, 9], [3, 10], [4, 6]
]);

// 2. Self-Inversion Guarantee (Involution: f(f(x)) === x)
const plaintext = "אחבי";
const ciphertext = achbi.transform(plaintext);          // "חאטג"
const recovered = achbi.transform(ciphertext);          // "אחבי" (Exact involution)

// 3. Vector Transformations
const word = new CipherWord([0, 7]); // א, ח
const encWord = achbi.transformWord(word); // ח, א

// 4. Native Iterable Ergonomics
// Iterates over all subgroup pairs
for (const pair of achbi) {
  console.log(`Subgroup Pair: ${pair.charA} <-> ${pair.charB} (${pair.indexA} <-> ${pair.indexB})`);
}

// 5. Inspection & Diagnostic Formatters
console.log(achbi.toString());     // "PairedSubgroupInvolutionCipher(pairs=10, fixedPoints=[5, 16], name='Achbi')"
const json = achbi.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `paired-subgroup-involution.types.ts` and `paired-subgroup-involution.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Invariant Proofs

### 1. Paired Subgroup Partition (Achbi)
The 22-letter alphabet is partitioned into two 11-letter subgroups $G_1 = \{0 \dots 10\}$ and $G_2 = \{11 \dots 21\}$.
Within $G_1$ (0-indexed):
- $0 \leftrightarrow 7$ (א $\leftrightarrow$ ח)
- $1 \leftrightarrow 8$ (ב $\leftrightarrow$ ט)
- $2 \leftrightarrow 9$ (ג $\leftrightarrow$ י)
- $3 \leftrightarrow 10$ (ד $\leftrightarrow$ כ)
- $4 \leftrightarrow 6$ (ה $\leftrightarrow$ ז)
- $5$ (ו) fixed point
Within $G_2$ (parallel shifted by $+11$):
- $11 \leftrightarrow 18$ (ל $\leftrightarrow$ ק)
- $12 \leftrightarrow 19$ (מ $\leftrightarrow$ ר)
- $13 \leftrightarrow 20$ (נ $\leftrightarrow$ ש)
- $14 \leftrightarrow 21$ (ס $\leftrightarrow$ ת)
- $15 \leftrightarrow 17$ (ע $\leftrightarrow$ צ)
- $16$ (פ) fixed point

### 2. Involution Theorem Proof
Because all mappings are disjoint transpositions $(a_i, b_i)$ and fixed points $(c_j)$:
$$\pi(\pi(x)) = x \quad \forall x \in [0, 21]$$

---

## 5. Pre-Extracted Type Contracts (`paired-subgroup-involution.types.ts`)

```typescript
export interface SubgroupPair {
  readonly indexA: number;
  readonly indexB: number;
  readonly charA: string;
  readonly charB: string;
  readonly subgroup: 1 | 2;
}

export interface AchbiOptions {
  readonly customPairs?: readonly (readonly [number, number])[];
  readonly modulus?: number; // default 22
}

export interface PairedSubgroupInvolutionCipherInterface extends Iterable<SubgroupPair> {
  readonly modulus: number;
  readonly pairs: readonly SubgroupPair[];
  readonly fixedPoints: readonly number[];
  readonly isInvolution: boolean;

  transform(input: string): string;
  transformVector(input: readonly number[]): readonly number[];
  transformWord<T>(word: T): T;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** Safe mapping within Ring $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22`.
4. **Self-Inversion Invariant:** `transform(transform(x)) === x` must hold for all inputs.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/`
  - Types: `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/index.ts`
