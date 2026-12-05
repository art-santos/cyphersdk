# Stage Execution Plan: TB-40 Digram Rectangle Substitution Quad (Playfair)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `digramRectangleSubstitution`, `decryptDigramRectangleSubstitution`, and `PlayfairCipher` domain entity quad under `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 31 of Paradigm 3: Polygraphic & Linear Matrix Block Ciphers), this component implements the classic Playfair $5 \times 5$ geometric digram substitution cipher. It processes pairs of letters simultaneously using rectangle corner swaps, row shifts, and column shifts, defeating unigram frequency analysis.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting 2D grid arrays or generating them from keywords (`PlayfairCipher.fromKeyword()`).
- Robust digram preprocessing handling double letters and odd message lengths with configurable padding.
- Verified roundtrip decryption: `decrypt(encrypt(text)) === preprocessedText`.
- Native iterable ergonomics (`for (const row of cipher)` yielding grid rows).
- Formatted ASCII grid visualizer (`.renderGrid()`, `.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/10-paradigm-3-polygraphic/issues/01-digram-rectangle/tb-01-digram-rectangle/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/word-group/word-group.types.ts` (WordGroup 2D batch collection reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Textbook Example:**
     - **Given** keyword "MONARCHY" and plaintext "INSTRUMENTS", **When** encrypted via Playfair cipher, **Then** ciphertext is "GATLMZCLRQTY".
  2. **Rectangle Corner Rule:**
     - **Given** digram letters forming opposite corners of a rectangle, **When** transformed, **Then** letters swap opposite horizontal column coordinates.
  3. **Same Row Rule:**
     - **Given** digram letters residing on the same row, **When** processed, **Then** letters shift cyclically right on encryption and cyclically left on decryption.
  4. **Same Column Rule:**
     - **Given** digram letters residing on the same column, **When** processed, **Then** letters shift cyclically down on encryption and cyclically up on decryption.
  5. **Duplicate Letter Splitting & Padding:**
     - **Given** plaintext containing adjacent identical letters (e.g. "BALLOON") or odd length, **When** prepared into digrams, **Then** duplicate pairs split with pad character ('X') and odd texts append trailing pad.
  6. **Roundtrip Decryption:**
     - **Given** any plaintext, **When** encrypted and subsequently decrypted, **Then** `decrypt(encrypt(text))` reproduces the normalized padded sequence.
  7. **Native Iterable Ergonomics:**
     - **Given** a `PlayfairCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it yields all rows of the 2D key grid and unpacks into an array.
  8. **Diagnostic Inspection & ASCII Grid:**
     - **Given** a `PlayfairCipher`, **When** calling `.toString()` or `.renderGrid()`, **Then** it produces formatted summary and aligned ASCII key matrix.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.types.ts`
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.ts`
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/index.ts`
- **Action Requirements:**
  1. **Types (`digram-rectangle-substitution.types.ts`):**
     - Formalize `PlayfairGrid`, `PlayfairOptions`, and `PlayfairCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`digram-rectangle-substitution.ts`):**
     - Implement `PlayfairCipher` class shell, `digramRectangleSubstitution`, and `decryptDigramRectangleSubstitution`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, cipher class, and helper functions.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Keyword grid builder with letter deduplication and I/J merging.
     - Digram preprocessor (duplicate separation and padding).
     - Geometric substitution (rectangle, row shift, col shift).
     - Inverse geometric shifts for decryption.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`renderGrid()`, `toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
