# Issue 16: [Ticket 25] Red-Green Cycle: Vocalized Branch Permutation & Coherence Resolver Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-153)

## 1. Problem & Context (Why This Matters)
Once a winning branch or trajectory is discovered by `generateFractalUntil` or `chainWordSequences`, the resulting words exist as unpointed consonantal skeletons (e.g. `["ברא", "שית"]`).
In Hebrew morphology and Kabbalistic cryptanalysis (Abulafia's *Tzeruf Ha-Nekudot* and Cordovero's *Pardes Rimonim* Gate 29), consonants are the inert body ($Guf$) while vowels ($Nekudot$) are the animating soul ($Neshamah$). A single unpointed root can yield distinct lexical entities (e.g. `בָּרָא` "He created" [verb] vs `בֹּרֵא` "Creator" [participle] vs `בְּרֹא` "in creating" [infinitive]).
Without a post-discovery vocalized permutation resolver:
- Unpointed word sequences lack exact grammatical vocalization and semantic clarity.
- Coherent syntactic phrase readings (e.g. Verb-Subject-Object agreement) cannot be distinguished from random lexical noise.
- Vocalized gematria (*Mispar Ha-Nekudot*) cannot be calculated.

This issue delivers `vowelPermutationResolver` under `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `resolveVocalizedBranch` in `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`:
1. Executes immediately upon branch discovery on the consonantal word array.
2. Interleaves vowel permutations across candidate consonant interstices.
3. Queries local SQLite `geometry/data/lexicon.db` for each pointed candidate to retrieve authentic lemmas, definitions, and parts of speech.
4. Generates the Cartesian product of valid word vocalizations and ranks full phrase readings by syntactic and grammatical coherence.
5. Emits `VocalizedBranchResult` with the primary theological/grammatical reading and vocalized gematria.
6. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `vowel-permutation-resolver.test.ts` asserting vocalization of single root `ברא` (`בָּרָא`, `בֹּרֵא`), multi-word branch vocalization (`["ברא", "שית"]` $\to$ `בָּרָא שִׁית`), syntactic agreement ranking, lexicon grounding, vocalized gematria, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `vowel-permutation-resolver.types.ts` defining `VocalizedWordCandidate`, `CoherentPhraseReading`, `VocalizedBranchResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements vowel permutation and lexical coherence ranking.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Correctly resolves unpointed consonantal words into valid pointed Hebrew lemmas from `lexicon.db`.
- [ ] Multi-word branches evaluate Cartesian product of vocalizations with syntactic coherence scoring.
- [ ] All returned vocalized records and phrase arrays are deeply frozen.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
