# Issue 10: [Ticket 25] Red-Green Cycle: Notarikon Acrostic Keystone Slicer Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-147)

## 1. Problem & Context (Why This Matters)
In ancient biblical cryptanalysis, multi-word sequences were authenticated by their boundary acrostics (*Notarikon*). The initial letters (*Rashei Tevot*) and terminal letters (*Sofei Tevot*) of a phrase frequently collapse into a concealed "Keystone Word" (e.g. Genesis 1:1 *Bereshit Bara Elohim* $\to$ terminal letters $\text{ת, ב, ם} \to$ `אמת` *Emet*).
Without an isolated Notarikon slicer:
- Multi-word phrases discovered across fractal rays cannot be tested for boundary acrostic seals.
- Decoded candidate phrases lack authenticating keystone verification.

This issue delivers `notarikonKeystoneSlicer` under `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `extractNotarikon` in `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`:
1. Slices a sequence of words into:
   - *Rashei Tevot* (first letters of each word)
   - *Sofei Tevot* (last letters of each word)
   - *Tocho* (medial/center letters)
2. Computes the composite gematria sum and tests if acrostic strings form verified lexicon words.
3. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `notarikon-keystone-slicer.test.ts` asserting extraction of *Rashei Tevot*, *Sofei Tevot*, *Tocho*, Genesis 1:1 test (`ת, א, ם` $\to$ `אמת`), empty phrase errors, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `notarikon-keystone-slicer.types.ts` defining `NotarikonMode`, `NotarikonResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements boundary extraction algorithms.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Correctly extracts initial, medial, and terminal letters for any sequence of 2 or more words.
- [ ] All returned acrostic records are deeply frozen.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
