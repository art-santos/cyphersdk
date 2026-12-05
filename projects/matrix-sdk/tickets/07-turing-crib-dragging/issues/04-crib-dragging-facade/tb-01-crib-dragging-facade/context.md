# Pre-Compiled Zero-Discovery Context: TB-29 Crib Dragging Facade Barrel Export

- **Target Workspace:** `geometry/src/ciphers/crib-dragging/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the Crib Dragging Facade occupies **Step 29** within **Steps 26–30 (Key Recovery)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE CRIB DRAGGING FACADE SITS                     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC, Kasiski, Autocorrelation)                  │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery:                                                             │
│   ├── Step 26: Sliding Window Differential Key Extractor                               │
│   ├── Step 27: Implied Key Regularity Scorer                                           │
│   ├── Step 28: Automated Dictionary Crib Solver                                        │
│   └── Step 29: Crib Dragging Facade & Barrel Export (THIS COMPONENT)                   │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Executes verified key decryptions)                    │
│            ▼                                                                           │
│ Steps 46–50: Unified SDK Client (`CipherSDK.cribDrag()`, Deciphering Recipes)          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `CribDraggingEngine` (Step 26), `scoreImpliedKeyRegularity` (Step 27), `AutomatedCribSolver` (Step 28): Supplies underlying specialized quads.

### Downstream Consumers:
- Unified `CipherSDK` client (Step 50): Exposes `.cribDrag()` and `.recoverKey()` directly on the top-level SDK instance.
- Historical Cipher Solvers (Steps 31–40): Uses full facade reports to decrypt text blocks.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  runCribAnalysis, 
  CribAnalysisFacade, 
  CANONICAL_HEBREW_CRIBS 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";

// Functional quick analysis:
const report = runCribAnalysis(ciphertext, {
  modulus: 22,
  minConfidenceThreshold: 0.70
});

// Or fluent object-oriented facade:
const facade = new CribAnalysisFacade({ modulus: 22 });
const analysis = facade.analyze(ciphertext, CANONICAL_HEBREW_CRIBS);

// 2. Fluent Chaining & Key Recovery
const bestMatch = analysis.topHypothesis;                 // CribHypothesis | undefined
const decrypted = analysis.probablePlaintext;             // Decrypted text string or undefined
const hasConfidentKey = analysis.hasKeyWithConfidence(0.85);

// 3. Native Iterable Ergonomics
// Iterates over all discovered crib hypotheses in order
for (const hyp of analysis) {
  console.log(`Crib "${hyp.crib}" at ${hyp.offset} -> Key [${hyp.impliedKey.join(', ')}] (conf: ${hyp.confidence.toFixed(2)})`);
}

// 4. Inspection & Diagnostic Formatters
console.log(analysis.toString());     // "CribAnalysisReport(hypotheses=3, topCrib='יהוה', key=[3, 3, 3, 3])"
console.log(analysis.toDebugTable()); // Formatted terminal table of alignments
const json = analysis.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `crib-dragging-facade.types.ts` and `crib-dragging-facade.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(D \cdot (L - k + 1) \cdot k)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Architectural Barrel Strategy

`geometry/src/ciphers/crib-dragging/index.ts` must re-export:
1. Everything from `./crib-dragging-engine/index.ts`.
2. Everything from `./implied-key-regularity/index.ts`.
3. Everything from `./automated-crib-solver/index.ts`.
4. Facade classes, functions, and interfaces from `./crib-dragging-facade.ts` and `./crib-dragging-facade.types.ts`.

---

## 5. Pre-Extracted Type Contracts (`crib-dragging-facade.types.ts`)

```typescript
import type { CribHypothesis, AutomatedCribSolverOptions } from './automated-crib-solver/automated-crib-solver.types.ts';

export interface CribAnalysisReportInterface extends Iterable<CribHypothesis> {
  readonly hypotheses: readonly CribHypothesis[];
  readonly topHypothesis?: CribHypothesis;
  readonly probablePlaintext?: string;
  readonly ciphertextLength: number;

  at(index: number): CribHypothesis | undefined;
  hasKeyWithConfidence(threshold: number): boolean;
  toString(): string;
  toDebugTable(): string;
  toJSON(): Record<string, unknown>;
}

export interface CribAnalysisOptions extends AutomatedCribSolverOptions {
  readonly cribs?: readonly (string | readonly number[])[];
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** Modulo $\mathbb{Z}/22\mathbb{Z}$ via `((n % 22) + 22) % 22`.
4. **Clean Decoupling:** Zero circular dependencies between barrel and child folders.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/crib-dragging/`
  - Types: `geometry/src/ciphers/crib-dragging/crib-dragging-facade.types.ts`
  - Tests: `geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`
  - Pure Implementation: `geometry/src/ciphers/crib-dragging/crib-dragging-facade.ts`
  - Barrel Export: `geometry/src/ciphers/crib-dragging/index.ts`
