# Pre-Compiled Zero-Discovery Context: TB-128 Headless Cymatic Chladni Resonance Plate Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/plugins/cymatic-plate/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `CymaticChladniPlate` operates at **Step 49 (Persistence & Export: Cymatic Chladni Resonance Plate Visualizer)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE CymaticChladniPlate SITS                      │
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
│   ├── Step 49: Cymatic Sand Plate Visualizer ◄── [THIS COMPONENT]                      │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Matrix State & Invariants (Grand Total Sum, Row/Col Marginals)                   │
│ Downstream Consumers:                                                                  │
│   ├── VisualizerRegistry (registered under alias "cymatic")                            │
│   ├── CipherShow API (`cipher.show({ visualizer: "cymatic" })`)                        │
│   └── Standalone Desktop Window Launcher                                               │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The Cymatic Chladni Plate visualizer transforms 2D cryptographic matrices into 2D acoustic standing wave patterns. By mapping row/column sums and grand total sums into modal parameters of the classical Chladni wave equation, it produces 2D contour contour maps and nodal lines where sand grains naturally collect at stationary points ($w(x,y) = 0$).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  renderCymaticPlate,
  deriveChladniParameters,
  type CymaticRenderResult,
  type ChladniParameters,
} from "@geometry/matrix-sdk";

// 4x4 Cipher Matrix in Ring Z/22Z
const matrix = [
  [1, 14, 14, 4],
  [11, 7, 6, 9],
  [8, 10, 10, 5],
  [13, 2, 3, 15],
];

// 1. Derive Physical Chladni Wave Parameters
const params: ChladniParameters = deriveChladniParameters(matrix);
console.log(params.m, params.n); // Modal harmonic indices
console.log(params.a, params.b); // Amplitude coefficients

// 2. Render Headless Plotly Contour Data & Standalone HTML
const result: CymaticRenderResult = renderCymaticPlate(matrix, {
  resolution: 60, // 60x60 calculation grid
  colorScale: "Viridis",
  title: "Chladni Resonance Plate - 4x4 Seal",
});

console.log(result.plotlyData[0].type); // "contour"
console.log(result.plotlyData[0].z.length); // 60
console.log(result.html.includes("<div id=\"plot\">")); // true
console.log(result.toString()); // "CymaticRenderResult(mode: 3x5, res: 60x60)"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `cymatic-plate.types.ts` and `cymatic-plate.ts` must be decorated with comprehensive TSDoc comments containing:
- Classical Chladni acoustic wave equation:
  $$w(x, y) = a \sin(n \pi x) \sin(m \pi y) + b \sin(m \pi x) \sin(n \pi y)$$
  Modal parameters:
  $$n = (\text{row\_sum} \pmod 7) + 1, \quad m = (\text{col\_sum} \pmod 7) + 1$$
  $$a = \cos(\text{grand\_total} \times \pi / 22), \quad b = \sin(\text{grand\_total} \times \pi / 22)$$
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(R^2)$ where $R$ is grid resolution).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`cymatic-plate.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Derived physical wave parameters for Chladni resonance calculation.
 */
export interface ChladniParameters {
  /** Harmonic mode along horizontal axis. */
  readonly m: number;
  /** Harmonic mode along vertical axis. */
  readonly n: number;
  /** Horizontal modal amplitude. */
  readonly a: number;
  /** Vertical modal amplitude. */
  readonly b: number;
  /** Grid resolution per axis. */
  readonly resolution: number;
}

/**
 * Visual styling and computation options for CymaticPlate.
 */
export interface CymaticPlateConfig {
  /** Grid resolution across each axis (default: 50). */
  readonly resolution?: number;
  /** Plotly color scale identifier (default: "Viridis"). */
  readonly colorScale?: string;
  /** Chart title text. */
  readonly title?: string;
}

/**
 * Plotly-compatible contour dataset descriptor.
 */
export interface PlotlyContourData {
  readonly type: "contour";
  readonly z: readonly (readonly number[])[];
  readonly x: readonly number[];
  readonly y: readonly number[];
  readonly colorscale: string;
  readonly showscale?: boolean;
}

/**
 * Complete cymatic render result payload.
 */
export interface CymaticRenderResult {
  /** Physical Chladni wave parameters used. */
  readonly parameters: ChladniParameters;
  /** Headless Plotly JSON data structures. */
  readonly plotlyData: readonly [PlotlyContourData];
  /** Standalone valid HTML string embedding Plotly configuration. */
  readonly html: string;

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Derives Chladni wave parameters from matrix invariants.
 */
export type DeriveChladniParametersFn = (
  matrix: readonly (readonly number[])[],
  resolution?: number
) => ChladniParameters;

/**
 * Generates headless Plotly contour data and standalone HTML.
 */
export type RenderCymaticPlateFn = (
  matrix: readonly (readonly number[])[],
  config?: CymaticPlateConfig
) => CymaticRenderResult;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Headless Execution**: Computes 2D contour heights purely mathematically without relying on browser Plotly script execution.
4. **Offline HTML Purity**: Generated HTML strings contain zero external CDN `<script src="http...">` tags.
5. **Deep Freezing**: All calculated 2D arrays and parameters are frozen using `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/visualization/plugins/cymatic-plate/`
  - Types: `src/visualization/plugins/cymatic-plate/cymatic-plate.types.ts`
  - Tests: `src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts`
  - Pure Implementation: `src/visualization/plugins/cymatic-plate/cymatic-plate.ts`
  - Barrel Export: `src/visualization/plugins/cymatic-plate/index.ts`
- Neighboring References:
  - `src/visualization/visualizer-registry/visualizer-registry.types.ts`
