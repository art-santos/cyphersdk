# Pre-Compiled Zero-Discovery Context: TB-34 Complementary Tens Equivalence Quad (Atbah)

- **Target Workspace:** `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Complementary Tens Equivalence (Atbah) occupies **Step 35** within **Steps 31–35 (Paradigm 1: Monoalphabetic & Modular Involutions)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE ATBAH SITS                                    │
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
│   ├── Step 35: Complementary Tens Equivalence (Atbah Involution) (THIS COMPONENT)       │
│   └── Steps 36–37: Kama Sutra & General Modular Affine Mapping                         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Hebrew Phonetic Soundex, Negative Sieve)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `CipherWord` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Identifies monoalphabetic substitution characteristics.

### Downstream Consumers:
- Hebrew Phonetic Soundex & Lexical Sieve (Steps 41–45): Tests Atbah decimal transformations against ancient rabbinic texts.
- Branching Hypothesis Tree (Steps 46–50): Records Atbah decimal substitution hypotheses.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  complementaryTensEquivalence, 
  ComplementaryTensEquivalenceCipher, 
  CipherWord 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const atbah = new ComplementaryTensEquivalenceCipher(); // Standard Hebrew Atbah decimal involution

// 2. Self-Inversion Guarantee (Involution: f(f(x)) === x)
const plaintext = "אטבח"; // Atbah name itself
const ciphertext = atbah.transform(plaintext);          // "טאחב" (Exact reciprocal swap)
const recovered = atbah.transform(ciphertext);          // "אטבח" (Involution verified)

// 3. Fixed Points (5 / He and 50 / Nun map to themselves)
console.log(atbah.transform("ה")); // "ה"
console.log(atbah.transform("נ")); // "נ"

// 4. Vector Transformations
const word = new CipherWord([0, 8]); // א (1), ט (9)
const encWord = atbah.transformWord(word); // ט, א

// 5. Native Iterable Ergonomics
// Iterates over all 10 decimal complementary pairs
for (const pair of atbah) {
  console.log(`Decimal Pair (${pair.tier}): ${pair.charA} <-> ${pair.charB} (sum=${pair.sum})`);
}

// 6. Inspection & Diagnostic Formatters
console.log(atbah.toString());     // "ComplementaryTensEquivalenceCipher(pairs=10, fixed=[4, 13], name='Atbah')"
const json = atbah.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `complementary-tens-equivalence.types.ts` and `complementary-tens-equivalence.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Invariant Proofs

### 1. Decimal Base-10 Equivalence System (Atbah)
Standard Hebrew gematria values $V(c)$:
- **Units ($V \in [1, 9]$, Sum = 10)**:
  - (א 1, ט 9), (ב 2, ח 8), (ג 3, ז 7), (ד 4, ו 6)
  - Fixed point: ה 5 ($2 \times 5 = 10$)
- **Tens ($V \in [10, 90]$, Sum = 100)**:
  - (י 10, צ 90), (כ 20, פ 80), (ל 30, ע 70), (מ 40, ס 60)
  - Fixed point: נ 50 ($2 \times 50 = 100$)
- **Hundreds ($V \in [100, 400]$, Sum = 500)**:
  - (ק 100, ת 400), (ר 200, ש 300)

### 2. Involution Theorem Proof
Because all pairs $(x, y)$ satisfy $V(x) + V(y) = S$, swapping is symmetric:
$$f(f(x)) = x \quad \forall x \in [0, 21]$$

---

## 5. Pre-Extracted Type Contracts (`complementary-tens-equivalence.types.ts`)

```typescript
export interface DecimalComplementPair {
  readonly indexA: number;
  readonly indexB: number;
  readonly charA: string;
  readonly charB: string;
  readonly gematriaA: number;
  readonly gematriaB: number;
  readonly sum: 10 | 100 | 500;
  readonly tier: 'units' | 'tens' | 'hundreds';
}

export interface AtbahOptions {
  readonly mapFixedPointsToNull?: boolean; // default false
}

export interface ComplementaryTensEquivalenceCipherInterface extends Iterable<DecimalComplementPair> {
  readonly pairs: readonly DecimalComplementPair[];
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
- Target Component Directory: `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/`
  - Types: `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/index.ts`
