# Pre-Compiled Zero-Discovery Context: TB-110 Algebraic Invariants & Tri-Matrix Pole Verifier Quad

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/algebraic-invariants/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `algebraicInvariants` operates at **Step 44 (Positive Pattern Discovery & Core Algebraic Invariant Verification)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE algebraicInvariants SITS                      │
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
│   ├── Step 44: [Algebraic Invariants] ──► Grand total 3916, corners 1690, antiTr 92    │
│   │   ├── [Tri-Matrix Pole Rotation] ──► Cycling of 1690 & 92 poles under D4 actions   │
│   │   ├── [Concentric Temple Shells] ──► Outer wall vs inner sanctuary sum partitions  │
│   │   └── [Number Harmonies] ──► T_88 = 3916, 44 * F_11 = 3916, Sophie Germain primes  │
│   └── Step 45: [Geometric Symmetries & Fingerprint] ──► Polygons, Eulerian, Fingerprint│
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Candidate deciphered numeric matrices from historical ciphers, `WordGroup`, or `Grid`.
- **Downstream Consumers:**
  - `numberTheoreticHarmonies`: Ingests verified algebraic sums for triangular/Fibonacci decomposition.
  - `fingerprintMatcher`: Embeds algebraic report into the unified `CipherFingerprint`.
  - Unified `CipherSDK` (`cyphersdk.verifyInvariants(matrix)`).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  verifyAlgebraicInvariants,
  type AlgebraicInvariantsReport
} from "@geometry/matrix-sdk";

// 1. Pass Candidate Decrypted Matrix
const candidateMatrix = [
  [120, 45, 90, 1435],
  [10, 20, 30, 40],
  [50, 60, 70, 80],
  [50, 60, 70, 85]
];

// 2. Verify Canonical Invariants
const report: AlgebraicInvariantsReport = verifyAlgebraicInvariants(candidateMatrix);

console.log("Grand Total Sum:", report.grandTotal);            // e.g. 3916
console.log("Is 3916 Conserved:", report.isGrandTotalConserved); // true
console.log("Four Corners Sum:", report.fourCornersSum);        // 1690
console.log("Anti-Diagonal Trace:", report.antiDiagonalTrace);  // 92
console.log("Concentric Wall Partition:", report.outerWallSum, report.innerSanctuarySum);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical invariant definitions:
  - Grand Total: $S = \mathbf{1}^T M \mathbf{1} = 3916$
  - Four Corners: $C = M_{0,0} + M_{0, n-1} + M_{n-1, 0} + M_{n-1, n-1} = 1690$
  - Anti-Diagonal: $\text{AntiTr}(M) = \sum_{i=0}^{n-1} M_{i, n-1-i} = 92$
  - Tri-Matrix Pole Rotation Theorem under Dihedral $D_4$ rotations.
  - Concentric sanctuary shell decomposition ($S = S_{\text{outer}} + S_{\text{inner}}$).
- Algorithmic complexity ($O(N^2)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`algebraic-invariants.types.ts`)

```typescript
import type { GridData } from "../../../core/grid/grid.types.ts";

/**
 * Detailed verification report for algebraic matrix invariants.
 */
export interface AlgebraicInvariantsReport {
  readonly grandTotal: number;
  readonly mainDiagonalTrace: number;
  readonly antiDiagonalTrace: number;
  readonly fourCornersSum: number;
  readonly isGrandTotalConserved: boolean; // Exact 3916
  readonly isFourCornersConserved: boolean; // Exact 1690
  readonly isAntiDiagonalConserved: boolean; // Exact 92
  readonly modularDeterminantMod22: number;
  readonly outerWallSum: number;
  readonly innerSanctuarySum: number;
  readonly isPoleRotatedCongruent: boolean;
}

/**
 * Public function contract for verifying algebraic invariants.
 */
export type VerifyAlgebraicInvariantsFn = (
  matrix: GridData
) => AlgebraicInvariantsReport;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Exact Conservation Assertions:**
   - Grand Total strictly evaluates against $3916$.
   - Four Corners strictly evaluate against $1690$.
   - Anti-Diagonal strictly evaluates against $92$.
2. **Concentric Shell Partition:** For $4 \times 4$ matrices, the outer perimeter comprises 12 cells, and the inner sanctuary comprises the central $2 \times 2$ subgrid (4 cells).
3. **Deep Immutability:** Report object is deep-frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/algebraic-invariants/`
  - Types: `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`
  - Tests: `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`
  - Implementation: `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.ts`
  - Barrel Export: `geometry/src/pattern-engine/positive-engine/algebraic-invariants/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/domain/errors/index.ts`
