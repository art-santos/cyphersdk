# Pre-Compiled Zero-Discovery Context: TB-118 Frobenius Norm State Velocity Calculator Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/frobenius-norm/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `FrobeniusNormCalculator` operates at **Step 47 (Persistence & Export: Frobenius Velocity & Convergence Tracking)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE FrobeniusNormCalculator SITS                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Key Regularity)               │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│                                                                                        │
│ Steps 46–50: Persistence, Export & Unified SDK Client                                  │
│   ├── Step 46: Branching Hypothesis Tree (fork/checkout DAG)                           │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking ◄── [THIS COMPONENT]         │
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── BranchingHistoryEngine (ordered TransformationEventRecord series)                │
│ Downstream Consumers:                                                                  │
│   ├── Automated Convergence Optimizer (detects stationarity as v_k -> 0)               │
│   ├── Recipe Runner (verifies state velocity between pipeline stages)                  │
│   └── Unified CipherSDK (`cipher.getVelocityProfile()`)                               │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

During cryptanalysis, hypotheses generate sequential matrix mutations. Frobenius distance and state velocity provide an objective quantitative metric to measure how rapidly matrix state is changing across successive deciphering operations, both in Euclidean space and under the modular cyclic topology of the Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  calculateFrobeniusDistance,
  calculateModularFrobeniusDistance,
  calculateStateVelocity,
  type StateVelocityProfile,
} from "@geometry/matrix-sdk";

const state0 = [
  [0, 1, 2],
  [3, 4, 5],
];
const state1 = [
  [0, 1, 3], // single cell delta (+1)
  [3, 4, 5],
];
const state2 = [
  [21, 1, 3], // Hebrew alphabet wrap (0 -> 21: modular distance = 1, Euclidean = 21)
  [3, 4, 5],
];

// 1. Direct Euclidean Matrix Distance
const euclideanDist = calculateFrobeniusDistance(state0, state1);
console.log(euclideanDist); // 1.0 (sqrt(1^2) = 1.0)

// 2. Cyclic Modular Distance in Ring Z/22Z
// Difference between letter 0 (Alef) and 21 (Tav) in Z/22Z is min(|0-21|, 22 - 21) = 1
const modularDist = calculateModularFrobeniusDistance(state1, state2, 22);
console.log(modularDist); // 1.0

// 3. Trajectory Velocity Across Historical Sequence
const profile: StateVelocityProfile = calculateStateVelocity([state0, state1, state2], {
  modular: true,
  modulus: 22,
});
console.log(profile.stepsCount); // 2
console.log(profile.stepVelocities); // [1.0, 1.0]
console.log(profile.averageVelocity); // 1.0
console.log(profile.isStationary); // false (true when delta < epsilon)

// 4. Inspection Diagnostics
console.log(profile.toString()); // "StateVelocityProfile(steps: 2, avgVel: 1.000, maxVel: 1.000)"
console.log(profile.toJSON()); // Serializable snapshot
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `frobenius-norm.types.ts` and `frobenius-norm.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical Frobenius distance formula:
  $$\lVert A - B \rVert_F = \sqrt{\sum_{i=0}^{m-1} \sum_{j=0}^{n-1} (A_{i,j} - B_{i,j})^2}$$
- Cyclic modular metric on Ring $\mathbb{Z}/22\mathbb{Z}$:
  $$d_{22}(u, v) = \min(|u - v|, 22 - |u - v|)$$
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Trajectory velocity metrics: $v_k = \lVert M_k - M_{k-1} \rVert_F$, $\bar{v} = \frac{1}{K}\sum_{k=1}^K v_k$.
- Algorithmic complexity ($O(m \times n)$ for matrix pair, $O(K \times m \times n)$ for $K$-step history).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`frobenius-norm.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when comparing two matrices with incompatible dimensions.
 */
export class MatrixDimensionMismatchError extends Schema.TaggedError<MatrixDimensionMismatchError>()(
  "MatrixDimensionMismatchError",
  {
    expectedRows: Schema.Number,
    expectedCols: Schema.Number,
    actualRows: Schema.Number,
    actualCols: Schema.Number,
    message: Schema.String,
  }
) {}

/**
 * Thrown when attempting to compute velocity on an empty matrix sequence.
 */
export class InsufficientHistoryError extends Schema.TaggedError<InsufficientHistoryError>()(
  "InsufficientHistoryError",
  {
    historyLength: Schema.Number,
    message: Schema.String,
  }
) {}

/**
 * Options for computing state velocity across a sequence of matrices.
 */
export interface VelocityCalculationOptions {
  /** If true, calculates distance modulo the given modulus (default true). */
  readonly modular?: boolean;
  /** Modular ring base (default 22 for Hebrew alphabet). */
  readonly modulus?: number;
  /** Numerical epsilon tolerance for stationarity detection (default 1e-9). */
  readonly epsilon?: number;
}

/**
 * Complete quantitative velocity profile of a matrix transformation trajectory.
 */
export interface StateVelocityProfile {
  /** Step-by-step velocity between consecutive states: ||M_k - M_{k-1}||. */
  readonly stepVelocities: readonly number[];
  /** Mean step velocity across all transitions. */
  readonly averageVelocity: number;
  /** Peak step velocity observed across the sequence. */
  readonly maxVelocity: number;
  /** Minimum step velocity observed across the sequence. */
  readonly minVelocity: number;
  /** Total cumulative Euclidean or modular displacement. */
  readonly totalDisplacement: number;
  /** Total number of transitions evaluated (states.length - 1). */
  readonly stepsCount: number;
  /** True if average velocity is below epsilon tolerance (convergence reached). */
  readonly isStationary: boolean;

  /** Formats the velocity profile as a readable diagnostic string. */
  toString(): string;
  /** Exports the profile as a JSON-serializable object. */
  toJSON(): Record<string, unknown>;
}

/**
 * 2D numerical matrix representation.
 */
export type Matrix2D = readonly (readonly number[])[];

/**
 * Computes the Euclidean Frobenius distance between two matrices.
 */
export type CalculateFrobeniusDistanceFn = (
  matrixA: Matrix2D,
  matrixB: Matrix2D
) => number;

/**
 * Computes the modular cyclic Frobenius distance between two matrices in Ring Z/mZ.
 */
export type CalculateModularFrobeniusDistanceFn = (
  matrixA: Matrix2D,
  matrixB: Matrix2D,
  modulus?: number
) => number;

/**
 * Computes the complete state velocity profile over an ordered sequence of matrices.
 */
export type CalculateStateVelocityFn = (
  history: readonly Matrix2D[],
  options?: VelocityCalculationOptions
) => StateVelocityProfile;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Floating-Point Rigor**: Use epsilon comparison ($10^{-9}$) for zero/equality assertions.
4. **Dimension Validation**: Validate row and column rectangular uniformity across all compared matrices.
5. **Deep Immutability**: All input matrices are treated as read-only; return profiles are frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/temporal/frobenius-norm/`
  - Types: `src/temporal/frobenius-norm/frobenius-norm.types.ts`
  - Tests: `src/temporal/frobenius-norm/frobenius-norm.test.ts`
  - Pure Implementation: `src/temporal/frobenius-norm/frobenius-norm.ts`
  - Barrel Export: `src/temporal/frobenius-norm/index.ts`
- Neighboring References:
  - `src/temporal/branching-history/branching-history.types.ts`
  - `src/domain/errors/index.ts`
