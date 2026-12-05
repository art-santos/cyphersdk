# Stage Execution Plan: TB-38 Hybrid Syllabic Codebook Quad (Diplomatic Nomenclator)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `hybridSyllabicCodebook`, `decryptHybridCodebook`, and `DiplomaticNomenclatorCipher` domain entity quad under `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 32 of Paradigm 2: Homophonic Substitution & Syllabic Nomenclators), this component implements the historical Diplomatic Nomenclator used in European and Semitic chancelleries. It combines a dictionary of common words/phrases mapped to unique high-range code integers with individual letter homophone pools for spelling uncataloged words, using greedy longest-prefix tokenization.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting complete `NomenclatorCodebook` objects.
- Greedy longest-prefix matching on Tier 1 words before letter fallback.
- Seeded pseudo-random generation for repeatable unit testing.
- Verified roundtrip decryption: `decrypt(encrypt(text)) === text`.
- Native iterable ergonomics (`for (const entry of cipher)`).
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/09-paradigm-2-homophonic/issues/02-hybrid-syllabic-codebook/tb-01-hybrid-syllabic-codebook/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.types.ts` (Homophone reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Greedy Longest Word Tokenization:**
     - **Given** a codebook containing vocabulary "מלך" and "מלכות", **When** tokenizing "מלכות", **Then** greedy matching selects the longer word token rather than sub-tokens.
  2. **Letter Homophone Fallback:**
     - **Given** words absent from the codebook lexicon, **When** encrypting, **Then** symbols fall back to letter-by-letter homophonic spelling.
  3. **Deterministic Roundtrip Decryption:**
     - **Given** mixed text containing both catalog words and spelled-out names, **When** decrypted, **Then** `decrypt(encrypt(text)) === text` is asserted identically.
  4. **Token Collision Rejection:**
     - **Given** colliding token identifiers between word entries and letter homophone sets, **When** attempting cipher construction, **Then** it throws `TokenCollisionError`.
  5. **Seeded Reproducibility:**
     - **Given** two encryption invocations with the same text and seed, **When** executed, **Then** identical token sequences are produced.
  6. **Whitespace and Punctuation Handling:**
     - **Given** strings with whitespace and punctuation, **When** processed under configurable options, **Then** delimiters are preserved or encoded consistently.
  7. **Native Iterable Ergonomics:**
     - **Given** a `HybridSyllabicCodebookCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it iterates over all codebook entries and unpacks into an array.
  8. **Diagnostic Inspection:**
     - **Given** a `HybridSyllabicCodebookCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.types.ts`
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.ts`
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/index.ts`
- **Action Requirements:**
  1. **Types (`hybrid-syllabic-codebook.types.ts`):**
     - Formalize `NomenclatorCodebook`, `HybridCodebookOptions`, `NomenclatorEntry`, and `DiplomaticNomenclatorCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`hybrid-syllabic-codebook.ts`):**
     - Implement `DiplomaticNomenclatorCipher` class shell, `hybridSyllabicCodebook`, and `decryptHybridCodebook`.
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
- **Target File:** `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Collision validation and dual-index reverse mapping table.
     - Greedy prefix tokenizer sorting word keys by length descending.
     - Letter homophone selection with optional PRNG seed.
     - Deterministic token decoding into words or letters.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
