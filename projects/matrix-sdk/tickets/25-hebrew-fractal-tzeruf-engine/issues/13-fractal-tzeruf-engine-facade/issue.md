# Issue 13: [Ticket 25] Red-Green Cycle: Hebrew Fractal Tzeruf Engine Facade Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-150)

## 1. Problem & Context (Why This Matters)
With 12 isolated fractal and Tzeruf methods implemented independently, developers need a unified, fluent facade class (`FractalTzerufEngine`) that allows them to freely orchestrate, chain, toggle, and manipulate:
- Fractal matrix generation (single word or dual-word cross tensor).
- Recursive Miluy depth ($k=1, 2, 3$).
- Avatar selection (AV, SAG, MAH, BAN).
- Boustrophedon weave activation.
- Ray extraction and Tzeruf permutation.
- Lexicon validation and Notarikon acrostic checks.
- Export to Rule-of-Thirds visualizer SVG.

This issue delivers `fractalTzerufEngineFacade` under `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/` and the master barrel at `geometry/src/ciphers/fractal-tzeruf/index.ts`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `FractalTzerufEngine` in `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/`:
1. High-level builder pattern (`FractalTzerufEngine.builder()`) with fluent chaining.
2. Direct execution method: `.discoverPhrases()` returning structured reports.
3. Clean public re-exports of all 13 underlying standalone methods so developers can bypass the facade whenever desired.
4. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `fractal-tzeruf-engine-facade.test.ts` asserting builder configuration, end-to-end phrase discovery, avatar switching, Boustrophedon toggle, Notarikon extraction, standalone method re-exports, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `fractal-tzeruf-engine-facade.types.ts` defining `FractalTzerufEngineInterface`, `EngineOptions`.
   - Authors class skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Wires the 12 underlying components into the orchestrator.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] End-to-end pipeline successfully expands seeds, generates matrix, extracts rays, permutes triads, and queries lexicon.
- [ ] All 12 standalone methods are re-exported and directly importable from `geometry/src/ciphers/fractal-tzeruf/index.ts`.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
