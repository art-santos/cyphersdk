# Stage Execution Plan: TB-09 `Phrase` Multi-Alphabet Translation Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/phrase/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the core `Phrase` domain entity quad under `geometry/src/core/phrase/`.

In the `@geometry/matrix-sdk` architecture, `Phrase` unifies 2D text matrices with numerical vectors across the **50-step deciphering lifecycle**, orchestrating multi-alphabet transliteration (`translateTo('greek')`, `convertToHebrew()`) with directional reading transforms (Cartesian left-to-right vs. Semitic right-to-left reversal).

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and translation rules).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (1D numerical vector interface).
3. `geometry/src/core/word-group/word-group.types.ts` (2D word group collection interface).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/phrase/phrase.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the DevEx contract across 8 distinct scenarios:
  1. **Construction Overloads:**
     - Given a text string and a 2D number matrix, assert `wordCount` and `letterCount`.
     - Given `Phrase.fromText(...)` and `Phrase.fromWordGroup(...)`, assert proper construction.
     - Given empty input, assert `isEmpty === true`.
  2. **Directional Hebrew Conversion:**
     - Given matrix `[[1, 2]]` corresponding to Alef (1) and Bet (2).
     - When `convertToHebrew()` is called.
     - Then character order is reversed to Semitic right-to-left, producing `"בא"`.
  3. **Direct Greek Isopsephy Translation:**
     - Given matrix `[[1, 10, 100]]` (Alpha, Iota, Rho).
     - When `translateTo('greek')` is called.
     - Then direct Cartesian order is preserved, producing `"ΑΙΡ"` or Greek equivalents.
  4. **Deep Immutability & Defensive Copying:**
     - Modifying the input matrix array after instantiation has zero effect.
     - Attempting to mutate `.matrix` throws under `Object.isFrozen`.
  5. **WordGroup & Matrix Conversions:**
     - `toWordGroup()` returns a valid `WordGroup` instance with identical dimensions.
     - `toMatrix()` returns a deeply frozen 2D numerical array.
  6. **Ring Z/22Z Matrix Mapping:**
     - `mapMatrix(val => ((val + 1) % 22 + 22) % 22)` returns a transformed `Phrase` instance.
  7. **Iterable Ergonomics (`for...of` & Spread):**
     - Assert `[...phrase]` yields `CipherWord` instances for each row.
  8. **Inspection & DevEx Diagnostics:**
     - `toString()` and `toJSON()` format accurately.
- **Verification:** Execute `bun test geometry/src/core/phrase/phrase.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/phrase/phrase.types.ts`
  - `geometry/src/core/phrase/phrase.ts`
  - `geometry/src/core/phrase/index.ts`
- **Action Requirements:**
  1. **Types (`phrase.types.ts`):**
     - Formalize `AlphabetTarget` and `PhraseInterface` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`phrase.ts`):**
     - Implement `Phrase` class skeleton implementing `PhraseInterface`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on every method explaining Cartesian vs Semitic directional mathematics, complexity ($O(rows \times cols)$), and runnable `@example` blocks.
     - Stub methods with `throw new Error("Curry-Howard stub")`.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every method.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `Phrase` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/phrase/phrase.ts`
- **Action Requirements:**
  1. Implement all method bodies with defensive copying, `Object.freeze()`, directional character reversal for Hebrew, direct mapping for Greek/Latin, and safe modulo Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
  2. Preserve frozen signatures established in Phase 2.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/phrase/phrase.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/phrase/phrase.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD scenarios pass green with zero errors and clean TypeScript compilation.
