# Ticket 22: Executable Deciphering Recipes (JSON Serialization & Workflow Runner)

## Parent
- Epic: `@geometry/matrix-sdk` Cryptographic Matrix SDK
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 22)
- Tracker Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 22: Tasks 22.1–22.4)

## What to build
A portable, deterministic, JSON-serializable workflow execution engine for `@geometry/matrix-sdk`. When cryptanalysts crack a complex historical cipher through an intricate multi-stage sequence of operations (e.g. `singleStepShift` $\to$ `turningGrilleMaskRotation` $\to$ `reciprocalAffineReflection`), they must be able to export this proven transformation pipeline as an executable recipe and apply it automatically to new ciphertexts.

This system provides:
1. **Deciphering Recipe Effect Schema Quad**: A rigorous `@effect/schema` modeling `DecipheringRecipe`, recipe metadata, step definitions, parameters, and post-step invariant assertions.
2. **Dynamic Recipe Pipeline Executor Quad**: A pure Effect-TS workflow runner `recipe.execute(ciphertext)` that dynamically looks up operational cipher methods, sequences matrix transformations, and validates intermediate states.
3. **Recipe Export and Rehydration Quad**: Deterministic JSON serialization and deserialization utilities (`exportRecipe`, `importRecipe`) with schema validation and cryptographic SHA-256 fingerprinting.
4. **Recipes Facade Barrel**: A clean public export surface in `src/recipes/index.ts`.

## Blocked by
- Ticket 21: Branching Hypothesis Tree, Event Sourcing & SQLite Persistence

## Status
ready-for-agent

## Reviewing Skill
- `effect-best-practices`
- `clean-architecture`
- `bdd-specification`

## Target File Paths (To Create / Modify)
- `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts`
- `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts`
- `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts`
- `src/recipes/deciphering-recipe-schema/index.ts`
- `src/recipes/recipe-executor/recipe-executor.types.ts`
- `src/recipes/recipe-executor/recipe-executor.test.ts`
- `src/recipes/recipe-executor/recipe-executor.ts`
- `src/recipes/recipe-executor/index.ts`
- `src/recipes/recipe-export-import/recipe-export-import.types.ts`
- `src/recipes/recipe-export-import/recipe-export-import.test.ts`
- `src/recipes/recipe-export-import/recipe-export-import.ts`
- `src/recipes/recipe-export-import/index.ts`
- `src/recipes/index.ts`
- `src/recipes/recipes-facade.test.ts`

## Acceptance Criteria
- [ ] Schema validates valid JSON recipes and rejects malformed steps with descriptive parse errors.
- [ ] Pipeline runner dynamically executes multi-step recipes, threading intermediate matrices through operational transforms.
- [ ] Invariant checks at each recipe step halt execution if mathematical invariants (grand total, rank, trace) fail.
- [ ] Recipe export generates canonical JSON formatted with SHA-256 integrity hash.
- [ ] Recipe import validates schema and recalculates hash before execution.
- [ ] Facade barrel cleanly exports all recipe types, schemas, and execution runners.
- [ ] Quality gates pass with 0 errors: `bun x tsc --noEmit` and `bun test src/recipes/`.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Deciphering Recipe Effect Schema Quad](./issues/01-recipe-schema/issue.md)
  - [TB-123: Deciphering Recipe Effect Schema Quad](./issues/01-recipe-schema/tb-01-recipe-schema/plan.md)
- [Issue 02: Dynamic Deciphering Recipe Pipeline Executor Quad](./issues/02-recipe-executor/issue.md)
  - [TB-124: Dynamic Deciphering Recipe Pipeline Executor Quad](./issues/02-recipe-executor/tb-01-recipe-executor/plan.md)
- [Issue 03: Deciphering Recipe Export and Rehydration Quad](./issues/03-recipe-export-import/issue.md)
  - [TB-125: Deciphering Recipe Export and Rehydration Quad](./issues/03-recipe-export-import/tb-01-recipe-export-import/plan.md)
- [Issue 04: Recipes Facade Barrel Export](./issues/04-recipes-facade-barrel/issue.md)
  - [TB-126: Recipes Facade Barrel Export](./issues/04-recipes-facade-barrel/tb-01-recipes-facade-barrel/plan.md)
