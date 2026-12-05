# Stage Execution Plan: TB-124 Dynamic Deciphering Recipe Pipeline Executor Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/recipe-executor/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `RecipeExecutor` Function-as-a-Component (FaaC) quad inside `src/recipes/recipe-executor/`. This component dynamically sequences operational matrix transforms specified by a `DecipheringRecipe`, records intermediate step matrices and timing measurements, and evaluates invariant assertions (grand total sum, determinant, Frobenius velocity).

Boundaries:
- Interprets `DecipheringRecipe` steps dynamically, mapping canonical operational names to pure transform algorithms.
- Enforces invariant checks at each step, halting immediately on failure.
- Provides DevEx formatting (`toString()`, `toJSON()`) and fluent execution APIs.
- Fulfills the SDK Documentation Law with mathematical pipeline specifications and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts` (Recipe types).
3. `src/recipes/recipe-executor/recipe-executor.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/recipes/recipe-executor/recipe-executor.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting pipeline execution across 8 distinct BDD scenarios:
  1. **Single Step Execution Scenario**:
     - Given a recipe with a single Caesar shift step (+3).
     - When calling `executeRecipe(recipe, matrix)`.
     - Then it returns final matrix shifted correctly modulo 22, with 1 step record.
  2. **Multi-Step Pipeline Threading Scenario**:
     - Given a 3-step recipe: shift $\to$ transpose $\to$ Atbash involution.
     - When executing the recipe.
     - Then intermediate outputs are passed correctly to subsequent steps and `stepRecords.length === 3`.
  3. **Grand Total Invariant Assertion Passing Scenario**:
     - Given a recipe with assertion `type: "grandTotal", expectedValue: 3916`.
     - When the final matrix sums to `3916`.
     - Then execution completes successfully and `assertionsPassed === true`.
  4. **Grand Total Invariant Assertion Failing Scenario**:
     - Given a recipe with assertion `type: "grandTotal", expectedValue: 3916`.
     - When the resulting matrix sums to an unexpected total.
     - Then it throws `RecipeAssertionError` specifying actual vs. expected sum.
  5. **Unknown Operation Error Scenario**:
     - Given a recipe step requesting an unregistered operation name `"unknownTransform"`.
     - When executing.
     - Then it throws `RecipeExecutionError` identifying the step number and unknown operation.
  6. **Immutability & Defensive Freezing Scenario**:
     - Given an input matrix.
     - When recipe execution completes.
     - Then the input matrix is untouched, and `result.finalMatrix` is frozen.
  7. **Step Timing Metrics Scenario**:
     - Given an executed recipe.
     - When inspecting `stepRecords[i].durationMs` and `totalDurationMs`.
     - Then timing metrics are non-negative numbers accurately measuring wall time.
  8. **DevEx Inspection Methods Scenario**:
     - Given `RecipeExecutionResult`.
     - When calling `.toString()` and `.toJSON()`.
     - Then it produces human-readable diagnostic summaries and valid serializable snapshots.
- **Verification**: Execute `bun test src/recipes/recipe-executor/recipe-executor.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/recipes/recipe-executor/recipe-executor.types.ts`
  - `src/recipes/recipe-executor/recipe-executor.ts`
  - `src/recipes/recipe-executor/index.ts`
- **Action Requirements**:
  1. **Types (`recipe-executor.types.ts`)**:
     - Formalize `RecipeExecutionError`, `RecipeAssertionError` using `Schema.TaggedError`.
     - Define `StepExecutionRecord`, `RecipeExecutionResult`, `RecipeExecutorOptions`, `RecipeExecutorInterface`, and `ExecuteRecipeFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`recipe-executor.ts`)**:
     - Scaffold `RecipeExecutor` class and standalone `executeRecipe` function.
     - Decorate all classes, methods, and functions with exhaustive TSDoc comments containing mathematical pipeline equations, complexity metrics, and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing operation lookup and matrix reduction.
  3. **Barrel Export (`index.ts`)**:
     - Re-export `RecipeExecutor`, `executeRecipe`, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/recipes/recipe-executor/recipe-executor.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement dynamic pipeline executor:
     - Operation dispatcher registry supporting core transforms: shifts, Atbash, Albam, transpositions, and matrix rotations.
     - Sequential step execution loop measuring `performance.now()` duration per step.
     - Assertion evaluation engine checking `grandTotal`, `determinant`, `frobeniusVelocityMax`, etc.
     - Defensive copying and `Object.freeze()` on intermediate and final matrices.
     - Assemblage of `RecipeExecutionResult` with `toString()` and `toJSON()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/recipes/recipe-executor/recipe-executor.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/recipe-executor/recipe-executor.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 8 BDD test scenarios pass green.
