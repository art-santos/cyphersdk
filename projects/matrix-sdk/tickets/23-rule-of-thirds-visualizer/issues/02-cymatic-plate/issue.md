# Issue 02: [Ticket 23] Red-Green Cycle: Headless Cymatic Chladni Resonance Plate Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-128)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 23.2)

---

## 1. Problem & Context (Why This Matters)
In physical acoustic experimentation, Ernst Chladni demonstrated that vibrating rigid plates produce distinct geometric nodal patterns as fine sand grains collect along stationary lines where amplitude is zero. Cryptographic matrices share deep harmonic parallels with 2D vibrating plates—their eigenvalues, row sums, and grand totals map directly to resonant wave modes.

Without an automated cymatic plate visualizer:
- **Missing Acoustic Intuition**: Researchers cannot perceive harmonic symmetries or dissonance across cipher matrices visually.
- **Heavy Client Dependencies**: Generating contour charts typically requires active browser windows, web servers, or external plotting software.
- **Lack of Headless Data Pipelines**: Batch analysis pipelines cannot extract raw contour height fields programmatically.

The `@geometry/matrix-sdk` requires a pure mathematical `CymaticChladniPlate` component that evaluates the 2D Chladni wave equation headlessly and produces Plotly-compatible JSON datasets and standalone offline HTML.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`cymatic-plate.types.ts`, `cymatic-plate.test.ts`, `cymatic-plate.ts`, `index.ts`) is delivered at `src/visualization/plugins/cymatic-plate/`.

It delivers:
1. **Deterministic Harmonic Parameter Derivation**: `deriveChladniParameters(matrix)` maps row/column sums and grand totals to wave modes $m, n$ and amplitudes $a, b$.
2. **Headless Wave Grid Computation**: Computes 2D contour values $w(x, y) = a \sin(n \pi x) \sin(m \pi y) + b \sin(m \pi x) \sin(n \pi y)$ with configurable grid resolution.
3. **Plotly Contour Integration**: Generates typed `PlotlyContourData` ready for offline rendering.
4. **Standalone HTML Generation**: Produces complete HTML documents with zero external network CDN dependencies.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `cymatic-plate.test.ts` asserting 7 BDD scenarios: parameter derivation, grid resolution matching, nodal curve presence, standalone HTML generation with zero external URLs, custom styling, defensive immutability, and DevEx diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `cymatic-plate.types.ts` defining `ChladniParameters`, `CymaticPlateConfig`, `PlotlyContourData`, `CymaticRenderResult`, and function signatures.
   - Authors compiling function skeletons in `cymatic-plate.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements matrix parameter mapping, 2D wave grid computation, Plotly data structuring, and HTML templating in `cymatic-plate.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `deriveChladniParameters` derives $m, n \in [1, 7]$ and $a, b \in [-1, 1]$ deterministically from matrix row/col sums and grand totals.
- [ ] `renderCymaticPlate` generates 2D contour grid matching specified resolution.
- [ ] Identifies stationary nodal lines where $w(x, y) \approx 0$.
- [ ] Generated HTML contains zero external CDN script tags (100% offline).
- [ ] Pure functional computation with zero browser DOM dependencies.
- [ ] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-cymatic-plate`
*Path: `issues/02-cymatic-plate/tb-01-cymatic-plate/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
