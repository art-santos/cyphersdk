# Ticket 19: Negative Selection Engine (Elimination Sieve & Trash Dump)

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 19 — Negative Selection Engine (`EliminationSieve`, `KeystoneJunction`, `CircuitInversion`, `WorkingPatternTemplate`)

## What to build
Build the Negative Selection & Elimination Sieve subsystem for `@geometry/matrix-sdk`:
1. `EliminationSieve`: Stateful elimination sieve managing candidate lemma cards, processing user or algorithmic trash dumps (`dumpTrash(trashItems)`), and maintaining surviving candidate collections (`getSurvivingCards()`).
2. `KeystoneJunctionDetector`: Identifies critical nodal intersection hubs where $D(r, c) \ge 3$ surviving geometric word paths intersect at the same coordinate cell.
3. `CircuitInversionMatcher`: Detects 180° anti-parallel ray and diagonal inversion pairs sharing matching gematria sums across the cipher matrix.
4. `PatternTemplateMatcher`: Exports the surviving geometric circuit layout as an immutable `WorkingPatternTemplate` and applies it as a reusable mask against new cipher matrices to evaluate structural congruence.

## Blocked by
- Ticket 18: Hebrew Phonetic Soundex & Local AI Linguistic Filtration (`projects/matrix-sdk/tickets/18-phonetic-soundex-ai-filtration`)

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `bdd-specification`

## Target File Paths (To Create / Modify)
- `src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts`
- `src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`
- `src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.ts`
- `src/pattern-engine/negative-sieve/elimination-sieve/index.ts`
- `src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.types.ts`
- `src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`
- `src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.ts`
- `src/pattern-engine/negative-sieve/keystone-junction-detector/index.ts`
- `src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.types.ts`
- `src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`
- `src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.ts`
- `src/pattern-engine/negative-sieve/circuit-inversion-matcher/index.ts`
- `src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.types.ts`
- `src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`
- `src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.ts`
- `src/pattern-engine/negative-sieve/pattern-template-matcher/index.ts`
- `src/pattern-engine/negative-sieve/index.ts`

## Acceptance Criteria
- [ ] `EliminationSieve` accurately tracks candidate cards, moves eliminated items into trash storage, and queries surviving cards in $O(1)$ lookup time.
- [ ] `KeystoneJunctionDetector` detects all matrix cells where nodal intersection degree $D(r, c) \ge 3$, ranking keystone hubs by degree.
- [x] `CircuitInversionMatcher` identifies pairs of paths related by 180° rotational central inversion whose numerical sums are congruent or identical.
- [x] `PatternTemplateMatcher` exports surviving circuit topologies into JSON-serializable `WorkingPatternTemplate` specs and tests candidate matrices against the template.
- [x] 100% test pass via `bun test` with zero compiler warnings (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).

## Generated Issues (Red-Green Cycles)
- [Issue 01: Candidate Elimination Sieve Quad](./issues/01-elimination-sieve/issue.md)
  - [TB-106: Candidate Elimination Sieve Quad](./issues/01-elimination-sieve/tb-01-elimination-sieve/plan.md)
- [Issue 02: Keystone Junction Intersection Detector Quad](./issues/02-keystone-junction-detector/issue.md)
  - [TB-107: Keystone Junction Detector Quad](./issues/02-keystone-junction-detector/tb-01-keystone-junction-detector/plan.md)
- [Issue 03: Circuit Inversion Pair Matcher Quad](./issues/03-circuit-inversion-matcher/issue.md)
  - [TB-108: Circuit Inversion Matcher Quad](./issues/03-circuit-inversion-matcher/tb-01-circuit-inversion-matcher/plan.md)
- [Issue 04: Working Pattern Template Matcher Quad](./issues/04-pattern-template-matcher/issue.md)
  - [TB-109: Pattern Template Matcher Quad](./issues/04-pattern-template-matcher/tb-01-pattern-template-matcher/plan.md)
