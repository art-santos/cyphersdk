# Pre-Compiled Zero-Discovery Context: TB-124 Dynamic Deciphering Recipe Pipeline Executor Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/recipe-executor/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `RecipeExecutor` operates at **Step 48 (Persistence & Export: Dynamic Deciphering Recipe Pipeline Executor)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE RecipeExecutor SITS                           │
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
│   ├── Step 48: Dynamic Recipe Executor ◄── [THIS COMPONENT]                            │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   ├── DecipheringRecipeSchema (validated recipe definition)                            │
│   └── 60 Historical Operational Cipher Transforms (Involution, Rotation, Permutation) │
│ Downstream Consumers:                                                                  │
│   ├── BranchingHistoryEngine (records each executed step as a DAG event)               │
│   ├── Unified CipherSDK Client (`cipher.applyRecipe(recipe)`)                         │
│   └── Automated Benchmark & Verification Suite                                         │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The pipeline executor dynamically interprets declarative `DecipheringRecipe` specifications, sequencing matrix transformations across the 22-letter Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$, validating step assertions (e.g. grand total sums, rank, trace), and recording per-step intermediate matrix snapshots.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  executeRecipe,
  RecipeExecutor,
  type DecipheringRecipe,
  type RecipeExecutionResult,
} from "@geometry/matrix-sdk";

// 1. Define or Load a Recipe
const recipe: DecipheringRecipe = {
  schemaVersion: "1.0.0",
  id: "recipe-affine-turning",
  name: "Affine Involution and Turning Grille",
  steps: [
    {
      stepNumber: 1,
      operation: "atbashSubstitution",
      parameters: { alphabet: "hebrew-22" },
    },
    {
      stepNumber: 2,
      operation: "turningGrilleMaskRotation",
      parameters: { angle: 90 },
    },
  ],
  assertions: [
    {
      type: "grandTotal",
      expectedValue: 3916,
    },
  ],
};

const inputCiphertextMatrix = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
];

// 2. Execute via Standalone Pure Function
const result: RecipeExecutionResult = await executeRecipe(recipe, inputCiphertextMatrix);

console.log(result.recipeName); // "Affine Involution and Turning Grille"
console.log(result.finalMatrix); // 2D decrypted numerical matrix
console.log(result.totalDurationMs); // e.g. 2.4 ms
console.log(result.assertionsPassed); // true

// 3. Inspect Per-Step Execution Trail
for (const step of result.stepRecords) {
  console.log(`Step ${step.stepNumber} (${step.operation}): took ${step.durationMs}ms`);
}

// 4. Object-Oriented Executor Instance
const executor = new RecipeExecutor();
const res2 = await executor.execute(recipe, inputCiphertextMatrix);
console.log(res2.toString()); // "RecipeExecutionResult(id: recipe-affine-turning, steps: 2, passed: true)"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, method, and function in `recipe-executor.types.ts` and `recipe-executor.ts` must be decorated with comprehensive TSDoc comments containing:
- Sequential matrix pipeline algebra: $M_{k} = T_k(M_{k-1}, \theta_k)$ in Ring $\mathbb{Z}/22\mathbb{Z}$.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(\sum_{k=1}^K C(T_k))$ where $C(T_k)$ is the computational cost of each transform).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`recipe-executor.types.ts`)

```typescript
import { Schema } from "effect";
import type { DecipheringRecipe, RecipeStep } from "../deciphering-recipe-schema/deciphering-recipe-schema.types.js";

/**
 * Thrown when an operational transform fails during recipe execution.
 */
export class RecipeExecutionError extends Schema.TaggedError<RecipeExecutionError>()(
  "RecipeExecutionError",
  {
    recipeId: Schema.String,
    stepNumber: Schema.Number,
    operation: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Thrown when a recipe assertion fails against intermediate or final matrix state.
 */
export class RecipeAssertionError extends Schema.TaggedError<RecipeAssertionError>()(
  "RecipeAssertionError",
  {
    recipeId: Schema.String,
    stepNumber: Schema.Number,
    assertionType: Schema.String,
    expected: Schema.Union(Schema.Number, Schema.String),
    actual: Schema.Union(Schema.Number, Schema.String),
    message: Schema.String,
  }
) {}

/**
 * Snapshot of a single step execution within the recipe pipeline.
 */
export interface StepExecutionRecord {
  /** Sequential step number. */
  readonly stepNumber: number;
  /** Name of the executed operation. */
  readonly operation: string;
  /** Input matrix prior to step transform. */
  readonly inputMatrix: readonly (readonly number[])[];
  /** Output matrix produced by step transform. */
  readonly outputMatrix: readonly (readonly number[])[];
  /** Execution wall time in milliseconds. */
  readonly durationMs: number;
}

/**
 * Comprehensive execution summary and result payload.
 */
export interface RecipeExecutionResult {
  /** Identifier of the executed recipe. */
  readonly recipeId: string;
  /** Name of the executed recipe. */
  readonly recipeName: string;
  /** Final matrix state after completing all steps. */
  readonly finalMatrix: readonly (readonly number[])[];
  /** Ordered history of intermediate step execution snapshots. */
  readonly stepRecords: readonly StepExecutionRecord[];
  /** Cumulative execution time across all steps in milliseconds. */
  readonly totalDurationMs: number;
  /** True if all defined assertions passed successfully. */
  readonly assertionsPassed: boolean;

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Execution options for RecipeExecutor.
 */
export interface RecipeExecutorOptions {
  /** If true, halts execution upon first assertion failure (default: true). */
  readonly stopOnAssertionFailure?: boolean;
}

/**
 * Interface contract for RecipeExecutor.
 */
export interface RecipeExecutorInterface {
  execute(
    recipe: DecipheringRecipe,
    inputMatrix: readonly (readonly number[])[],
    options?: RecipeExecutorOptions
  ): Promise<RecipeExecutionResult>;
}

/**
 * Pure standalone recipe execution function type.
 */
export type ExecuteRecipeFn = (
  recipe: DecipheringRecipe,
  inputMatrix: readonly (readonly number[])[],
  options?: RecipeExecutorOptions
) => Promise<RecipeExecutionResult>;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Pure Pipeline Determinism**: Identical recipes executed on identical matrices must yield bitwise identical output matrices.
4. **Deep Freezing**: All intermediate step matrices and final results are deeply frozen using `Object.freeze()`.
5. **Fail-Fast Invariant Checks**: Assertions failing stop execution immediately with `RecipeAssertionError`.

---

## 6. Exact File Paths
- Target Component Directory: `src/recipes/recipe-executor/`
  - Types: `src/recipes/recipe-executor/recipe-executor.types.ts`
  - Tests: `src/recipes/recipe-executor/recipe-executor.test.ts`
  - Pure Implementation: `src/recipes/recipe-executor/recipe-executor.ts`
  - Barrel Export: `src/recipes/recipe-executor/index.ts`
- Neighboring References:
  - `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts`
