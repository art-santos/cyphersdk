# Issue 03: [Global Axioms] Red-Green Cycle: Domain Error Hierarchy Component Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 2.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-06

---

## 1. Problem & Context (Why This Matters)
Across mathematical transformations, linear algebra solvers, morphological engines, and persistence operations, runtime failures must be modeled using Effect-TS discriminated tagged errors rather than primitive JavaScript `throw new Error()`.

Untyped exceptions bypass static type analysis, cause unhandled promise rejections, and prevent composable error recovery in functional pipelines. The `@geometry/matrix-sdk` requires an exhaustive, strongly-typed error hierarchy where every failure mode across the **50-step deciphering lifecycle** is represented as a discriminated `Schema.TaggedError`.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Domain Error Hierarchy quad (`domain-errors.types.ts`, `domain-errors.test.ts`, `domain-errors.ts`, `index.ts`) is implemented under `geometry/src/domain/errors/`.

It delivers 9 canonical tagged errors:
1. `MatrixDimensionError`: Matrix dimension incompatibility or ragged rows.
2. `VectorDimensionMismatchError`: Vector length mismatch in dot/outer products.
3. `SingularMatrixError`: Matrix non-invertibility in modular arithmetic ($\gcd(\det(K), m) \ne 1$).
4. `UnmappedNumberError`: Character or number out of alphabet bounds.
5. `InvalidModulusError`: Modulus below minimum valid ring order ($m < 2$).
6. `ConstraintUnsatisfiableError`: Constraint satisfaction backtracking dead-end (e.g. Magic Square CSP).
7. `AIEvaluationError`: Semantic AI evaluation failure.
8. `EntityNotFoundError`: Lookup failure in lexicon repository.
9. `HistoryError`: Branching history tree fork/checkout violation.
10. **The Documentation Law:** Exhaustive TSDoc annotations on every error class detailing its algebraic failure conditions, mathematical contexts, and runnable `@example` blocks.

All classes inherit from `Schema.TaggedError`, supporting pattern matching via `Effect.catchTags`, schema decoding, and JSON serialization.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `domain-errors.test.ts` testing instantiation, schema decoding, tag discrimination, `Effect.catchTags` error recovery, payload retention, and JSON serialization across all 9 classes.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Declares the `DomainError` union type and structural interfaces in `domain-errors.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeletons in `domain-errors.ts` extending `Schema.TaggedError` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements all 9 `Schema.TaggedError` classes ensuring proper schema decoration.
   - Drives all Phase 1 BDD tests to 100% GREEN without modifying frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] All 9 error classes extend `Schema.TaggedError`.
- [ ] Each class provides a unique `_tag` property corresponding to its class name.
- [ ] Error instances carry descriptive messages and optional structural metadata.
- [ ] Errors integrate seamlessly with `Effect.catchTags` and `Effect.fail`.
- [ ] Every class contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/domain/errors/domain-errors.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-domain-error-hierarchy`
*Path: `issues/03-domain-error-hierarchy/tb-01-domain-error-hierarchy/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete error schemas.
  - `ci.md`: Deterministic automated step gates.
