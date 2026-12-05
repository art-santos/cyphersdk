# Pre-Compiled Zero-Discovery Context: TB-21 Frequency Distribution & Chi-Squared Goodness-of-Fit

- **Target Workspace:** `geometry/src/ciphers/profiling/frequency-analysis/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, frequency analysis and $\chi^2$ goodness-of-fit occupy **Step 19** within **Steps 19–25 (Cryptanalytic Profiling)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE FREQUENCY ANALYSIS SITS                       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 11–18: Matrix Optics & Topology (Toroidal wrap, Dihedral D4 symmetries)          │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 19: Frequency Distribution & Chi-Squared Goodness-of-Fit (THIS COMPONENT)  │
│   ├── Step 20: Index of Coincidence Evaluation (Friedman IoC)                          │
│   ├── Step 21: Kasiski Key Length Examination (n-gram GCD factorization)               │
│   ├── Step 22: Autocorrelation Shift-Coincidence Function                              │
│   └── Step 23: Shannon Entropy & Kullback-Leibler Divergence Scorer                    │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery (Turing Crib Dragging Engine, Implied Key Regularity)        │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Monoalphabetic, Homophonic, Polygraphic, Transposition)│
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies raw character strings or numerical token vectors $\mathbf{v} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `Toroidal` & `Dihedral` transforms (Steps 11–18): Supplies transformed matrix rays and slices for unigram profiling.

### Downstream Consumers:
- `calculateIndexOfCoincidence` (Step 20): Consumes observed frequencies $f_i$ to evaluate unigraph coincidence probability.
- `calculateEntropyAndDivergence` (Step 23): Uses probability distribution $P$ to calculate Shannon entropy and KL divergence against Biblical Hebrew corpora.
- Monoalphabetic Solvers (Steps 31–36): Uses minimum $\chi^2$ to break Caesar/Avgad, Atbash, Albam, and Affine ciphers automatically.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  calculateFrequencyDistribution, 
  FrequencyDistributionProfile, 
  HEBREW_LETTER_FREQUENCIES_22 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
// Ingest raw Hebrew string or numerical vector in Ring Z/22Z
const text = "בראשית ברא אלהים את השמים ואת הארץ";
const profile = calculateFrequencyDistribution(text, {
  alphabetSize: 22,
  referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
  alpha: 0.05
});

// Or from numerical token vectors:
const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0];
const vectorProfile = FrequencyDistributionProfile.fromVector(vector);

// 2. Fluent Chaining & Queries
const topFive = profile.topN(5);                          // top 5 highest frequency symbols
const chiSquared = profile.chiSquaredAgainst(HEBREW_LETTER_FREQUENCIES_22);
const isBiblicalMatch = profile.isConsistentWith(HEBREW_LETTER_FREQUENCIES_22, 0.05);

// 3. Native Iterable Ergonomics
for (const entry of profile) {
  console.log(`Symbol ${entry.symbol}: count=${entry.count}, relative=${entry.relativeFrequency.toFixed(4)}`);
}
const firstEntry = profile.at(0);                         // FrequencyEntry | undefined

// 4. Inspection & Diagnostic Formatters
console.log(profile.toString());     // "FrequencyDistributionProfile(N=33, symbols=14, chi2=18.42, match=true)"
console.log(profile.toDebugTable()); // ANSI or formatted ASCII distribution table
const json = profile.toJSON();       // Plain JSON-serializable record
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `calculate-frequency-distribution.types.ts` and `calculate-frequency-distribution.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N + m)$, where $N$ is text length and $m$ is alphabet cardinality).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Relative Frequency Invariant
For a sequence $V = (v_0, v_1, \dots, v_{N-1})$ of length $N$ over alphabet $\Sigma = \{s_0, \dots, s_{m-1}\}$:
$$f_i = \frac{O_i}{N} = \frac{\sum_{k=0}^{N-1} \mathbb{I}(v_k = s_i)}{N}$$
Invariant: $\sum_{i=0}^{m-1} f_i = 1.0 \pm 10^{-6}$ for $N > 0$.

### 2. Pearson's Chi-Squared Statistic ($\chi^2$)
Given observed counts $O_i$ and expected probabilities $p_i$ from reference distribution $Q$:
$$E_i = N \cdot p_i$$
$$\chi^2 = \sum_{i=0}^{m-1} \frac{(O_i - E_i)^2}{E_i}$$
Degrees of freedom $df = m - 1$. For 22 Hebrew consonants: $df = 21$.
Critical value at $\alpha = 0.05$ is $\chi^2_{0.05, 21} \approx 32.67$. If $\chi^2 \le 32.67$, the hypothesis that the sample belongs to reference distribution $Q$ is accepted.

### 3. Canonical Hebrew 22-Letter Baseline Frequencies ($p_i$)
Biblical Hebrew consonantal distribution:
- א: 0.082, ב: 0.049, ג: 0.013, ד: 0.026, ה: 0.091, ו: 0.103, ז: 0.009, ח: 0.023
- ט: 0.011, י: 0.109, כ: 0.038, ל: 0.074, מ: 0.085, נ: 0.046, ס: 0.009, ע: 0.041
- פ: 0.021, צ: 0.013, ק: 0.019, ר: 0.057, ש: 0.045, ת: 0.055

---

## 5. Pre-Extracted Type Contracts (`calculate-frequency-distribution.types.ts`)

```typescript
/**
 * Single frequency entry for an individual symbol.
 */
export interface FrequencyEntry {
  /** Symbol representation: character string or ring ordinal number. */
  readonly symbol: string | number;
  /** Absolute count of occurrences in the analyzed input. */
  readonly count: number;
  /** Percentage of total symbols (0.0 to 100.0). */
  readonly percentage: number;
  /** Relative frequency normalized to [0.0, 1.0]. */
  readonly relativeFrequency: number;
  /** Expected count based on reference distribution, if provided. */
  readonly expectedCount?: number;
}

/**
 * Options configuring frequency distribution calculation and goodness-of-fit.
 */
export interface FrequencyAnalysisOptions {
  /** Cardinality of the alphabet space (default 22 for Hebrew). */
  readonly alphabetSize?: number;
  /** Reference distribution mapping symbol to probability [0.0, 1.0]. */
  readonly referenceDistribution?: Readonly<Record<string | number, number>>;
  /** Significance level for hypothesis testing (default 0.05). */
  readonly alpha?: number;
}

/**
 * Complete immutable profiling interface for frequency analysis.
 */
export interface FrequencyDistributionProfileInterface extends Iterable<FrequencyEntry> {
  readonly totalCount: number;
  readonly distinctSymbols: number;
  readonly frequencies: readonly FrequencyEntry[];
  readonly chiSquared?: number;
  readonly degreesOfFreedom?: number;
  readonly isMatch?: boolean;
  readonly criticalValue?: number;

  at(index: number): FrequencyEntry | undefined;
  topN(n: number): readonly FrequencyEntry[];
  getFrequency(symbol: string | number): number;
  chiSquaredAgainst(reference: Readonly<Record<string | number, number>>): number;
  isConsistentWith(reference: Readonly<Record<string | number, number>>, alpha?: number): boolean;
  toString(): string;
  toDebugTable(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** When processing numerical vectors, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22`.
4. **Zero-Length Input Safety:** $N=0$ gracefully returns zeroed profile without division by zero errors.
5. **Deep Immutability:** All returned arrays and objects are deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/profiling/frequency-analysis/`
  - Types: `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts`
  - Tests: `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`
  - Pure Implementation: `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.ts`
  - Barrel Export: `geometry/src/ciphers/profiling/frequency-analysis/index.ts`
