# Pre-Compiled Zero-Discovery Context: TB-30 Single Step Shift Quad (Caesar / Avgad)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/single-step-shift/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Single Step Shift (Caesar / Avgad) occupies **Step 31** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE SINGLE STEP SHIFT SITS                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC >= 0.070 signals monoalphabetic cipher)      │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 1 — Monoalphabetic & Modular Involutions:                        │
│   ├── Step 31: Single Step Shift (Caesar / Avgad, k in Z/22Z) (THIS COMPONENT)         │
│   ├── Step 32: Reciprocal Affine Reflection (Atbash involution)                        │
│   ├── Step 33: Bipartite Block Shift (Albam / ROT11 involution)                        │
│   ├── Step 34: Paired Subgroup Involution (Achbi involution)                           │
│   ├── Step 35: Complementary Tens Equivalence (Atbah involution)                       │
│   └── Steps 36–37: Kama Sutra & General Modular Affine Mapping                         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Hebrew Phonetic Soundex, Negative Sieve)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies numerical word vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Identifies text as monoalphabetic substitution.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexical Sieve (Steps 41–45): Filters decrypted candidates against the classical Hebrew lexicon.
- Branching Hypothesis Tree (Steps 46–50): Records valid candidate decryptions under hypothesis forks.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  singleStepShift, 
  SingleStepShiftCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const cipher = new SingleStepShiftCipher(1, 22); // Avgad (k = 1, modulus = 22)
const caesar3 = SingleStepShiftCipher.fromShift(3); // Caesar (k = 3)

// 2. Encryption & Decryption
const input = "בראשית";
const encrypted = cipher.encrypt(input);
const decrypted = cipher.decrypt(encrypted);              // "בראשית" (Exact roundtrip)

// Or over numerical vectors / CipherWord:
const word = new CipherWord([1, 19, 0, 21]);
const encWord = cipher.transformWord(word);

// 3. Exhaustive Caesar Crack via Generator
for (const candidate of SingleStepShiftCipher.exhaustiveCrack(encrypted)) {
  console.log(`Shift ${candidate.shift}: ${candidate.text}`);
}

// 4. Native Iterable Ergonomics
// Iterates over all 22 shift permutations
for (const shift of cipher.allPermutations(input)) {
  console.log(`Shift ${shift.k}: ${shift.result}`);
}

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "SingleStepShiftCipher(k=1, modulus=22, name='Avgad')"
const json = cipher.toJSON();       // { shift: 1, modulus: 22, name: 'Avgad' }
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `single-step-shift.types.ts` and `single-step-shift.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Forward Single Step Shift (Encryption)
For symbol ordinal $w_j \in \mathbb{Z}/m\mathbb{Z}$ and shift $k \in \mathbb{Z}$:
$$c_j \equiv (w_j + k) \pmod m = ((w_j + k) \pmod m + m) \pmod m$$
Avgad is the specific Semitic case where $k = 1$.

### 2. Reverse Single Step Shift (Decryption)
$$w_j \equiv (c_j - k) \pmod m = ((c_j - k) \pmod m + m) \pmod m$$

---

## 5. Pre-Extracted Type Contracts (`single-step-shift.types.ts`)

```typescript
export interface ShiftPermutationResult {
  readonly shift: number;
  readonly text: string;
  readonly vector: readonly number[];
}

export interface SingleStepShiftOptions {
  readonly modulus?: number; // default 22
}

export interface SingleStepShiftCipherInterface {
  readonly shift: number;
  readonly modulus: number;
  readonly isAvgad: boolean;

  encrypt(input: readonly number[] | string): string;
  decrypt(input: readonly number[] | string): string;
  encryptVector(input: readonly number[]): readonly number[];
  decryptVector(input: readonly number[]): readonly number[];
  allPermutations(input: readonly number[] | string): readonly ShiftPermutationResult[];
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** Modulo $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22` handling negative shifts without error.
4. **Bijective Invariant:** Decrypt after encrypt is identity: $\text{decrypt}(\text{encrypt}(x)) \equiv x$.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-1/single-step-shift/`
  - Types: `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/single-step-shift/index.ts`
