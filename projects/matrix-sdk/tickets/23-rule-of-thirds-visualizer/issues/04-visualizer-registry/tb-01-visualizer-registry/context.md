# Pre-Compiled Zero-Discovery Context: TB-130 Visualizer Plugin Registry Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/visualizer-registry/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `VisualizerRegistry` operates at **Step 49 (Persistence & Export: Visualizer Plugin Registry & Auto-Detection Engine)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE VisualizerRegistry SITS                       │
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
│   ├── Step 49: Visualizer Plugin Registry ◄── [THIS COMPONENT]                         │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   ├── RuleOfThirdsFractalPlugin ("fractal", "rule-of-thirds")                          │
│   ├── CymaticPlatePlugin ("cymatic", "chladni")                                        │
│   └── WordPolygonPlugin ("mandala", "glyph-circle")                                    │
│ Downstream Consumers:                                                                  │
│   ├── CipherShow API (`cipher.show()`)                                                 │
│   └── Unified CipherSDK Visualization Dispatcher                                       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The Visualizer Plugin Registry provides an open, extensible plugin architecture for rendering cipher artifacts. It allows developers to register custom visualizer renderers, query plugins by name or alias, and automatically determine the most suitable visualization plugin based on the dimensions and topology of a candidate matrix.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  VisualizerRegistry,
  defaultVisualizerRegistry,
  type IVisualizerPlugin,
} from "@geometry/matrix-sdk";

// 1. Inspect Default Pre-Registered Visualizers
console.log(defaultVisualizerRegistry.listPlugins().map(p => p.name));
// ["fractal", "cymatic", "mandala"]

// 2. Resolve Plugin by Name or Alias
const fractal = defaultVisualizerRegistry.get("fractal"); // by name
const chladni = defaultVisualizerRegistry.get("chladni"); // by alias -> returns "cymatic"

// 3. Auto-Detect Optimal Visualizer from Matrix Shape
const matrix9x9 = Array.from({ length: 9 }, () => Array(9).fill(0));
const autoPlugin = defaultVisualizerRegistry.autoDetect(matrix9x9);
console.log(autoPlugin.name); // "fractal" (since 9 is 3^2)

// 4. Extensible Custom Plugin Registration
const customPlugin: IVisualizerPlugin = {
  name: "heat-map",
  aliases: ["density"],
  description: "Heatmap density visualizer",
  canRender: (matrix) => matrix.length > 0,
  render: (matrix) => ({ html: "<div>Heatmap</div>" }),
};

const registry = new VisualizerRegistry();
registry.register(customPlugin);
console.log(registry.has("heat-map")); // true
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `visualizer-registry.types.ts` and `visualizer-registry.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical dimension heuristics ($N = 3^k$ for fractal selection, $m = n$ for cymatic plate).
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(1)$ dictionary lookup for names and aliases).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`visualizer-registry.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when requesting an unregistered visualizer plugin.
 */
export class VisualizerNotFoundError extends Schema.TaggedError<VisualizerNotFoundError>()(
  "VisualizerNotFoundError",
  {
    name: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Output structure produced by any visualizer plugin.
 */
export interface VisualizerOutput {
  /** Complete standalone HTML string. */
  readonly html: string;
  /** Optional standalone SVG markup. */
  readonly svg?: string;
  /** Optional raw rendering data or geometry coordinates. */
  readonly data?: unknown;
}

/**
 * Interface contract required of all visualizer plugins.
 */
export interface IVisualizerPlugin {
  /** Unique primary identifier (e.g. "fractal"). */
  readonly name: string;
  /** Alternate lookup aliases (e.g. ["rule-of-thirds"]). */
  readonly aliases?: readonly string[];
  /** Short description of visualizer capabilities. */
  readonly description: string;
  /** Returns true if plugin supports rendering the given matrix or data. */
  readonly canRender: (input: unknown) => boolean;
  /** Executes the visualization render. */
  readonly render: (
    input: unknown,
    options?: Readonly<Record<string, unknown>>
  ) => VisualizerOutput;
}

/**
 * Summary descriptor of a registered visualizer plugin.
 */
export interface VisualizerPluginDescriptor {
  readonly name: string;
  readonly aliases: readonly string[];
  readonly description: string;
}

/**
 * Public interface contract for the VisualizerRegistry domain entity.
 */
export interface VisualizerRegistryInterface extends Iterable<IVisualizerPlugin> {
  /** Total number of registered plugins. */
  readonly size: number;

  /** Registers a new visualizer plugin. */
  register(plugin: IVisualizerPlugin): void;

  /** Retrieves a plugin by primary name or registered alias. */
  get(nameOrAlias: string): IVisualizerPlugin;

  /** Returns true if a plugin is registered under the given name or alias. */
  has(nameOrAlias: string): boolean;

  /** Automatically selects the best matching visualizer plugin for the input. */
  autoDetect(input: unknown): IVisualizerPlugin;

  /** Lists descriptors for all registered plugins. */
  listPlugins(): readonly VisualizerPluginDescriptor[];

  /** Unregisters a plugin by primary name. */
  unregister(name: string): boolean;

  /** Formats the registry as a clean diagnostic string. */
  toString(): string;
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Pluggable Open-Closed Principle**: Core SDK client depends on `VisualizerRegistry` interface, allowing third-party visualizers without core codebase changes.
4. **Alias Uniqueness**: Aliases must not collide with primary plugin names.
5. **Deep Freezing**: All returned descriptors and plugin arrays are frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/visualization/visualizer-registry/`
  - Types: `src/visualization/visualizer-registry/visualizer-registry.types.ts`
  - Tests: `src/visualization/visualizer-registry/visualizer-registry.test.ts`
  - Pure Implementation: `src/visualization/visualizer-registry/visualizer-registry.ts`
  - Barrel Export: `src/visualization/visualizer-registry/index.ts`
- Neighboring References:
  - `src/visualization/plugins/rule-of-thirds-fractal/index.ts`
  - `src/visualization/plugins/cymatic-plate/index.ts`
  - `src/visualization/plugins/word-polygon/index.ts`
