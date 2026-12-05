# TICKET-02: Global Axioms & Domain Error Hierarchy

## Epic & Target Package
- **Epic:** Phase 2 — Foundational Domain Modeling & Formal Error Algebra
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 2, Tasks 2.1 - 2.3)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-04, TB-05, TB-06)

## Bounded Scope & Objectives
Establish foundational domain invariants, mathematical validation axioms, and a strongly-typed domain error hierarchy using Effect-TS `Schema.TaggedError`. Every cryptographic transformation in `@geometry/matrix-sdk` relies on two fundamental invariants:
1. **Matrix Axiom:** A matrix must be a non-empty, rectangular 2D array of strictly finite numbers ($M \in \mathbb{R}^{m \times n}$ or $\mathbb{Z}^{m \times n}$).
2. **Alphabet Axiom:** An alphabet mapping must be an injective lookup table mapping integral indices to canonical orthographic character tokens without undefined holes or non-bijective collisions.

Additionally, standard Effect-TS tagged errors must be authored to model all failure modes across the SDK without resorting to untyped JavaScript exceptions (`throw new Error`).

## Target File Paths & Component Structure (FaaC Quads)
Each component follows the Function-as-a-Component (FaaC) standard:
- `geometry/src/domain/axioms/verify-matrix-axiom/`:
  - `verify-matrix-axiom.types.ts`
  - `verify-matrix-axiom.test.ts`
  - `verify-matrix-axiom.ts`
  - `index.ts`
- `geometry/src/domain/axioms/verify-alphabet-axiom/`:
  - `verify-alphabet-axiom.types.ts`
  - `verify-alphabet-axiom.test.ts`
  - `verify-alphabet-axiom.ts`
  - `index.ts`
- `geometry/src/domain/errors/`:
  - `domain-errors.types.ts`
  - `domain-errors.test.ts`
  - `domain-errors.ts`
  - `index.ts`

## Acceptance Criteria
- [ ] `verifyMatrixAxiom` validates rectangularity, finite numerical cells, non-empty dimensions, returning an `Effect.Effect<Matrix2D, MatrixDimensionError>`.
- [ ] `verifyAlphabetAxiom` validates injective mappings from integers to strings, ensuring non-empty symbol tables and unique bijective correspondence where required.
- [ ] Domain error hierarchy models all 9 mandatory domain errors via `Schema.TaggedError`:
  - `MatrixDimensionError`
  - `VectorDimensionMismatchError`
  - `SingularMatrixError`
  - `UnmappedNumberError`
  - `InvalidModulusError`
  - `ConstraintUnsatisfiableError`
  - `AIEvaluationError`
  - `EntityNotFoundError`
  - `HistoryError`
- [ ] 100% strict TypeScript types with zero `any` or untyped throws.
- [ ] Comprehensive unit tests with edge cases (empty matrix, ragged matrix, NaN, Infinity, negative keys).

## Reviewing Skills
- `clean-architecture` (Entities and Enterprise Business Rules: zero framework leaks, pure functional data structures)
- `effect-best-practices` (Use of `Schema.TaggedError`, `Effect.Effect`, `Data.TaggedError`)
- `writing-for-agents` (Precise zero-discovery signatures and verifiable failure criteria)
