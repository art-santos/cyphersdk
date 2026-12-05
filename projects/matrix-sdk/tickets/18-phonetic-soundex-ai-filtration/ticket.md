# Ticket 18: Hebrew Phonetic Soundex & Local AI Linguistic Filtration

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 18 — Hebrew Phonetic Soundex & Local AI Linguistic Filtration (`phoneticSoundex`, `HebrewDictionary`, `AIEvaluator`, `filterValidWords`)

## What to build
Scaffold and deliver the linguistic validation and phonetic classification subsystems for `@geometry/matrix-sdk`:
1. `phoneticSoundex`: Implements a specialized Hebrew phonetic soundex clustering consonants by biological articulation organ (gutturals, labials, palatals, linguals, dentals) to account for scribal phonetic drift and homophonic encryption.
2. `HebrewDictionary`: Context.Tag and Effect service layer providing $O(1)$ lexical lookups (`exactMatch` and `phoneticMatch`) backed by preloaded Tanakh and Biblical Hebrew Shoreshim root tables.
3. `AIEvaluator`: Context.Tag and Effect service layer (`filterMeaningful`) providing simulated or offline local linguistic evaluations via `Effect.tryPromise`.
4. `filterValidWords`: A composable multi-tier pipeline combining dictionary exact match, phonetic soundex match, and AI evaluation to clean generated word streams.
5. `WordGroup.filterValid`: Integration of the linguistic pipeline into the core domain `WordGroup` class returning cleaned word groups.

## Blocked by
- Ticket 17: Combinatorics & Lazy Stream Generation (`projects/matrix-sdk/tickets/17-combinatorics-lazy-streams`)

## Status
ready-for-agent

## Reviewing Skill
`effect-best-practices` / `clean-architecture`

## Target File Paths (To Create / Modify)
- `src/linguistics/phonetic-soundex/phonetic-soundex.types.ts`
- `src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`
- `src/linguistics/phonetic-soundex/phonetic-soundex.ts`
- `src/linguistics/phonetic-soundex/index.ts`
- `src/linguistics/lexical-dictionary/lexical-dictionary.types.ts`
- `src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`
- `src/linguistics/lexical-dictionary/lexical-dictionary.ts`
- `src/linguistics/lexical-dictionary/index.ts`
- `src/linguistics/ai-evaluator/ai-evaluator.types.ts`
- `src/linguistics/ai-evaluator/ai-evaluator.test.ts`
- `src/linguistics/ai-evaluator/ai-evaluator.ts`
- `src/linguistics/ai-evaluator/index.ts`
- `src/linguistics/filter-valid-words/filter-valid-words.types.ts`
- `src/linguistics/filter-valid-words/filter-valid-words.test.ts`
- `src/linguistics/filter-valid-words/filter-valid-words.ts`
- `src/linguistics/filter-valid-words/index.ts`
- `src/core/word-group/filter-valid/filter-valid.types.ts`
- `src/core/word-group/filter-valid/filter-valid.test.ts`
- `src/core/word-group/filter-valid/filter-valid.ts`
- `src/core/word-group/filter-valid/index.ts`
- `src/linguistics/index.ts`

## Acceptance Criteria
- [ ] `phoneticSoundex` maps Hebrew consonants into phonetic codes based on the 5 anatomical speech organs (Gutturals, Palatals, Linguals, Dentals, Labials) matching Sefer Yetzirah classifications.
- [ ] `HebrewDictionary` Effect service resolves exact and phonetic queries in $O(1)$ time with offline-first data structures.
- [ ] `AIEvaluator` Context.Tag supports deterministic offline linguistic scoring and mockable test layers.
- [ ] `filterValidWords` orchestrates the multi-tier cascade (Tier 1: Exact $\to$ Tier 2: Phonetic $\to$ Tier 3: Semantic Evaluation).
- [ ] `WordGroup.filterValid` filters rows/words within `WordGroup` instances cleanly without side effects.
- [ ] 100% test coverage with zero `: any` and zero `@ts-ignore`.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Hebrew Phonetic Soundex Quad](./issues/01-phonetic-soundex/issue.md)
  - [TB-101: Phonetic Soundex Quad](./issues/01-phonetic-soundex/tb-01-phonetic-soundex/plan.md)
- [Issue 02: Lexical Dictionary Context.Tag Quad](./issues/02-lexical-dictionary/issue.md)
  - [TB-102: Lexical Dictionary Quad](./issues/02-lexical-dictionary/tb-01-lexical-dictionary/plan.md)
- [Issue 03: AI Evaluator Context.Tag Quad](./issues/03-ai-evaluator/issue.md)
  - [TB-103: AI Evaluator Quad](./issues/03-ai-evaluator/tb-01-ai-evaluator/plan.md)
- [Issue 04: Multi-Tier Valid Words Filtration Pipeline Quad](./issues/04-filter-valid-words/issue.md)
  - [TB-104: Filter Valid Words Quad](./issues/04-filter-valid-words/tb-01-filter-valid-words/plan.md)
- [Issue 05: WordGroup.filterValid Effect Pipeline Integration](./issues/05-wordgroup-filter-valid/issue.md)
  - [TB-105: WordGroup Filter Valid Quad](./issues/05-wordgroup-filter-valid/tb-01-wordgroup-filter-valid/plan.md)
