# Stage Execution Plan: TB-126 Recipes Facade Barrel Export

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the public facade barrel at `src/recipes/index.ts` and integration verification suite at `src/recipes/recipes-facade.test.ts`. This component exposes the entire recipe subsystem through a unified public seam, verifying that schemas, executors, and serialization utilities integrate without circular imports or missing symbols.

Boundaries:
- Pure re-export barrel with zero internal business logic.
- Comprehensive facade integration test asserting full roundtrip workflows through the facade.
- Fulfills the SDK Documentation Law with complete barrel exports and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/recipes/deciphering-recipe-schema/index.ts` (Schema exports).
3. `src/recipes/recipe-executor/index.ts` (Executor exports).
4. `src/recipes/recipe-export-import/index.ts` (Export/import exports).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/recipes/recipes-facade.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting barrel integrity across 6 distinct BDD scenarios:
  1. **All Exports Present Scenario**:
     - Given `import * as Recipes from "./index.ts"`.
     - When inspecting exported symbols.
     - Then all expected classes, schemas, functions, and error types exist and are defined.
  2. **End-to-End Workflow via Facade Scenario**:
     - Given a raw recipe object.
     - When validating via `Recipes.parseDecipheringRecipe`, exporting via `Recipes.exportRecipeToEnvelope`, rehydrating via `Recipes.importRecipeFromEnvelope`, and executing via `Recipes.executeRecipe`.
     - Then the entire workflow executes seamlessly through the barrel without importing internal paths.
  3. **Error Type Export Verification Scenario**:
     - Given imported error classes `RecipeSchemaParseError`, `RecipeExecutionError`, `RecipeAssertionError`, `RecipeIntegrityError`.
     - When instantiating or checking instanceof.
     - Then all error prototypes match their respective schemas.
  4. **No Side Effects on Import Scenario**:
     - Given importing `src/recipes/index.ts`.
     - When monitoring global environment.
     - Then no global variables, file handles, or unexpected side effects are produced.
  5. **Type Signature Preservation Scenario**:
     - Given TypeScript consumers importing types (`DecipheringRecipe`, `RecipeExecutionResult`).
     - When compiling with typecheck.
     - Then all types match exact frozen signatures.
  6. **Zero Circular Dependencies Scenario**:
     - Given module dependency graph.
     - When tracing imports.
     - Then dependency chain flows strictly downward with zero cycles.
- **Verification**: Execute `bun test src/recipes/recipes-facade.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/recipes/index.ts`
- **Action Requirements**:
  1. **Barrel Skeleton & Documentation Law (`src/recipes/index.ts`)**:
     - Declare explicit re-exports for all schemas, types, classes, and functions from sub-quads.
     - Include header TSDoc documentation detailing the unified recipe architecture and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing clean namespace re-export discipline and zero state pollution.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/recipes/index.ts`
- **Action Requirements**:
  1. Wire clean re-exports ensuring proper ESM file extensions (`.js` or `.ts`).
  2. Verify that no private implementation details or mutable state leak through the barrel.
  3. Strict preservation of frozen signatures established by Curry-Howard architect.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/recipes/recipes-facade.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/recipes-facade.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 6 BDD test scenarios pass green.
