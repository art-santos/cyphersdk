# Pre-Compiled Zero-Discovery Context: TB-27 Implied Key Regularity Scorer

- **Target Workspace:** `geometry/src/ciphers/crib-dragging/implied-key-regularity/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Implied Key Regularity Scoring occupies **Step 27** within **Steps 26–30 (Key Recovery)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE KEY REGULARITY SCORING SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC, Kasiski, Autocorrelation)                  │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery:                                                             │
│   ├── Step 26: Sliding Window Differential Key Extractor (generates implied keys)      │
│   ├── Step 27: Implied Key Regularity Scorer (THIS COMPONENT: scores keys)             │
│   ├── Step 28: Automated Dictionary Crib Solver (ranks candidate decryptions)          │
│   └── Step 29: Crib Dragging Facade & Barrel Export                                    │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Executes verified key transformations)                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `dragCrib` / `CribDraggingEngine` (Step 26): Extracts candidate key vectors $\mathbf{k}^{(j)}$ from sliding window placements.

### Downstream Consumers:
- `solveAutomatedCribs` (Step 28): Uses regularity scores to prune unlikely crib placements and rank candidate keys.
- Rotor and Polyalphabetic Engines (Steps 31–40): Uses linear step progressions $\delta$ to initialize stepping rotor states.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  scoreImpliedKeyRegularity, 
  ImpliedKeyRegularityProfile 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const keyVector = [3, 3, 3, 3]; // Constant Caesar shift
const profile = scoreImpliedKeyRegularity(keyVector, { modulus: 22 });

// Or from stepping rotor sequence with wrap-around in Ring Z/22Z:
// [20, 21, 0, 1] mod 22 has constant step delta +1
const rotorKey = [20, 21, 0, 1];
const rotorProfile = ImpliedKeyRegularityProfile.fromVector(rotorKey, 22);

// 2. Fluent Classification & Verification
const isCaesar = profile.isConstant();                    // true
const isRotor = rotorProfile.isLinearProgression();       // true
const stepDelta = rotorProfile.stepDelta;                 // 1
const score = profile.score;                              // 1.0

// 3. Native Iterable Ergonomics
// Iterates over first-order modular differences: d_i = (k_{i+1} - k_i) mod m
for (const delta of profile) {
  console.log(`Step difference: ${delta}`);
}
const firstDiff = profile.at(0);                          // number | undefined

// 4. Inspection & Diagnostic Formatters
console.log(profile.toString());     // "KeyRegularityProfile(class=constant, score=1.00, constantValue=3)"
console.log(profile.toDebugTable()); // Formatted ASCII breakdown of key values and deltas
const json = profile.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `implied-key-regularity.types.ts` and `implied-key-regularity.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(n)$ where $n$ is key vector length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. First-Order Modular Difference
For key vector $\mathbf{k} = (k_0, k_1, \dots, k_{n-1})$ in Ring $\mathbb{Z}/m\mathbb{Z}$:
$$d_i = ((k_{i+1} - k_i) \pmod m + m) \pmod m \quad \text{for } i \in [0, n-2]$$

### 2. Regularity Classification Hierarchy
1. **Constant Key (Caesar / Avgad)**:
   $$d_0 = d_1 = \dots = d_{n-2} = 0 \iff k_0 = k_1 = \dots = k_{n-1} \implies \text{Score} = 1.0$$
2. **Linear Arithmetic Progression (Stepping Rotor / Trithemius)**:
   $$\exists \delta \in [0, m-1] \text{ s.t. } d_0 = d_1 = \dots = d_{n-2} = \delta \implies \text{Score} = 0.95$$
3. **Partial Linear Progression ($n \ge 4$)**:
   $$\text{matchRatio} = \frac{\sum_{i=0}^{n-2} \mathbb{I}(d_i = \delta^*)}{n - 1} \ge 0.75 \implies \text{Score} = 0.80 \cdot \text{matchRatio}$$
4. **Noise**:
   No dominant pattern $\implies \text{Score} < 0.30$.

---

## 5. Pre-Extracted Type Contracts (`implied-key-regularity.types.ts`)

```typescript
export type RegularityClassification = 'constant' | 'linear-progression' | 'periodic' | 'noise';

export interface RegularityOptions {
  readonly modulus?: number; // default 22
}

export interface ImpliedKeyRegularityProfileInterface extends Iterable<number> {
  readonly score: number;
  readonly classification: RegularityClassification;
  readonly stepDelta?: number;
  readonly constantValue?: number;
  readonly differences: readonly number[];
  readonly keyLength: number;

  at(index: number): number | undefined;
  isConstant(): boolean;
  isLinearProgression(): boolean;
  isPeriodic(): boolean;
  isNoise(): boolean;
  toString(): string;
  toDebugTable(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** All difference subtractions enforce `((k2 - k1) % m + m) % m`.
4. **Short Key Safety:** If key length $n < 2$, return neutral score ($0.0$) and `'noise'` classification without throwing.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/crib-dragging/implied-key-regularity/`
  - Types: `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.types.ts`
  - Tests: `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`
  - Pure Implementation: `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.ts`
  - Barrel Export: `geometry/src/ciphers/crib-dragging/implied-key-regularity/index.ts`
