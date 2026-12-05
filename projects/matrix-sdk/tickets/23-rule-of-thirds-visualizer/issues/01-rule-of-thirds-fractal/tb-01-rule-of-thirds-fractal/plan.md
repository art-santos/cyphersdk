# Stage Execution Plan: TB-127 Rule of Thirds Fractal Visualizer Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/plugins/rule-of-thirds-fractal/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `RuleOfThirdsFractalViewer` Function-as-a-Component (FaaC) quad inside `src/visualization/plugins/rule-of-thirds-fractal/`. This component renders $3^k \times 3^k$ matrices headlessly as pure vector SVG markup, drawing partition lines at $N/3$ and $2N/3$ and highlighting the four primary Rule of Thirds Power Point intersection nodes.

Boundaries:
- Headless vector XML string generation without browser DOM or canvas dependencies.
- Mathematical partition calculations: $p_1 = \lfloor N/3 \rfloor, p_2 = \lfloor 2N/3 \rfloor$.
- Provides DevEx diagnostic formatters (`toString()`, `toJSON()`).
- Fulfills the SDK Documentation Law with complete mathematical formulas and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting geometric accuracy and SVG validity across 7 distinct BDD scenarios:
  1. **Power Point Calculation for 3x3 Matrix Scenario**:
     - Given a $3 \times 3$ matrix ($N = 3$).
     - When calling `calculatePowerPoints(matrix)`.
     - Then it returns 4 coordinates at $(1, 1), (1, 2), (2, 1), (2, 2)$ with their respective cell values and labels.
  2. **Power Point Calculation for 9x9 Matrix Scenario**:
     - Given a $9 \times 9$ matrix ($N = 9$).
     - When calling `calculatePowerPoints(matrix)`.
     - Then it calculates divisions at $p_1 = 3, p_2 = 6$, returning nodes at $(3, 3), (3, 6), (6, 3), (6, 6)$.
  3. **Valid Headless SVG Generation Scenario**:
     - Given a $3 \times 3$ matrix and default configuration.
     - When calling `renderFractalViewer(matrix)`.
     - Then `result.svg` begins with `<svg`, contains closing `</svg>`, and has `width === 120` and `height === 120` (for `cellSize = 40`).
  4. **Rule of Thirds Line Highlighting Scenario**:
     - Given the generated SVG string.
     - When inspecting SVG line elements.
     - Then distinct partition lines or styling classes exist at $x = 40, x = 80$ and $y = 40, y = 80$ demarcating the thirds.
  5. **Focal Power Point Highlighting Scenario**:
     - Given the rendered SVG.
     - When inspecting cell rect elements.
     - Then cells corresponding to power points possess the designated `highlightColor` fill or stroke.
  6. **Custom Styling Configuration Scenario**:
     - Given custom config `{ cellSize: 50, highlightColor: "#00FFCC", showValues: false }`.
     - When rendering.
     - Then SVG dimensions scale to $150 \times 150$, custom color is applied, and text elements are omitted.
  7. **DevEx Inspection Methods Scenario**:
     - Given `FractalRenderResult`.
     - When calling `.toString()` and `.toJSON()`.
     - Then clean diagnostic summaries and serializable records are produced.
- **Verification**: Execute `bun test src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.types.ts`
  - `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.ts`
  - `src/visualization/plugins/rule-of-thirds-fractal/index.ts`
- **Action Requirements**:
  1. **Types (`rule-of-thirds-fractal.types.ts`)**:
     - Define `PowerPointCoordinate`, `FractalViewerConfig`, `FractalRenderResult`, and function types.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`rule-of-thirds-fractal.ts`)**:
     - Scaffold stubbed `calculatePowerPoints` and `renderFractalViewer` functions.
     - Decorate all functions with exhaustive TSDoc comments explaining Rule of Thirds geometric divisions, complexity ($O(N^2)$), and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing SVG string assembly.
  3. **Barrel Export (`index.ts`)**:
     - Re-export functions and types.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement rendering logic:
     - `calculatePowerPoints`: derives $p_1 = \lfloor N/3 \rfloor, p_2 = \lfloor 2N/3 \rfloor$, extracts cell values, returns 4 frozen coordinate objects.
     - `renderFractalViewer`: generates clean SVG markup with XML namespace, viewBox, grid background, cells, text values, dividing lines, and highlighted focal rects.
     - Assemble frozen `FractalRenderResult` with `toString()` and `toJSON()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
