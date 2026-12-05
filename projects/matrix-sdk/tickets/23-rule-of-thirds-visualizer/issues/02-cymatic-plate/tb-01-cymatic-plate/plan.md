# Stage Execution Plan: TB-128 Headless Cymatic Chladni Resonance Plate Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/plugins/cymatic-plate/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `CymaticChladniPlate` Function-as-a-Component (FaaC) quad inside `src/visualization/plugins/cymatic-plate/`. This component computes 2D acoustic sand resonance patterns based on the classical Chladni wave equation mapped from matrix row/column sums and grand totals, returning Plotly-compatible JSON datasets and standalone offline HTML strings.

Boundaries:
- Headless mathematical 2D grid contour computation without browser runtime dependencies.
- Derives physical wave parameters ($m, n, a, b$) deterministically from input matrices.
- Provides DevEx diagnostic formatters (`toString()`, `toJSON()`).
- Fulfills the SDK Documentation Law with complete mathematical wave physics formulas and `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/visualization/plugins/cymatic-plate/cymatic-plate.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting wave mechanics accuracy and Plotly data validity across 7 distinct BDD scenarios:
  1. **Chladni Parameter Derivation Scenario**:
     - Given a $4 \times 4$ matrix with known row/col sums and grand total.
     - When calling `deriveChladniParameters(matrix)`.
     - Then parameters $m, n \in [1, 7]$ and amplitudes $a, b \in [-1, 1]$ match exact mathematical formulas.
  2. **Grid Resolution and Symmetry Scenario**:
     - Given a resolution of 50.
     - When computing `renderCymaticPlate(matrix, { resolution: 50 })`.
     - Then `result.plotlyData[0].z` has 50 rows and 50 columns, with $x, y$ coordinates spanning $[0, 1]$.
  3. **Zero Energy Nodal Curve Detection Scenario**:
     - Given calculated $Z$ grid heights.
     - When checking for values close to zero ($|z| < 0.05$).
     - Then nodal regions exist demarcating stationary sand accumulation lines.
  4. **Standalone HTML Embedding Scenario**:
     - Given `renderCymaticPlate(matrix)`.
     - When inspecting `result.html`.
     - Then it contains complete HTML document structure (`<!DOCTYPE html>`, `<div id="plot">`), inlined Plotly data JSON, and ZERO external CDN script URLs.
  5. **Custom Configuration Scenario**:
     - Given options with `{ colorScale: "Electric", title: "Custom Title" }`.
     - When rendering.
     - Then the Plotly contour data reflects the custom color scale and title.
  6. **Immutability & Defensive Freezing Scenario**:
     - Given an input matrix.
     - When rendering completes.
     - Then input matrix is untouched, and `result.plotlyData` and `result.parameters` are frozen.
  7. **DevEx Inspection Diagnostics Scenario**:
     - Given `CymaticRenderResult`.
     - When calling `.toString()` and `.toJSON()`.
     - Then clean diagnostic summaries and serializable objects are produced.
- **Verification**: Execute `bun test src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/visualization/plugins/cymatic-plate/cymatic-plate.types.ts`
  - `src/visualization/plugins/cymatic-plate/cymatic-plate.ts`
  - `src/visualization/plugins/cymatic-plate/index.ts`
- **Action Requirements**:
  1. **Types (`cymatic-plate.types.ts`)**:
     - Define `ChladniParameters`, `CymaticPlateConfig`, `PlotlyContourData`, `CymaticRenderResult`, and function signatures.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`cymatic-plate.ts`)**:
     - Scaffold stubbed `deriveChladniParameters` and `renderCymaticPlate` functions.
     - Decorate all functions with exhaustive TSDoc comments explaining Chladni wave mechanics, complexity ($O(R^2)$), and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing wave superposition grid generation.
  3. **Barrel Export (`index.ts`)**:
     - Re-export functions and types.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/visualization/plugins/cymatic-plate/cymatic-plate.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement wave generation logic:
     - Derive row/col sums and grand total to calculate $m, n, a, b$.
     - Compute 2D grid heights $z_{i,j} = a \sin(n \pi x_i) \sin(m \pi y_j) + b \sin(m \pi x_i) \sin(n \pi y_j)$.
     - Package into Plotly-compatible contour dataset.
     - Generate standalone HTML string embedding Plotly layout and data.
     - Assemble frozen `CymaticRenderResult` with `toString()` and `toJSON()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
