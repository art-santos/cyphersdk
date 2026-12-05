# Issue 06: [Ticket 23] Red-Green Cycle: High Level Cipher Show API Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-132)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 23.6)

---

## 1. Problem & Context (Why This Matters)
Developers analyzing cryptographic matrices need to inspect their geometric structures quickly with a single, intuitive method call (e.g. `cipher.show()` or `showMatrix(matrix)`).

Without a unified orchestration API:
- **High Cognitive Load**: Developers must manually locate the visualizer registry, find the appropriate plugin, execute the renderer, write temporary HTML files, and invoke process launchers.
- **Inconsistent Defaults**: Different parts of the codebase might default to different window configurations or fail to clean up temporary files.
- **Missing File Export Ergonomics**: Developers lacking GUI display environments (e.g. headless servers) lack a clean one-line method to export standalone HTML visualization reports.

The `@geometry/matrix-sdk` requires a pure high-level `CipherShow` component providing `showMatrix` and `exportMatrixHtml` that seamlessly coordinate plugins, file generation, and desktop window display.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`cipher-show.types.ts`, `cipher-show.test.ts`, `cipher-show.ts`, `index.ts`) is delivered at `src/visualization/cipher-show/`.

It delivers:
1. **One-Line Visualization**: `showMatrix(matrix, options)` automatically detects the right plugin, renders HTML, and opens a standalone desktop window.
2. **Offline HTML File Export**: `exportMatrixHtml(matrix, options)` writes verified offline visualization reports to disk.
3. **Pluggable Registry Integration**: Queries `VisualizerRegistry` or accepts custom registry injection.
4. **DevEx Inspection Diagnostics**: Rich `.toString()` and `.toJSON()` methods on `ShowMatrixResult`.
5. **Rigorous Documentation**: Comprehensive TSDoc on every function satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `cipher-show.test.ts` asserting 7 BDD scenarios: auto-detection rendering, explicit visualizer selection, desktop window launching with process handles, disk HTML export, custom registry injection, unknown visualizer error handling, and DevEx diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `cipher-show.types.ts` defining `ShowMatrixOptions`, `ExportHtmlOptions`, `ShowMatrixResult`, and function types.
   - Authors compiling function skeletons in `cipher-show.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements registry lookups, HTML rendering, window spawning delegation, file exports, and defensive freezing in `cipher-show.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `showMatrix` automatically selects visualizer plugin if none is specified.
- [x] Explicitly specified visualizer name or alias routes to the appropriate plugin.
- [x] `launchWindow: true` opens a standalone desktop window and returns `windowHandle`.
- [x] `exportMatrixHtml` writes standalone HTML to the specified `outputPath`.
- [x] Unknown visualizer requests throw typed `VisualizerNotFoundError`.
- [x] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/cipher-show/cipher-show.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-cipher-show`
*Path: `issues/06-cipher-show/tb-01-cipher-show/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
