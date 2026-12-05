# Pre-Compiled Zero-Discovery Context: TB-23 Kasiski Key Length Examination

- **Target Workspace:** `geometry/src/ciphers/profiling/kasiski-examination/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Kasiski Key Length Examination occupies **Step 21** within **Steps 19–25 (Cryptanalytic Profiling)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE KASISKI EXAMINATION SITS                      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 19: Frequency Distribution & Chi-Squared Goodness-of-Fit                    │
│   ├── Step 20: Index of Coincidence Evaluation (Friedman IoC identifies polyalphabetic)│
│   ├── Step 21: Kasiski Key Length Examination (THIS COMPONENT: detects period L)       │
│   ├── Step 22: Autocorrelation Shift-Coincidence Function (confirms L on short texts) │
│   └── Step 23: Shannon Entropy & Kullback-Leibler Divergence Scorer                    │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Banburismus across period L slices)   │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Polyalphabetic Vigenère, Beaufort, Porta, Rotors)     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `calculateIndexOfCoincidence` (Step 20): Identifies polyalphabetic ciphertexts requiring period analysis.
- `Phrase` & `WordGroup` (Steps 1–5): Supplies text or numerical vectors $\mathbf{v} \in (\mathbb{Z}/22\mathbb{Z})^N$.

### Downstream Consumers:
- `calculateAutocorrelation` (Step 22): Verifies Kasiski period candidates against continuous shift coincidence peaks.
- `dragCrib` / `CribDraggingEngine` (Steps 26–30): Slices ciphertext into $L$ independent monoalphabetic streams for crib dragging.
- Polyalphabetic Solvers (Steps 31–40): Uses candidate periods $L$ for Vigenère, Trithemius, and rotor decipherment.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  calculateKasiskiKeyLength, 
  KasiskiExaminationResult 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const polyCiphertext = "בראשיתבראאלהיםבראשיתבראאלהיםבראשית";
const result = calculateKasiskiKeyLength(polyCiphertext, {
  minGramLength: 3,
  maxGramLength: 6,
  maxKeyLength: 20
});

// Or from numerical token vectors in Ring Z/22Z:
const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0, 21, 9, 21];
const vectorResult = KasiskiExaminationResult.fromVector(vector);

// 2. Fluent Chaining & Period Queries
const topPeriods = result.topKeyLengths(3);               // [5, 10, 15]
const best = result.bestCandidate;                        // PeriodCandidate { period: 5, confidence: 0.82 }
const hasCandidate = result.hasPeriod(5);                 // boolean

// 3. Native Iterable Ergonomics
// Iterates over all discovered repeated n-grams
for (const repeat of result) {
  console.log(`N-gram "${repeat.ngram}" at positions [${repeat.positions.join(', ')}], intervals: [${repeat.intervals.join(', ')}]`);
}
const firstRepeat = result.at(0);

// 4. Inspection & Diagnostic Formatters
console.log(result.toString());     // "KasiskiResult(repeats=4, bestPeriod=5, confidence=0.82)"
console.log(result.toDebugTable()); // Tabular view of repeating n-grams and GCD frequencies
const json = result.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `calculate-kasiski-key-length.types.ts` and `calculate-kasiski-key-length.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N^2 \cdot k)$ where $N$ is text length and $k$ is $n$-gram size).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. $N$-Gram Interval Extraction
Let $C = (c_0, c_1, \dots, c_{N-1})$ be ciphertext symbols. For $n$-gram length $k \in [\text{minGram}, \text{maxGram}]$:
If $n$-gram $G$ appears at positions $\{p_1, p_2, \dots, p_m\}$ ($m \ge 2$), pairwise intervals are:
$$\Delta_{j, k} = p_k - p_j \quad (k > j)$$

### 2. Period Divisor Scoring & Confidence
For each candidate period $L \in [2, \text{maxKeyLength}]$:
$$\text{Score}(L) = \sum_{\Delta} \mathbb{I}(\Delta \equiv 0 \pmod L)$$
$$\text{Confidence}(L) = \frac{\text{Score}(L)}{\sum_{d=2}^{\text{maxKeyLength}} \text{Score}(d)}$$

---

## 5. Pre-Extracted Type Contracts (`calculate-kasiski-key-length.types.ts`)

```typescript
export interface NGramRepeat {
  readonly ngram: string;
  readonly positions: readonly number[];
  readonly intervals: readonly number[];
}

export interface PeriodCandidate {
  readonly period: number;
  readonly hitCount: number;
  readonly confidence: number; // 0.0 to 1.0
}

export interface KasiskiOptions {
  readonly minGramLength?: number; // default 3
  readonly maxGramLength?: number; // default 6
  readonly maxKeyLength?: number;  // default 20
}

export interface KasiskiExaminationResultInterface extends Iterable<NGramRepeat> {
  readonly repeats: readonly NGramRepeat[];
  readonly candidatePeriods: readonly PeriodCandidate[];
  readonly bestCandidate?: PeriodCandidate;

  at(index: number): NGramRepeat | undefined;
  topKeyLengths(limit?: number): readonly number[];
  hasPeriod(period: number): boolean;
  toString(): string;
  toDebugTable(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** For numerical inputs, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22`.
4. **Boundary Safety:** If $N < 2 \times \text{minGramLength}$, gracefully return empty repeats and candidates.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/profiling/kasiski-examination/`
  - Types: `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.types.ts`
  - Tests: `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`
  - Pure Implementation: `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.ts`
  - Barrel Export: `geometry/src/ciphers/profiling/kasiski-examination/index.ts`
