# Pre-Compiled Zero-Discovery Context: TB-123 Deciphering Recipe Effect Schema Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/deciphering-recipe-schema/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `DecipheringRecipeSchema` operates at **Step 48 (Persistence & Export: Executable Deciphering Recipes - Schema Definition)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE DecipheringRecipeSchema SITS                  │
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
│   ├── Step 48: Executable Deciphering Recipes (Schema Definition) ◄── [THIS COMPONENT] │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Discovery Pipeline / Solved Ciphers (record proven operational steps)            │
│ Downstream Consumers:                                                                  │
│   ├── RecipeExecutor (validates recipe JSON and orchestrates execution)                │
│   ├── RecipeExportImport (serializes and hashes recipes with SHA-256)                  │
│   └── Unified CipherSDK (`cipher.toRecipe()`, `cipher.applyRecipe()`)                 │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

A `DecipheringRecipe` is a portable, declarative specification of a multi-stage deciphering workflow (e.g. `singleStepShift` $\to$ `turningGrilleMaskRotation` $\to$ `reciprocalAffineReflection`). It allows cryptanalysts to serialize proven cracking methodologies into version-controlled JSON recipes that can be executed against any new candidate ciphertext.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  type DecipheringRecipe,
} from "@geometry/matrix-sdk";

// 1. Declarative Recipe Definition
const rawRecipe = {
  schemaVersion: "1.0.0",
  id: "recipe-isaiah-atbash-shift",
  name: "Isaiah Scroll Atbash & Caesar Decryption",
  description: "Applies Albam involution followed by 90-degree mask rotation",
  targetCipherType: "turning-grille",
  steps: [
    {
      stepNumber: 1,
      operation: "albamReciprocalSubstitution",
      parameters: { alphabet: "hebrew-22" },
      modulus: 22,
      description: "Involutory Albam substitution across Ring Z/22Z",
    },
    {
      stepNumber: 2,
      operation: "turningGrilleMaskRotation",
      parameters: { angle: 90, quadrant: 1 },
      description: "Quarter-turn clockwise mask rotation",
    },
  ],
  assertions: [
    {
      type: "grandTotal",
      expectedValue: 3916, // Grand total invariant
    },
  ],
};

// 2. Parse & Validate via Effect Schema
const recipe: DecipheringRecipe = parseDecipheringRecipe(rawRecipe);
console.log(recipe.name); // "Isaiah Scroll Atbash & Caesar Decryption"
console.log(recipe.steps.length); // 2

// 3. Inspection & Validation
const validationResult = validateDecipheringRecipe(rawRecipe);
console.log(validationResult.isValid); // true
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `deciphering-recipe-schema.types.ts` and `deciphering-recipe-schema.ts` must be decorated with comprehensive TSDoc comments containing:
- Schema compositional algebra via `@effect/schema`.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(S)$ where $S$ is total step count for validation).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`deciphering-recipe-schema.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when JSON recipe fails schema validation.
 */
export class RecipeSchemaParseError extends Schema.TaggedError<RecipeSchemaParseError>()(
  "RecipeSchemaParseError",
  {
    recipeId: Schema.optional(Schema.String),
    validationErrors: Schema.Array(Schema.String),
    message: Schema.String,
  }
) {}

/**
 * Effect Schema for a single operational step in a deciphering recipe.
 */
export const RecipeStepSchema = Schema.Struct({
  /** 1-based sequential step index. */
  stepNumber: Schema.Number,
  /** Canonical descriptive operational name of the cipher transform. */
  operation: Schema.String,
  /** Parameter key-value record passed to the transform. */
  parameters: Schema.Record({ key: Schema.String, value: Schema.Unknown }),
  /** Target alphabet for the operation. */
  targetAlphabet: Schema.optional(Schema.Literal("hebrew", "greek", "latin")),
  /** Modulus ring base (default 22 for Hebrew). */
  modulus: Schema.optional(Schema.Number),
  /** Human-readable explanation of this step. */
  description: Schema.optional(Schema.String),
});

export type RecipeStep = Schema.Schema.Type<typeof RecipeStepSchema>;

/**
 * Effect Schema for an invariant assertion executed post-step.
 */
export const RecipeAssertionSchema = Schema.Struct({
  /** Type of mathematical invariant to assert. */
  type: Schema.Literal("grandTotal", "determinant", "frobeniusVelocityMax", "exactSubstring", "trace"),
  /** Expected value (numeric sum or string substring). */
  expectedValue: Schema.Union(Schema.Number, Schema.String),
  /** Numerical tolerance for floating-point metrics (default 1e-6). */
  tolerance: Schema.optional(Schema.Number),
});

export type RecipeAssertion = Schema.Schema.Type<typeof RecipeAssertionSchema>;

/**
 * Master Effect Schema for an executable Deciphering Recipe.
 */
export const DecipheringRecipeSchema = Schema.Struct({
  /** Semantic version of recipe schema (currently "1.0.0"). */
  schemaVersion: Schema.Literal("1.0.0"),
  /** Unique UUID or slug of the recipe. */
  id: Schema.String,
  /** Descriptive name of the recipe. */
  name: Schema.String,
  /** Author or discoverer of the recipe. */
  author: Schema.optional(Schema.String),
  /** High-level description of the workflow. */
  description: Schema.optional(Schema.String),
  /** Historical cipher classification. */
  targetCipherType: Schema.optional(Schema.String),
  /** Ordered, non-empty list of transformation steps. */
  steps: Schema.NonEmptyArray(RecipeStepSchema),
  /** Optional invariant assertions evaluated during or after execution. */
  assertions: Schema.optional(Schema.Array(RecipeAssertionSchema)),
  /** ISO timestamp when recipe was authored. */
  createdAt: Schema.optional(Schema.String),
});

export type DecipheringRecipe = Schema.Schema.Type<typeof DecipheringRecipeSchema>;

/**
 * Validation summary descriptor.
 */
export interface RecipeValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly string[];
}

/**
 * Parses and validates raw input against DecipheringRecipeSchema.
 */
export type ParseDecipheringRecipeFn = (input: unknown) => DecipheringRecipe;

/**
 * Validates raw input returning a non-throwing validation summary.
 */
export type ValidateDecipheringRecipeFn = (input: unknown) => RecipeValidationResult;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Non-Empty Steps**: Recipes must contain at least 1 step (`Schema.NonEmptyArray`).
4. **Frozen Outputs**: Parsed recipes and step records are frozen using `Object.freeze()`.
5. **Schema Exclusivity**: Schema validations executed strictly through `@effect/schema`.

---

## 6. Exact File Paths
- Target Component Directory: `src/recipes/deciphering-recipe-schema/`
  - Types: `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts`
  - Tests: `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.test.ts`
  - Pure Implementation: `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts`
  - Barrel Export: `src/recipes/deciphering-recipe-schema/index.ts`
- Neighboring References:
  - `src/recipes/recipe-executor/recipe-executor.types.ts`
