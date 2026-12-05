# Pre-Compiled Zero-Discovery Context: TB-28 Automated Dictionary Crib Solver

- **Target Workspace:** `geometry/src/ciphers/crib-dragging/automated-crib-solver/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the Automated Dictionary Crib Solver occupies **Step 28** within **Steps 26–30 (Key Recovery)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE AUTOMATED CRIB SOLVER SITS                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC, Kasiski, Autocorrelation)                  │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery:                                                             │
│   ├── Step 26: Sliding Window Differential Key Extractor                               │
│   ├── Step 27: Implied Key Regularity Scorer                                           │
│   ├── Step 28: Automated Dictionary Crib Solver (THIS COMPONENT)                       │
│   └── Step 29: Crib Dragging Facade & Barrel Export                                    │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Executes verified key decryptions)                    │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Lexicon Verification)   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `CribDraggingEngine` (Step 26): Extracts sliding-window implied key vectors.
- `scoreImpliedKeyRegularity` (Step 27): Scores implied key vectors for mathematical regularity.

### Downstream Consumers:
- `CribDraggingFacade` (Step 29): Re-exports automated solving capabilities to `CipherSDK`.
- Historical Decoders (Steps 31–40): Uses recovered keys from top-ranked hypotheses to decrypt complete ciphertexts.
- Negative Selection Sieve (Steps 41–45): Filters resulting plaintexts against lexical dictionaries.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  solveAutomatedCribs, 
  AutomatedCribSolver, 
  CANONICAL_HEBREW_CRIBS 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";

// Functional invocation with default canonical Hebrew cribs:
const hypotheses = solveAutomatedCribs(ciphertext, CANONICAL_HEBREW_CRIBS, {
  modulus: 22,
  minConfidenceThreshold: 0.70,
  maxResults: 5
});

// Or fluent object-oriented solver:
const solver = new AutomatedCribSolver({
  dictionary: CANONICAL_HEBREW_CRIBS,
  modulus: 22
});
const result = solver.solve(ciphertext);

// 2. Fluent Chaining & Hypothesis Queries
const best = result.bestHypothesis();                     // CribHypothesis | undefined
const highConfidence = result.filterByConfidence(0.85);   // readonly CribHypothesis[]

// 3. Native Iterable Ergonomics
// Iterates over all ranked hypothesis candidates
for (const hyp of result) {
  console.log(`Crib "${hyp.crib}" at offset ${hyp.offset}: confidence=${hyp.confidence.toFixed(2)}, class=${hyp.classification}`);
}
const topMatch = result.at(0);

// 4. Inspection & Diagnostic Formatters
console.log(result.toString());     // "AutomatedCribSolverResult(hypotheses=3, bestCrib='יהוה', confidence=0.92)"
console.log(result.toDebugTable()); // Formatted ASCII table of top candidate cribs and keys
const json = result.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `automated-crib-solver.types.ts` and `automated-crib-solver.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(D \cdot (L - k + 1) \cdot k)$ where $D$ is dictionary size).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Canonical Dictionary

### Canonical Hebrew High-Probability Cribs
```typescript
export const CANONICAL_HEBREW_CRIBS: readonly string[] = [
  'אמן',       // Amen
  'למלך',      // To the King / LMLK seal
  'יהוה',      // Tetragrammaton
  'באמת',      // In Truth
  'קדוש',      // Holy
  'שלום',      // Peace
  'בראשית',    // In the Beginning
  'מקדש',      // Sanctuary
  'ישראל',     // Israel
  'ירושלם',    // Jerusalem
];
```

### Hypothesis Scoring & Length Bonus
For crib $\mathbf{p}$ of length $k = |\mathbf{p}|$ at offset $j$ yielding implied key $\mathbf{k}^{(j)}$ with regularity score $S(\mathbf{k}^{(j)})$:
$$\text{Confidence} = S(\mathbf{k}^{(j)}) \cdot \left(1 - \frac{1}{1 + k}\right)$$
This ensures longer cribs with identical regularity score receive higher confidence.

---

## 5. Pre-Extracted Type Contracts (`automated-crib-solver.types.ts`)

```typescript
import type { CipherModel } from '../crib-dragging-engine/crib-dragging-engine.types.ts';
import type { RegularityClassification } from '../implied-key-regularity/implied-key-regularity.types.ts';

export interface CribHypothesis {
  readonly crib: string | readonly number[];
  readonly offset: number;
  readonly impliedKey: readonly number[];
  readonly regularityScore: number;
  readonly classification: RegularityClassification;
  readonly stepDelta?: number;
  readonly confidence: number;
}

export interface AutomatedCribSolverOptions {
  readonly modulus?: number;
  readonly model?: CipherModel;
  readonly minConfidenceThreshold?: number;
  readonly maxResults?: number;
  readonly allowSelfEncryption?: boolean;
}

export interface AutomatedCribSolverResultInterface extends Iterable<CribHypothesis> {
  readonly hypotheses: readonly CribHypothesis[];
  readonly totalEvaluated: number;
  readonly bestCandidate?: CribHypothesis;

  at(index: number): CribHypothesis | undefined;
  bestHypothesis(): CribHypothesis | undefined;
  filterByConfidence(minConfidence: number): readonly CribHypothesis[];
  toString(): string;
  toDebugTable(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** Modulo $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22`.
4. **Ranking Invariant:** Results strictly sorted by `confidence` in descending order.
5. **Contradiction Pruning:** All placements causing Banburismus crashes are pruned before scoring.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/crib-dragging/automated-crib-solver/`
  - Types: `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.types.ts`
  - Tests: `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`
  - Pure Implementation: `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.ts`
  - Barrel Export: `geometry/src/ciphers/crib-dragging/automated-crib-solver/index.ts`
