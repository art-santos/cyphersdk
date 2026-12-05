# Stage Execution Plan: TB-142 Triad Tzeruf Permutation Engine Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `triadTzerufPermutation` under `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38e of the 50-step deciphering lifecycle, evaluating all $3! = 6$ unique permutations of a 3-letter triad with multiset duplicate branch pruning.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/src/combinatorics/unique-permutations/unique-permutations.ts` (Multiset permutation engine).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Input `[0, 11, 16]` (`אלף`) yields exactly 6 unique permutation records.
  2. Permutations include `אלף`, `אפל`, `לאף`, `לפא`, `פאל`, `פלא`.
  3. Input `[12, 9, 12]` (`מים`) yields exactly 3 unique permutation records (`מים`, `ממי`, `ימם`).
  4. Input `[0, 0, 0]` (`אאא`) yields exactly 1 unique permutation record.
  5. String glyph input (`"אמת"`) equivalent to numerical vector.
  6. Gematria is strictly invariant across all permutations of the same triad.
  7. Non-triad inputs (length $\ne 3$) throw `DomainError`.
  8. Output array and records are deeply frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.ts`
  - `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/index.ts`
- **Action Requirements:**
  1. Define `TriadPermutationRecord`, `PermuteTriadResult`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement the multiset permutation and Hebrew text mapping.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
