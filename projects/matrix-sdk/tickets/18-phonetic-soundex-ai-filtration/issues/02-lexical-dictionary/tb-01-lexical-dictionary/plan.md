# Stage Execution Plan: TB-102 Lexical Dictionary Context.Tag Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/lexical-dictionary/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `HebrewDictionary` Effect service and Context.Tag quad under `geometry/src/linguistics/lexical-dictionary/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 42 of the 50-step deciphering lifecycle. It provides an offline lexical verification service backing the entire linguistic filtration pipeline, performing $O(1)$ exact match lookups against canonical biblical Hebrew lemma sets and retrieving phonetically compatible words via the soundex engine.

The implementation must deliver exceptional Developer Experience (DevEx):
- Idiomatic Effect service tagging via `Context.GenericTag<HebrewDictionaryService>`.
- Ready-to-use live layer `HebrewDictionaryLive` pre-seeded with biblical lexicon.
- In-memory mock/test layer factory `makeHebrewDictionaryTestLayer(words)`.
- $O(1)$ hash-set exact lookup performance.
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Biblical Hebrew lexicon guidelines).
3. `geometry/src/linguistics/phonetic-soundex/index.ts` (`phoneticSoundex`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Exact Word Lookup ($O(1)$):**
     - **Given** known biblical words ("ברא", "אלהים", "שמים", "שלום"), **when** calling `hasExact(word)`, **then** assert it returns `Effect.succeed(true)`.
     - **Given** random non-words ("שדגכ", "תתתת"), **when** calling `hasExact(word)`, **then** assert it returns `Effect.succeed(false)`.
  2. **Phonetic Cluster Retrieval:**
     - **Given** a target phonetic cluster code, **when** calling `findPhonetic(code)`, **then** assert it returns all dictionary words sharing that phonetic soundex code.
  3. **Custom Test Layer Provision:**
     - **Given** a custom word list passed to a test dictionary layer, **when** queries are executed, **then** assert the search space is strictly isolated to the custom vocabulary.
  4. **Dictionary Size & Empty Query:**
     - **Given** an initialized dictionary instance, **when** querying `size`, **then** assert it returns the exact count of active lemmas.
     - **Given** an empty string `""`, **when** checking `hasExact("")`, **then** assert it returns `Effect.succeed(false)`.
  5. **Effect Layer Composition:**
     - **Given** an Effect program requiring `HebrewDictionary`, **when** provided with `HebrewDictionaryLive`, **then** assert it resolves cleanly without runtime defect.
- **Verification:** Execute `bun test geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.types.ts`
  - `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.ts`
  - `geometry/src/linguistics/lexical-dictionary/index.ts`
- **Action Requirements:**
  1. **Types (`lexical-dictionary.types.ts`):**
     - Formalize `HebrewDictionaryService`, `HebrewDictionary` Context.Tag, and `HebrewDictionaryLiveLayer`.
     - Strict `readonly` modifiers on all service methods. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`lexical-dictionary.ts`):**
     - Implement `HebrewDictionaryLive` layer and test layer builder.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining dictionary storage structure, $O(1)$ complexity, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")`.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in method implementations.
  3. **Barrel Export (`index.ts`):**
     - Re-export service, tag, layers, and types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.ts`
- **Action Requirements:**
  1. Ingest biblical Hebrew core word set into in-memory `Set` and soundex `Map<string, string[]>`.
  2. Implement `hasExact`, `findPhonetic`, and `size`.
  3. Package as `Layer.succeed(HebrewDictionary, service)`.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
