/**
 * @file Multi-Entry Dual ESM/CJS Bundler Configuration
 * @module @geometry/matrix-sdk/tsup.config
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Packaging, Distribution & Declaration Certification)
 *
 * This configuration manages the automated compilation and packaging of `@geometry/matrix-sdk`
 * into dual module distribution formats (ECMAScript Modules `.js` and CommonJS `.cjs`) alongside
 * comprehensive TypeScript `.d.ts` declaration maps and sourcemaps.
 *
 * ### Dual Module Distribution Architecture
 *
 * The packaging pipeline compiles three primary public sub-path entrypoints:
 * 1. Root SDK (`.`): Core vectors, ciphers, and the master `CipherSDK` / `cyphersdk` singleton.
 * 2. Recipes (`./recipes`): Declarative, multi-step historical deciphering pipelines.
 * 3. Visualization (`./visualization`): Cymatic plates, word polygon SVGs, and fractal pixel maps.
 *
 * ```text
 * ┌──────────────────────┐       ┌──────────────────────┐
 * │   Source Files       │       │  Distribution Output │
 * │                      │       │                      │
 * │  src/index.ts        ├──────►│  dist/index.js (ESM) │
 * │                      │       │  dist/index.cjs (CJS)│
 * │                      │       │  dist/index.d.ts     │
 * │                      │       │                      │
 * │  src/recipes/        ├──────►│  dist/recipes.js     │
 * │    index.ts          │       │  dist/recipes.cjs    │
 * │                      │       │  dist/recipes.d.ts   │
 * │                      │       │                      │
 * │  src/visualization/  ├──────►│  dist/visualization  │
 * │    index.ts          │       │    .js / .cjs / .d.ts│
 * └──────────────────────┘       └──────────────────────┘
 * ```
 *
 * ### Mathematical Invariant & Modular Ring Preservation
 *
 * All emitted modules preserve the mathematical invariants of historical cryptanalysis,
 * specifically operations over the quotient ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * ### Externalized Peer Dependencies
 * Native SQLite bindings (`@libsql/client`) and runtime engines (`effect`, `@prisma/client`)
 * are strictly marked as external to prevent binary corruption, duplicate symbol registrations,
 * or bloated client-side bundles.
 *
 * @example
 * ```bash
 * # Execute tsup build targeting dual ESM/CJS output
 * bun run build
 * ```
 */

// IMPLEMENTER INSTRUCTIONS:
// 1. Maintain dual format emission: both "esm" and "cjs" must be generated.
// 2. Generate TypeScript declaration maps (dts: true) for IDE autocomplete and type safety.
// 3. Keep external dependencies externalized: do NOT bundle native database drivers.
// 4. Preserve Zero-Any Governance: zero instances of untyped references.
// 5. Preserve Zero Suppression: zero type-checking suppression directives.

import { defineConfig, type Options } from "tsup";

/**
 * Tsup multi-entry dual ESM/CJS build configuration for @geometry/matrix-sdk.
 */
const config: Options = {
  entry: {
    index: "src/index.ts",
    core: "src/core/index.ts",
    ciphers: "src/ciphers/index.ts",
    recipes: "src/recipes/index.ts",
    visualization: "src/visualization/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  tsconfig: "./tsconfig.json",
  external: [
    "@libsql/client",
    "@prisma/client",
    "effect",
    "bun:sqlite",
    "bun:test",
    "bun:ffi",
  ],
};

export default defineConfig(config);
