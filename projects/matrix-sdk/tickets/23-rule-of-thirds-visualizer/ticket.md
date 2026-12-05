# Ticket 23: Rule-of-Thirds Fractal Pixel Viewer & Standalone Desktop Window Launcher

## Parent
- Epic: `@geometry/matrix-sdk` Cryptographic Matrix SDK
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 23)
- Tracker Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 23: Tasks 23.1–23.6)

## What to build
A headless visualization suite, plugin registry, and standalone desktop visualizer for `@geometry/matrix-sdk`. Cryptographic matrix analysis relies heavily on detecting geometric alignments, nodal intersections, and resonant harmonics across numerical grids.

This system provides:
1. **Rule of Thirds Fractal Pixel Viewer Quad**: Renders $3^k \times 3^k$ matrix grids with highlighted Rule-of-Thirds partition lines (at $N/3$ and $2N/3$) and intersection power points.
2. **Headless Cymatic Chladni Resonance Plate Quad**: Computes 2D Chladni sand resonance wave distributions from matrix eigenvalues using Plotly.js.
3. **Vector Glyph Mandala SVG Exporter Quad**: Generates pure vector SVG disk mandalas and polygon ray traversals via Two.js without DOM or browser dependencies.
4. **Visualizer Plugin Registry Quad**: A pluggable registry managing visualizer plugins with auto-detection based on matrix dimensions and geometry.
5. **Standalone Desktop Window Launcher Quad**: Launches a local, frameless desktop window (`--app=file://...`) rendering standalone visualizations with 100% offline inlined scripts.
6. **High-Level Cipher Show API Quad**: Unified `show()` and `exportHtml()` API on cipher matrices.

## Blocked by
- Ticket 22: Executable Deciphering Recipes

## Status
ready-for-agent

## Reviewing Skill
- `clean-architecture`
- `bdd-specification`
- `effect-best-practices`

## Target File Paths (To Create / Modify)
- `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.types.ts`
- `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.test.ts`
- `src/visualization/plugins/rule-of-thirds-fractal/rule-of-thirds-fractal.ts`
- `src/visualization/plugins/rule-of-thirds-fractal/index.ts`
- `src/visualization/plugins/cymatic-plate/cymatic-plate.types.ts`
- `src/visualization/plugins/cymatic-plate/cymatic-plate.test.ts`
- `src/visualization/plugins/cymatic-plate/cymatic-plate.ts`
- `src/visualization/plugins/cymatic-plate/index.ts`
- `src/visualization/plugins/word-polygon/word-polygon.types.ts`
- `src/visualization/plugins/word-polygon/word-polygon.test.ts`
- `src/visualization/plugins/word-polygon/word-polygon.ts`
- `src/visualization/plugins/word-polygon/index.ts`
- `src/visualization/visualizer-registry/visualizer-registry.types.ts`
- `src/visualization/visualizer-registry/visualizer-registry.test.ts`
- `src/visualization/visualizer-registry/visualizer-registry.ts`
- `src/visualization/visualizer-registry/index.ts`
- `src/visualization/open-standalone-window/open-standalone-window.types.ts`
- `src/visualization/open-standalone-window/open-standalone-window.test.ts`
- `src/visualization/open-standalone-window/open-standalone-window.ts`
- `src/visualization/open-standalone-window/index.ts`
- `src/visualization/cipher-show/cipher-show.types.ts`
- `src/visualization/cipher-show/cipher-show.test.ts`
- `src/visualization/cipher-show/cipher-show.ts`
- `src/visualization/cipher-show/index.ts`

## Acceptance Criteria
- [ ] Fractal viewer correctly identifies power points at coordinates $(\lfloor N/3 \rfloor, \lfloor N/3 \rfloor)$, $(\lfloor 2N/3 \rfloor, \lfloor N/3 \rfloor)$, etc.
- [ ] Cymatic plate computes headless Chladni figures based on matrix nodal lines and returns Plotly-compatible JSON/HTML.
- [ ] Word polygon mandala renders valid standalone SVG XML strings with zero DOM requirement.
- [ ] Registry registers plugins, matches matrix shapes, and supports custom renderers.
- [ ] Window launcher outputs valid standalone HTML containing inlined scripts with zero external network requests.
- [ ] High-level `cipher.show()` orchestrates rendering and opens the desktop viewer cleanly.
- [ ] Quality gates pass with 0 errors: `bun x tsc --noEmit` and `bun test src/visualization/`.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Rule of Thirds Fractal Visualizer Quad](./issues/01-rule-of-thirds-fractal/issue.md)
  - [TB-127: Rule of Thirds Fractal Visualizer Quad](./issues/01-rule-of-thirds-fractal/tb-01-rule-of-thirds-fractal/plan.md)
- [Issue 02: Headless Cymatic Chladni Resonance Plate Quad](./issues/02-cymatic-plate/issue.md)
  - [TB-128: Headless Cymatic Chladni Resonance Plate Quad](./issues/02-cymatic-plate/tb-01-cymatic-plate/plan.md)
- [Issue 03: Vector Glyph Mandala SVG Exporter Quad](./issues/03-word-polygon/issue.md)
  - [TB-129: Vector Glyph Mandala SVG Exporter Quad](./issues/03-word-polygon/tb-01-word-polygon/plan.md)
- [Issue 04: Visualizer Plugin Registry Quad](./issues/04-visualizer-registry/issue.md)
  - [TB-130: Visualizer Plugin Registry Quad](./issues/04-visualizer-registry/tb-01-visualizer-registry/plan.md)
- [Issue 05: Standalone Desktop Window Launcher Quad](./issues/05-open-standalone-window/issue.md)
  - [TB-131: Standalone Desktop Window Launcher Quad](./issues/05-open-standalone-window/tb-01-open-standalone-window/plan.md)
- [Issue 06: High Level Cipher Show API Quad](./issues/06-cipher-show/issue.md)
  - [TB-132: High Level Cipher Show API Quad](./issues/06-cipher-show/tb-01-cipher-show/plan.md)
