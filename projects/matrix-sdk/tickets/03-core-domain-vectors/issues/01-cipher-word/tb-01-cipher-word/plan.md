# Stage Execution Plan: TB-07 `CipherWord` 1D Numerical Vector Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/cipher-word/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the core `CipherWord` domain entity quad under `geometry/src/core/cipher-word/`.

In the `@geometry/matrix-sdk` architecture, `CipherWord` serves as the fundamental 1D numerical vector primitive (representing characters mapped to integer ordinals 1..22 or residues mod 22) across the **50-step deciphering lifecycle**, feeding downstream batch matrices (`WordGroup`, `Phrase`) and modular ciphers.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/tsconfig.json` (TypeScript compiler configuration).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/cipher-word/cipher-word.test.ts`
- **Action Requirements:**
  Author an exhaustive, outside-in BDD test suite asserting the DevEx contract across 8 distinct scenarios:
  1. **Construction & Factory Methods:**
     - Given `new CipherWord([1, 13, 20])` and `CipherWord.from([1, 13, 20])`, assert `length === 3`, `isEmpty === false`.
     - Given `new CipherWord([])`, assert `length === 0`, `isEmpty === true`.
  2. **Deep Immutability & Defensive Copying:**
     - Modifying the input array post-instantiation has zero effect on internal values.
     - Direct mutations to `.values` throw under `Object.isFrozen`.
  3. **Indexing with Negative Index Support:**
     - `at(0)` returns the initial value; `at(-1)` returns the terminal value.
     - Out-of-bounds indices return `undefined`.
  4. **Modular Shift & Ring Z/22Z Arithmetic:**
     - `shift(3, 22)` on `[1, 13, 20]` returns `[4, 16, 1]`.
     - Negative shift `shift(-5, 22)` enforces safe modulo `((n % 22) + 22) % 22`.
  5. **Functional Transformations:**
     - `reverse()` returns a new `CipherWord` in reverse order.
     - `slice(1, 3)` returns a sliced `CipherWord`.
     - `map(x => x * 2)` returns a transformed instance.
  6. **Equality & Value Comparison:**
     - `equals(other)` returns `true` for identical values and `false` for differing lengths or elements.
  7. **Iterable Ergonomics (`for...of` & Spread):**
     - Assert `[...word]` matches `word.toArray()`.
     - Assert native `for (const val of word)` iterates numerical values.
  8. **Diagnostics & String Formatting:**
     - `toString()` returns `CipherWord([1, 13, 20])`.
     - `toJSON()` returns `[1, 13, 20]`.
- **Verification:** Execute `bun test geometry/src/core/cipher-word/cipher-word.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/cipher-word/cipher-word.types.ts`
  - `geometry/src/core/cipher-word/cipher-word.ts`
  - `geometry/src/core/cipher-word/index.ts`
- **Action Requirements:**
  1. **Types (`cipher-word.types.ts`):**
     - Formalize `CipherWordInterface` and helper signatures with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`cipher-word.ts`):**
     - Author `CipherWord` class implementing `CipherWordInterface`.
     - Satisfy the **Documentation Law**: Rich TSDoc on every method explaining the mathematical algorithm, complexity ($O(k)$), and runnable `@example` blocks.
     - Stub methods with `throw new Error("Curry-Howard stub")`.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every method.
  3. **Barrel Export (`index.ts`):**
     - Re-export `CipherWord` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/cipher-word/cipher-word.ts`
- **Action Requirements:**
  1. Implement all method bodies with defensive copying, `Object.freeze()`, safe modulo `((n % m) + m) % m`, and immutable instance returns.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/cipher-word/cipher-word.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/cipher-word/cipher-word.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD scenarios pass green with zero errors and clean TypeScript compilation.
