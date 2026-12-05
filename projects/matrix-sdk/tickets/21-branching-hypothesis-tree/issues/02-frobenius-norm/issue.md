# Issue 02: [Ticket 21] Red-Green Cycle: Frobenius Norm State Velocity Calculator Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-118)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 21.2)

---

## 1. Problem & Context (Why This Matters)
In automated and iterative cryptanalysis, algorithms and researchers execute dozens of transformations (substitutions, transpositions, cyclic decimation, affine mappings). Without an objective mathematical metric to quantify matrix divergence, the system suffers from critical shortcomings:
- **Blind Exploration**: Automated solvers cannot determine whether sequential operations are converging toward a stable plaintext attractor or drifting erratically.
- **Inadequate Metric for Modular Alphabets**: Standard Euclidean distance treats the distance between letter 0 (Alef) and letter 21 (Tav) as 21, ignoring the cyclic topology of the Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$ where the true geodesic distance is 1.
- **Missing Velocity Profiling**: The SDK lacks an automated way to assess transformation volatility across a branch history.

The `@geometry/matrix-sdk` requires a pure mathematical component quad that computes both Euclidean Frobenius norm distance and cyclic modular distance on $\mathbb{Z}/22\mathbb{Z}$, producing complete trajectory velocity profiles.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`frobenius-norm.types.ts`, `frobenius-norm.test.ts`, `frobenius-norm.ts`, `index.ts`) is delivered at `src/temporal/frobenius-norm/`.

It provides pure mathematical distance and trajectory velocity calculation functions:
1. **Euclidean Frobenius Distance**: `calculateFrobeniusDistance(matrixA, matrixB)` computing $\lVert A - B \rVert_F = \sqrt{\sum (A_{i,j} - B_{i,j})^2}$.
2. **Modular Cyclic Distance**: `calculateModularFrobeniusDistance(matrixA, matrixB, modulus)` computing cyclic geodesic distances on $\mathbb{Z}/22\mathbb{Z}$: $d_{22}(u, v) = \min(|u - v|, 22 - |u - v|)$.
3. **Trajectory Velocity Profile**: `calculateStateVelocity(history, options)` evaluating step-wise velocities, average velocity, maximum velocity, and stationarity flags.
4. **DevEx Inspection Diagnostics**: Rich `.toString()` and `.toJSON()` methods on `StateVelocityProfile`.
5. **Rigorous Documentation**: Full mathematical formulas and runnable `@example` blocks satisfying the SDK Documentation Law.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `frobenius-norm.test.ts` asserting 8 BDD scenarios: zero distance for identical matrices, known Euclidean distances, dimension mismatch errors, modular cyclic distances on $\mathbb{Z}/22\mathbb{Z}$, empty/short histories, multi-step velocity profiles, stationary convergence flags, and DevEx formatters.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `frobenius-norm.types.ts` defining `StateVelocityProfile`, `VelocityCalculationOptions`, `Matrix2D`, and `MatrixDimensionMismatchError` / `InsufficientHistoryError` using `Schema.TaggedError`.
   - Authors compiling function skeletons in `frobenius-norm.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements numerical matrix distance loops, modular cyclic reductions, velocity aggregation, and defensive freezing in `frobenius-norm.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `calculateFrobeniusDistance(A, B)` returns `0.0` for identical matrices.
- [x] `calculateFrobeniusDistance(A, B)` computes exact $\sqrt{\sum (A_{i,j} - B_{i,j})^2}$ with epsilon tolerance ($10^{-9}$).
- [x] Incompatible matrix dimensions throw typed `MatrixDimensionMismatchError`.
- [x] `calculateModularFrobeniusDistance(A, B, 22)` correctly computes cyclic boundary distances (e.g. distance between 0 and 21 is 1).
- [x] `calculateStateVelocity(history)` returns `StateVelocityProfile` with `stepVelocities`, `averageVelocity`, `maxVelocity`, and `isStationary`.
- [x] Pure functional implementation with zero in-place mutations of matrix arrays.
- [x] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/frobenius-norm/frobenius-norm.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-frobenius-norm`
*Path: `issues/02-frobenius-norm/tb-01-frobenius-norm/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
