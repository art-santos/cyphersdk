# Pre-Compiled Zero-Discovery Context: TB-135 Build Packaging & Tsup Declaration Dual Output

- **Target Workspace**: `@geometry/matrix-sdk` (`.` / `tsup.config.ts` / `package.json`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Build Packaging & Distribution operates at **Step 50 (Packaging, Distribution & Type Declaration Certification)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Build Packaging SITS                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Key Regularity)               │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│ Steps 46–49: Persistence, Branching Tree, Recipes & Visualizer Plugins                 │
│                                                                                        │
│ Step 50: Dual ESM/CJS Packaging & Type Maps ◄── [THIS COMPONENT]                       │
│   ├── Tsup Multi-Entry Bundler Configuration (index, recipes, visualization)           │
│   ├── Dual Module Format Distribution (ESM .js + CJS .cjs)                             │
│   ├── TypeScript .d.ts Declaration Maps for IDE Autocomplete                           │
│   └── Package Exports Map Validation in package.json                                   │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Entire `@geometry/matrix-sdk` TypeScript Source Code Base                        │
│ Downstream Consumers:                                                                  │
│   ├── External NPM / Monorepo Package Consumers                                        │
│   ├── Bundlers (Webpack, Vite, Rollup, Next.js, Bun)                                  │
│   └── Continuous Integration Build Step Gates                                          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The build packaging layer ensures `@geometry/matrix-sdk` can be consumed effortlessly across modern ESM runtimes (Bun, Node ESM, Vite) and legacy CommonJS environments (`require`). It configures `tsup` to emit dual formats alongside complete TypeScript `.d.ts` declaration maps and establishes modern conditional exports in `package.json`.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
// 1. Native ES Module Import (Node / Bun / Browser Bundlers)
import { cyphersdk, Phrase, WordGroup } from "@geometry/matrix-sdk";
import { executeRecipe } from "@geometry/matrix-sdk/recipes";
import { showMatrix } from "@geometry/matrix-sdk/visualization";

// 2. Legacy CommonJS Support
const { cyphersdk } = require("@geometry/matrix-sdk");
const { executeRecipe } = require("@geometry/matrix-sdk/recipes");

// 3. IDE Autocomplete & Type Checking
// Complete .d.ts declarations ensure zero-cost type checking and inline TSDoc hovers
const phrase = cyphersdk.newPhrase("אמת");
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every configuration file and packaging verification utility must maintain complete TSDoc explaining:
- Conditional export maps and dual format compatibility.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Externalized peer dependencies (`@libsql/client`, `effect`).
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`tsup.config.ts` & `package.json`)

```typescript
import { defineConfig } from "tsup";

/**
 * Tsup multi-entry dual ESM/CJS build configuration for @geometry/matrix-sdk.
 */
export default defineConfig({
  entry: {
    index: "src/index.ts",
    recipes: "src/recipes/index.ts",
    visualization: "src/visualization/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  external: ["@libsql/client", "@prisma/client", "effect"],
});
```

Package exports definition:
```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    },
    "./recipes": {
      "types": "./dist/recipes.d.ts",
      "import": "./dist/recipes.js",
      "require": "./dist/recipes.cjs"
    },
    "./visualization": {
      "types": "./dist/visualization.d.ts",
      "import": "./dist/visualization.js",
      "require": "./dist/visualization.cjs"
    }
  }
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Dual Format Invariant**: Both ESM (`.js`) and CJS (`.cjs`) outputs must build cleanly with zero syntax errors.
4. **Declaration Parity**: Every exported TypeScript entity must have a corresponding entry in emitted `.d.ts`.
5. **No Bundling of Native Drivers**: `@libsql/client` and `effect` must be treated as external dependencies to avoid native binary breakage.

---

## 6. Exact File Paths
- Target Packaging Files:
  - Configuration: `tsup.config.ts`
  - Manifest: `package.json`
  - Packaging Tests: `test/build/packaging.test.ts`
