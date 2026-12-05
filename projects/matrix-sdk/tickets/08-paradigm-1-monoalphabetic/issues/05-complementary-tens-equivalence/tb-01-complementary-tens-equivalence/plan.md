# Stage Execution Plan: TB-34 Complementary Tens Equivalence Quad (Atbah)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `complementaryTensEquivalence` and `ComplementaryTensEquivalenceCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 35 of Paradigm 1: Monoalphabetic & Modular Involutions), this component executes the classical Hebrew Atbah cipher (אטב״ח). Based on base-10 gematria complements, letters swap if their values sum to 10 (units), 100 (tens), or 500 (hundreds), leaving 5 (ה) and 50 (נ) as fixed points.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom options or canonical defaults.
- Native iterable ergonomics (`for (const pair of cipher)` yielding decimal pairs).
- Verified mathematical involution invariant: `transform(transform(x)) === x`.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/05-complementary-tens-equivalence/tb-01-complementary-tens-equivalence/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Atbah Proofs:**
     - **Given** canonical plaintext "אטבח", **When** Atbah involution is applied, **Then** output is "טאחב" (א $\leftrightarrow$ ט, ב $\leftrightarrow$ ח).
  2. **Fixed Points Invariant:**
     - **Given** characters ה (5) and נ (50), **When** transformed, **Then** they map to themselves unconditionally.
  3. **Mathematical Involution Invariant:**
     - **Given** any input string or numerical vector, **When** Atbah is applied twice, **Then** `transform(transform(x)) === x` is asserted.
  4. **Sum Complement Tiers:**
     - **Given** numeric gematria equivalents, **When** grouped, **Then** units sum to 10, tens sum to 100, and hundreds sum to 500.
  5. **String and Numerical Vector Overloads:**
     - **Given** string text or numerical vectors, **When** invoking `transform` or `transformVector`, **Then** both formats reflect identically.
  6. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative indices, **When** ingested, **Then** values adhere strictly to Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Native Iterable Ergonomics:**
     - **Given** an `AtbahCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it iterates over all `DecimalComplementPair` objects and unpacks into an array of 10 pairs.
  8. **Diagnostic Inspection:**
     - **Given** an `AtbahCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.types.ts`
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.ts`
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/index.ts`
- **Action Requirements:**
  1. **Types (`complementary-tens-equivalence.types.ts`):**
     - Formalize `DecimalComplementPair`, `AtbahOptions`, and `ComplementaryTensEquivalenceCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`complementary-tens-equivalence.ts`):**
     - Implement `ComplementaryTensEquivalenceCipher` class shell and `complementaryTensEquivalence` helper function.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, cipher class, and helper function.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Gematria-based decimal complement lookup table.
     - Fixed point mapping (ה, נ).
     - Bi-directional character replacement.
     - Pre-computed pairs generator.
     - Safe modulo arithmetic for Ring $\mathbb{Z}/22\mathbb{Z}$.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
