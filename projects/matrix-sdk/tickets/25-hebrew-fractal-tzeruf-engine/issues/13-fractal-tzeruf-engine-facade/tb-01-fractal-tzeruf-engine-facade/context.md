# Pre-Compiled Zero-Discovery Context: TB-150 Hebrew Fractal Tzeruf Engine Facade Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `fractalTzerufEngineFacade` operates at **Step 38m (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It serves as the unified orchestrator and developer facade, coordinating the 12 standalone fractal, ray-tracing, permutation, and lexicon engines into a seamless discovery experience.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import {
  FractalTzerufEngine,
  type FractalTzerufReport,
  // Standalone methods can also be imported individually:
  expandLetterToTriad,
  generateDualWordMatrix,
  permuteTriad,
  chainWordSequences
} from "@geometry/matrix-sdk";

// 1. Fluent chained pipeline
const engine = FractalTzerufEngine.builder()
  .withSeedWords("אמת", "חסד")
  .withAvatar("SAG")
  .withDepth(2)
  .withBoustrophedon(true)
  .build();

// 2. Discover continuous word phrases across the fractal
const report: FractalTzerufReport = engine.discoverPhrases();
console.log(report.totalPhrasesDiscovered);

// 3. Inspect high-resonance keystone phrases
for (const phrase of report.keystonePhrases) {
  console.log(phrase.assembledText);
  console.log(phrase.totalGematria);
}

// 4. Vector SVG output (Ticket 23 hook) & Deciphering Recipe JSON (Ticket 22 hook)
const svgMarkup = report.toSvg({ highlightColor: "#FFD700" });
const recipe = report.toRecipe("Fractal Discovery Session");

// 5. Inspection formatters
console.log(engine.toString()); // "FractalTzerufEngine(seed=אמת/חסד, depth=2, phrases=18)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function, class, and type must include comprehensive TSDoc comments detailing:
- The full multi-tier pipeline lifecycle.
- Composable builder pattern mechanics.
- Complexity of the integrated pipeline.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`fractal-tzeruf-engine-facade.types.ts`)
```typescript
import type { ChainedPhrase } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts";
import type { TetragrammatonAvatarType } from "../quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts";

export interface FractalTzerufEngineConfig {
  readonly seedWord1: string;
  readonly seedWord2?: string;
  readonly avatar?: TetragrammatonAvatarType; // default "SAG"
  readonly depth?: number;                   // default 1
  readonly useBoustrophedon?: boolean;       // default false
}

export interface FractalTzerufReport {
  readonly config: FractalTzerufEngineConfig;
  readonly matrixSize: number;
  readonly matrix: readonly (readonly number[])[];
  readonly totalPhrasesDiscovered: number;
  readonly phrases: readonly ChainedPhrase[];
  readonly keystonePhrases: readonly ChainedPhrase[];
  /** Exports the matrix and discovered phrase rays to standalone SVG via Ticket 23 visualizer. */
  toSvg(options?: { readonly cellSize?: number; readonly highlightColor?: string }): string;
  /** Exports the discovery report as a Ticket 22 DecipheringRecipe JSON record. */
  toRecipe(recipeName?: string): Record<string, unknown>;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export interface FractalTzerufEngineInterface {
  readonly config: FractalTzerufEngineConfig;
  discoverPhrases(): FractalTzerufReport;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Complete decoupling:** All 12 underlying components remain independently exportable and executable.
3. **Deep Freezing:** All reports, configs, and matrices frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/index.ts`
- Master Barrel: `geometry/src/ciphers/fractal-tzeruf/index.ts`
