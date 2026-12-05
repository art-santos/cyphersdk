# Issue 08: [Ticket 25] Red-Green Cycle: Chiral Boustrophedon Weave Operator Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-145)

## 1. Problem & Context (Why This Matters)
Reading matrix rows in a single left-to-right (or right-to-left) direction introduces a linear spatial bias that obscures vertical triad alignments.
In ancient Semitic epigraphy and the formation of the 72 Names, the middle tier was written **Boustrophedon** ("as the ox plows" — backward), inducing a chiral symmetry loop that neutralizes directional distortion.
Without an isolated Boustrophedon weave operator, fractal matrix engines cannot alternate row directions systematically.

This issue delivers `chiralBoustrophedonWeave` under `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `weaveBoustrophedon` in `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`:
1. Reverses alternating rows (Row 0 $\rightarrow$, Row 1 $\leftarrow$, Row 2 $\rightarrow$, etc.).
2. Supports both macro-row weaving and 2D block quadrant weaving.
3. Involution property: Applying twice restores the original matrix ($W(W(M)) \equiv M$).
4. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `chiral-boustrophedon-weave.test.ts` asserting row 0 unchanged, row 1 reversed, row 2 unchanged, double weave involution, empty/single row edge cases, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `chiral-boustrophedon-weave.types.ts` defining `BoustrophedonWeaveOptions`, `BoustrophedonWeaveResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements reversing of odd-indexed rows and drives tests to 100% GREEN.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Odd-indexed rows are strictly reversed; even-indexed rows remain in original order.
- [ ] Involution verified: $W(W(M)) === M$.
- [ ] All returned matrices are deep-frozen via `Object.freeze()`.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
