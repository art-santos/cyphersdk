# Stage Execution Plan: TB-125 Deciphering Recipe Export and Rehydration Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/recipe-export-import/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `RecipeExportImport` Function-as-a-Component (FaaC) quad inside `src/recipes/recipe-export-import/`. This component implements canonical JSON serialization, SHA-256 integrity digest generation, envelope encapsulation, and filesystem persistence with automated tamper detection.

Boundaries:
- Deterministic canonical JSON stringification (recursive key sorting).
- SHA-256 hashing using `node:crypto`.
- Filesystem I/O using `node:fs/promises`.
- Complete adherence to the SDK Documentation Law with cryptographic algorithm descriptions and `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts` (Recipe types).
3. `src/recipes/recipe-export-import/recipe-export-import.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/recipes/recipe-export-import/recipe-export-import.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting export/import reliability across 7 distinct BDD scenarios:
  1. **Canonical Envelope Creation Scenario**:
     - Given a valid `DecipheringRecipe`.
     - When calling `exportRecipeToEnvelope(recipe)`.
     - Then it returns an `ExportedRecipeEnvelope` with `format === "geometry-matrix-recipe-v1"`, a valid 64-character SHA-256 hex string, and current ISO timestamp.
  2. **Hash Stability Across Object Key Permutations Scenario**:
     - Given two recipe objects with identical data but different in-memory key ordering.
     - When computing their SHA-256 hashes via `computeRecipeHash`.
     - Then both hashes are bitwise identical.
  3. **Envelope Rehydration Happy Path Scenario**:
     - Given a valid envelope.
     - When calling `importRecipeFromEnvelope(envelope)`.
     - Then it recalculates the hash, validates the schema, and returns the frozen recipe.
  4. **Tamper Detection Rejection Scenario**:
     - Given an envelope where a parameter or step in `envelope.recipe` was altered.
     - When attempting to import via `importRecipeFromEnvelope(envelope)`.
     - Then it throws `RecipeIntegrityError` specifying expected vs. actual hash.
  5. **File Export and Import Roundtrip Scenario**:
     - Given a recipe and a temporary file path.
     - When saving via `exportRecipeToFile` and reading back via `importRecipeFromFile`.
     - Then the rehydrated recipe matches the original recipe exactly.
  6. **Non-Existent File Handling Scenario**:
     - Given a path to a non-existent file.
     - When calling `importRecipeFromFile(missingPath)`.
     - Then it rejects with an appropriate I/O or file not found error.
  7. **Corrupt File Content Rejection Scenario**:
     - Given a file containing invalid JSON or missing required envelope fields.
     - When attempting to import.
     - Then it throws descriptive parse or schema validation errors.
- **Verification**: Execute `bun test src/recipes/recipe-export-import/recipe-export-import.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/recipes/recipe-export-import/recipe-export-import.types.ts`
  - `src/recipes/recipe-export-import/recipe-export-import.ts`
  - `src/recipes/recipe-export-import/index.ts`
- **Action Requirements**:
  1. **Types (`recipe-export-import.types.ts`)**:
     - Formalize `RecipeIntegrityError` using `Schema.TaggedError`.
     - Define `ExportedRecipeEnvelope`, `ComputeRecipeHashFn`, `ExportRecipeToEnvelopeFn`, `ImportRecipeFromEnvelopeFn`, `ExportRecipeToFileFn`, and `ImportRecipeFromFileFn`.
     - Strict `readonly` modifiers on all properties. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`recipe-export-import.ts`)**:
     - Scaffold stubbed functions: `computeRecipeHash`, `exportRecipeToEnvelope`, `importRecipeFromEnvelope`, `exportRecipeToFile`, `importRecipeFromFile`.
     - Decorate all functions with exhaustive TSDoc comments explaining canonical sorting math, SHA-256 hashing, complexity ($O(N)$), and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing recursive sorting and crypto hashing.
  3. **Barrel Export (`index.ts`)**:
     - Re-export all functions, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/recipes/recipe-export-import/recipe-export-import.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement export/import logic:
     - Canonical JSON stringifier: recursively sorts object keys before `JSON.stringify`.
     - SHA-256 calculation via `node:crypto` `createHash("sha256")`.
     - `exportRecipeToEnvelope`: builds envelope with format, hash, timestamp, and frozen recipe.
     - `importRecipeFromEnvelope`: verifies format, recalculates hash, throws `RecipeIntegrityError` if mismatch, and validates against `DecipheringRecipeSchema`.
     - `exportRecipeToFile` and `importRecipeFromFile` using `node:fs/promises`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/recipes/recipe-export-import/recipe-export-import.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/recipe-export-import/recipe-export-import.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
