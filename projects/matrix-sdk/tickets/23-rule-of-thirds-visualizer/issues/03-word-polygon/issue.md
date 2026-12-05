# Issue 03: [Ticket 23] Red-Green Cycle: Vector Glyph Mandala SVG Exporter Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-129)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 23.3)

---

## 1. Problem & Context (Why This Matters)
In ancient Hermetic and Kabbalistic cryptography (such as *Sefer Yetzirah* and *231 Gates*), words are not merely strings of characters; they represent geometric traversal paths across the 22 letters of the Hebrew alphabet arrayed on a circle. Tracing letters sequentially forms polygons whose angles, intersections, and symmetries reveal underlying cryptographic properties.

Without an automated mandala exporter:
- **Paleographic Patterns Remain Invisible**: Symmetries between anagrams, inversions, and Atbash pairs cannot be visually audited.
- **Heavy Client Dependencies**: Generating mandala visualizations usually requires browser DOM canvas contexts.
- **Incompatible Formats**: Researchers lack an easy way to export publication-quality vector SVG diagrams of deciphered words.

The `@geometry/matrix-sdk` requires a pure mathematical `WordPolygonMandala` component that calculates the 22 polar vertices of the Hebrew letter disk and renders words as vector polygons in standalone SVG.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`word-polygon.types.ts`, `word-polygon.test.ts`, `word-polygon.ts`, `index.ts`) is delivered at `src/visualization/plugins/word-polygon/`.

It delivers:
1. **22-Node Regular Polygon Geometry**: `generateAlphabetVertices(radius, center)` computes exact polar coordinates for the Hebrew alphabet disk.
2. **Word Polygon Chord Generation**: `renderWordMandala(words, config)` connects letter nodes into polygons with configurable strokes and fills.
3. **Headless Vector SVG Output**: Generates valid, self-contained SVG XML markup with zero browser or canvas dependencies.
4. **DevEx Inspection Diagnostics**: Rich `.toString()` and `.toJSON()` methods on `MandalaSvgResult`.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `word-polygon.test.ts` asserting 7 BDD scenarios: 22-vertex disk geometry, word-to-polygon chord mapping, multi-word overlays, numerical vector input in Ring $\mathbb{Z}/22\mathbb{Z}$, valid standalone SVG markup, custom configuration styling, and DevEx diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `word-polygon.types.ts` defining `MandalaVertex`, `MandalaPolygon`, `MandalaPolygonConfig`, `MandalaSvgResult`, and function types.
   - Authors compiling function skeletons in `word-polygon.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements polar trigonometry, alphabet normalization in Ring $\mathbb{Z}/22\mathbb{Z}$, pure SVG XML string generation, and defensive freezing in `word-polygon.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `generateAlphabetVertices` yields 22 vertices with Alef at polar angle $-\pi/2$.
- [ ] Words map letters to vertices in Ring $\mathbb{Z}/22\mathbb{Z}$ and construct valid polygon chord paths.
- [ ] Multi-word inputs render multiple distinct polygon paths in the output SVG.
- [ ] Pure headless SVG generation with zero browser DOM, canvas, or window dependencies.
- [ ] Custom styling options (radius, colors, stroke width, label visibility) are honored.
- [ ] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/plugins/word-polygon/word-polygon.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-word-polygon`
*Path: `issues/03-word-polygon/tb-01-word-polygon/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
