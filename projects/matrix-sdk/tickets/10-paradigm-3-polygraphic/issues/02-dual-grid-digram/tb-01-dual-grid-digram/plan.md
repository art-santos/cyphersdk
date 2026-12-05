# Stage Execution Plan: TB-41 Dual Grid Digram Substitution Quad (Two-Square)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `dualGridDigramSubstitution`, `decryptDualGridDigramSubstitution`, and `TwoSquareCipher` domain entity quad under `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 32 of Paradigm 3: Polygraphic & Linear Matrix Block Ciphers), this component implements the Two-Square (Double Playfair) digram substitution cipher. Operating across two distinct coordinate matrices $G_1$ and $G_2$, it replaces digrams $(p_1 \in G_1, p_2 \in G_2)$ via rectangle corner projections, naturally accommodating identical consecutive letters without requiring insertion of pad characters.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting dual grid matrices or keyword pairs (`TwoSquareCipher.fromKeywords()`).
- Support for horizontal and vertical grid orientations.
- Verified symmetrical roundtrip decryption: `decrypt(encrypt(text)) === text`.
- Native iterable ergonomics (`for (const [r1, r2] of cipher)`).
- Side-by-side formatted ASCII grid visualizer (`.renderGrids()`, `.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/10-paradigm-3-polygraphic/issues/02-dual-grid-digram/tb-01-dual-grid-digram/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.types.ts` (Playfair reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Dual Keyword Grid Generation:**
     - **Given** two distinct keyword phrases, **When** TwoSquare cipher is constructed, **Then** two distinct $5 \times 5$ grids are generated correctly.
  2. **Rectangle Corner Substitution:**
     - **Given** digram letters located in different rows across the dual grids, **When** transformed, **Then** coordinates swap opposite column positions.
  3. **Same Row Handling:**
     - **Given** digram letters located on the same row, **When** transformed, **Then** letters retain identities or map per orientation rules.
  4. **Double Letter Preservation:**
     - **Given** plaintext with duplicate adjacent letters (e.g. "HELLO"), **When** encrypted under Two-Square, **Then** pairs encrypt directly without requiring pad character insertion.
  5. **Horizontal and Vertical Orientations:**
     - **Given** horizontal or vertical dual-grid layout options, **When** coordinates are resolved, **Then** correct geometric mappings are evaluated.
  6. **Symmetrical Roundtrip Decryption:**
     - **Given** any plaintext, **When** encrypted and decrypted, **Then** `decrypt(encrypt(text)) === text` is asserted (accounting for odd trailing pad).
  7. **Native Iterable Ergonomics:**
     - **Given** a `TwoSquareCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it yields row pairs across both grids and unpacks into an array.
  8. **Diagnostic Inspection & Side-by-Side ASCII Grids:**
     - **Given** a `TwoSquareCipher`, **When** calling `.toString()` or `.renderGrids()`, **Then** it produces summary text and side-by-side aligned ASCII matrices.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.types.ts`
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.ts`
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/index.ts`
- **Action Requirements:**
  1. **Types (`dual-grid-digram-substitution.types.ts`):**
     - Formalize `GridMatrix`, `TwoSquareOrientation`, `TwoSquareOptions`, and `TwoSquareCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`dual-grid-digram-substitution.ts`):**
     - Implement `TwoSquareCipher` class shell, `dualGridDigramSubstitution`, and `decryptDualGridDigramSubstitution`.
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
- **Target File:** `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Keyword matrix generator for dual grids.
     - Digram position lookups ($p_1 \in G_1, p_2 \in G_2$).
     - Rectangle corner swapping logic and same-row identity rules.
     - Odd-length padding.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`renderGrids()`, `toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
