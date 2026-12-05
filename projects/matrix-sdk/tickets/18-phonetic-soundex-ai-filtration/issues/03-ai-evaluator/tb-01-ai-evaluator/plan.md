# Stage Execution Plan: TB-103 AI Evaluator Context.Tag Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/ai-evaluator/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `AIEvaluator` Effect service and Context.Tag quad under `geometry/src/linguistics/ai-evaluator/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 42 of the 50-step deciphering lifecycle. It provides an offline heuristic linguistic evaluator service scoring Hebrew word candidates for semantic plausibility and filtering noisy combinatorial output streams before downstream pattern synthesis.

The implementation must deliver exceptional Developer Experience (DevEx):
- Idiomatic Effect service tagging via `Context.GenericTag<AIEvaluatorService>`.
- Offline heuristic scoring implementation `AIEvaluatorLive` operating with zero external network access.
- Flexible threshold filtering with `AIEvaluationOptions`.
- Typed error channels using `AIEvaluationError`.
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Hebrew word structure and consonant distribution).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Score Word Range Assertion:**
     - **Given** any candidate Hebrew word, **when** `scoreWord` is invoked, **then** assert it returns values strictly bounded in $[0.0, 1.0]$.
     - **Given** known coherent words versus random consonant noise, **when** scored, **then** assert coherent words receive strictly higher semantic likelihood scores.
  2. **Filter Meaningful Thresholding:**
     - **Given** a list of candidate words and threshold `{ minScore: 0.7 }`, **when** `filterMeaningful` executes, **then** assert only candidates meeting or exceeding 0.7 are returned.
  3. **Empty Input Handling:**
     - **Given** an empty candidate list `[]`, **when** `filterMeaningful` is invoked, **then** assert it returns an empty array `[]`.
  4. **Mock Test Layer Provision:**
     - **Given** a mock evaluator layer for testing, **when** provided via `Effect.provide(MockAIEvaluatorLive)`, **then** assert the program executes deterministically with predictable scores.
  5. **Offline Zero-Network Safety:**
     - **Given** an evaluation execution, **when** monitoring network sockets, **then** assert evaluation runs 100% offline and locally without external HTTP calls.
- **Verification:** Execute `bun test geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/ai-evaluator/ai-evaluator.types.ts`
  - `geometry/src/linguistics/ai-evaluator/ai-evaluator.ts`
  - `geometry/src/linguistics/ai-evaluator/index.ts`
- **Action Requirements:**
  1. **Types (`ai-evaluator.types.ts`):**
     - Formalize `AIEvaluationOptions`, `AIEvaluationError`, `AIEvaluatorService`, and `AIEvaluator` Context.Tag.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`ai-evaluator.ts`):**
     - Implement `AIEvaluatorLive` layer scaffold.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining offline linguistic scoring heuristics, complexity $O(N)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")`.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in method bodies.
  3. **Barrel Export (`index.ts`):**
     - Re-export service, tag, layers, error, and types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/ai-evaluator/ai-evaluator.ts`
- **Action Requirements:**
  1. Implement offline heuristic plausibility scoring (e.g. bigram consonant transition probabilities and root structure).
  2. Implement `filterMeaningful` with threshold comparison.
  3. Deeply freeze filtered candidate lists.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
