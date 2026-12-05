# Pre-Compiled Zero-Discovery Context: TB-116 Cipher Fingerprint Matcher Quad

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `fingerprintMatcher` operates at **Step 45 (Positive Pattern Discovery & Unified Cryptanalytic Fingerprint Synthesis)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE fingerprintMatcher SITS                       │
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
│       └── [Fingerprint Matcher] ──► Synthesizes ALL patterns into CipherFingerprint    │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Invariants from `algebraicInvariants`, `numberTheoreticHarmonies`, `polygonSymmetryDetector`, `inversionPairDetector`, `keystoneJunctionAnalyzer`, and `eulerianCircuitValidator`.
- **Downstream Consumers:**
  - Branching Hypothesis Tree (Ticket 21): Fingerprint scores rank hypothesis tree branches.
  - Deciphering Recipe Engine (Ticket 22): Fingerprint acts as cryptographic certificate of authenticity.
  - Unified `CipherSDK` (`cyphersdk.computeFingerprint(matrix)`).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  generateCipherFingerprint,
  compareFingerprints,
  type CipherFingerprint,
  type FingerprintComparison
} from "@geometry/matrix-sdk";

// 1. Generate Unified Cipher Fingerprint from Matrix Solution
const matrix = [
  [8, 1, 6],
  [3, 5, 7],
  [4, 9, 2]
];

const fingerprint: CipherFingerprint = generateCipherFingerprint({
  matrix,
  paths: candidatePaths
});

console.log("Algebraic Hash:", fingerprint.algebraicSignature);
console.log("Geometric Hash:", fingerprint.geometricSignature);
console.log("Eulerian Closed:", fingerprint.hasEulerianCircuit);

// 2. Compare Against Canonical Invariant Profile
const match: FingerprintComparison = compareFingerprints(fingerprint, canonicalFingerprint);
console.log("Global Congruence Score:", match.overallScore); // e.g. 0.96
console.log("Is Authenticated Solution:", match.isAuthenticated); // true
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Multi-vector fingerprint composite synthesis algorithm.
- Statistical congruence metric ($S \in [0.0, 1.0]$) weighted across:
  - Algebraic Invariants (40%)
  - Geometric Symmetries (30%)
  - Topological Keystone & Graph Continuity (30%)
- Algorithmic complexity ($O(N^2)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`fingerprint-matcher.types.ts`)

```typescript
import type { GridData } from "../../../core/grid/grid.types.ts";
import type { AlgebraicInvariantsReport } from "../algebraic-invariants/algebraic-invariants.types.ts";
import type { KeystoneAnalysisReport } from "../keystone-junction-analyzer/keystone-junction-analyzer.types.ts";
import type { EulerianCircuitReport, DirectedWordPath } from "../eulerian-circuit-validator/eulerian-circuit-validator.types.ts";

/**
 * Composite cryptographic and geometric fingerprint of a matrix solution.
 */
export interface CipherFingerprint {
  readonly id: string;
  readonly timestamp: number;
  readonly algebraicSignature: string;
  readonly geometricSignature: string;
  readonly grandTotal: number;
  readonly fourCornersSum: number;
  readonly antiDiagonalTrace: number;
  readonly maxKeystoneDegree: number;
  readonly hasEulerianCircuit: boolean;
  readonly symmetryBalanceScore: number;
}

/**
 * Result of comparing two cipher fingerprints.
 */
export interface FingerprintComparison {
  readonly overallScore: number; // 0.0 to 1.0
  readonly algebraicScore: number;
  readonly geometricScore: number;
  readonly topologicalScore: number;
  readonly isAuthenticated: boolean;
  readonly discrepancies: readonly string[];
}

/**
 * Input configuration for generating a cipher fingerprint.
 */
export interface FingerprintGenerationInput {
  readonly matrix: GridData;
  readonly paths?: readonly DirectedWordPath[];
}

/**
 * Public function contract for fingerprint generation.
 */
export type GenerateCipherFingerprintFn = (
  input: FingerprintGenerationInput
) => CipherFingerprint;

/**
 * Public function contract for fingerprint comparison.
 */
export type CompareFingerprintsFn = (
  candidate: CipherFingerprint,
  target: CipherFingerprint,
  threshold?: number
) => FingerprintComparison;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Deterministic Hashing:** Identical matrix and path inputs must produce identical signature strings.
2. **Normalized Score Range:** All comparison scores (`overallScore`, `algebraicScore`, etc.) must be strictly bounded in $[0.0, 1.0]$.
3. **Deep Immutability:** Fingerprint objects and comparison records are deep-frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/`
  - Types: `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.types.ts`
  - Tests: `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`
  - Implementation: `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.ts`
  - Barrel Export: `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/index.ts`
- **Dependencies:**
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/index.ts`
  - `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/index.ts`
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/index.ts`
  - `geometry/src/core/grid/grid.types.ts`
