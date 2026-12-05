# Pre-Compiled Zero-Discovery Context: TB-132 High Level Cipher Show API Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/cipher-show/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `CipherShow` operates at **Step 49 (Persistence & Export: High-Level Visualization Orchestration API)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE CipherShow SITS                               │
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
│   ├── Step 49: Cipher Show High-Level API ◄── [THIS COMPONENT]                         │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   ├── VisualizerRegistry (`src/visualization/visualizer-registry/`)                    │
│   └── StandaloneWindowLauncher (`src/visualization/open-standalone-window/`)           │
│ Downstream Consumers:                                                                  │
│   ├── Unified CipherSDK Client (`cipher.show()`, `cipher.exportHtml()`)               │
│   └── Interactive CLI / Terminal User Experience                                       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`CipherShow` provides the top-level developer-facing orchestration API for visualizing cryptographic matrices. It unifies plugin selection (manual or automated heuristic detection via `VisualizerRegistry`), headless HTML rendering, disk file export, and instant desktop window launching into a single, intuitive method call.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  showMatrix,
  exportMatrixHtml,
  type ShowMatrixResult,
} from "@geometry/matrix-sdk";

const matrix = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
];

// 1. Fluent One-Line Desktop Visualization (Auto-Detects Plugin)
const showResult: ShowMatrixResult = await showMatrix(matrix, {
  title: "Deciphered 3x3 Magic Grid",
  launchWindow: true,
});

console.log(showResult.visualizerUsed); // "fractal" (or "cymatic")
console.log(showResult.windowHandle?.pid); // Active window PID

// 2. Export Standalone HTML Directly to Disk Without Launching
await exportMatrixHtml(matrix, {
  outputPath: "./reports/matrix-visual.html",
  visualizer: "cymatic",
  title: "Chladni Resonance Report",
});

// 3. Clean Window Disposal
showResult.windowHandle?.close();
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `cipher-show.types.ts` and `cipher-show.ts` must be decorated with comprehensive TSDoc comments containing:
- Orchestration workflow mapping from matrix $\to$ registry $\to$ HTML $\to$ desktop window.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(R)$ where $R$ is renderer complexity).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`cipher-show.types.ts`)

```typescript
import type { WindowProcessHandle, StandaloneWindowOptions } from "../open-standalone-window/open-standalone-window.types.js";
import type { VisualizerRegistry } from "../visualizer-registry/visualizer-registry.js";

/**
 * Configuration options for showing a matrix visualization.
 */
export interface ShowMatrixOptions extends StandaloneWindowOptions {
  /** Optional visualizer plugin name or alias (auto-detects if omitted). */
  readonly visualizer?: "fractal" | "cymatic" | "mandala" | string;
  /** Custom options passed directly to the chosen visualizer plugin. */
  readonly pluginOptions?: Readonly<Record<string, unknown>>;
  /** If false, generates HTML without launching desktop window (default: true). */
  readonly launchWindow?: boolean;
  /** Optional custom registry instance (defaults to defaultVisualizerRegistry). */
  readonly registry?: VisualizerRegistry;
}

/**
 * Configuration options for exporting visualization HTML to disk.
 */
export interface ExportHtmlOptions extends ShowMatrixOptions {
  /** Target filesystem destination for the exported HTML file. */
  readonly outputPath: string;
}

/**
 * Result payload from showMatrix call.
 */
export interface ShowMatrixResult {
  /** Complete standalone HTML string. */
  readonly html: string;
  /** Optional process handle if window was launched. */
  readonly windowHandle?: WindowProcessHandle;
  /** Primary name of the visualizer plugin utilized. */
  readonly visualizerUsed: string;

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * High-level orchestration function to render and display a matrix visualization.
 */
export type ShowMatrixFn = (
  matrix: readonly (readonly number[])[],
  options?: ShowMatrixOptions
) => Promise<ShowMatrixResult>;

/**
 * High-level orchestration function to render and write visualization HTML to disk.
 */
export type ExportMatrixHtmlFn = (
  matrix: readonly (readonly number[])[],
  options: ExportHtmlOptions
) => Promise<string>;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **100% Offline Integrity**: Re-asserts offline HTML purity prior to writing or launching.
4. **Auto-Detection Grace**: If `options.visualizer` is omitted, cleanly delegates to `registry.autoDetect(matrix)`.
5. **Deep Freezing**: All returned results are deeply frozen using `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/visualization/cipher-show/`
  - Types: `src/visualization/cipher-show/cipher-show.types.ts`
  - Tests: `src/visualization/cipher-show/cipher-show.test.ts`
  - Pure Implementation: `src/visualization/cipher-show/cipher-show.ts`
  - Barrel Export: `src/visualization/cipher-show/index.ts`
- Neighboring References:
  - `src/visualization/visualizer-registry/index.ts`
  - `src/visualization/open-standalone-window/index.ts`
