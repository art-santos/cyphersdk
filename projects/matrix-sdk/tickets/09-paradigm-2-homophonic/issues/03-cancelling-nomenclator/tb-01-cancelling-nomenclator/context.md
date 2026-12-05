# Pre-Compiled Zero-Discovery Context: TB-39 Syllabic Cancelling Nomenclator Quad (The Great Cipher of Louis XIV)

- **Target Workspace:** `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the Syllabic Cancelling Nomenclator occupies **Step 33** within **Steps 31–35 (Paradigm 2: Homophonic Substitution & Syllabic Nomenclators)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE THE GREAT CIPHER SITS                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC and entropy detect complex nomenclators)     │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 2 — Homophonic Substitution & Syllabic Nomenclators:             │
│   ├── Step 31: Homophonic Stochastic Mapping (Ibn Durayhim)                            │
│   ├── Step 32: Hybrid Syllabic Codebook (Diplomatic Nomenclator)                       │
│   └── Step 33: Syllabic Cancelling Nomenclator (The Great Cipher) (THIS COMPONENT)     │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Syllable Trees)         │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies numerical token vectors $\mathbf{c} \in \mathbb{N}^M$.
- `calculateFrequencyDistribution` (Step 19): Analyzes multi-tier token frequencies.

### Downstream Consumers:
- Negative Selection Sieve (Steps 41–45): Filters reconstructed syllable sequences against valid morphology.
- Branching Hypothesis Tree (Steps 46–50): Records deciphered syllabic branches.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  syllabicCancellingNomenclator, 
  GreatCipherNomenclator, 
  GreatCipherDictionary 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const dictionary: GreatCipherDictionary = {
  syllables: {
    124: "ברא",
    125: "שית",
    200: "טעות"  // Mistake / trap syllable
  },
  cancellationCodes: [333], // 333 = delete immediately preceding syllable
  nullCodes: [500, 501]     // Nulls = meaningless chaff to disrupt frequency
};

const cipher = new GreatCipherNomenclator(dictionary);

// 2. State Machine Deciphering with Stack Semantics
// Sequence: [124, 200, 333, 125] -> "ברא", then "טעות", then 333 pops "טעות", then "שית" -> "בראשית"
const tokens = [124, 200, 333, 125, 500];
const result = cipher.decipher(tokens);

console.log(result.plaintext);              // "בראשית"
console.log(result.cancelledCount);         // 1 (one cancellation occurred)
console.log(result.nullCount);              // 1 (one null code ignored)

// 3. Native Iterable Ergonomics
// Iterates over execution step trace
for (const step of result.trace) {
  console.log(`Token ${step.token}: action=${step.action}, currentStack=[${step.stackState.join(', ')}]`);
}

// 4. Inspection & Diagnostic Formatters
console.log(result.toString());     // "CancellingNomenclatorResult(text='בראשית', cancelled=1, nulls=1)"
const json = result.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `syllabic-cancelling-nomenclator.types.ts` and `syllabic-cancelling-nomenclator.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation of pushdown automaton state machines.
- Algorithmic time and space complexity ($O(M)$ where $M$ is token stream length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & State Machine Rules

### 1. Pushdown Stack Automaton
Let code stream $C = (c_1, c_2, \dots, c_M)$ and syllable stack $S = []$.
For each token $c \in C$:
$$\begin{cases}
S \leftarrow \text{pop}(S) & \text{if } c \in \text{Cancels} \land |S| > 0 \\
\text{no-op} & \text{if } c \in \text{Nulls} \lor (c \in \text{Cancels} \land |S| = 0) \\
S \leftarrow \text{push}(S, \text{Dict}[c]) & \text{if } c \in \text{Domain}(\text{Dict})
\end{cases}$$
Output text: $\text{join}(S, \text{separator})$.

---

## 5. Pre-Extracted Type Contracts (`syllabic-cancelling-nomenclator.types.ts`)

```typescript
export interface GreatCipherDictionary {
  readonly syllables: Readonly<Record<number, string>>;
  readonly cancellationCodes?: readonly number[];
  readonly nullCodes?: readonly number[];
}

export interface CancellingOptions {
  readonly separator?: string; // default ''
}

export interface DecipherStepTrace {
  readonly token: number;
  readonly action: 'push' | 'pop' | 'null' | 'unknown';
  readonly syllable?: string;
  readonly stackState: readonly string[];
}

export interface CancellingNomenclatorResultInterface {
  readonly plaintext: string;
  readonly cancelledCount: number;
  readonly nullCount: number;
  readonly decodedSyllableCount: number;
  readonly trace: readonly DecipherStepTrace[];

  toString(): string;
  toJSON(): Record<string, unknown>;
}

export interface GreatCipherNomenclatorInterface {
  readonly dictionary: GreatCipherDictionary;
  decipher(codes: readonly number[], options?: CancellingOptions): CancellingNomenclatorResultInterface;
  isCancellationCode(code: number): boolean;
  isNullCode(code: number): boolean;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** When processing numerical vectors or alphabet indices, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
4. **Stack Underflow Safety:** If a cancellation code appears when stack is empty, it is treated as a safe no-op.
5. **Deep Immutability:** All returned trace arrays and result objects deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/`
  - Types: `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/index.ts`
