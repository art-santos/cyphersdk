# Pre-Compiled Zero-Discovery Context: TB-129 Vector Glyph Mandala SVG Exporter Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/plugins/word-polygon/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `WordPolygonMandala` operates at **Step 49 (Persistence & Export: Vector Glyph Mandala SVG Exporter Visualizer)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE WordPolygonMandala SITS                       │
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
│   ├── Step 49: Vector Glyph Mandala Visualizer ◄── [THIS COMPONENT]                    │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Deciphered Words, Phrases, and Geometric Ray Paths (Tiers 1–4)                   │
│ Downstream Consumers:                                                                  │
│   ├── VisualizerRegistry (registered under alias "mandala")                            │
│   ├── CipherShow API (`cipher.show({ visualizer: "mandala" })`)                        │
│   └── Standalone Desktop Window Launcher                                               │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The Vector Glyph Mandala visualizer maps deciphered Hebrew words onto a classical circular 22-node letter wheel. By connecting letters sequentially with vector chords, words generate unique geometric polygonal footprints (e.g. triangles, self-intersecting stars, and chevrons) that visually prove paleographic and harmonic symmetries headlessly as standalone SVG.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  renderWordMandala,
  generateAlphabetVertices,
  type MandalaSvgResult,
  type MandalaVertex,
} from "@geometry/matrix-sdk";

// 1. Inspect Circular 22-Letter Alphabet Disk Geometry
const vertices: readonly MandalaVertex[] = generateAlphabetVertices(200, { x: 250, y: 250 });
console.log(vertices.length); // 22 (Alef at top: theta = -pi/2)
console.log(vertices[0].label); // "א"

// 2. Render Mandala Polygons from Words
const words = ["אמת", "שלום", "בראשית"];
const result: MandalaSvgResult = renderWordMandala(words, {
  radius: 200,
  width: 500,
  height: 500,
  strokeColor: "#38B2AC", // Teal stroke
  fillColor: "rgba(56, 178, 172, 0.15)",
  showLabels: true,
});

console.log(result.svg.startsWith("<svg")); // true
console.log(result.polygons.length); // 3
console.log(result.polygons[0].word); // "אמת"
console.log(result.toString()); // "MandalaSvgResult(3 polygons, 22 vertices, 500x500px)"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `word-polygon.types.ts` and `word-polygon.ts` must be decorated with comprehensive TSDoc comments containing:
- Trigonometric polar coordinates for 22-node regular polygon:
  $$\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}, \quad k \in \{0, \dots, 21\}$$
  $$x_k = cx + R \cos(\theta_k), \quad y_k = cy + R \sin(\theta_k)$$
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ index normalization:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(V + \sum |w_i|)$ where $V = 22$ and $|w_i|$ is letter length of words).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`word-polygon.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Geometric node descriptor of a letter vertex along the 22-gon mandala perimeter.
 */
export interface MandalaVertex {
  /** 0-based alphabet index (0..21). */
  readonly index: number;
  /** Cartesian X coordinate in pixels. */
  readonly x: number;
  /** Cartesian Y coordinate in pixels. */
  readonly y: number;
  /** Hebrew letter glyph character. */
  readonly label: string;
}

/**
 * Geometric polygon path descriptor representing a single word.
 */
export interface MandalaPolygon {
  /** Word or phrase string represented. */
  readonly word: string;
  /** Ordered sequence of 2D vertex points visited by the word letters. */
  readonly points: readonly { readonly x: number; readonly y: number }[];
}

/**
 * Visual styling options for the mandala SVG generator.
 */
export interface MandalaPolygonConfig {
  /** Radius of the circular letter disk in pixels (default: 200). */
  readonly radius?: number;
  /** Total canvas width in pixels (default: 500). */
  readonly width?: number;
  /** Total canvas height in pixels (default: 500). */
  readonly height?: number;
  /** Polygon stroke outline color (default: "#38B2AC"). */
  readonly strokeColor?: string;
  /** Polygon fill color (default: "rgba(56, 178, 172, 0.15)"). */
  readonly fillColor?: string;
  /** Stroke line width in pixels (default: 2). */
  readonly strokeWidth?: number;
  /** If true, renders letter glyphs and circle at each vertex (default: true). */
  readonly showLabels?: boolean;
}

/**
 * Result payload containing the generated standalone SVG and geometry data.
 */
export interface MandalaSvgResult {
  /** Standalone valid SVG XML string. */
  readonly svg: string;
  /** 22 perimeter alphabet vertex coordinates. */
  readonly vertices: readonly MandalaVertex[];
  /** Rendered word polygon paths. */
  readonly polygons: readonly MandalaPolygon[];
  /** Canvas dimensions. */
  readonly dimensions: { readonly width: number; readonly height: number };

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Generates the 22 circular vertex coordinates for the Hebrew alphabet disk.
 */
export type GenerateAlphabetVerticesFn = (
  radius: number,
  center?: { readonly x: number; readonly y: number }
) => readonly MandalaVertex[];

/**
 * Renders a collection of words or word vectors as a standalone mandala SVG.
 */
export type RenderWordMandalaFn = (
  words: readonly (string | readonly number[])[],
  config?: MandalaPolygonConfig
) => MandalaSvgResult;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Headless Vector Purity**: Absolutely zero browser DOM or canvas dependencies. Generates valid, self-contained SVG XML markup.
4. **Ring Z/22Z Alignment**: Letter indices wrap strictly within Ring $\mathbb{Z}/22\mathbb{Z}$.
5. **Deep Freezing**: All returned vertices, polygon point lists, and results are frozen using `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/visualization/plugins/word-polygon/`
  - Types: `src/visualization/plugins/word-polygon/word-polygon.types.ts`
  - Tests: `src/visualization/plugins/word-polygon/word-polygon.test.ts`
  - Pure Implementation: `src/visualization/plugins/word-polygon/word-polygon.ts`
  - Barrel Export: `src/visualization/plugins/word-polygon/index.ts`
- Neighboring References:
  - `src/visualization/visualizer-registry/visualizer-registry.types.ts`
