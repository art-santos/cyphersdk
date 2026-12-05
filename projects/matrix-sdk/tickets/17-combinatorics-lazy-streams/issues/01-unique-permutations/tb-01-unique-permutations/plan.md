# Stage Execution Plan: TB-96 Unique Permutations with Pruning Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/combinatorics/unique-permutations/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `uniquePermutations` Function-as-a-Component (FaaC) quad under `geometry/src/combinatorics/unique-permutations/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 41 of the 50-step deciphering lifecycle. It executes multiset permutation generation (historically *Gilgul*) over numerical vectors or Hebrew characters, applying branch pruning to eliminate redundant duplicate anagram permutations.

The implementation must deliver exceptional Developer Experience (DevEx):
- Generic support over any element type `T` (numbers, characters, objects).
- Efficient duplicate branch pruning producing exactly $\frac{N!}{\prod k_i!}$ outcomes.
- Configurable early termination via `{ limit?: number }`.
- Deep immutability of returned permutations (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Permutation and anagram invariant rules).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Empty and Single-Element Base Cases:**
     - **Given** an empty array `[]`, **when** `uniquePermutations` is called, **then** assert it returns `[[]]`.
     - **Given** a single-element array `[1]`, **when** `uniquePermutations` is called, **then** assert it returns `[[1]]`.
  2. **Distinct Elements Full Factorial:**
     - **Given** distinct elements `[1, 2, 3]`, **when** permuted, **then** assert it returns all $3! = 6$ distinct permutations.
  3. **Multiset Duplicate Pruning:**
     - **Given** a multiset with repeated elements `[1, 2, 2]`, **when** permuted, **then** assert it returns exactly $\frac{3!}{2!} = 3$ permutations without duplicate rows.
     - **Given** Hebrew characters `["א", "א", "ב"]`, **when** permuted, **then** assert it returns exactly 3 unique permutation arrays.
  4. **Limit Option Enforcement:**
     - **Given** an input array with 24 possible permutations and options `{ limit: 5 }`, **when** permuted, **then** assert exactly 5 items are generated.
  5. **Input Immutability:**
     - **Given** an input array, **when** `uniquePermutations` executes, **then** assert the input array remains unchanged and all output arrays are deep-frozen.
- **Verification:** Execute `bun test geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/combinatorics/unique-permutations/unique-permutations.types.ts`
  - `geometry/src/combinatorics/unique-permutations/unique-permutations.ts`
  - `geometry/src/combinatorics/unique-permutations/index.ts`
- **Action Requirements:**
  1. **Types (`unique-permutations.types.ts`):**
     - Formalize `PermutationOptions` and `UniquePermutationsFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`unique-permutations.ts`):**
     - Scaffold function `uniquePermutations<T>(items: readonly T[], options?: PermutationOptions): readonly (readonly T[])[]`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining Heap's algorithm, multiset pruning, complexity $O(N! / \prod k_i!)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throw.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export `uniquePermutations` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/combinatorics/unique-permutations/unique-permutations.ts`
- **Action Requirements:**
  1. Implement backtracking permutation with frequency-map or sorted-array duplicate skipping.
  2. Obey `limit` option if provided.
  3. Deeply freeze all output arrays with `Object.freeze()`.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/combinatorics/unique-permutations/unique-permutations.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
