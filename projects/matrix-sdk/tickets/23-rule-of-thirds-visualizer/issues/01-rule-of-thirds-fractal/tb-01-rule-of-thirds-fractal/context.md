# Pre-Compiled Zero-Discovery Context: TB-127 Rule of Thirds Fractal Visualizer Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/plugins/rule-of-thirds-fractal/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `RuleOfThirdsFractalViewer` operates at **Step 49 (Persistence & Export: Rule-of-Thirds Fractal Viewer & Visualizer Plugins)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE RuleOfThirdsFractalViewer SITS                │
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
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers (Rule of Thirds) ◄── [THIS COMPONENT]               │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Matrix Generation & Transformations (e.g. 3^k x 3^k Magic Grids, Hermetic Grids)  │
│ Downstream Consumers:                                                                  │
│   ├── VisualizerRegistry (registered under alias "fractal")                            │
│   ├── CipherShow API (`cipher.show({ visualizer: "fractal" })`)                        │
│   └── Standalone Desktop Window Launcher                                               │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The Rule of Thirds Fractal Viewer renders $3^k \times 3^k$ matrices (such as $3 \times 3$, $9 \times 9$, or $27 \times 27$ hermetic squares) with highlighted classical Rule-of-Thirds partition lines (at $N/3$ and $2N/3$) and identifies the four primary **Power Point focal nodes**, generating pure vector SVG strings headlessly without browser DOM or canvas dependencies.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  renderFractalViewer,
  calculatePowerPoints,
  type FractalRenderResult,
  type PowerPointCoordinate,
} from "@geometry/matrix-sdk";

// 1. 3^k x 3^k Numerical Matrix (e.g. 9x9 Magic Grid in Z/22Z)
const matrix9x9 = Array.from({ length: 9 }, (_, r) =>
  Array.from({ length: 9 }, (_, c) => (r * 9 + c) % 22)
);

// 2. Identify Focal Power Points
const powerPoints: readonly PowerPointCoordinate[] = calculatePowerPoints(matrix9x9);
console.log(powerPoints.length); // 4 (Top-Left, Top-Right, Bottom-Left, Bottom-Right)
console.log(powerPoints[0]);
// { row: 3, col: 3, value: 6, label: "Top-Left Power Point" }

// 3. Render Pure Headless Vector SVG
const render: FractalRenderResult = renderFractalViewer(matrix9x9, {
  cellSize: 45,
  highlightColor: "#FFD700", // Gold focal highlighting
  gridStrokeColor: "#2D3748",
  showValues: true,
});

console.log(render.svg.startsWith("<svg")); // true
console.log(render.dimensions); // { width: 405, height: 405 }
console.log(render.toString()); // "FractalRenderResult(9x9, 4 power points, 405x405px)"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `rule-of-thirds-fractal.types.ts` and `rule-of-thirds-fractal.ts` must be decorated with comprehensive TSDoc comments containing:
- Geometric Rule-of-Thirds partition formula:
  $$p_1 = \lfloor N / 3 \rfloor, \quad p_2 = \lfloor 2N / 3 \rfloor$$
  Focal nodes: $(p_1, p_1), (p_1, p_2), (p_2, p_1), (p_2, p_2)$.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(N^2)$ to render $N \times N$ cell SVG nodes).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`rule-of-thirds-fractal.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Coordinate and value descriptor of a Rule of Thirds focal Power Point.
 */
export interface PowerPointCoordinate {
  /** 0-based row coordinate. */
  readonly row: number;
  /** 0-based column coordinate. */
  readonly col: number;
  /** Numerical value at coordinate in Ring Z/22Z. */
  readonly value: number;
  /** Descriptive quadrant label (e.g. "Top-Left Power Point"). */
  readonly label: string;
}

/**
 * Visual styling options for the fractal SVG renderer.
 */
export interface FractalViewerConfig {
  /** Width and height of individual matrix cells in pixels (default: 40). */
  readonly cellSize?: number;
  /** Hex or CSS color for focal power point nodes (default: "#FFD700"). */
  readonly highlightColor?: string;
  /** Hex or CSS stroke color for matrix and third grid lines (default: "#4A5568"). */
  readonly gridStrokeColor?: string;
  /** If true, renders numerical or Hebrew letter text inside cells (default: true). */
  readonly showValues?: boolean;
}

/**
 * Result payload containing the generated SVG and metadata.
 */
export interface FractalRenderResult {
  /** Standalone valid SVG XML string. */
  readonly svg: string;
  /** List of the 4 calculated power point coordinates. */
  readonly powerPoints: readonly PowerPointCoordinate[];
  /** Outer dimensions of the rendered SVG in pixels. */
  readonly dimensions: { readonly width: number; readonly height: number };

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Standalone pure function computing power point coordinates.
 */
export type CalculatePowerPointsFn = (
  matrix: readonly (readonly number[])[]
) => readonly PowerPointCoordinate[];

/**
 * Standalone pure function generating the SVG fractal visualization.
 */
export type RenderFractalViewerFn = (
  matrix: readonly (readonly number[])[],
  config?: FractalViewerConfig
) => FractalRenderResult;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Headless Vector Purity**: Absolutely zero browser DOM, canvas, or window object dependencies. Must generate standard SVG XML markup string.
4. **Coordinate Accuracy**: Strictly Cartesian zero-indexed $(row, col)$ with $(0, 0)$ at the top-left cell.
5. **Deep Freezing**: All returned coordinates and results are frozen using `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/visualization/plugins/rule-of-thirds-fractal/`
  - Types: `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.types.ts`
  - Tests: `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts`
  - Pure Implementation: `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.ts`
  - Barrel Export: `src/visualization/plugins/rule-of-thirds-fractal/index.ts`
- Neighboring References:
  - `src/visualization/visualizer-registry/visualizer-registry.types.ts`
