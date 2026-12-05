# Issue 01: [Ticket 23] Red-Green Cycle: Rule of Thirds Fractal Visualizer Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-127)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 23.1)

---

## 1. Problem & Context (Why This Matters)
Cryptanalysts investigating historical matrix ciphers and magic squares frequently work with $3^k \times 3^k$ matrices ($3 \times 3$, $9 \times 9$, $27 \times 27$). In classical sacred geometry and artistic composition, the **Rule of Thirds** grid partitions visual spaces into nine equal rectangles, with the four intersection nodes ("Power Points") serving as prime focal anchors.

Without a dedicated visualization component:
- **Obscured Geometric Alignments**: Key glyphs and checksum sums positioned at focal intersections cannot be visually correlated.
- **Heavy Browser Dependencies**: Rendering requires spinning up full browser engines or DOM polyfills rather than generating lightweight vector SVG.
- **Missing Headless Integration**: Automated test suites and terminal CLI tools cannot generate static visual proofs of matrix topology.

The `@geometry/matrix-sdk` requires a pure, headless `RuleOfThirdsFractalViewer` component that computes the four Power Point coordinates and renders standard SVG markup directly.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`rule-of-thirds-fractal.types.ts`, `rule-of-thirds-fractal.test.ts`, `rule-of-thirds-fractal.ts`, `index.ts`) is delivered at `src/visualization/plugins/rule-of-thirds-fractal/`.

It delivers:
1. **Power Point Node Computation**: `calculatePowerPoints(matrix)` finds coordinates at $(\lfloor N/3 \rfloor, \lfloor N/3 \rfloor)$, $(\lfloor N/3 \rfloor, \lfloor 2N/3 \rfloor)$, $(\lfloor 2N/3 \rfloor, \lfloor N/3 \rfloor)$, $(\lfloor 2N/3 \rfloor, \lfloor 2N/3 \rfloor)$.
2. **Headless Vector SVG Generation**: `renderFractalViewer(matrix, config)` generates clean, valid SVG markup without DOM dependencies.
3. **Focal Node Highlighting**: Renders distinct partition lines and visual highlights over Power Point cells.
4. **DevEx Inspection Diagnostics**: Rich `.toString()` and `.toJSON()` methods on `FractalRenderResult`.
5. **Rigorous Documentation**: Comprehensive TSDoc on every function adhering to the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `rule-of-thirds-fractal.test.ts` asserting 7 BDD scenarios: power point calculation for $3 \times 3$, power point calculation for $9 \times 9$, valid headless SVG generation, partition line styling, focal highlighting, custom styling, and DevEx diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `rule-of-thirds-fractal.types.ts` defining `PowerPointCoordinate`, `FractalViewerConfig`, `FractalRenderResult`, and function types.
   - Authors compiling function skeletons in `rule-of-thirds-fractal.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements power point index derivation, pure SVG XML string generation, and defensive freezing in `rule-of-thirds-fractal.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `calculatePowerPoints` returns 4 coordinates corresponding to the $N/3$ and $2N/3$ intersections.
- [x] `renderFractalViewer` outputs valid standalone SVG markup starting with `<svg` and ending with `</svg>`.
- [x] Zero browser DOM or canvas dependencies required.
- [x] Cells at power point coordinates feature highlighted styling.
- [x] Dividing lines demarcate the thirds of the matrix visually.
- [x] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-rule-of-thirds-fractal`
*Path: `issues/01-rule-of-thirds-fractal/tb-01-rule-of-thirds-fractal/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
