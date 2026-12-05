# Stage Execution Plan: TB-99 Stream Full Permutations Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/combinatorics/stream-full-permutations/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `streamFullPermutations` Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/stream-full-permutations/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 41 of the 50-step deciphering lifecycle. It yields sequential permutations of an array as an $O(1)$-memory `effect/Stream` without memory blowup, permitting early termination and pipeline stream composition across large combinatorial search spaces.

The implementation must deliver exceptional Developer Experience (DevEx):
- Emits permutations lazily on demand using Effect `Stream`.
- Zero memory buffering of full factorial permutation lists.
- Seamless compatibility with Effect Stream combinators (`Stream.take`, `Stream.filter`).
- Deep immutability of emitted permutations (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Permutation rules and memory invariants).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Base Case Streaming:**
     - **Given** an empty input array `[]`, **when** `streamFullPermutations` is run, **then** assert the stream emits a single empty array `[]`.
     - **Given** a single-element array `[1]`, **when** run, **then** assert the stream emits a single array `[1]`.
  2. **Total Emitted Count:**
     - **Given** an array `[1, 2, 3]`, **when** collecting all elements from the stream, **then** assert count equals $3! = 6$ and all 6 permutations are distinct.
  3. **Lazy Evaluation & Early Termination:**
     - **Given** a large array (e.g. 10 elements where $10! = 3,628,800$), **when** piped through `Stream.take(5)`, **then** assert the pipeline completes instantaneously without heap exhaustion ($O(1)$ memory consumption).
  4. **Emitted Items Immutability:**
     - **Given** a stream of emitted permutations, **when** each permutation item is inspected, **then** assert each emitted array is deep-frozen via `Object.isFrozen`.
  5. **Type Preservation:**
     - **Given** input arrays of strings, numbers, or objects, **when** streamed, **then** assert the stream preserves the generic element type `T`.
- **Verification:** Execute `bun test geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.types.ts`
  - `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.ts`
  - `geometry/src/combinatorics/stream-full-permutations/index.ts`
- **Action Requirements:**
  1. **Types (`stream-full-permutations.types.ts`):**
     - Formalize `StreamFullPermutationsFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`stream-full-permutations.ts`):**
     - Scaffold function `streamFullPermutations<T>(items: readonly T[]): Stream.Stream<readonly T[], never, never>`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining iterative generator algorithm, $O(1)$ memory consumption, and runnable `@example` blocks.
     - Stub with `Stream.die("Curry-Howard stub")` or empty stream.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export `streamFullPermutations` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.ts`
- **Action Requirements:**
  1. Implement generator function producing permutations iteratively (e.g. Narayana Pandita or Steinhaus-Johnson-Trotter algorithm).
  2. Wrap generator using `Stream.fromIterable` or `Stream.paginate`.
  3. Deeply freeze emitted arrays.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
