# Pre-Compiled Zero-Discovery Context: TB-131 Standalone Desktop Window Launcher Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/open-standalone-window/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `StandaloneWindowLauncher` operates at **Step 49 (Persistence & Export: Standalone Desktop Window Launcher & Offline Runtime Host)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE StandaloneWindowLauncher SITS                 │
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
│   ├── Step 49: Desktop Window Launcher ◄── [THIS COMPONENT]                            │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Visualizer Plugins (Generated HTML markup from Fractal, Cymatic, or Mandala)     │
│ Downstream Consumers:                                                                  │
│   ├── CipherShow API (`cipher.show()`)                                                 │
│   └── Interactive Local Cryptanalytic Desktop Sessions                                 │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The Standalone Desktop Window Launcher hosts and displays interactive cryptographic visualizations directly on the researcher's local desktop without a web server or cloud connection. It writes self-contained HTML to a local temp file, verifies that the markup contains zero external network URLs, and launches a dedicated, frameless browser window using `--app=file://...` with automated cleanup.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  openStandaloneWindow,
  assertOfflineHtml,
  type WindowProcessHandle,
  type StandaloneWindowOptions,
} from "@geometry/matrix-sdk";

const selfContainedHtml = `
<!DOCTYPE html>
<html>
<head><title>Cipher Visualizer</title></head>
<body><h1>Offline Matrix Visualization</h1></body>
</html>
`;

// 1. Verify 100% Offline Purity
assertOfflineHtml(selfContainedHtml); // passes cleanly

// 2. Launch Dedicated Frameless Desktop App Window
const handle: WindowProcessHandle = await openStandaloneWindow(selfContainedHtml, {
  title: "Hebrew Cipher Mandala Viewer",
  width: 1200,
  height: 800,
  frameless: true,
  autoCleanTempFile: true,
});

console.log(handle.pid); // Process PID of spawned browser window
console.log(handle.filePath); // Local temp HTML file path

// 3. Graceful Teardown
handle.close(); // Terminates process and removes temp file
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `open-standalone-window.types.ts` and `open-standalone-window.ts` must be decorated with comprehensive TSDoc comments containing:
- Process spawning lifecycle and OS-specific command dispatching (`--app=file://...` for Chromium, fallback to `xdg-open`/`open`/`start`).
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Strict offline security audit regex:
  ```regex
  /<(script|link|img)[^>]+(src|href)=["']https?:\/\/[^"'>]+/i
  ```
- Algorithmic complexity ($O(N)$ string scan for URL inspection).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`open-standalone-window.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when generated HTML contains an external CDN or web URL.
 */
export class OfflineViolationError extends Schema.TaggedError<OfflineViolationError>()(
  "OfflineViolationError",
  {
    url: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Thrown when spawning the desktop window process fails.
 */
export class WindowLaunchError extends Schema.TaggedError<WindowLaunchError>()(
  "WindowLaunchError",
  {
    command: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Configuration options for opening a standalone desktop window.
 */
export interface StandaloneWindowOptions {
  /** Window title bar text (default: "Matrix SDK Visualizer"). */
  readonly title?: string;
  /** Window width in pixels (default: 1024). */
  readonly width?: number;
  /** Window height in pixels (default: 768). */
  readonly height?: number;
  /** If true, opens window without browser address bars or navigation controls (default: true). */
  readonly frameless?: boolean;
  /** If true, removes the temp file when window is closed (default: true). */
  readonly autoCleanTempFile?: boolean;
}

/**
 * Handle to the active desktop window process.
 */
export interface WindowProcessHandle {
  /** Process ID of the spawned browser instance. */
  readonly pid: number | undefined;
  /** Absolute filesystem path to the hosted temporary HTML file. */
  readonly filePath: string;
  /** Terminates window process and deletes temporary HTML file. */
  readonly close: () => void;
}

/**
 * Asserts that an HTML string contains zero external network references.
 */
export type AssertOfflineHtmlFn = (html: string) => void;

/**
 * Launches a standalone desktop window rendering the provided HTML.
 */
export type OpenStandaloneWindowFn = (
  html: string,
  options?: StandaloneWindowOptions
) => Promise<WindowProcessHandle>;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **100% Offline Guarantee**: Any `<script>` or `<link>` tag referencing `http://` or `https://` immediately raises `OfflineViolationError`.
4. **Clean Temp File Disposal**: Temporary HTML files must be cleaned up on process exit or `.close()`.
5. **Cross-Platform Fallback**: Seamless fallback across Linux (`google-chrome`, `chromium`, `xdg-open`), macOS (`open`), and Windows (`start`).

---

## 6. Exact File Paths
- Target Component Directory: `src/visualization/open-standalone-window/`
  - Types: `src/visualization/open-standalone-window/open-standalone-window.types.ts`
  - Tests: `src/visualization/open-standalone-window/open-standalone-window.test.ts`
  - Pure Implementation: `src/visualization/open-standalone-window/open-standalone-window.ts`
  - Barrel Export: `src/visualization/open-standalone-window/index.ts`
