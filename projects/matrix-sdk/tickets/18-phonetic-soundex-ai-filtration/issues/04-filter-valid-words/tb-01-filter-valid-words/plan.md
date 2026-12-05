# Stage Execution Plan: TB-104 Multi-Tier Valid Words Filtration Pipeline Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/filter-valid-words/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `filterValidWords` pipeline component quad under `geometry/src/linguistics/filter-valid-words/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 42 of the 50-step deciphering lifecycle. It coordinates a multi-tier filtration cascade combining dictionary exact match (Tier 1), phonetic soundex match (Tier 2), and local AI plausibility evaluation (Tier 3) to sieve out noisy nonsense tokens from combinatorially generated word streams.

The implementation must deliver exceptional Developer Experience (DevEx):
- Clean composition over Effect services `HebrewDictionary` and `AIEvaluator`.
- Configurable cascade stages via `FilterValidWordsOptions`.
- Short-circuit optimization (words matching Tier 1 bypass later tiers).
- Deep immutability of returned word arrays (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Linguistic validation and deduplication standards).
3. `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.types.ts` (`HebrewDictionary`).
4. `geometry/src/linguistics/ai-evaluator/ai-evaluator.types.ts` (`AIEvaluator`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Tier 1 Exact Match Only:**
     - **Given** a candidate list with biblical words and gibberish with default options (`allowPhonetic: false`, `enableAIEvaluation: false`), **when** `filterValidWords` is executed, **then** assert only exact lexical dictionary matches survive.
  2. **Tier 2 Phonetic Soundex Match:**
     - **Given** misspelled or homophonic words and options configured with `allowPhonetic: true`, **when** `filterValidWords` is executed, **then** assert words survive if they match the phonetic soundex code of a valid biblical lemma.
  3. **Tier 3 AI Semantic Scoring:**
     - **Given** non-dictionary candidates and options with `enableAIEvaluation: true`, **when** filtered, **then** assert candidates with AI semantic score $\ge minAIScore$ survive.
  4. **Short-Circuit Optimization:**
     - **Given** words that match in Tier 1 (exact dictionary match), **when** filtering across tiers, **then** assert the pipeline short-circuits without incurring redundant AI evaluation overhead.
  5. **Deep Immutability:**
     - **Given** the filtered candidate array, **when** inspected, **then** assert the returned array is deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/filter-valid-words/filter-valid-words.types.ts`
  - `geometry/src/linguistics/filter-valid-words/filter-valid-words.ts`
  - `geometry/src/linguistics/filter-valid-words/index.ts`
- **Action Requirements:**
  1. **Types (`filter-valid-words.types.ts`):**
     - Formalize `FilterValidWordsOptions` and `FilterValidWordsFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`filter-valid-words.ts`):**
     - Scaffold function `filterValidWords(words: readonly string[], options?: FilterValidWordsOptions)`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining the 3-tier filtration cascade, short-circuit rules, complexity $O(N)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")`.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export function and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/filter-valid-words/filter-valid-words.ts`
- **Action Requirements:**
  1. Implement cascading evaluation using `Effect.gen`.
  2. Execute Tier 1 exact match check via `HebrewDictionary.hasExact`.
  3. Execute Tier 2 phonetic soundex check if enabled via `HebrewDictionary.findPhonetic`.
  4. Execute Tier 3 semantic scoring if enabled via `AIEvaluator.scoreWord`.
  5. Deeply freeze the result array.
  6. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/filter-valid-words/filter-valid-words.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
