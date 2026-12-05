# Issue 11: [Ticket 25] Red-Green Cycle: Geodesic Word Sequence Chainer & Lexicon Sieve Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-148)

## 1. Problem & Context (Why This Matters)
Our primary objective with the fractal is to discover **continuous sequences of words** across the matrix.
Isolated letter rays are meaningless without:
- Evaluating all $3! = 6$ permutations for every 3-letter slot along the ray.
- Querying each candidate permutation against the historical Hebrew lexicon database (`geometry/data/lexicon.db`).
- Chaining consecutive valid words (e.g. Slot 0 and Slot 1, or Slots 0, 1, 2) into complete, syntactically coherent phrases.

This issue delivers `geodesicWordSequenceChainer` under `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `chainWordSequences` in `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`:
1. Ingests extracted geodesic rays and permutes all three 3-letter slots.
2. Queries the local SQLite database (`geometry/data/lexicon.db` via `Lexicon.lookupWord`).
3. Chains consecutive slot matches into multi-word phrases (2-word or 3-word chains).
4. Attaches Strong's numbers, English definitions, and composite gematria sums.
5. Flags keystone phrases that pierce the Rule-of-Thirds power points.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `geodesic-word-sequence-chainer.test.ts` asserting 3-slot ray processing, lexicon verification, multi-word chaining, partial chain detection, complete 3-word phrase assembly, power point tagging, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `geodesic-word-sequence-chainer.types.ts` defining `ChainedPhrase`, `GeodesicChainerResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements lexicon query and phrase chaining algorithms.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [x] Every candidate slot permutation is queried against `lexicon.db`.
- [x] Consecutive matches are assembled into multi-word phrase objects.
- [x] All returned phrase structures are deep-frozen via `Object.freeze()`.
- [x] 100% test pass via `bun test` and zero TypeScript errors.
