# Stage Execution Plan: TB-37 Homophonic Stochastic Mapping Quad (Ibn Durayhim)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `homophonicStochasticMapping`, `decryptHomophonicMapping`, and `HomophonicCipher` domain entity quad under `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 31 of Paradigm 2: Homophonic Substitution & Syllabic Nomenclators), this component implements Ibn Durayhim's 14th-century homophonic substitution. By assigning multiple distinct ciphertext tokens to each plaintext character proportional to its natural frequency, it flattens the output unigram distribution toward uniformity while preserving 100% deterministic decryption.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting explicit homophone tables or generating them from frequency baselines (`HomophonicCipher.fromFrequencyTable()`).
- Seeded pseudo-random generation for deterministic, reproducible unit testing.
- Verified deterministic roundtrip: `decrypt(encrypt(x)) === x`.
- Native iterable ergonomics (`for (const [char, pool] of cipher)`).
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/09-paradigm-2-homophonic/issues/01-homophonic-mapping/tb-01-homophonic-mapping/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts` (Frequency table reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Deterministic Roundtrip Decryption:**
     - **Given** any plaintext string and PRNG seed, **When** encrypting and decrypting, **Then** `decrypt(encrypt(text)) === text` is asserted identically.
  2. **Frequency Flattening Verification:**
     - **Given** a large plaintext sample with non-uniform letter frequencies, **When** encrypted via homophonic substitution, **Then** output token distribution exhibits significantly lower $\chi^2$ against a uniform distribution.
  3. **Disjoint Token Validation:**
     - **Given** an invalid token mapping with overlapping token numbers between different letters, **When** attempting to construct the cipher, **Then** it throws `OverlappingTokenError`.
  4. **Seeded PRNG Reproducibility:**
     - **Given** two encryption runs using the same plaintext and identical seed, **When** executed, **Then** both produce identical token sequences.
  5. **Factory from Frequency Table:**
     - **Given** a letter frequency table, **When** calling `HomophonicCipher.fromFrequencyTable`, **Then** token pool sizes are assigned proportionally to symbol probabilities.
  6. **Unknown Token Handling:**
     - **Given** an unmapped token in ciphertext, **When** decrypted, **Then** it returns `undefined` or preserves the token according to configuration options.
  7. **Native Iterable Ergonomics:**
     - **Given** a `HomophonicCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it iterates over all `[char, pool]` entries and unpacks into an array.
  8. **Diagnostic Inspection:**
     - **Given** a `HomophonicCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.types.ts`
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.ts`
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/index.ts`
- **Action Requirements:**
  1. **Types (`homophonic-stochastic-mapping.types.ts`):**
     - Formalize `HomophoneToken`, `HomophoneTable`, `HomophonicOptions`, and `HomophonicCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`homophonic-stochastic-mapping.ts`):**
     - Implement `HomophonicCipher` class shell, `homophonicStochasticMapping`, and `decryptHomophonicMapping`.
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
- **Target File:** `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Disjoint pool validation and reverse lookup table construction.
     - Seeded LCG / PRNG for repeatable stochastic token selection.
     - Deterministic token lookup for decryption.
     - Factory generating token pools proportional to input probabilities.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
