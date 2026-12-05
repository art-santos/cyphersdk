# Pre-Compiled Zero-Discovery Context: TB-151 Target Sequence Convergence Generator Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `generateFractalUntil` operates at **Step 38n (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It turns the forward fractal matrix generator into an automated inverse search engine, expanding fractal parameter spaces until a requested word sequence is discovered.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { generateFractalUntil, type GenerateUntilResult } from "@geometry/matrix-sdk";

// 1. Search until Genesis 1:1 creation sequence emerges
const result: GenerateUntilResult = generateFractalUntil(["ברא", "שית"], {
  maxDepth: 3,
  stopOnFirstMatch: true
});

if (result.found) {
  console.log(`Found after ${result.iterations} steps at depth ${result.depth}`);
  console.log(`Winning avatar: ${result.avatar}`);
  console.log(`Matched Ray: ${result.matchedRay?.id}`);
  console.log(`Coordinates:`, result.matchedRay?.coordinates);
  
  // Bridge 1 (Ticket 23): Render pure vector SVG
  const svgMarkup = result.toSvg({ highlightColor: "#FFD700" });
  
  // Bridge 3 (Ticket 22): Export as executable deciphering recipe
  const recipe = result.toRecipe("Genesis 1:1 Target Convergence");
}

// 2. Inspection formatters
console.log(result.toString()); // "GenerateUntilResult(found=true, iterations=42, ray=ray-row-1)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The multi-scale search progression across depth, avatar, and seed permutations.
- Early termination invariants and computational complexity bounds.
- Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`generate-fractal-until.types.ts`)
```typescript
import type { ChainedPhrase } from "../geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts";
import type { TetragrammatonAvatarType } from "../quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts";

export interface GenerateUntilOptions {
  readonly maxDepth?: number;          // default: 3
  readonly maxIterations?: number;     // default: 1000
  readonly stopOnFirstMatch?: boolean; // default: true
  readonly allowPermutations?: boolean;// default: true
}

export interface MatchedRaySummary {
  readonly id: string;
  readonly type: "horizontal" | "vertical" | "main-diagonal" | "anti-diagonal";
  readonly index: number;
  readonly coordinates: readonly { readonly row: number; readonly col: number }[];
  readonly assembledText: string;
}

export interface GenerateUntilResult {
  readonly found: boolean;
  readonly iterations: number;
  readonly depth: number;
  readonly winningSeed: string;
  readonly avatar: TetragrammatonAvatarType;
  readonly wasBoustrophedonWoven: boolean;
  readonly matchedRay?: MatchedRaySummary;
  readonly discoveredPhrase?: ChainedPhrase;
  readonly intersectsPowerPoints: boolean;
  readonly powerPointCoordinates: readonly { readonly row: number; readonly col: number }[];
  readonly matrixSnapshot?: readonly (readonly number[])[];
  /** Exports the winning matrix and ray to standalone SVG markup via Ticket 23 visualizer. */
  toSvg(options?: { readonly cellSize?: number; readonly highlightColor?: string }): string;
  /** Exports the discovery state as a Ticket 22 DecipheringRecipe JSON record for deterministic replay. */
  toRecipe(recipeName?: string): Record<string, unknown>;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type GenerateFractalUntilFn = (
  targetKeys: readonly string[],
  options?: GenerateUntilOptions
) => GenerateUntilResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Early Halting:** Loop aborts immediately once match condition is satisfied.
3. **Deep Freezing:** Result object and arrays frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/index.ts`
