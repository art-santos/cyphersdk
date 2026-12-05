# Issue 01: [Ticket 22] Red-Green Cycle: Deciphering Recipe Effect Schema Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-123)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 22.1)

---

## 1. Problem & Context (Why This Matters)
When cryptanalysts discover the decryption workflow for a complex historical matrix cipher, the solution often consists of an ordered pipeline of 5 to 15 discrete operations (e.g. Atbash involution $\to$ columnar transposition $\to$ periodic Caesar shift). 

Without a formal, declarative schema for deciphering workflows:
- **No Portability**: Breakthrough workflows are trapped in ephemeral scripts instead of reusable, shareable recipes.
- **Runtime Crashes**: Invalid step parameters or unsupported operations fail mid-execution without upfront schema validation.
- **Unchecked Invariants**: Pipelines cannot declare expected intermediate invariants (e.g. expected grand total sum `3916` or minimum rank).

The `@geometry/matrix-sdk` requires a rigorous `@effect/schema` specification for `DecipheringRecipe`, providing validation, strict typing, and structured error reporting.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`deciphering-recipe-schema.types.ts`, `deciphering-recipe-schema.test.ts`, `deciphering-recipe-schema.ts`, `index.ts`) is delivered at `src/recipes/deciphering-recipe-schema/`.

It delivers:
1. **Effect Schema Definitions**: `DecipheringRecipeSchema`, `RecipeStepSchema`, and `RecipeAssertionSchema` modeling recipes, steps, parameters, and invariants.
2. **Type-Safe Parser**: `parseDecipheringRecipe(raw)` safely decodes and validates incoming JSON.
3. **Safe Validator**: `validateDecipheringRecipe(raw)` returns validation summaries without throwing.
4. **Descriptive Errors**: `RecipeSchemaParseError` identifying exact failing fields and missing properties.
5. **Rigorous Documentation**: Comprehensive TSDoc on every schema and function adhering to the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `deciphering-recipe-schema.test.ts` asserting 7 BDD scenarios: valid recipe parsing, minimal recipe validation, empty steps rejection, schema version checks, missing step fields, assertion schemas, and deep immutability.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `deciphering-recipe-schema.types.ts` defining schemas, derived types, and `RecipeSchemaParseError` using `Schema.TaggedError`.
   - Authors compiling function skeletons in `deciphering-recipe-schema.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements Effect Schema decoding, error mapping, and defensive freezing in `deciphering-recipe-schema.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `DecipheringRecipeSchema` validates recipes containing `schemaVersion: "1.0.0"`, `id`, `name`, and non-empty `steps`.
- [x] `RecipeStepSchema` validates `stepNumber`, canonical `operation`, and `parameters` record.
- [x] Recipes with empty `steps: []` fail validation.
- [x] `RecipeAssertionSchema` validates invariant checks (`"grandTotal"`, `"determinant"`, `"frobeniusVelocityMax"`).
- [x] `parseDecipheringRecipe` decodes valid JSON into frozen `DecipheringRecipe` or throws `RecipeSchemaParseError`.
- [x] `validateDecipheringRecipe` returns `{ isValid: boolean, errors: string[] }`.
- [x] Every schema and function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-recipe-schema`
*Path: `issues/01-recipe-schema/tb-01-recipe-schema/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
