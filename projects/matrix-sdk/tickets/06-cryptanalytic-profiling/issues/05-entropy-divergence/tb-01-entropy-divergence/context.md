# Pre-Compiled Zero-Discovery Context: TB-25 Entropy & KL Divergence Scorer

- **Target Workspace:** `geometry/src/ciphers/profiling/entropy-divergence/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Shannon Entropy & KL Divergence scoring occupies **Step 23** within **Steps 19–25 (Cryptanalytic Profiling)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE ENTROPY & KL DIVERGENCE SITS                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 19: Frequency Distribution & Chi-Squared Goodness-of-Fit                    │
│   ├── Step 20: Index of Coincidence Evaluation (Friedman IoC)                          │
│   ├── Step 21: Kasiski Key Length Examination                                          │
│   ├── Step 22: Autocorrelation Shift-Coincidence Function                              │
│   └── Step 23: Shannon Entropy & KL Divergence Scorer (THIS COMPONENT)                 │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, key hypothesis evaluation)            │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Candidate Pruning)     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies text strings or numerical vectors $\mathbf{v} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateFrequencyDistribution` (Step 19): Supplies observed probability vectors $P(x)$.

### Downstream Consumers:
- Negative Selection Sieve & Candidate Pruner (Steps 41–45): Filters out decryption candidates whose KL divergence exceeds acceptable linguistic thresholds.
- Branching Hypothesis Tree (Steps 46–50): Uses Shannon entropy and KL divergence to calculate confidence scores on candidate decryptions.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  calculateEntropyAndDivergence, 
  EntropyDivergenceProfile, 
  HEBREW_LETTER_FREQUENCIES_22 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const text = "בראשית ברא אלהים את השמים ואת הארץ";
const profile = calculateEntropyAndDivergence(text, {
  alphabetSize: 22,
  referenceDistribution: HEBREW_LETTER_FREQUENCIES_22,
  epsilon: 1e-6
});

// Or from numerical token vectors in Ring Z/22Z:
const vector = [1, 19, 0, 21, 9, 21, 1, 19, 0];
const vectorProfile = EntropyDivergenceProfile.fromVector(vector);

// 2. Fluent Chaining & Information Queries
const bits = profile.shannonEntropy;                      // e.g. 3.85 bits
const ratio = profile.entropyRatio;                       // H(X) / H_max in [0.0, 1.0]
const kl = profile.klDivergence;                          // D_KL(P || Q) >= 0
const isNatural = profile.isNaturalLanguage(0.45);        // boolean (KL < threshold)

// 3. Native Iterable Ergonomics
// Iterates over per-symbol divergence contributions: P(i) * log2(P(i) / Q(i))
for (const entry of profile) {
  console.log(`Symbol ${entry.symbol}: prob=${entry.probability.toFixed(4)}, divergence=${entry.klContribution.toFixed(6)}`);
}
const firstEntry = profile.at(0);

// 4. Inspection & Diagnostic Formatters
console.log(profile.toString());     // "EntropyDivergenceProfile(H=3.85 bits, D_KL=0.18, perplexity=14.4)"
console.log(profile.toDebugTable()); // Detailed ASCII breakdown of probabilities and divergence
const json = profile.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `calculate-entropy-divergence.types.ts` and `calculate-entropy-divergence.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N + m)$ where $N$ is text length and $m$ is alphabet size).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Shannon Entropy $H(X)$
For observed probability vector $P = (p_0, p_1, \dots, p_{m-1})$:
$$H(X) = - \sum_{i=0}^{m-1} p_i \log_2(p_i)$$
Convention: if $p_i = 0$, $p_i \log_2(p_i) \equiv 0$.
Maximum entropy: $H_{\max} = \log_2(m)$.
For Hebrew ($m=22$): $H_{\max} \approx 4.45943$ bits.
Entropy ratio: $\eta = \frac{H(X)}{H_{\max}} \in [0, 1]$.
Perplexity: $2^{H(X)}$.

### 2. Kullback-Leibler Divergence $D_{KL}(P \parallel Q)$
For observed distribution $P$ and reference distribution $Q$:
$$D_{KL}(P \parallel Q) = \sum_{i=0}^{m-1} P_\varepsilon(i) \log_2 \left( \frac{P_\varepsilon(i)}{Q_\varepsilon(i)} \right)$$
Where Laplace epsilon smoothing ensures no division by zero:
$$P_\varepsilon(i) = \frac{p_i + \varepsilon}{1 + m \varepsilon}, \quad Q_\varepsilon(i) = \frac{q_i + \varepsilon}{1 + m \varepsilon}$$
Invariant: $D_{KL}(P \parallel Q) \ge 0$ with equality iff $P \equiv Q$.

---

## 5. Pre-Extracted Type Contracts (`calculate-entropy-divergence.types.ts`)

```typescript
export interface SymbolDivergenceEntry {
  readonly symbol: string | number;
  readonly count: number;
  readonly probability: number;
  readonly expectedProbability: number;
  readonly klContribution: number;
}

export interface EntropyOptions {
  readonly alphabetSize?: number;
  readonly referenceDistribution?: Readonly<Record<string | number, number>>;
  readonly epsilon?: number;
}

export interface EntropyDivergenceProfileInterface extends Iterable<SymbolDivergenceEntry> {
  readonly shannonEntropy: number;
  readonly maxEntropy: number;
  readonly entropyRatio: number;
  readonly klDivergence: number;
  readonly perplexity: number;
  readonly totalCharacters: number;
  readonly entries: readonly SymbolDivergenceEntry[];

  at(index: number): SymbolDivergenceEntry | undefined;
  isNaturalLanguage(klThreshold?: number): boolean;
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
4. **Boundary Safety:** Handle $N=0$ and $p_i = 0$ safely without producing `NaN` or `-Infinity`.
5. **Divergence Non-Negativity:** Guarantee $D_{KL} \ge 0.0$.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/profiling/entropy-divergence/`
  - Types: `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.types.ts`
  - Tests: `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`
  - Pure Implementation: `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.ts`
  - Barrel Export: `geometry/src/ciphers/profiling/entropy-divergence/index.ts`
