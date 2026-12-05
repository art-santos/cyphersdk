# Stage Execution Plan: TB-129 Vector Glyph Mandala SVG Exporter Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/plugins/word-polygon/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `WordPolygonMandala` Function-as-a-Component (FaaC) quad inside `src/visualization/plugins/word-polygon/`. This component renders deciphered Hebrew words as geometric chords and polygons inscribed inside a circular 22-node letter disk, generating pure vector SVG markup headlessly with zero DOM dependencies.

Boundaries:
- Headless pure SVG generation computing polar coordinate trigonometry ($\theta_k = -\frac{\pi}{2} + \frac{2\pi k}{22}$).
- Maps characters and numbers into Ring $\mathbb{Z}/22\mathbb{Z}$.
- Provides DevEx diagnostic formatters (`toString()`, `toJSON()`).
- Fulfills the SDK Documentation Law with complete mathematical circle formulas and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/visualization/plugins/word-polygon/word-polygon.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/visualization/plugins/word-polygon/word-polygon.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting circular geometry and SVG markup across 7 distinct BDD scenarios:
  1. **Circular 22-Vertex Disk Generation Scenario**:
     - Given a radius of 200 and center at $(250, 250)$.
     - When calling `generateAlphabetVertices(200, { x: 250, y: 250 })`.
     - Then it returns exactly 22 vertices where vertex 0 (Alef) is at $(250, 50)$ (angle $-\pi/2$).
  2. **Word to Polygonal Chord Path Mapping Scenario**:
     - Given the word `"אמת"` (indices 0, 12, 21).
     - When rendering `renderWordMandala(["אמת"])`.
     - Then `result.polygons[0].points` contains 3 points connecting the corresponding letter vertices.
  3. **Multi-Word Overlay Scenario**:
     - Given multiple words `["אמת", "שלום"]`.
     - When rendering.
     - Then `result.polygons.length === 2` and both polygon paths are drawn in the SVG.
  4. **Numerical Input Support in Ring Z/22Z Scenario**:
     - Given 1D numerical vectors `[[0, 12, 21], [21, 0, 1]]`.
     - When rendering.
     - Then numbers are mapped modulo 22 and correctly resolve to perimeter vertices.
  5. **Valid Standalone SVG Markup Scenario**:
     - Given `renderWordMandala(["שלום"])`.
     - When inspecting `result.svg`.
     - Then it starts with `<svg`, contains `<polygon` elements, `<circle` elements for perimeter vertices, and text labels.
  6. **Custom Configuration Scenario**:
     - Given custom config `{ radius: 150, strokeColor: "#FF0055", showLabels: false }`.
     - When rendering.
     - Then the SVG honors custom styling and omits text label elements.
  7. **DevEx Inspection Diagnostics Scenario**:
     - Given `MandalaSvgResult`.
     - When calling `.toString()` and `.toJSON()`.
     - Then clean diagnostic summaries and serializable objects are produced.
- **Verification**: Execute `bun test src/visualization/plugins/word-polygon/word-polygon.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/visualization/plugins/word-polygon/word-polygon.types.ts`
  - `src/visualization/plugins/word-polygon/word-polygon.ts`
  - `src/visualization/plugins/word-polygon/index.ts`
- **Action Requirements**:
  1. **Types (`word-polygon.types.ts`)**:
     - Define `MandalaVertex`, `MandalaPolygon`, `MandalaPolygonConfig`, `MandalaSvgResult`, and function types.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`word-polygon.ts`)**:
     - Scaffold stubbed `generateAlphabetVertices` and `renderWordMandala` functions.
     - Decorate all functions with exhaustive TSDoc comments explaining circular 22-gon geometry, chord ray tracing, complexity ($O(V + \sum |w_i|)$), and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing polar coordinates and SVG path assembly.
  3. **Barrel Export (`index.ts`)**:
     - Re-export functions and types.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/visualization/plugins/word-polygon/word-polygon.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement mandala generation logic:
     - 22 Hebrew alphabet labels `['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת']`.
     - Polar trigonometry deriving $(x_k, y_k)$ for each vertex.
     - String/number letter indexing wrapping in Ring $\mathbb{Z}/22\mathbb{Z}$.
     - Pure SVG XML string construction with perimeter circles, polygon chords, and vertex text labels.
     - Assemblage of frozen `MandalaSvgResult` with `toString()` and `toJSON()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/visualization/plugins/word-polygon/word-polygon.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/plugins/word-polygon/word-polygon.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
