# Pre-Compiled Zero-Discovery Context: TB-24 Autocorrelation Shift-Coincidence Function

- **Target Workspace:** `geometry/src/ciphers/profiling/autocorrelation/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Autocorrelation Shift-Coincidence occupies **Step 22** within **Steps 19–25 (Cryptanalytic Profiling)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE AUTOCORRELATION SITS                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 19: Frequency Distribution & Chi-Squared Goodness-of-Fit                    │
│   ├── Step 20: Index of Coincidence Evaluation (Friedman IoC identifies polyalphabetic)│
│   ├── Step 21: Kasiski Key Length Examination (n-gram repeated interval analysis)      │
│   ├── Step 22: Autocorrelation Shift-Coincidence Function (THIS COMPONENT)             │
│   └── Step 23: Shannon Entropy & Kullback-Leibler Divergence Scorer                    │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, key length verification)              │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Vigenère, Trithemius, Mechanical Rotor Machines)      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies ciphertext vectors $\mathbf{v} \in (\mathbb{Z}/22\mathbb{Z})^N$.
- `calculateIndexOfCoincidence` (Step 20): Triggers autocorrelation when $\text{IoC}$ indicates polyalphabetic nature.
- `calculateKasiskiKeyLength` (Step 21): Passes candidate periods to autocorrelation for cross-verification, especially when short texts produce zero repeated $n$-grams.

### Downstream Consumers:
- `dragCrib` / `CribDraggingEngine` (Steps 26–30): Uses detected dominant period $\tau^*$ to establish crib step periodicity.
- Rotor and Polyalphabetic Ciphers (Steps 31–40): Relies on autocorrelation peaks to detect mechanical rotor cycle lengths.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  calculateAutocorrelation, 
  AutocorrelationProfile 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const ciphertext = "אבגדהוזחטיכלמנסעפצקרשתאבגדהוזחטיכלמנסעפצקרשת";
const profile = calculateAutocorrelation(ciphertext, {
  maxLag: 25,
  alphabetSize: 22,
  peakZThreshold: 2.0
});

// Or from numerical token vectors in Ring Z/22Z:
const vector = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5];
const vectorProfile = AutocorrelationProfile.fromVector(vector);

// 2. Fluent Chaining & Period Queries
const peaks = profile.peakLags();                         // [5, 10, 15]
const dominant = profile.dominantPeriod;                  // 5
const hasPeakAt = profile.hasPeakAtLag(5);                // true

// 3. Native Iterable Ergonomics
// Iterates over per-lag coincidence analysis results
for (const lagEntry of profile) {
  console.log(`Lag ${lagEntry.lag}: rate=${lagEntry.rate.toFixed(4)}, zScore=${lagEntry.zScore.toFixed(2)}, isPeak=${lagEntry.isPeak}`);
}
const firstLag = profile.at(0);                           // AutocorrelationLagResult | undefined

// 4. Inspection & Diagnostic Formatters
console.log(profile.toString());     // "AutocorrelationProfile(lags=25, dominantPeriod=5, peaks=[5, 10])"
console.log(profile.toChart());      // Formatted ASCII bar chart showing coincidence peaks
const json = profile.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `calculate-autocorrelation.types.ts` and `calculate-autocorrelation.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N \cdot \text{maxLag})$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Shift-Coincidence Function $A(\tau)$
For sequence $V = (v_0, v_1, \dots, v_{N-1})$ and lag $\tau \in [1, \text{maxLag}]$:
$$A(\tau) = \sum_{i=0}^{N - 1 - \tau} \mathbb{I}(v_i = v_{i+\tau})$$
Where $\mathbb{I}$ is the Kronecker delta indicator.

### 2. Normalized Coincidence Rate $R(\tau)$
$$R(\tau) = \frac{A(\tau)}{N - \tau}$$

### 3. Baseline Expectation & Peak Detection
For alphabet size $c$ (e.g. 22 for Hebrew, 26 for English):
- Uniform random coincidence rate: $\mu_{\text{random}} = \frac{1}{c}$.
- Peak criterion: $Z(\tau) = \frac{R(\tau) - \mu_R}{\sigma_R} \ge Z_{\text{threshold}}$ (default $2.0$).

---

## 5. Pre-Extracted Type Contracts (`calculate-autocorrelation.types.ts`)

```typescript
export interface AutocorrelationLagResult {
  readonly lag: number;
  readonly matches: number;
  readonly totalComparisons: number;
  readonly rate: number;
  readonly zScore: number;
  readonly isPeak: boolean;
}

export interface AutocorrelationOptions {
  readonly maxLag?: number;
  readonly alphabetSize?: number;
  readonly peakZThreshold?: number;
}

export interface AutocorrelationProfileInterface extends Iterable<AutocorrelationLagResult> {
  readonly lags: readonly AutocorrelationLagResult[];
  readonly detectedPeriods: readonly number[];
  readonly dominantPeriod?: number;
  readonly totalCharacters: number;

  at(index: number): AutocorrelationLagResult | undefined;
  peakLags(threshold?: number): readonly number[];
  hasPeakAtLag(lag: number): boolean;
  toString(): string;
  toChart(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** For numerical inputs, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22`.
4. **Input Length Safety:** If $N < 4$, gracefully return empty lags without error.
5. **Lag Bounds:** Ensure $\text{maxLag} \le N - 2$.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/profiling/autocorrelation/`
  - Types: `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.types.ts`
  - Tests: `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`
  - Pure Implementation: `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.ts`
  - Barrel Export: `geometry/src/ciphers/profiling/autocorrelation/index.ts`
