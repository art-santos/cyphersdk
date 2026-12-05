# Pre-Compiled Zero-Discovery Context: TB-22 Index of Coincidence Evaluation

- **Target Workspace:** `geometry/src/ciphers/profiling/index-of-coincidence/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Index of Coincidence evaluation occupies **Step 20** within **Steps 19–25 (Cryptanalytic Profiling)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE INDEX OF COINCIDENCE SITS                     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 11–18: Matrix Optics & Topology (Toroidal wrap, Dihedral D4 symmetries)          │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 19: Frequency Distribution & Chi-Squared Goodness-of-Fit                    │
│   ├── Step 20: Index of Coincidence Evaluation (Friedman IoC) (THIS COMPONENT)         │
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
- `Phrase` & `WordGroup` (Steps 1–5): Supplies raw text or numerical vectors $\mathbf{v} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateFrequencyDistribution` (Step 19): Supplies unigram counts and frequency profile.

### Downstream Consumers:
- `calculateKasiskiKeyLength` (Step 21) & `calculateAutocorrelation` (Step 22): Triggered when $\text{IoC}$ signals polyalphabetic cipher to find key period $L$.
- Paradigm 1 Monoalphabetic Solvers (Steps 31–36): Directly targeted when $\text{IoC} \ge 0.065$.
- Hypothesis Tree Branching (Steps 46–50): Uses $\text{IoC}$ classification to determine hypothesis branch weight.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  calculateIndexOfCoincidence, 
  IndexOfCoincidenceProfile 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";
const profile = calculateIndexOfCoincidence(ciphertext, {
  alphabetSize: 22,
  expectedMonoIoC: 0.077 // Canonical Hebrew monoalphabetic baseline
});

// Or from numerical token vectors:
const vector = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const vectorProfile = IndexOfCoincidenceProfile.fromVector(vector, 22);

// 2. Fluent Classification & Estimations
const isMono = profile.isMonoalphabetic();                // boolean
const cipherType = profile.classification;                // 'monoalphabetic' | 'polyalphabetic' | 'random'
const estimatedPeriod = profile.estimateKeyLength();     // estimated keyword length k_hat

// 3. Native Iterable Ergonomics
// Iterates over per-character coincidence contribution entries
for (const entry of profile) {
  console.log(`Symbol ${entry.symbol}: delta=${entry.coincidenceContribution.toFixed(6)}`);
}
const topContributor = profile.at(0);

// 4. Inspection & Diagnostic Formatters
console.log(profile.toString());     // "IndexOfCoincidenceProfile(IoC=0.0768, norm=1.69, class=monoalphabetic)"
console.log(profile.toDebugTable()); // Formatted ASCII diagnostic breakdown
const json = profile.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `calculate-index-of-coincidence.types.ts` and `calculate-index-of-coincidence.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N + c)$, where $N$ is text length and $c$ is alphabet size).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Friedman's Unigraph Index of Coincidence ($\text{IoC}$)
For text of length $N$ with symbol frequencies $f_i$ for $i \in [0, c-1]$:
$$\text{IoC} = \frac{\sum_{i=0}^{c-1} f_i (f_i - 1)}{N(N - 1)}$$
If $N \le 1$, $\text{IoC} = 0$.

### 2. Normalized $\text{IoC}$
$$\text{IoC}_{\text{norm}} = c \cdot \text{IoC}$$
- Uniform random distribution over $c$ symbols: $\mathbb{E}[\text{IoC}] = \frac{1}{c}$, so $\text{IoC}_{\text{norm}} \approx 1.0$.
- For Hebrew ($c=22$):
  - $\text{IoC}_{\text{random}} \approx \frac{1}{22} \approx 0.04545$
  - $\text{IoC}_{\text{Hebrew mono}} \approx 0.077 - 0.080$ ($\text{IoC}_{\text{norm}} \approx 1.70$)
- For English ($c=26$):
  - $\text{IoC}_{\text{random}} \approx \frac{1}{26} \approx 0.03846$
  - $\text{IoC}_{\text{English mono}} \approx 0.0667 - 0.068$ ($\text{IoC}_{\text{norm}} \approx 1.73$)

### 3. Friedman Key Length Estimation ($\hat{k}$)
Given observed $\text{IoC}$, expected natural coincidence $\kappa_p$ (e.g. 0.077 for Hebrew) and random coincidence $\kappa_r = 1/c$:
$$\hat{k} \approx \frac{N(\kappa_p - \kappa_r)}{(N - 1)\text{IoC} - N \kappa_r + \kappa_p}$$

---

## 5. Pre-Extracted Type Contracts (`calculate-index-of-coincidence.types.ts`)

```typescript
export type CipherClassification = 'monoalphabetic' | 'polyalphabetic' | 'random';

export interface CoincidenceEntry {
  readonly symbol: string | number;
  readonly count: number;
  readonly coincidenceContribution: number;
}

export interface IoCOptions {
  readonly alphabetSize?: number;
  readonly expectedMonoIoC?: number;
  readonly expectedRandomIoC?: number;
}

export interface IndexOfCoincidenceProfileInterface extends Iterable<CoincidenceEntry> {
  readonly ioc: number;
  readonly normalizedIoc: number;
  readonly classification: CipherClassification;
  readonly estimatedKeyLength?: number;
  readonly totalCharacters: number;
  readonly entries: readonly CoincidenceEntry[];

  at(index: number): CoincidenceEntry | undefined;
  isMonoalphabetic(): boolean;
  isPolyalphabetic(): boolean;
  isRandom(): boolean;
  estimateKeyLength(alphabetSize?: number): number;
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
4. **Boundary Safety:** $N \le 1$ gracefully returns $\text{IoC} = 0$ without division by zero.
5. **Key Length Clamping:** Estimated key length clamped to $[1, N]$.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/profiling/index-of-coincidence/`
  - Types: `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.types.ts`
  - Tests: `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`
  - Pure Implementation: `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.ts`
  - Barrel Export: `geometry/src/ciphers/profiling/index-of-coincidence/index.ts`
