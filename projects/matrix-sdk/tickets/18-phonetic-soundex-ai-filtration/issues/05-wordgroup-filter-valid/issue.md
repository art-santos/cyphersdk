# Issue 05: [Phonetic Soundex & AI Filtration] Red-Green Cycle: WordGroup.filterValid Effect Pipeline Integration

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-105]

---

## 1. Outcome & User Value (Survives-Without-You)
The core domain `WordGroup` entity represents 2D matrix decryptions and multi-word batches. Cryptanalysts require a clean, functional method to filter out invalid non-words from a `WordGroup` without mutating original instances or leaking lower-level dictionary mechanics into domain code. Operating at Step 42 of the 50-step deciphering lifecycle, this issue delivers `filterValidWordGroup` under `geometry/src/core/word-group/filter-valid/`, bridging `WordGroup` with the multi-tier linguistic filtration pipeline.

---

## 2. Blocked By
- Issue 04: Multi-Tier Valid Words Filtration Pipeline Quad (`../04-filter-valid-words/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Filters rows within a `WordGroup` using the multi-tier linguistic cascade.
- [x] Returns a new, immutable `WordGroup` containing only valid surviving words.
- [x] Never mutates the incoming `WordGroup` instance.
- [x] Idiomatically propagates Effect dependencies (`HebrewDictionary`, `AIEvaluator`).
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/core/word-group/filter-valid/filter-valid.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: WordGroup.filterValid Effect Pipeline Integration
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/core/word-group/filter-valid/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Hebrew letter ordinal mapping)
  3. `geometry/src/core/word-group/word-group.types.ts` (`WordGroupInterface`)
  4. `geometry/src/linguistics/filter-valid-words/filter-valid-words.types.ts` (`FilterValidWordsOptions`)
- **Files to Modify / Create**:
  - `geometry/src/core/word-group/filter-valid/filter-valid.types.ts`
  - `geometry/src/core/word-group/filter-valid/filter-valid.test.ts`
  - `geometry/src/core/word-group/filter-valid/filter-valid.ts`
  - `geometry/src/core/word-group/filter-valid/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `filter-valid.test.ts` specifying:
  - Filtering mixed valid/nonsense rows.
  - All-words-valid scenario.
  - No-words-valid scenario.
  - Immutability of input `WordGroup`.
  - Effect dependency resolution.
- Verify `bun test geometry/src/core/word-group/filter-valid/filter-valid.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `filter-valid.types.ts` defining options and function types.
- Author `filter-valid.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement conversion and delegation to `filterValidWords`.
- Reconstruct fresh `WordGroup`.
- Drive all tests in `filter-valid.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/word-group/filter-valid/filter-valid.test.ts`
- **Expected Exit Code**: `0`
