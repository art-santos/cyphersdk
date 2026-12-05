# Stage Execution Plan: TB-98 Pairwise Combinations 231 Gates Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/combinatorics/pairwise-combinations-231/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `pairwiseCombinations231` Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/pairwise-combinations-231/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 41 of the 50-step deciphering lifecycle. It computes the 231 bidirectional gate pairs ($\binom{22}{2} = 231$) linking every distinct letter pair in the 22-letter Hebrew alphabet (historically *Rla She'arim*), forming the combinatorial foundation for circular wheel ciphers, polygraphic digraph matrices, and graph-theoretic path validation.

The implementation must deliver exceptional Developer Experience (DevEx):
- Returns exactly 231 distinct unordered pairs with ordinals, sums, and circular chord distances.
- Configurable format (`glyphs` or `numeric`).
- Support for optional custom alphabet sequences of size 22.
- Deep immutability of returned pairs (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Standard 22-letter Hebrew alphabet order and values).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Exact 231 Count Assertion:**
     - **Given** default options, **when** calling `pairwiseCombinations231()`, **then** assert the returned array has exactly 231 elements ($\binom{22}{2} = 231$).
  2. **Uniqueness & Non-Reflexivity:**
     - **Given** generated 231 gate pairs, **when** inspecting individual pairs, **then** assert no self-pairs exist (`first !== second`) and no symmetric duplicates exist (if `{a, b}` exists, `{b, a}` is not present).
  3. **Mathematical Metadata & Invariants:**
     - **Given** a generated `GatePair`, **when** validating metadata properties, **then** assert `firstOrdinal` and `secondOrdinal` are in range $[1 \dots 22]$, `sum === firstOrdinal + secondOrdinal`, and `distance === Math.min(Math.abs(firstOrdinal - secondOrdinal), 22 - Math.abs(firstOrdinal - secondOrdinal))`.
  4. **Options Support:**
     - **Given** options `{ format: "numeric" }`, **when** `pairwiseCombinations231` is called, **then** assert `first` and `second` return numeric ordinals.
     - **Given** a custom alphabet of 22 elements, **when** called, **then** assert combinations use the custom alphabet symbols.
     - **Given** a custom alphabet with length $\ne 22$, **when** called, **then** assert function throws `MatrixDimensionError` or `InvalidModulusError`.
  5. **Deep Immutability:**
     - **Given** the returned array of 231 gate pairs, **when** inspected, **then** assert the outer array and every `GatePair` object are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.types.ts`
  - `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.ts`
  - `geometry/src/combinatorics/pairwise-combinations-231/index.ts`
- **Action Requirements:**
  1. **Types (`pairwise-combinations-231.types.ts`):**
     - Formalize `GatePair`, `PairwiseGatesOptions`, and `PairwiseCombinations231Fn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`pairwise-combinations-231.ts`):**
     - Scaffold function `pairwiseCombinations231(options?: PairwiseGatesOptions): readonly GatePair[]`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining the 231 gates formula $\binom{22}{2}$, circular chord distance, complexity $O(1)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throw.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export `pairwiseCombinations231` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.ts`
- **Action Requirements:**
  1. Generate all pairs for $0 \le i < j < 22$.
  2. Compute ordinals, sum, and circular chord distance.
  3. Deeply freeze the array and objects via `Object.freeze()`.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
