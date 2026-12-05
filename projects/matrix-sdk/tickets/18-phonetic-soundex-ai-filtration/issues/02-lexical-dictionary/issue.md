# Issue 02: [Phonetic Soundex & AI Filtration] Red-Green Cycle: Lexical Dictionary Context.Tag Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-102]

---

## 1. Outcome & User Value (Survives-Without-You)
Linguistic filtration and deciphering validation require fast $O(1)$ lexical lookups against preloaded biblical Hebrew vocabulary without hitting external network endpoints. Operating at Step 42 of the 50-step deciphering lifecycle, this issue delivers `HebrewDictionary` under `geometry/src/linguistics/lexical-dictionary/` formulated as an idiomatic Effect `Context.Tag` service layer providing exact and phonetic matching capabilities.

---

## 2. Blocked By
- Issue 01: Hebrew Phonetic Soundex Quad (`../01-phonetic-soundex/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Provides `HebrewDictionary` Context.Tag and `HebrewDictionaryLive` Layer.
- [ ] Resolves `hasExact` in $O(1)$ time for biblical Hebrew lemmas.
- [ ] Retrieves phonetically similar words using soundex indexing in `findPhonetic`.
- [ ] Fully offline and zero-network.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Lexical Dictionary Context.Tag Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/linguistics/lexical-dictionary/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Biblical Hebrew lexicon guidelines)
  3. `geometry/src/linguistics/phonetic-soundex/index.ts` (`phoneticSoundex`)
- **Files to Modify / Create**:
  - `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.types.ts`
  - `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`
  - `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.ts`
  - `geometry/src/linguistics/lexical-dictionary/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `lexical-dictionary.test.ts` specifying:
  - Exact lookups for known biblical vocabulary.
  - Rejection of invalid non-words.
  - Soundex cluster retrieval.
  - Test layer isolation.
- Verify `bun test geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `lexical-dictionary.types.ts` defining service interface and Context.Tag.
- Author `lexical-dictionary.ts` skeleton with typed method stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting service, tag, layers, and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement in-memory word set and phonetic inverted index.
- Provide live and mock layers.
- Drive all tests in `lexical-dictionary.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`
- **Expected Exit Code**: `0`
