# Stage Execution Plan: TB-42 Quad Grid Digram Substitution Quad (Four-Square)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `quadGridDigramSubstitution`, `decryptQuadGridDigramSubstitution`, and `FourSquareCipher` domain entity quad under `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 33 of Paradigm 3: Polygraphic & Linear Matrix Block Ciphers), this component implements Felix Delastelle's Four-Square digram substitution cipher. Using four $5 \times 5$ grids arranged in a $2 \times 2$ block, it maps digrams with absolute mathematical symmetry without degenerate same-row or same-column collision cases.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting four grid matrices or two secret keywords (`FourSquareCipher.fromKeywords()`).
- Completely symmetrical coordinate intersection geometry.
- Verified roundtrip decryption: `decrypt(encrypt(text)) === text`.
- Native iterable ergonomics (`for (const quadRow of cipher)`).
- 2x2 ASCII grid matrix visualizer (`.renderQuad()`, `.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/10-paradigm-3-polygraphic/issues/03-quad-grid-digram/tb-01-quad-grid-digram/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.types.ts` (Dual grid reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Dual Keyword Grid Generation:**
     - **Given** two keywords, **When** FourSquare cipher is instantiated, **Then** TopRight and BottomLeft key grids are generated, paired with standard alphabets in TopLeft and BottomRight.
  2. **Coordinate Intersection Substitution:**
     - **Given** plaintext digram $(p_1, p_2)$ with row/col coordinates $(r_1, c_1)$ and $(r_2, c_2)$, **When** encrypted, **Then** it maps to $(c_1 = \text{TR}[r_1][c_2], c_2 = \text{BL}[r_2][c_1])$.
  3. **Absence of Degenerate Cases:**
     - **Given** digrams sharing the same row or column in plaintext, **When** processed under Four-Square, **Then** they map cleanly without collision rules or fallback shifts.
  4. **Double Letter Handling:**
     - **Given** plaintext containing adjacent identical letters (e.g. "HELLO"), **When** encrypted, **Then** pairs transform cleanly without requiring pad splitting.
  5. **Odd-Length Padding:**
     - **Given** plaintext of odd length, **When** prepared, **Then** a trailing pad letter ('X') is appended.
  6. **Symmetrical Roundtrip Decryption:**
     - **Given** any plaintext, **When** encrypted and decrypted, **Then** `decrypt(encrypt(text)) === text` is asserted identically.
  7. **Native Iterable Ergonomics:**
     - **Given** a `FourSquareCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it yields corresponding composite rows across all 4 grids and unpacks into an array.
  8. **Diagnostic Inspection & 2x2 ASCII Grids:**
     - **Given** a `FourSquareCipher`, **When** calling `.toString()` or `.renderQuad()`, **Then** it formats summary text and aligned $2 \times 2$ matrix displays.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.types.ts`
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.ts`
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/index.ts`
- **Action Requirements:**
  1. **Types (`quad-grid-digram-substitution.types.ts`):**
     - Formalize `GridMatrix`, `FourSquareGrids`, `FourSquareOptions`, `FourSquareRowQuad`, and `FourSquareCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`quad-grid-digram-substitution.ts`):**
     - Implement `FourSquareCipher` class shell, `quadGridDigramSubstitution`, and `decryptQuadGridDigramSubstitution`.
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
- **Target File:** `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - 4-grid matrix generator with keyword deduplication.
     - Coordinate indexers for all 4 grids.
     - Symmetrical coordinate intersection mapping for encryption and decryption.
     - Odd-length padding.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`renderQuad()`, `toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
