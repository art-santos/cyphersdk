# Pre-Compiled Zero-Discovery Context: TB-126 Recipes Facade Barrel Export

- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the Recipes Facade Barrel operates at **Step 48 (Persistence & Export: Executable Deciphering Recipes - Facade Barrel Export)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Recipes Facade Barrel SITS                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Key Regularity)               │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│                                                                                        │
│ Steps 46–50: Persistence, Export & Unified SDK Client                                  │
│   ├── Step 46: Branching Hypothesis Tree (fork/checkout DAG)                           │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking                               │
│   ├── Step 48: Recipes Facade Barrel Export ◄── [THIS COMPONENT]                       │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   ├── DecipheringRecipeSchema (`src/recipes/deciphering-recipe-schema/`)               │
│   ├── RecipeExecutor (`src/recipes/recipe-executor/`)                                  │
│   └── RecipeExportImport (`src/recipes/recipe-export-import/`)                          │
│ Downstream Consumers:                                                                  │
│   ├── Unified CipherSDK Client (`src/sdk.ts`)                                          │
│   └── External Consumers importing `@geometry/matrix-sdk/recipes`                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The recipes facade barrel consolidates the schema, execution engine, and export/import serialization utilities into a coherent public namespace at `src/recipes/index.ts`. It provides clean, unpolluted developer access to all recipe capabilities without deep internal path traversals.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
// 1. Single Clean Import Surface
import {
  // Schemas & Types
  DecipheringRecipeSchema,
  RecipeStepSchema,
  RecipeAssertionSchema,
  type DecipheringRecipe,
  type RecipeStep,

  // Pipeline Executor
  executeRecipe,
  RecipeExecutor,
  type RecipeExecutionResult,

  // File & Envelope Serialization
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  exportRecipeToFile,
  importRecipeFromFile,
  type ExportedRecipeEnvelope,

  // Errors
  RecipeSchemaParseError,
  RecipeExecutionError,
  RecipeAssertionError,
  RecipeIntegrityError,
} from "@geometry/matrix-sdk/recipes";

// 2. Seamless Composition
const rawRecipe = {
  schemaVersion: "1.0.0",
  id: "recipe-01",
  name: "Sample Workflow",
  steps: [{ stepNumber: 1, operation: "singleStepShift", parameters: { shift: 3 } }],
};

const envelope = exportRecipeToEnvelope(rawRecipe as DecipheringRecipe);
const loaded = importRecipeFromEnvelope(envelope);
const result = await executeRecipe(loaded, [[0, 1], [2, 3]]);
console.log(result.finalMatrix);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every re-exported entity and helper in `src/recipes/index.ts` must maintain complete TSDoc annotations detailing:
- Unified recipe pipeline architecture.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity profiles.
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`src/recipes/index.ts`)

```typescript
// Re-exports from deciphering-recipe-schema
export {
  RecipeSchemaParseError,
  RecipeStepSchema,
  RecipeAssertionSchema,
  DecipheringRecipeSchema,
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  type RecipeStep,
  type RecipeAssertion,
  type DecipheringRecipe,
  type RecipeValidationResult,
  type ParseDecipheringRecipeFn,
  type ValidateDecipheringRecipeFn,
} from "./deciphering-recipe-schema/index.js";

// Re-exports from recipe-executor
export {
  RecipeExecutionError,
  RecipeAssertionError,
  RecipeExecutor,
  executeRecipe,
  type StepExecutionRecord,
  type RecipeExecutionResult,
  type RecipeExecutorOptions,
  type RecipeExecutorInterface,
  type ExecuteRecipeFn,
} from "./recipe-executor/index.js";

// Re-exports from recipe-export-import
export {
  RecipeIntegrityError,
  computeRecipeHash,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  exportRecipeToFile,
  importRecipeFromFile,
  type ExportedRecipeEnvelope,
  type ComputeRecipeHashFn,
  type ExportRecipeToEnvelopeFn,
  type ImportRecipeFromEnvelopeFn,
  type ExportRecipeToFileFn,
  type ImportRecipeFromFileFn,
} from "./recipe-export-import/index.js";
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Strict Inward Flow**: Barrel must strictly re-export downstream modules with zero circular dependencies.
4. **No Side Effects**: Importing `src/recipes/index.ts` must have zero runtime side effects.

---

## 6. Exact File Paths
- Target Barrel File: `src/recipes/index.ts`
- Target Integration Test: `src/recipes/recipes-facade.test.ts`
- Source Modules:
  - `src/recipes/deciphering-recipe-schema/index.ts`
  - `src/recipes/recipe-executor/index.ts`
  - `src/recipes/recipe-export-import/index.ts`
