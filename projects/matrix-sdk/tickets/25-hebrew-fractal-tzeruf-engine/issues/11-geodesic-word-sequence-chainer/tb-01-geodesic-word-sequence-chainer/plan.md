# Stage Execution Plan: TB-148 Geodesic Word Sequence Chainer Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `geodesicWordSequenceChainer` under `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38k of the 50-step deciphering lifecycle, evaluating permutations across geodesic ray slots, validating candidates via local SQLite `lexicon.db`, and chaining consecutive words into multi-word phrases.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/dictionary.ts` (`Lexicon`, `getLexicon()`).
3. `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.types.ts`.
4. `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.types.ts`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Ray slot containing `[0, 11, 16]` (`אלף`) discovers valid words `אלף` and `פלא`.
  2. Ray with valid matches in Slot 0 and Slot 1 forms a 2-word chained phrase.
  3. Ray with valid matches across all 3 slots forms a complete 3-word phrase.
  4. Ray with no valid words emits empty phrase array without throwing.
  5. Intersecting power points tags `intersectsPowerPoint: true`.
  6. Multi-ray batch evaluation aggregates all discovered phrases.
  7. Output arrays and phrase objects are deeply frozen via `Object.isFrozen`.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts`
  - `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/index.ts`
- **Action Requirements:**
  1. Define `ChainedPhraseSlot`, `ChainedPhrase`, `GeodesicChainerResult`, `GeodesicChainerOptions`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts`
- **Action Requirements:**
  1. Ingest frozen signatures, permute each slot via `permuteTriad`, query `lexicon.db`, and assemble phrase chains.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
