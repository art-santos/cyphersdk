# Issue 03: [Phonetic Soundex & AI Filtration] Red-Green Cycle: AI Evaluator Context.Tag Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-103]

---

## 1. Outcome & User Value (Survives-Without-You)
Deciphering operations generate vast numbers of candidate anagrams and letter permutations. After lexical and phonetic checks, candidates require semantic scoring to filter meaningless noise. Operating at Step 42 of the 50-step deciphering lifecycle, this issue delivers `AIEvaluator` under `geometry/src/linguistics/ai-evaluator/`, formulated as an Effect `Context.Tag` service layer providing offline linguistic plausibility scoring and candidate filtration.

---

## 2. Blocked By
- Issue 02: Lexical Dictionary Context.Tag Quad (`../02-lexical-dictionary/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Defines `AIEvaluator` Context.Tag and `AIEvaluatorLive` Layer.
- [x] Implements `scoreWord` returning plausibility in range $[0.0, 1.0]$.
- [x] Implements `filterMeaningful` filtering candidate words against threshold.
- [x] Functions 100% offline with zero external network dependencies.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: AI Evaluator Context.Tag Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/linguistics/ai-evaluator/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Hebrew word structure and consonant distribution)
- **Files to Modify / Create**:
  - `geometry/src/linguistics/ai-evaluator/ai-evaluator.types.ts`
  - `geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`
  - `geometry/src/linguistics/ai-evaluator/ai-evaluator.ts`
  - `geometry/src/linguistics/ai-evaluator/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `ai-evaluator.test.ts` specifying:
  - Scoring range and sanity checks.
  - Candidate filtering by threshold.
  - Empty input handling.
  - Test layer injection.
- Verify `bun test geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `ai-evaluator.types.ts` defining service interface, options, error, and tag.
- Author `ai-evaluator.ts` skeleton with typed method stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting service, tag, layers, and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement offline scoring algorithm.
- Provide live layer and mock layer factory.
- Drive all tests in `ai-evaluator.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`
- **Expected Exit Code**: `0`
