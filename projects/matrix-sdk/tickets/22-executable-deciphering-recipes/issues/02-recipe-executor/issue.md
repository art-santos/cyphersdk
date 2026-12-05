# Issue 02: [Ticket 22] Red-Green Cycle: Dynamic Deciphering Recipe Pipeline Executor Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-124)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 22.2)

---

## 1. Problem & Context (Why This Matters)
Even with a validated `DecipheringRecipe` schema, executing an operational pipeline manually requires developers to write boilerplate loops that extract each step, look up the appropriate cryptographic transformation method, wire parameter records, track intermediate matrix states, and measure execution performance.

Without a dynamic pipeline executor:
- **No Automated Execution**: Recipes remain passive data structures instead of executable programs.
- **Unverified Intermediate States**: If a cipher pipeline drifts off course on step 3 of 10, errors compound invisibly until the final output.
- **Inconsistent Performance Benchmarking**: Developers cannot profile execution bottlenecks across complex multi-step pipelines.

The `@geometry/matrix-sdk` requires a pure, high-performance `RecipeExecutor` component that executes recipe pipelines dynamically, verifies post-step mathematical assertions, and produces comprehensive step execution records.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`recipe-executor.types.ts`, `recipe-executor.test.ts`, `recipe-executor.ts`, `index.ts`) is delivered at `src/recipes/recipe-executor/`.

It delivers:
1. **Dynamic Pipeline Execution**: `executeRecipe(recipe, matrix)` and `RecipeExecutor` class executing sequential transforms across Ring $\mathbb{Z}/22\mathbb{Z}$.
2. **Intermediate Snapshot Trail**: `StepExecutionRecord` logging input/output matrices and millisecond durations for each step.
3. **Fail-Fast Invariant Checks**: Automatically verifies mathematical assertions (grand total sum, determinant, Frobenius velocity) and halts on violations.
4. **DevEx Inspection Diagnostics**: Rich `.toString()` and `.toJSON()` methods on `RecipeExecutionResult`.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `recipe-executor.test.ts` asserting 8 BDD scenarios: single step execution, multi-step pipeline threading, assertion passing, assertion failure stops, unknown operation errors, defensive freezing, timing metrics, and DevEx formatters.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `recipe-executor.types.ts` defining `StepExecutionRecord`, `RecipeExecutionResult`, `RecipeExecutorOptions`, and `RecipeExecutionError` / `RecipeAssertionError` using `Schema.TaggedError`.
   - Authors compiling class and function skeletons in `recipe-executor.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements dynamic operation dispatching, step sequencing, timer instrumentation, assertion evaluation, and defensive freezing in `recipe-executor.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `executeRecipe` executes multi-step recipes sequentially passing intermediate matrix states.
- [ ] Matrix operations wrap properly across the 22-letter Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$.
- [ ] Passing assertions record `assertionsPassed: true`.
- [ ] Failing assertions throw typed `RecipeAssertionError` immediately without executing subsequent steps.
- [ ] Unknown operation names throw typed `RecipeExecutionError`.
- [ ] `StepExecutionRecord` accurately captures per-step duration in milliseconds and intermediate matrices.
- [ ] Input matrices remain strictly immutable and final matrices are deeply frozen.
- [ ] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/recipe-executor/recipe-executor.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-recipe-executor`
*Path: `issues/02-recipe-executor/tb-01-recipe-executor/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
