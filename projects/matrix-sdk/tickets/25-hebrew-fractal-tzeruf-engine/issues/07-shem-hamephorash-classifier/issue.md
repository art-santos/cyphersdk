# Issue 07: [Ticket 25] Red-Green Cycle: Shem HaMephorash 72-Triad Catalog & Nodal Classifier Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-144)

## 1. Problem & Context (Why This Matters)
The 72 Names of God (*Shem HaMephorash*) from Exodus 14:19–21 represent the foundational 3-letter triad matrix in Kabbalistic cryptanalysis.
Without an isolated Shem HaMephorash catalog and classifier:
- Fractal ray-tracing and permutation engines cannot distinguish between generic Hebrew words and the 72 archetypal Divine Names.
- The $4 \times 18$ division matching the Tetragrammaton ($\text{יהוה}$) and Rule-of-Thirds power points cannot be mapped.

This issue delivers `shemHaMephorashClassifier` under `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `classifyShemTriad` and `getShemHaMephorashCatalog` in `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`:
1. Complete immutable catalog of all 72 Divine Names with indices $1..72$.
2. Matches any given 3-letter vector or string against direct triads and their 6 permutations.
3. Maps each name to its Tetragrammaton quadrant ($1..18 \to \text{Yod}, 19..36 \to \text{He}_1, 37..54 \to \text{Vav}, 55..72 \to \text{He}_2$).
4. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `shem-hamephorash-classifier.test.ts` asserting exact 72 entries, match Name 1 (`והו`), Name 72 (`מום`), Tetragrammaton quadrant mapping, permutation matching, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `shem-hamephorash-classifier.types.ts` defining `ShemNameEntry`, `ShemClassificationResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements the complete 72 Names table and matching algorithms.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Catalog contains strictly 72 unique 3-letter entries.
- [ ] Quadrant grouping strictly assigns 18 names per letter of $\text{יהוה}$.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
