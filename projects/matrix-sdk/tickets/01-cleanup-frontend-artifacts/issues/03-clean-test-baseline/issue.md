# Issue 03: [Cleanup Frontend Artifacts] Red-Green Cycle: Clean Monorepo Test Baseline

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 1.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-03

---

## 1. Problem & Context (Why This Matters)
Following the removal of `geometry/src/game-client/` (TB-01) and the pruning of browser-only dependencies (TB-02), the monorepo test suite must execute cleanly without warnings, unhandled errors, WebGL SDF canvas errors, or font XMLHttpRequests.

Prior to cleanup, running `bun test` threw unhandled errors and failed tests due to Three.js asynchronous imports and Troika text components. Establishing a verified green baseline is essential for executing the **50-step deciphering lifecycle** via rigorous test-driven development (TDD).

---

## 2. Outcome & User Value (Survives-Without-You)
Running `bun test` passes 100% cleanly across all core unit test suites with zero errors, zero unhandled exceptions, and zero WebGL deprecation warnings. Developers have an instantaneous, reliable feedback loop for pure mathematical transformations.

Key Deliverables:
1. **Zero-Warning Test Pipeline:** Guarantees zero `THREE_CJS_DEPRECATED` or unhandled promise rejection logs.
2. **Predictable Feedback Loop:** Core calculation tests pass with sub-second execution times.
3. **The Documentation Law:** Test harnesses, invariant assertions, and ring formulas are documented exhaustively with mathematical property descriptions and runnable examples.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Asserts test execution across baseline suites, validating zero deprecation warnings and zero unhandled rejections.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Audits all test files for residual mocks or fixtures importing removed browser modules.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Resolves any dangling imports in remaining test files or configuration.
   - Verifies `bun test geometry/calculator.test.ts` produces 100% passing tests.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: strict TypeScript compilation, test execution, and warning output audit.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `bun test geometry/calculator.test.ts` exits with code 0.
- [ ] Output of `bun test` contains 0 errors and 0 failures.
- [ ] No warnings containing `THREE_CJS_DEPRECATED` appear in stdout/stderr.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code 0.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-clean-test-baseline`
*Path: `issues/03-clean-test-baseline/tb-01-clean-test-baseline/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with test targets.
  - `ci.md`: Deterministic automated step gates.
