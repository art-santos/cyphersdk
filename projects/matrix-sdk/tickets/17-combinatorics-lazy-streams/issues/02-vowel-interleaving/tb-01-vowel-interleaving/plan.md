# Stage Execution Plan: TB-97 Vowel Interleaving Cartesian Product Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/combinatorics/vowel-interleaving/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `vowelInterleaving` Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/vowel-interleaving/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 41 of the 50-step deciphering lifecycle. It computes the Cartesian product interleaving consonants with vowel sets (historically *Niqqud Permutation*), expanding unpointed consonantal roots into all valid vocalized word candidates for downstream dictionary verification.

The implementation must deliver exceptional Developer Experience (DevEx):
- Generic support over strings or numeric vowel encodings.
- Comprehensive Cartesian product computation over all provided slot alternatives.
- Deep immutability of resulting token sequences (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Hebrew vowel and orthographic rules).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Empty Slots Base Case:**
     - **Given** consonants `["ב", "ר"]` and empty vowel slots `[]`, **when** `interleaveVowels` is executed, **then** assert it returns `[["ב", "ר"]]`.
  2. **Single Slot Interleaving:**
     - **Given** consonants `["ב", "ר"]` and one vowel slot containing `[["ַ", "ָ"]]`, **when** `interleaveVowels` is executed, **then** assert it returns 2 interleaved candidate sequences.
  3. **Multi-Slot Cartesian Product:**
     - **Given** 3 consonants and 2 slots with 2 vowels each, **when** interleaved, **then** assert it returns exactly $2 \times 2 = 4$ distinct sequences.
  4. **Generic Type Support:**
     - **Given** numeric representations (consonant ordinals and vowel codes), **when** `interleaveVowels` is called, **then** assert the function operates generically with identical combinatorial structure.
  5. **Output Immutability:**
     - **Given** an interleaved collection of candidates, **when** inspected, **then** assert all returned candidate arrays are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.types.ts`
  - `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.ts`
  - `geometry/src/combinatorics/vowel-interleaving/index.ts`
- **Action Requirements:**
  1. **Types (`vowel-interleaving.types.ts`):**
     - Formalize `VowelInterleavingInput` and `VowelInterleavingFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`vowel-interleaving.ts`):**
     - Scaffold function `vowelInterleaving<T>(input: VowelInterleavingInput<T>): readonly (readonly T[])[]`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining Cartesian product interleaving, complexity $O(\prod |V_i|)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throw.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export `vowelInterleaving` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.ts`
- **Action Requirements:**
  1. Implement pure Cartesian product expansion of vowel combinations.
  2. Interleave vowels at corresponding consonantal positions.
  3. Deeply freeze all returned candidate arrays with `Object.freeze()`.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
