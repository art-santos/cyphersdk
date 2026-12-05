# Stage Execution Plan: TB-100 Stream Permutations Excluding Fixed Coordinates Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/combinatorics/stream-permutations-excluding/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `streamPermutationsExcluding` Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/stream-permutations-excluding/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 41 of the 50-step deciphering lifecycle. It yields permutations of free elements across remaining unfilled positions while locking designated fixed coordinates invariant, emitted as an $O(1)$-memory `effect/Stream`.

The implementation must deliver exceptional Developer Experience (DevEx):
- Strict preservation of fixed positions across all generated arrays.
- Memory-bounded lazy streaming through Effect `Stream`.
- Dimension validation verifying `fixed.size + pool.length === totalLength`.
- Deep immutability of emitted candidates (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Coordinate invariance and memory invariants).
3. `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.types.ts`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Dimension Validation:**
     - **Given** a configuration where `fixed.size + pool.length !== totalLength`, **when** `streamPermutationsExcluding` is invoked, **then** assert the stream dies with `MatrixDimensionError` or typed failure.
  2. **Fixed Invariance Assertion:**
     - **Given** index 0 fixed to `"A"` and index 2 fixed to `"C"`, **when** collecting all emitted permutations, **then** assert every single permutation strictly conserves `result[0] === "A"` and `result[2] === "C"`.
  3. **Combinatorial Completeness over Pool:**
     - **Given** 3 free pool elements and 1 fixed element, **when** the stream is consumed, **then** assert the total number of emitted permutations equals $3! = 6$.
  4. **Lazy Stream & Backpressure:**
     - **Given** 10 free pool elements, **when** piped through `Stream.take(4)`, **then** assert execution completes instantaneously without generating all $10!$ items.
  5. **Deep Immutability:**
     - **Given** emitted permutation arrays, **when** inspected, **then** assert each emitted array is deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.types.ts`
  - `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.ts`
  - `geometry/src/combinatorics/stream-permutations-excluding/index.ts`
- **Action Requirements:**
  1. **Types (`stream-permutations-excluding.types.ts`):**
     - Formalize `ConstrainedStreamConfig` and `StreamPermutationsExcludingFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`stream-permutations-excluding.ts`):**
     - Scaffold function `streamPermutationsExcluding<T>(config: ConstrainedStreamConfig<T>): Stream.Stream<readonly T[], never, never>`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining constrained permutation generation, fixed invariant guarantees, complexity, and runnable `@example` blocks.
     - Stub with `Stream.die("Curry-Howard stub")` or empty stream.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export `streamPermutationsExcluding` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.ts`
- **Action Requirements:**
  1. Validate length invariant: `fixed.size + pool.length === totalLength`.
  2. Map free index slots and stream full permutations over `pool`.
  3. Reassemble output arrays by placing fixed items at fixed indices and pool items at free indices.
  4. Deeply freeze emitted arrays.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
