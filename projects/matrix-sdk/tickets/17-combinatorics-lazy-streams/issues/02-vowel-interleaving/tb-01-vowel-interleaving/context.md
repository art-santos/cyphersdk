# Pre-Compiled Zero-Discovery Context: TB-97 Vowel Interleaving Cartesian Product Quad

- **Target Workspace:** `geometry/src/combinatorics/vowel-interleaving/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `vowelInterleaving` sits at **Step 41 (Combinatorics & Vowel Interleaving / Niqqud Cartesian Expansion)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE vowelInterleaving SITS                        │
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
- **Upstream Producers:** Consonantal sequences from `uniquePermutations` or unpointed Hebrew texts.
- **Downstream Consumers:**
  - `lexicalDictionary`: Vocalized candidate tokens are checked against the Hebrew dictionary database.
  - `aiEvaluator`: Scored for morphological plausibility.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { vowelInterleaving, type VowelInterleavingInput } from "@geometry/matrix-sdk";

// 1. Interleave Consonants with Vowel Sets
const input: VowelInterleavingInput = {
  consonants: ["ב", "ר", "א"],                            // Root B-R-A
  vowelSlots: [
    ["ַ", "ָ"],                                           // Patach, Kamatz
    ["ֵ", "ְ"]                                            // Tsere, Sheva
  ]
};

const vocalizedWords = vowelInterleaving(input);
console.log(vocalizedWords.length);                       // 2 * 2 = 4 candidates
console.log(vocalizedWords);
// [ "בַרֵא", "בַרְא", "בָרֵא", "בָרְא" ]

// 2. Numeric Representation Interleaving
const numericInput = {
  consonants: [2, 20, 1],
  vowelSlots: [[100, 101], [102, 103]]
};
const numericCandidates = vowelInterleaving(numericInput);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical Cartesian product formula:
  $$|\text{Candidates}| = \prod_{i=1}^{k} |V_i|$$
- Algorithmic complexity ($O(\prod |V_i|)$ time and space).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`vowel-interleaving.types.ts`)

```typescript
/**
 * Generic configuration for vowel interleaving Cartesian expansion.
 */
export interface VowelInterleavingInput<T = string> {
  readonly consonants: readonly T[];
  readonly vowelSlots: readonly (readonly T[])[];
}

/**
 * Public function contract for vowel interleaving.
 */
export type VowelInterleavingFn = <T = string>(
  input: VowelInterleavingInput<T>
) => readonly (readonly T[])[];
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Slot Matching Invariant:** Number of vowel slots must be strictly less than or equal to the number of consonant interstices (e.g. $k \le \text{consonants.length} + 1$).
2. **Defensive Immutability:** Output candidates are deep-frozen via `Object.freeze()`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/combinatorics/vowel-interleaving/`
  - Types: `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.types.ts`
  - Tests: `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`
  - Implementation: `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.ts`
  - Barrel Export: `geometry/src/combinatorics/vowel-interleaving/index.ts`
- **Domain Errors:** `geometry/src/domain/errors/index.ts`
