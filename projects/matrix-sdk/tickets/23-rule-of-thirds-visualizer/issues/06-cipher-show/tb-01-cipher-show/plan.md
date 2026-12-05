# Stage Execution Plan: TB-132 High Level Cipher Show API Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/cipher-show/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `CipherShow` Function-as-a-Component (FaaC) quad inside `src/visualization/cipher-show/`. This component provides high-level `showMatrix` and `exportMatrixHtml` orchestration APIs that integrate the `VisualizerRegistry` and `StandaloneWindowLauncher` into a seamless developer experience.

Boundaries:
- High-level orchestration uniting plugin lookup, rendering, file writing, and window launching.
- Automatic heuristic visualizer selection when none is explicitly specified.
- DevEx formatters (`toString()`, `toJSON()`).
- Fulfills the SDK Documentation Law with complete orchestration workflows and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/visualization/visualizer-registry/visualizer-registry.types.ts` (Registry types).
3. `src/visualization/open-standalone-window/open-standalone-window.types.ts` (Launcher types).
4. `src/visualization/cipher-show/cipher-show.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/visualization/cipher-show/cipher-show.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting high-level visualization orchestration across 7 distinct BDD scenarios:
  1. **Auto-Detection & Render Scenario**:
     - Given a $9 \times 9$ matrix with `launchWindow: false`.
     - When calling `showMatrix(matrix, { launchWindow: false })`.
     - Then `result.visualizerUsed === "fractal"`, `result.html` contains SVG markup, and `windowHandle` is undefined.
  2. **Explicit Visualizer Selection Scenario**:
     - Given a square matrix with `{ visualizer: "cymatic", launchWindow: false }`.
     - When calling `showMatrix(matrix, options)`.
     - Then it uses the Cymatic plugin and returns Chladni contour HTML.
  3. **Desktop Window Launching Scenario**:
     - Given `showMatrix(matrix, { launchWindow: true })` (with mocked window launcher).
     - When executed.
     - Then `result.windowHandle` is returned and `openStandaloneWindow` was called with the generated HTML.
  4. **HTML File Export Scenario**:
     - Given `exportMatrixHtml(matrix, { outputPath: tempFilePath })`.
     - When called.
     - Then the HTML file is written to disk with verified offline contents.
  5. **Custom Registry Injection Scenario**:
     - Given a custom `VisualizerRegistry` with a mock plugin.
     - When passing `{ registry: customRegistry }`.
     - Then the custom registry is used for rendering.
  6. **Unknown Visualizer Error Scenario**:
     - Given `{ visualizer: "non-existent" }`.
     - When calling `showMatrix`.
     - Then it throws `VisualizerNotFoundError`.
  7. **DevEx Inspection Methods Scenario**:
     - Given `ShowMatrixResult`.
     - When calling `.toString()` and `.toJSON()`.
     - Then clean diagnostic summaries and serializable objects are produced.
- **Verification**: Execute `bun test src/visualization/cipher-show/cipher-show.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/visualization/cipher-show/cipher-show.types.ts`
  - `src/visualization/cipher-show/cipher-show.ts`
  - `src/visualization/cipher-show/index.ts`
- **Action Requirements**:
  1. **Types (`cipher-show.types.ts`)**:
     - Define `ShowMatrixOptions`, `ExportHtmlOptions`, `ShowMatrixResult`, and function types.
     - Strict `readonly` modifiers on all properties. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`cipher-show.ts`)**:
     - Scaffold stubbed `showMatrix` and `exportMatrixHtml` functions.
     - Decorate all functions with exhaustive TSDoc comments explaining orchestration pipelines, error cases, parameter guarantees, and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing registry dispatch and file output.
  3. **Barrel Export (`index.ts`)**:
     - Re-export functions and types.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/visualization/cipher-show/cipher-show.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement orchestration logic:
     - Registry resolution: use `options.registry ?? defaultVisualizerRegistry`.
     - Plugin resolution: use `options.visualizer ? registry.get(options.visualizer) : registry.autoDetect(matrix)`.
     - Execute plugin rendering to get HTML.
     - If `launchWindow !== false`: call `openStandaloneWindow(html, options)`.
     - If `exportMatrixHtml`: write HTML to `options.outputPath` using `node:fs/promises`.
     - Assemble frozen `ShowMatrixResult` with `toString()` and `toJSON()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/visualization/cipher-show/cipher-show.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/cipher-show/cipher-show.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
