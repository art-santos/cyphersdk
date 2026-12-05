# Issue 04: [Ticket 22] Red-Green Cycle: Recipes Facade Barrel Export

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-126)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 22.4)

---

## 1. Problem & Context (Why This Matters)
The executable recipe system consists of three distinct sub-components: schema definitions, dynamic pipeline execution, and cryptographic file serialization. Forcing consumers or downstream SDK clients to import deep internal paths creates:
- **Brittle Import Coupling**: Changes to internal directory structures break consumer code.
- **Accidental Internal Leakage**: Consumers might inadvertently import unstable internal helper functions instead of public APIs.
- **Inconvenient Ergonomics**: Developers must remember 3 distinct import paths instead of a single `@geometry/matrix-sdk/recipes` surface.

The `@geometry/matrix-sdk` requires a clean, unified public barrel at `src/recipes/index.ts` with integration verification tests ensuring zero circular dependencies and 100% public export coverage.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete facade barrel at `src/recipes/index.ts` accompanied by integration test suite `src/recipes/recipes-facade.test.ts`.

It delivers:
1. **Unified Public Surface**: Exports all recipe schemas, types, classes, functions, and error tags from one clean location.
2. **Zero Circular Dependencies**: Re-exports maintain strict inward acyclic dependency flows.
3. **End-to-End Workflow Integration**: Demonstrates and validates the full parse $\to$ export $\to$ rehydrate $\to$ execute cycle through the barrel.
4. **Rigorous Documentation**: Header TSDoc on the barrel fulfilling the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `recipes-facade.test.ts` asserting 6 BDD scenarios: export completeness, full roundtrip workflow execution through the facade, error class identity, zero side effects on import, type signature preservation, and acyclic module dependencies.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Authors `src/recipes/index.ts` declaring explicit re-exports for all components with header TSDoc documentation.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Ensures all re-exports resolve cleanly and drives all tests in `recipes-facade.test.ts` to 100% GREEN.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `src/recipes/index.ts` exports all schemas (`DecipheringRecipeSchema`, `RecipeStepSchema`, etc.).
- [ ] Exports `RecipeExecutor` and `executeRecipe`.
- [ ] Exports `exportRecipeToEnvelope`, `importRecipeFromEnvelope`, `exportRecipeToFile`, `importRecipeFromFile`.
- [ ] Exports all error types (`RecipeSchemaParseError`, `RecipeExecutionError`, `RecipeAssertionError`, `RecipeIntegrityError`).
- [ ] Facade integration test passes 100% green without internal path imports.
- [ ] Zero circular dependencies across recipe modules.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/recipes-facade.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-recipes-facade-barrel`
*Path: `issues/04-recipes-facade-barrel/tb-01-recipes-facade-barrel/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
