# Pre-Compiled Zero-Discovery Context: TB-32 Bipartite Block Shift Quad (Albam / ROT11)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/bipartite-block-shift/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Bipartite Block Shift (Albam / ROT11) occupies **Step 33** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE ALBAM SITS                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC confirms monoalphabetic substitution)        │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 1 — Monoalphabetic & Modular Involutions:                        │
│   ├── Step 31: Single Step Shift (Caesar / Avgad)                                      │
│   ├── Step 32: Reciprocal Affine Reflection (Atbash)                                   │
│   ├── Step 33: Bipartite Block Shift (Albam / ROT11 Involution) (THIS COMPONENT)       │
│   ├── Step 34: Paired Subgroup Involution (Achbi)                                      │
│   ├── Step 35: Complementary Tens Equivalence (Atbah)                                  │
│   └── Steps 36–37: Kama Sutra & General Modular Affine Mapping                         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Hebrew Phonetic Soundex, Negative Sieve)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Identifies monoalphabetic substitution characteristics.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexical Sieve (Steps 41–45): Tests Albam transformations against canonical toponyms and lexicons.
- Branching Hypothesis Tree (Steps 46–50): Records Albam involution hypotheses.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  bipartiteBlockShift, 
  BipartiteBlockShiftCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const albam = new BipartiteBlockShiftCipher(22); // Hebrew 22-letter default (ROT11)
const rot13 = new BipartiteBlockShiftCipher(26); // Latin ROT13

// 2. Self-Inversion Guarantee (Involution: f(f(x)) === x)
const plaintext = "אלבם";
const ciphertext = albam.transform(plaintext);          // "לכשת"
const recovered = albam.transform(ciphertext);          // "אלבם" (Exact involution)

// 3. Vector Transformations
const word = new CipherWord([0, 11]); // א, ל
const encWord = albam.transformWord(word); // ל, א

// 4. Native Iterable Ergonomics
// Iterates over all 11 bipartite pairs (א <-> ל, ב <-> מ, ...)
for (const pair of albam) {
  console.log(`Pair: ${pair.charA} <-> ${pair.charB} (offset delta: ${pair.offset})`);
}

// 5. Inspection & Diagnostic Formatters
console.log(albam.toString());     // "BipartiteBlockShiftCipher(modulus=22, half=11, name='Albam')"
const json = albam.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `bipartite-block-shift.types.ts` and `bipartite-block-shift.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Invariant Proofs

### 1. Bipartite Block Shift Formula
For even modulus $m$ with half-block size $h = m/2$:
$$c_j \equiv (w_j + h) \pmod m = ((w_j + h) \pmod m + m) \pmod m$$
For Hebrew ($m=22, h=11$): $c_j \equiv (w_j + 11) \pmod{22}$.

### 2. Involution Theorem Proof
$$f(f(x)) \equiv ((x + h) + h) \equiv (x + 2h) \equiv (x + m) \equiv x \pmod m$$
Because $2h = m \equiv 0 \pmod m$, Albam is a strict mathematical involution ($f \equiv f^{-1}$).

### 3. Canonical Albam Pairs
א $\leftrightarrow$ ל, ב $\leftrightarrow$ מ, ג $\leftrightarrow$ נ, ד $\leftrightarrow$ ס, ה $\leftrightarrow$ ע, ו $\leftrightarrow$ פ,
ז $\leftrightarrow$ צ, ח $\leftrightarrow$ ק, ט $\leftrightarrow$ ר, י $\leftrightarrow$ ש, כ $\leftrightarrow$ ת.

---

## 5. Pre-Extracted Type Contracts (`bipartite-block-shift.types.ts`)

```typescript
export interface AlbamPair {
  readonly indexA: number;
  readonly indexB: number;
  readonly charA: string;
  readonly charB: string;
  readonly offset: number;
}

export interface AlbamOptions {
  readonly modulus?: number; // default 22
}

export interface BipartiteBlockShiftCipherInterface extends Iterable<AlbamPair> {
  readonly modulus: number;
  readonly halfBlock: number;
  readonly pairs: readonly AlbamPair[];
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
3. **Safe Ring Modulo:** Safe modular addition `((n + 11) % 22 + 22) % 22`.
4. **Even Modulus Requirement:** Throw `InvalidModulusError` if $m$ is odd.
5. **Self-Inversion Invariant:** `transform(transform(x)) === x` must hold for all inputs.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-1/bipartite-block-shift/`
  - Types: `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/bipartite-block-shift/index.ts`
