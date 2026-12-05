# Issue 04: [Ticket 23] Red-Green Cycle: Visualizer Plugin Registry Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-130)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 23.4)

---

## 1. Problem & Context (Why This Matters)
Cryptographic matrix artifacts present diverse geometries: some are power-of-three square grids, some are rectangular transpositions, and some are one-dimensional character sequences. Hardcoding specific visualizer calls inside domain classes creates tight coupling, violates the Open-Closed Principle, and prevents external developers from contributing specialized renderers.

Without a central visualizer registry:
- **Tight Architectural Coupling**: Domain entities must know about every visualization plugin directly.
- **No Automated Detection**: Users must manually specify the exact visualizer plugin name even when the input matrix dimension uniquely implies the appropriate tool.
- **No Extensibility**: Third-party visualization plugins (e.g. 3D WebGL, ASCII art) cannot be plugged in at runtime.

The `@geometry/matrix-sdk` requires an extensible `VisualizerRegistry` that manages plugin lifecycles, alias routing, and automated dimension heuristics.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`visualizer-registry.types.ts`, `visualizer-registry.test.ts`, `visualizer-registry.ts`, `index.ts`) is delivered at `src/visualization/visualizer-registry/`.

It delivers:
1. **Extensible Plugin Registry**: `VisualizerRegistry` managing `IVisualizerPlugin` instances with primary names and aliases.
2. **Dimension Heuristic Auto-Detection**: `autoDetect(input)` automatically picks `"fractal"` for $3^k \times 3^k$, `"cymatic"` for square matrices, and `"mandala"` for 1D word arrays.
3. **Pre-Configured Defaults**: Exports `defaultVisualizerRegistry` with all core plugins ready out of the box.
4. **Descriptive Error Handling**: `VisualizerNotFoundError` providing actionable error diagnostics.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `visualizer-registry.test.ts` asserting 8 BDD scenarios: default plugins presence, lookup by primary name, lookup by alias, unregistered plugin errors, auto-detection for $3^k$ matrices, auto-detection for general square matrices, auto-detection for word arrays, and custom plugin registration/unregistration.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `visualizer-registry.types.ts` defining `IVisualizerPlugin`, `VisualizerOutput`, `VisualizerPluginDescriptor`, `VisualizerRegistryInterface`, and `VisualizerNotFoundError` using `Schema.TaggedError`.
   - Authors compiling class skeleton in `visualizer-registry.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements registry storage, alias resolution, auto-detection heuristics, and default plugin wiring in `visualizer-registry.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `VisualizerRegistry` allows registering plugins with primary names and optional aliases.
- [ ] `get(nameOrAlias)` resolves both primary names and aliases accurately.
- [ ] Querying an unknown visualizer throws typed `VisualizerNotFoundError`.
- [ ] `autoDetect` resolves $3^k \times 3^k$ matrices to `"fractal"`.
- [ ] `autoDetect` resolves general $N \times N$ matrices to `"cymatic"`.
- [ ] `autoDetect` resolves 1D word arrays to `"mandala"`.
- [ ] `defaultVisualizerRegistry` comes pre-loaded with core visualizers.
- [ ] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/visualizer-registry/visualizer-registry.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-visualizer-registry`
*Path: `issues/04-visualizer-registry/tb-01-visualizer-registry/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
