# Pre-Compiled Zero-Discovery Context: TB-125 Deciphering Recipe Export and Rehydration Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/recipes/recipe-export-import/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `RecipeExportImport` operates at **Step 48 (Persistence & Export: Deciphering Recipe File Serialization & SHA-256 Integrity Verification)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE RecipeExportImport SITS                       │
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
│   ├── Step 48: Recipe Export & Rehydration (SHA-256 Integrity) ◄── [THIS COMPONENT]   │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── DecipheringRecipeSchema / Solved Cryptanalytic Workflows                         │
│ Downstream Consumers:                                                                  │
│   ├── RecipeExecutor (executes rehydrated and verified recipes)                        │
│   ├── Filesystem Storage (`./recipes/*.recipe.json`)                                   │
│   └── Unified CipherSDK (`cipher.exportRecipe()`, `CipherSDK.loadRecipe()`)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The recipe export and rehydration quad ensures cryptographic integrity for serialized deciphering workflows. Workflows saved to disk are sealed within a canonical JSON envelope tagged with a SHA-256 fingerprint. Rehydration recalculates this checksum, rejecting tampered or corrupt recipes before any matrix operations occur.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  exportRecipeToEnvelope,
  exportRecipeToFile,
  importRecipeFromEnvelope,
  importRecipeFromFile,
  type DecipheringRecipe,
  type ExportedRecipeEnvelope,
} from "@geometry/matrix-sdk";

const recipe: DecipheringRecipe = {
  schemaVersion: "1.0.0",
  id: "recipe-shem-hamephorash",
  name: "Shem HaMephorash Grid Expansion",
  steps: [
    {
      stepNumber: 1,
      operation: "boustrophedonMatrixTraversal",
      parameters: { direction: "alternate-rows" },
    },
  ],
};

// 1. Export to In-Memory Envelope with SHA-256 Digest
const envelope: ExportedRecipeEnvelope = exportRecipeToEnvelope(recipe);
console.log(envelope.format); // "geometry-matrix-recipe-v1"
console.log(envelope.sha256); // "a3f8c...64-char hex digest"

// 2. Export Directly to Local Filesystem
await exportRecipeToFile(recipe, "./recipes/shem-hamephorash.recipe.json");

// 3. Rehydrate and Verify Integrity from Envelope
const loadedRecipe: DecipheringRecipe = importRecipeFromEnvelope(envelope);
console.log(loadedRecipe.name); // "Shem HaMephorash Grid Expansion"

// 4. Rehydrate from Disk with Tamper Detection
const fileRecipe: DecipheringRecipe = await importRecipeFromFile(
  "./recipes/shem-hamephorash.recipe.json"
);
console.log(fileRecipe.id); // "recipe-shem-hamephorash"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `recipe-export-import.types.ts` and `recipe-export-import.ts` must be decorated with comprehensive TSDoc comments containing:
- Canonical JSON deterministic serialization algorithm ($K$-sorted recursive keys).
- Cryptographic hash specification: SHA-256 digest over UTF-8 canonical string.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(N)$ where $N$ is JSON string length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`recipe-export-import.types.ts`)

```typescript
import { Schema } from "effect";
import type { DecipheringRecipe } from "../deciphering-recipe-schema/deciphering-recipe-schema.types.js";

/**
 * Thrown when an imported recipe fails SHA-256 integrity verification.
 */
export class RecipeIntegrityError extends Schema.TaggedError<RecipeIntegrityError>()(
  "RecipeIntegrityError",
  {
    recipeId: Schema.String,
    expectedHash: Schema.String,
    actualHash: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Portable JSON envelope containing recipe and cryptographic checksum.
 */
export interface ExportedRecipeEnvelope {
  /** Envelope format identifier. */
  readonly format: "geometry-matrix-recipe-v1";
  /** SHA-256 hex digest of the canonicalized recipe payload. */
  readonly sha256: string;
  /** ISO timestamp when the envelope was created. */
  readonly exportedAt: string;
  /** The encapsulated, strongly typed DecipheringRecipe. */
  readonly recipe: DecipheringRecipe;
}

/**
 * Computes deterministic SHA-256 hash over canonical recipe JSON.
 */
export type ComputeRecipeHashFn = (recipe: DecipheringRecipe) => string;

/**
 * Wraps a recipe into a signed ExportedRecipeEnvelope.
 */
export type ExportRecipeToEnvelopeFn = (recipe: DecipheringRecipe) => ExportedRecipeEnvelope;

/**
 * Rehydrates and verifies a recipe from an ExportedRecipeEnvelope.
 */
export type ImportRecipeFromEnvelopeFn = (envelope: unknown) => DecipheringRecipe;

/**
 * Serializes and writes a recipe envelope to local disk.
 */
export type ExportRecipeToFileFn = (
  recipe: DecipheringRecipe,
  filePath: string
) => Promise<ExportedRecipeEnvelope>;

/**
 * Reads, parses, and verifies a recipe from a local disk file.
 */
export type ImportRecipeFromFileFn = (filePath: string) => Promise<DecipheringRecipe>;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Canonical Determinism**: JSON keys must be sorted recursively prior to hashing to ensure hash stability across JavaScript engines.
4. **Fail-Fast Tamper Detection**: Any hash discrepancy throws `RecipeIntegrityError` before the recipe is returned or executed.
5. **Deep Freezing**: All rehydrated recipes are frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/recipes/recipe-export-import/`
  - Types: `src/recipes/recipe-export-import/recipe-export-import.types.ts`
  - Tests: `src/recipes/recipe-export-import/recipe-export-import.test.ts`
  - Pure Implementation: `src/recipes/recipe-export-import/recipe-export-import.ts`
  - Barrel Export: `src/recipes/recipe-export-import/index.ts`
- Neighboring References:
  - `src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts`
