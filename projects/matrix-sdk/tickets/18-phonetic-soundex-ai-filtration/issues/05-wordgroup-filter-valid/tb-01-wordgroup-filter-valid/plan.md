# Stage Execution Plan: TB-105 `WordGroup.filterValid` Effect Pipeline Integration

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/word-group/filter-valid/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `filterValidWordGroup` bridge component quad under `geometry/src/core/word-group/filter-valid/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 42 of the 50-step deciphering lifecycle. It connects the core domain `WordGroup` entity with the linguistic filtration cascade (`filterValidWords`), mapping numeric `CipherWord` arrays into Hebrew lemma strings, evaluating validity via `HebrewDictionary` and `AIEvaluator`, and returning a clean, immutable `WordGroup` containing only surviving valid words.

The implementation must deliver exceptional Developer Experience (DevEx):
- Seamless integration bridging numeric vectors with linguistic services.
- Immutable functional transformation returning fresh `WordGroup` instances.
- Full propagation of Effect requirements (`HebrewDictionary`, `AIEvaluator`).
- Deep immutability of returned groups (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Hebrew letter ordinal mappings).
3. `geometry/src/core/word-group/word-group.types.ts` (`WordGroupInterface`).
4. `geometry/src/linguistics/filter-valid-words/filter-valid-words.types.ts` (`FilterValidWordsOptions`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/word-group/filter-valid/filter-valid.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Filtering Mixed Valid and Nonsense Rows:**
     - **Given** a `WordGroup` containing mixed words (one valid Hebrew root like "ברא" and one random sequence), **when** `filterValid` is invoked, **then** assert the returned `WordGroup` contains only the valid word.
  2. **All Words Valid Scenario:**
     - **Given** a `WordGroup` where every word is valid, **when** `filterValid` is executed, **then** assert the returned `WordGroup.wordCount` equals the input word count.
  3. **No Words Valid Scenario:**
     - **Given** a `WordGroup` with entirely invalid gibberish, **when** `filterValid` is executed, **then** assert the returned `WordGroup.isEmpty` is `true`.
  4. **Original WordGroup Immutability:**
     - **Given** an initial `WordGroup` instance, **when** `filterValid` runs, **then** assert the original instance is NOT mutated and remains deeply immutable.
  5. **Effect Layer Resolution:**
     - **Given** an Effect program calling `filterValid`, **when** provided with `HebrewDictionaryLive` and `AIEvaluatorLive`, **then** assert execution resolves cleanly to a filtered `WordGroup`.
- **Verification:** Execute `bun test geometry/src/core/word-group/filter-valid/filter-valid.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/word-group/filter-valid/filter-valid.types.ts`
  - `geometry/src/core/word-group/filter-valid/filter-valid.ts`
  - `geometry/src/core/word-group/filter-valid/index.ts`
- **Action Requirements:**
  1. **Types (`filter-valid.types.ts`):**
     - Formalize `WordGroupFilterValidOptions` and `FilterValidWordGroupFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`filter-valid.ts`):**
     - Scaffold function `filterValidWordGroup(group: WordGroupInterface, options?: WordGroupFilterValidOptions)`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining numerical-to-Hebrew translation, filtration cascade delegation, complexity, and runnable `@example` blocks.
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
- **Target File:** `geometry/src/core/word-group/filter-valid/filter-valid.ts`
- **Action Requirements:**
  1. Translate each `CipherWord` in the `WordGroup` into Hebrew grapheme string.
  2. Pass words to `filterValidWords` pipeline.
  3. Filter original `CipherWord` list by matching surviving words.
  4. Instantiate and return a new `WordGroup` with surviving words.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/core/word-group/filter-valid/filter-valid.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/word-group/filter-valid/filter-valid.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
