# Stage Execution Plan: TB-08 `WordGroup` 2D Matrix Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/word-group/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the core `WordGroup` domain entity quad under `geometry/src/core/word-group/`. 

In the `@geometry/matrix-sdk` architecture, `WordGroup` serves as the foundational 2D batch collection entity bridging 1D `CipherWord` numerical vectors with downstream matrix ciphers (Playfair, Hill, Two-Square, Transposition), matrix optics (`isolateFirstLetter`, `isolateLastLetter`), and linguistic filtration pipelines (`WordGroup.filterValid()`). 

The implementation must provide an exceptional Developer Experience (DevEx):
- Flexible constructor overloads (`2D numbers` or `CipherWord[]`).
- Native iterable support (`for...of`).
- Fluent immutable transformation methods (`mapWords`, `filterWords`, `slice`, `padToRectangular`).
- Dimensional inspection (`rows`, `cols`, `isRectangular`, `maxCol`, `minCol`).
- Exhaustive TSDoc comments on every public method adhering strictly to the SDK Documentation Law.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Pre-existing `CipherWord` contract).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/word-group/word-group.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 9 distinct BDD scenarios:
  1. **Construction Overloads:**
     - Given 2D number arrays `[[1, 13, 20], [12, 11, 4]]`, instantiate `WordGroup` and assert `wordCount === 2`.
     - Given `CipherWord[]` instances, instantiate `WordGroup` and assert equivalent vector state.
     - Given `WordGroup.fromMatrix(...)` and `WordGroup.fromWords(...)`, assert proper construction.
     - Given empty input `new WordGroup([])`, assert `wordCount === 0`, `isEmpty === true`.
  2. **Deep Immutability & Defensive Copying:**
     - Modifying the original input array after instantiation must NOT affect the `WordGroup`.
     - Directly attempting to mutate internal `.words` array throws or fails under `Object.isFrozen`.
  3. **Indexing & Safe Element Access:**
     - `getWord(0)` and `at(0)` return valid `CipherWord` instances with matching values.
     - `at(-1)` returns the last word in the group.
     - Out-of-bounds indices return `undefined` (e.g. `at(99)`).
  4. **Iterable Ergonomics (`for...of` & Spread):**
     - Assert that `WordGroup` can be iterated with `for (const word of group)` yielding `CipherWord` objects.
     - Assert `[...group]` yields an array of `CipherWord` instances.
  5. **Fluent Mapping & Filtering:**
     - `mapWords(w => w.shift(1))` returns a new `WordGroup` with transformed words without mutating the original.
     - `filterWords(w => w.length >= 3)` returns a new `WordGroup` containing only surviving words.
     - `slice(0, 1)` returns a new `WordGroup` with sliced items.
  6. **Matrix & Vector Conversions:**
     - `toMatrix()` returns a deep-frozen 2D numerical array: `readonly (readonly number[])[]`.
     - `toWords()` returns an array of `CipherWord` instances.
     - `flatten()` returns a 1D continuous array of numbers: `[1, 13, 20, 12, 11, 4]`.
  7. **Dimensional Metrics & Ragged Grids:**
     - For ragged rows `[[1, 2], [3, 4, 5]]`, assert `dimensions.isRectangular === false`, `maxCol === 3`, `minCol === 2`.
     - For uniform rows `[[1, 2], [3, 4]]`, assert `dimensions.isRectangular === true`.
  8. **Rectangular Padding:**
     - `padToRectangular(22)` pads shorter rows to `maxCol` using value `22`, producing a strictly rectangular group.
  9. **Inspection & DevEx Diagnostics:**
     - `toString()` returns a human-readable summary: `WordGroup(2 words, 6 numbers)`.
     - `toJSON()` returns the raw 2D array representation.
- **Verification:** Execute `bun test geometry/src/core/word-group/word-group.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/word-group/word-group.types.ts`
  - `geometry/src/core/word-group/word-group.ts`
  - `geometry/src/core/word-group/index.ts`
- **Action Requirements:**
  1. **Types (`word-group.types.ts`):**
     - Formalize `WordGroupDimensions`, `WordGroupInput`, and `WordGroupInterface`.
     - Strict `readonly` modifiers on all properties and arrays.
     - Zero `: any`, zero `as any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`word-group.ts`):**
     - Implement `WordGroup` class shell implementing `WordGroupInterface`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every method.
  3. **Barrel Export (`index.ts`):**
     - Re-export `WordGroup` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/word-group/word-group.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Defensive copying of input arrays using `Object.freeze()`.
     - Construction normalization: convert incoming `CipherWord[]` or `number[][]` into internal canonical `readonly (readonly number[])[]` representation.
     - `[Symbol.iterator]()` implementation yielding `new CipherWord(row)`.
     - `at(index)` and `getWord(index)` returning `new CipherWord(row)` or `undefined`.
     - `mapWords`, `filterWords`, `slice` returning fresh `WordGroup` instances.
     - `flatten()` computing single-dimension vector concatenation.
     - `padToRectangular(padValue)` calculating `maxCol` and padding ragged rows.
     - `toString()` and `toJSON()` DevEx formatters.
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. `bun test geometry/src/core/word-group/word-group.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/core/word-group/word-group.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 9 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
