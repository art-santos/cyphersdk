# Pre-Compiled Zero-Discovery Context: TB-31 Reciprocal Affine Reflection Quad (Atbash)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Reciprocal Affine Reflection (Atbash) occupies **Step 32** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE ATBASH SITS                                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC confirms monoalphabetic substitution)        │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 1 — Monoalphabetic & Modular Involutions:                        │
│   ├── Step 31: Single Step Shift (Caesar / Avgad)                                      │
│   ├── Step 32: Reciprocal Affine Reflection (Atbash Involution) (THIS COMPONENT)       │
│   ├── Step 33: Bipartite Block Shift (Albam / ROT11 Involution)                        │
│   ├── Step 34: Paired Subgroup Involution (Achbi Involution)                           │
│   ├── Step 35: Complementary Tens Equivalence (Atbah Involution)                       │
│   └── Steps 36–37: Kama Sutra & General Modular Affine Mapping                         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Soundex, Biblical Hebrew Dictionary Verification)  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Identifies text as monoalphabetic substitution.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexicon Verification (Steps 41–45): Evaluates Atbash reflections (e.g. *Sheshach* $\leftrightarrow$ *Babel*, *Lev Kamai* $\leftrightarrow$ *Kasdim*).
- Branching Hypothesis Tree (Steps 46–50): Records Atbash reflections as primary hypothesis paths.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  reciprocalAffineReflection, 
  ReciprocalAffineReflectionCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const atbash = new ReciprocalAffineReflectionCipher(22); // Hebrew 22-letter default
const latinAtbash = new ReciprocalAffineReflectionCipher(26); // Latin 26-letter

// 2. Encryption is Decryption (Involution Property: f(f(x)) === x)
const plaintext = "ששך"; // Jeremiah 25:26 ("Sheshach")
const ciphertext = atbash.transform(plaintext);          // "בבל" ("Babel")
const recovered = atbash.transform(ciphertext);          // "ששך" (Exact involution)

// 3. Vector Transformations
const word = new CipherWord([20, 20, 10]); // ש, ש, כ
const encWord = atbash.transformWord(word); // ב, ב, ל

// 4. Native Iterable Ergonomics
// Iterates over all 11 reflection pairs (א <-> ת, ב <-> ש, ...)
for (const pair of atbash) {
  console.log(`Pair: ${pair.charA} <-> ${pair.charB} (indices ${pair.indexA} <-> ${pair.indexB})`);
}

// 5. Inspection & Diagnostic Formatters
console.log(atbash.toString());     // "ReciprocalAffineReflectionCipher(modulus=22, pairs=11, involution=true)"
const json = atbash.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `reciprocal-affine-reflection.types.ts` and `reciprocal-affine-reflection.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Invariant Proofs

### 1. Involutory Affine Reflection
For symbol ordinal $w_j \in \mathbb{Z}/m\mathbb{Z}$ ($0 \dots m-1$):
$$c_j = ((m - 1) - w_j \pmod m + m) \pmod m = (m - 1) - w_j$$
For Hebrew ($m=22$): $c_j = 21 - w_j$.

### 2. Involution Theorem Proof
$$f(f(x)) = (m - 1) - ((m - 1) - x) = x \quad \forall x \in [0, m-1]$$
Thus, encryption and decryption are algebraically identical: $f \equiv f^{-1}$.

### 3. The 11 Canonical Hebrew Pairs
א $\leftrightarrow$ ת, ב $\leftrightarrow$ ש, ג $\leftrightarrow$ ר, ד $\leftrightarrow$ ק, ה $\leftrightarrow$ צ, ו $\leftrightarrow$ פ,
ז $\leftrightarrow$ ע, ח $\leftrightarrow$ ס, ט $\leftrightarrow$ נ, י $\leftrightarrow$ מ, כ $\leftrightarrow$ ל.

---

## 5. Pre-Extracted Type Contracts (`reciprocal-affine-reflection.types.ts`)

```typescript
export interface AtbashPair {
  readonly indexA: number;
  readonly indexB: number;
  readonly charA: string;
  readonly charB: string;
}

export interface AtbashOptions {
  readonly modulus?: number; // default 22
}

export interface ReciprocalAffineReflectionCipherInterface extends Iterable<AtbashPair> {
  readonly modulus: number;
  readonly pairs: readonly AtbashPair[];
  readonly isInvolution: boolean;

  transform(input: string): string;
  transformVector(input: readonly number[]): readonly number[];
  transformWord<T>(word: T): T;
  getReflectedIndex(index: number): number;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** Safe subtraction `((21 - n) % 22 + 22) % 22`.
4. **Self-Inversion Invariant:** `transform(transform(x)) === x` must hold for all inputs.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/`
  - Types: `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/index.ts`
