# Issue 01: [Phonetic Soundex & AI Filtration] Red-Green Cycle: Hebrew Phonetic Soundex Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-101]

---

## 1. Outcome & User Value (Survives-Without-You)
Hebrew cryptanalysis frequently deals with phonetic orthographic drift, homophonic cipher substitution, and scribal variants. Standard English Soundex algorithms fail entirely on Semitic roots. Operating at Step 42 of the 50-step deciphering lifecycle, this issue delivers `phoneticSoundex` under `geometry/src/linguistics/phonetic-soundex/`, categorizing consonants by the 5 biological speech articulation organs (Sefer Yetzirah) into deterministic 4-character phonetic soundex signatures.

---

## 2. Blocked By
None (Foundational linguistics component in Phase 18)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Maps Hebrew consonants into organ codes G, P, L, D, B according to anatomical classification.
- [ ] Sofit letter variants map to identical organ codes as standard forms.
- [ ] Collapses consecutive duplicate organ codes.
- [ ] Always outputs a fixed 4-character soundex string padded with "0".
- [ ] Includes `soundexDistance` function comparing phonetic closeness.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Hebrew Phonetic Soundex Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/linguistics/phonetic-soundex/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Phonetic classification of Hebrew consonants)
- **Files to Modify / Create**:
  - `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.types.ts`
  - `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`
  - `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.ts`
  - `geometry/src/linguistics/phonetic-soundex/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `phonetic-soundex.test.ts` specifying:
  - Base cases and empty strings.
  - Speech organ mapping validation.
  - Sofit invariance.
  - Duplicate collapsing and padding.
  - Distance metric.
- Verify `bun test geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `phonetic-soundex.types.ts` defining `SpeechOrganCode`, `HebrewOrganMap`, and function types.
- Author `phonetic-soundex.ts` skeleton with typed function stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting functions and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement lookup table and reduction logic.
- Drive all tests in `phonetic-soundex.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`
- **Expected Exit Code**: `0`
