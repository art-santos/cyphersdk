# Stage Execution Plan: TB-153 Vocalized Branch Permutation & Coherence Resolver Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `vowelPermutationResolver` under `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38p of the 50-step deciphering lifecycle, resolving unpointed consonantal word sequences into pointed Hebrew lemmas with syntactic and grammatical coherence ranking.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/dictionary.ts` (`Lexicon`, `getLexicon()`).
3. `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.ts`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Resolves consonantal root `"ברא"` into valid vocalizations `בָּרָא` [H1254] and `בֹּרֵא`.
  2. Resolves 2-word branch `["ברא", "שית"]` into coherent phrase `בָּרָא שִׁית` ("He created the Foundation of Six").
  3. Grammatical agreement scoring elevates Verb+Noun combinations above invalid pairings.
  4. Non-matching consonantal tokens retain fallback unpointed form gracefully.
  5. Empty word array throws `DomainError`.
  6. Calculates vocalized gematria taking Niqqud values into account.
  7. Output records and candidate arrays are deeply frozen via `Object.isFrozen`.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.ts`
  - `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/index.ts`
- **Action Requirements:**
  1. Define `VocalizedWordCandidate`, `CoherentPhraseReading`, `VocalizedBranchResult`, `VocalizeBranchOptions`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement Niqqud interleaving, `lexicon.db` lookup, and coherence ranking.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
