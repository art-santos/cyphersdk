# Pre-Compiled Zero-Discovery Context: TB-36 Modular Affine Mapping Quad (General Affine Cipher)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/modular-affine-mapping/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Modular Affine Mapping occupies **Step 37** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE AFFINE CIPHER SITS                            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC confirms monoalphabetic substitution)        │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 1 — Monoalphabetic & Modular Involutions:                        │
│   ├── Step 31: Single Step Shift (Caesar / Avgad)                                      │
│   ├── Step 32: Reciprocal Affine Reflection (Atbash: a = -1, b = 21)                   │
│   ├── Step 33: Bipartite Block Shift (Albam: a = 1, b = 11)                            │
│   ├── Step 34: Paired Subgroup Involution (Achbi)                                      │
│   ├── Step 35: Complementary Tens Equivalence (Atbah)                                  │
│   ├── Step 36: Pairwise Partition Involution (Kama Sutra)                              │
│   └── Step 37: Modular Affine Mapping (General Affine Cipher) (THIS COMPONENT)         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Hebrew Phonetic Soundex, Negative Sieve)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Identifies text as monoalphabetic substitution.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexical Sieve (Steps 41–45): Tests candidate affine decryptions against Hebrew dictionary.
- Branching Hypothesis Tree (Steps 46–50): Records Affine cipher keys $(a, b)$ under hypothesis nodes.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  modularAffineMapping, 
  decryptModularAffineMapping, 
  ModularAffineCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
// a must be coprime to modulus (for m=22, coprimes are 1, 3, 5, 7, 9, 13, 15, 17, 19, 21)
const cipher = new ModularAffineCipher({ a: 3, b: 7 }, 22);

// 2. Encryption & Decryption
const plaintext = "בראשית";
const encrypted = cipher.encrypt(plaintext);
const decrypted = cipher.decrypt(encrypted);              // "בראשית" (Exact roundtrip)

// 3. Vector Transformations
const word = new CipherWord([1, 19, 0, 21]);
const encWord = cipher.transformWord(word);
const decWord = cipher.decryptWord(encWord);

// 4. Exhaustive Key Space Iterator (10 coprimes * 22 shifts = 220 affine keys)
for (const candidate of ModularAffineCipher.exhaustiveCrack(encrypted)) {
  console.log(`Key (${candidate.key.a}, ${candidate.key.b}): ${candidate.text}`);
}

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "ModularAffineCipher(a=3, b=7, aInv=15, modulus=22)"
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `modular-affine-mapping.types.ts` and `modular-affine-mapping.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ for encryption/decryption, $O(\log m)$ for Extended Euclidean inverse).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. General Affine Substitution
In Ring $\mathbb{Z}/m\mathbb{Z}$:
- **Encryption**:
  $$c_j \equiv (a \cdot w_j + b) \pmod m = ((a \cdot w_j + b) \pmod m + m) \pmod m$$
- **Decryption**:
  $$w_j \equiv a^{-1} \cdot (c_j - b) \pmod m = ((a^{-1} \cdot (c_j - b)) \pmod m + m) \pmod m$$

### 2. Extended Euclidean Algorithm & Modular Multiplicative Inverse
Solves Bézout's identity:
$$a \cdot x + m \cdot y = \gcd(a, m)$$
If $\gcd(a, m) = 1$, then $a \cdot x \equiv 1 \pmod m$, yielding:
$$a^{-1} = ((x \pmod m) + m) \pmod m$$

### 3. Coprime Multipliers for Hebrew Alphabet ($m=22$)
Euler's totient: $\phi(22) = 10$. The 10 invertible multipliers and their inverses:
- $1^{-1} \equiv 1$
- $3^{-1} \equiv 15$ ($3 \cdot 15 = 45 \equiv 1 \pmod{22}$)
- $5^{-1} \equiv 9$ ($5 \cdot 9 = 45 \equiv 1 \pmod{22}$)
- $7^{-1} \equiv 19$ ($7 \cdot 19 = 133 \equiv 1 \pmod{22}$)
- $9^{-1} \equiv 5$
- $13^{-1} \equiv 17$ ($13 \cdot 17 = 221 \equiv 1 \pmod{22}$)
- $15^{-1} \equiv 3$
- $17^{-1} \equiv 13$
- $19^{-1} \equiv 7$
- $21^{-1} \equiv 21$ ($21 \equiv -1 \pmod{22}$)

---

## 5. Pre-Extracted Type Contracts (`modular-affine-mapping.types.ts`)

```typescript
export interface AffineKey {
  readonly a: number;
  readonly b: number;
}

export interface AffineOptions {
  readonly modulus?: number; // default 22
}

export interface AffineCandidateResult {
  readonly key: AffineKey;
  readonly text: string;
  readonly vector: readonly number[];
}

export interface ModularAffineCipherInterface {
  readonly key: AffineKey;
  readonly aInverse: number;
  readonly modulus: number;

  encrypt(input: string): string;
  decrypt(input: string): string;
  encryptVector(input: readonly number[]): readonly number[];
  decryptVector(input: readonly number[]): readonly number[];
  transformWord<T>(word: T): T;
  decryptWord<T>(word: T): T;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Coprimality Validation:** Throw typed error if $\gcd(a, m) \ne 1$.
4. **Bijective Invariant:** `decrypt(encrypt(x)) === x` must hold for all inputs.
5. **Safe Ring Modulo:** Safe modular operations via `((n % 22) + 22) % 22`.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-1/modular-affine-mapping/`
  - Types: `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/modular-affine-mapping/index.ts`
