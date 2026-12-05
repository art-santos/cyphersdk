# Issue 04: [Phonetic Soundex & AI Filtration] Red-Green Cycle: Multi-Tier Valid Words Filtration Pipeline Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-104]

---

## 1. Outcome & User Value (Survives-Without-You)
Cryptanalytic workflows require an automated pipeline that can sift through thousands of permutation candidates, rejecting non-words while preserving valid historical Hebrew phrases. Operating at Step 42 of the 50-step deciphering lifecycle, this issue delivers `filterValidWords` under `geometry/src/linguistics/filter-valid-words/`, executing an optimized 3-tier cascade (Tier 1: Exact $\to$ Tier 2: Phonetic $\to$ Tier 3: AI Semantic Evaluation) using Effect service composition.

---

## 2. Blocked By
- Issue 02: Lexical Dictionary Context.Tag Quad (`../02-lexical-dictionary/issue.md`)
- Issue 03: AI Evaluator Context.Tag Quad (`../03-ai-evaluator/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Multi-tier cascade correctly evaluates Tier 1 (exact dictionary match).
- [ ] Evaluates Tier 2 (phonetic soundex match) when `allowPhonetic` is true.
- [ ] Evaluates Tier 3 (AI semantic score) when `enableAIEvaluation` is true.
- [ ] Words surviving an earlier tier short-circuit subsequent tiers.
- [ ] Returns deep-frozen arrays of surviving valid words.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Multi-Tier Valid Words Filtration Pipeline Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/linguistics/filter-valid-words/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Linguistic validation standards)
  3. `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.types.ts` (`HebrewDictionary`)
  4. `geometry/src/linguistics/ai-evaluator/ai-evaluator.types.ts` (`AIEvaluator`)
- **Files to Modify / Create**:
  - `geometry/src/linguistics/filter-valid-words/filter-valid-words.types.ts`
  - `geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts`
  - `geometry/src/linguistics/filter-valid-words/filter-valid-words.ts`
  - `geometry/src/linguistics/filter-valid-words/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `filter-valid-words.test.ts` specifying:
  - Exact match isolation.
  - Phonetic match admission.
  - AI threshold filtering.
  - Short-circuit performance.
  - Deep immutability.
- Verify `bun test geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `filter-valid-words.types.ts` defining options and function types.
- Author `filter-valid-words.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement cascading evaluation logic with `Effect.gen`.
- Drive all tests in `filter-valid-words.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts`
- **Expected Exit Code**: `0`
