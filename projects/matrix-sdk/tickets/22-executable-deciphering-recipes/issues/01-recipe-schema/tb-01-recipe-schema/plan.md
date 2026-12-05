# Stage Execution Plan: TB-123 Deciphering Recipe Effect Schema Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/deciphering-recipe-schema/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `DecipheringRecipeSchema` Function-as-a-Component (FaaC) quad inside `src/recipes/deciphering-recipe-schema/`. This component formalizes the `@effect/schema` definitions for `DecipheringRecipe`, `RecipeStep`, and `RecipeAssertion`, along with parser and validator functions that guarantee safe runtime rehydration from untrusted JSON.

Boundaries:
- Strict `@effect/schema` modeling and decoding.
- Pure parsing and validation with zero external side effects.
- Adherence to the SDK Documentation Law with complete field documentation and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting schema parsing and validation across 7 distinct BDD scenarios:
  1. **Valid Complete Recipe Parsing Scenario**:
     - Given a valid recipe JSON with metadata, 2 steps, and grand total assertion.
     - When calling `parseDecipheringRecipe(raw)`.
     - Then it returns a frozen `DecipheringRecipe` object with typed fields.
  2. **Minimal Recipe Validation Scenario**:
     - Given a minimal recipe with only required fields (`schemaVersion: "1.0.0"`, `id`, `name`, and 1 step).
     - When calling `validateDecipheringRecipe(raw)`.
     - Then `isValid === true` and `errors.length === 0`.
  3. **Rejection of Empty Steps Scenario**:
     - Given a recipe with `steps: []`.
     - When attempting to parse.
     - Then it throws `RecipeSchemaParseError` because `steps` must be a non-empty array.
  4. **Invalid Schema Version Scenario**:
     - Given a recipe with `schemaVersion: "2.0.0"`.
     - When attempting to parse.
     - Then it rejects with schema version mismatch error.
  5. **Missing Operation Field Scenario**:
     - Given a step object missing the `operation` field.
     - When parsing.
     - Then it throws `RecipeSchemaParseError` detailing the missing property.
  6. **Assertion Schema Validation Scenario**:
     - Given assertions of types `"grandTotal"` and `"frobeniusVelocityMax"`.
     - When validating through `RecipeAssertionSchema`.
     - Then valid assertion objects pass and invalid assertion types are rejected.
  7. **Deep Immutability Scenario**:
     - Given a parsed recipe.
     - When attempting to modify `recipe.steps` or `recipe.name`.
     - Then mutations fail or throw under `Object.isFrozen`.
- **Verification**: Execute `bun test src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts`
  - `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts`
  - `src/recipes/deciphering-recipe-schema/index.ts`
- **Action Requirements**:
  1. **Types (`deciphering-recipe-schema.types.ts`)**:
     - Formalize `RecipeSchemaParseError` using `Schema.TaggedError`.
     - Define `RecipeStepSchema`, `RecipeAssertionSchema`, and `DecipheringRecipeSchema`.
     - Derive TypeScript types `RecipeStep`, `RecipeAssertion`, `DecipheringRecipe`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`deciphering-recipe-schema.ts`)**:
     - Scaffold stubbed `parseDecipheringRecipe` and `validateDecipheringRecipe` functions.
     - Decorate all schemas and functions with exhaustive TSDoc comments explaining schema rules, validation complexity, and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing Effect Schema decoding.
  3. **Barrel Export (`index.ts`)**:
     - Re-export schemas, parser functions, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement parser functions:
     - Implement `parseDecipheringRecipe` using `Schema.decodeUnknownSync(DecipheringRecipeSchema)`.
     - Catch decoding errors and format them into typed `RecipeSchemaParseError`.
     - Implement `validateDecipheringRecipe` using `Schema.validate` returning `{ isValid, errors }`.
     - Enforce `Object.freeze()` on parsed output objects and arrays.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
