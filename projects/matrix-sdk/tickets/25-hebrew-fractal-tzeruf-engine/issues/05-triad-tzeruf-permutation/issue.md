# Issue 05: [Ticket 25] Red-Green Cycle: Triad Tzeruf Permutation Engine Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-142)

## 1. Problem & Context (Why This Matters)
In the combinatoric science of *Sefer Tzeruf* (Abulafia), every 3-letter triad possesses $3! = 6$ possible permutations. Evaluating triads as static ordered tokens misses 5 out of 6 permutations that could form genuine ancient Hebrew roots.
Without an isolated triad Tzeruf permutation engine:
- Permutations are computed ad-hoc without multiset duplicate pruning (e.g. `מים` yielding redundant branches).
- Letter vector ordinals are not bijectively mapped to Hebrew surface text.
- Downstream lexicon sieves cannot receive uniform, frozen permutation candidate records.

This issue delivers `triadTzerufPermutation` under `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `permuteTriad` in `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`:
1. Generates all unique permutations of a 3-letter sequence.
2. Distinct letters yield exactly $3! = 6$ unique permutations.
3. Multiset repeated letters (e.g. `מים` or `ואו`) prune duplicates, yielding $3!/2! = 3$ permutations.
4. Returns both numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ and Hebrew string words with gematria values.
5. Deep immutability and complete Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `triad-tzeruf-permutation.test.ts` asserting 6 permutations for distinct letters (`אלף`), 3 permutations for repeated letters (`מים`), 1 permutation for identical letters (`אאא`), vector and text accuracy, gematria preservation, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `triad-tzeruf-permutation.types.ts` defining `TriadPermutationRecord`, `PermuteTriadResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements pruned backtracking permutation algorithm and drives tests to 100% GREEN.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] 3 distinct letters return exactly 6 unique permutation records.
- [ ] Triads with 2 identical letters return exactly 3 unique permutation records.
- [ ] Every permutation record contains both `vector` and `text`.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
