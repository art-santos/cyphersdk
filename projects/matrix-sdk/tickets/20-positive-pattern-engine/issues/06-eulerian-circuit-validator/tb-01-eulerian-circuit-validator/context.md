# Pre-Compiled Zero-Discovery Context: TB-115 Continuous Eulerian Circuit Graph Validator Quad

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `eulerianCircuitValidator` operates at **Step 45 (Positive Pattern Discovery & Continuous Eulerian Circuit Graph Validation)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE eulerianCircuitValidator SITS                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–43: Combinatorics, Linguistic Filtration & Negative Sieve                     │
│                                                                                        │
│ Steps 44–45: Positive Pattern Discovery & Invariant Verification Engine                │
│   ├── Step 44: [Algebraic Invariants & Number Harmonies]                               │
│   └── Step 45: [Geometric Symmetries & Fingerprint]                                   │
│       ├── [Polygon Symmetries] ──► Scalene/Isosceles/Equilateral & Orthogonal chevrons │
│       ├── [Inversion Pair Detector] ──► Central 180° geometric & arithmetic pairs      │
│       ├── [Keystone Analyzer] ──► Topological nodal degree D(r,c) analysis             │
│       ├── [Eulerian Circuit] ──► Head-to-tail connected graph validation               │
│       └── [Fingerprint Matcher] ──► Unified CipherFingerprint statistical scoring     │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Sequential or unordered collections of geometric word paths from `LemmaCard` sets.
- **Downstream Consumers:**
  - `fingerprintMatcher`: Graph Eulerian status directly determines structural continuity score.
  - Deciphering Recipe engine: Validates that deciphered text forms an unbroken circular narrative.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  validateEulerianCircuit,
  type EulerianCircuitReport,
  type DirectedWordPath
} from "@geometry/matrix-sdk";

// 1. Define Candidate Word Paths with Endpoints
const paths: readonly DirectedWordPath[] = [
  { id: "w1", word: "אור",  start: [0, 0], end: [0, 2] },
  { id: "w2", word: "רפא",  start: [0, 2], end: [2, 2] },
  { id: "w3", word: "אמת",  start: [2, 2], end: [0, 0] }  // Closes loop back to [0, 0]
];

// 2. Validate Eulerian Walk and Circuit Closure
const report: EulerianCircuitReport = validateEulerianCircuit(paths);

console.log("Is Continuous Walk:", report.isContinuousWalk);   // true
console.log("Is Closed Circuit:", report.isClosedCircuit);     // true
console.log("Ordered Path Sequence:", report.orderedPathIds);  // ["w1", "w2", "w3"]
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Graph-theoretic Eulerian trail condition:
  $$v_{\text{end}, i} = v_{\text{start}, i+1} \quad \forall i \in [0 \dots k-2]$$
- Circuit closure condition:
  $$v_{\text{end}, k-1} = v_{\text{start}, 0}$$
- In-degree and out-degree parity theorem ($d_{\text{in}}(v) = d_{\text{out}}(v)$).
- Algorithmic complexity ($O(V + E)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`eulerian-circuit-validator.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Directed word path defined by its initial and final coordinate cells.
 */
export interface DirectedWordPath {
  readonly id: string;
  readonly word?: string;
  readonly start: Coordinate;
  readonly end: Coordinate;
}

/**
 * Validation report assessing Eulerian trail continuity and loop closure.
 */
export interface EulerianCircuitReport {
  readonly isContinuousWalk: boolean;
  readonly isClosedCircuit: boolean;
  readonly totalSegments: number;
  readonly orderedPathIds: readonly string[];
  readonly disconnectedSegments: readonly string[];
  readonly circuitLength: number;
}

/**
 * Public function contract for Eulerian circuit validation.
 */
export type ValidateEulerianCircuitFn = (
  paths: readonly DirectedWordPath[]
) => EulerianCircuitReport;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Head-to-Tail Exact Match:** Step requires exact coordinate equality $\text{end}_i == \text{start}_{i+1}$.
2. **Permutation Search for Unordered Input:** If provided out of order, attempts to reconstruct valid Eulerian ordering via Hierholzer's or DFS traversal.
3. **Deep Immutability:** Report object and array fields are deep-frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/`
  - Types: `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.types.ts`
  - Tests: `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`
  - Implementation: `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.ts`
  - Barrel Export: `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
