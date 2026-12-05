# Stage Execution Plan: TB-118 Frobenius Norm State Velocity Calculator Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/frobenius-norm/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the pure mathematical `FrobeniusNormCalculator` Function-as-a-Component (FaaC) quad inside `src/temporal/frobenius-norm/`. This component computes matrix Frobenius distance $\lVert A - B \rVert_F$, cyclic modular distance in Ring $\mathbb{Z}/22\mathbb{Z}$, and trajectory velocity across transformation sequences to quantify convergence toward stationary plaintext solutions.

Boundaries:
- Pure functional numeric calculation with zero persistence or state mutation.
- Operates over immutable 2D number arrays.
- Fulfills the SDK Documentation Law with mathematical formulas and `@example` blocks.
- Provides DevEx diagnostic formatters (`toString()`, `toJSON()`).

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/temporal/frobenius-norm/frobenius-norm.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/temporal/frobenius-norm/frobenius-norm.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting mathematical accuracy across 8 distinct BDD scenarios:
  1. **Zero Distance on Identical Matrices Scenario**:
     - Given identical matrices $A$ and $B$.
     - When computing `calculateFrobeniusDistance(A, B)`.
     - Then the result is strictly `0.0`.
  2. **Known Euclidean Distance Scenario**:
     - Given $A = [[0, 0], [0, 0]]$ and $B = [[3, 4], [0, 0]]$.
     - When computing `calculateFrobeniusDistance(A, B)`.
     - Then the result is exactly `5.0` ($\sqrt{3^2 + 4^2} = 5$).
  3. **Dimension Mismatch Rejection Scenario**:
     - Given $A$ of dimensions $2 \times 3$ and $B$ of dimensions $3 \times 2$.
     - When computing distance.
     - Then it throws `MatrixDimensionMismatchError` specifying expected and actual row/col counts.
  4. **Cyclic Modular Distance in Ring Z/22Z Scenario**:
     - Given $A = [[0]]$ (Alef) and $B = [[21]]$ (Tav).
     - When computing `calculateModularFrobeniusDistance(A, B, 22)`.
     - Then the modular distance is `1.0` ($\min(|0 - 21|, 22 - 21) = 1$).
  5. **Empty & Insufficient History Handling Scenario**:
     - Given an empty array or single-element array passed to `calculateStateVelocity`.
     - When executed with less than 2 states.
     - Then it returns a profile with `stepsCount === 0`, `averageVelocity === 0`, and `isStationary === true` (or throws `InsufficientHistoryError` when strictly configured).
  6. **Multi-Step Trajectory Velocity Scenario**:
     - Given a 3-step matrix progression with known step distances $[2.0, 4.0]$.
     - When calculating `calculateStateVelocity(history)`.
     - Then `stepVelocities` is `[2.0, 4.0]`, `averageVelocity === 3.0`, `maxVelocity === 4.0`, `minVelocity === 2.0`, and `totalDisplacement === 6.0`.
  7. **Stationary Convergence Detection Scenario**:
     - Given a series where subsequent matrices have zero change ($\lVert M_k - M_{k-1} \rVert < 10^{-9}$).
     - When computing velocity.
     - Then `isStationary === true`.
  8. **DevEx Inspection Diagnostics Scenario**:
     - Given a `StateVelocityProfile`.
     - When invoking `.toString()` and `.toJSON()`.
     - Then it produces human-readable diagnostic summaries and valid JSON representations.
- **Verification**: Execute `bun test src/temporal/frobenius-norm/frobenius-norm.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/temporal/frobenius-norm/frobenius-norm.types.ts`
  - `src/temporal/frobenius-norm/frobenius-norm.ts`
  - `src/temporal/frobenius-norm/index.ts`
- **Action Requirements**:
  1. **Types (`frobenius-norm.types.ts`)**:
     - Formalize `MatrixDimensionMismatchError` and `InsufficientHistoryError` using `Schema.TaggedError`.
     - Define `StateVelocityProfile`, `VelocityCalculationOptions`, `Matrix2D`, and function signatures.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`frobenius-norm.ts`)**:
     - Scaffold stubbed functions: `calculateFrobeniusDistance`, `calculateModularFrobeniusDistance`, and `calculateStateVelocity`.
     - Decorate every function with exhaustive TSDoc comments containing mathematical definitions ($\lVert A - B \rVert_F$, $d_{22}(u, v)$), complexity ($O(m \times n)$), input/output contracts, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing ring modular math and validation.
  3. **Barrel Export (`index.ts`)**:
     - Re-export all functions, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/temporal/frobenius-norm/frobenius-norm.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement pure functional calculations:
     - Dimension validation checking row count and uniform column count.
     - Euclidean distance: $\sqrt{\sum (A_{ij} - B_{ij})^2}$.
     - Modular cyclic distance: $\min(|a - b|, m - |a - b|)$ ensuring modulo reduction.
     - Step-wise trajectory velocity calculation across matrix sequences.
     - Profile creation with `Object.freeze()`, `toString()`, and `toJSON()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/temporal/frobenius-norm/frobenius-norm.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/frobenius-norm/frobenius-norm.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 8 BDD test scenarios pass green.
