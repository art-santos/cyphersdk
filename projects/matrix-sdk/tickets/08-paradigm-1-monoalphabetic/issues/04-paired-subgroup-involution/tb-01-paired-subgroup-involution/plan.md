# Stage Execution Plan: TB-33 Paired Subgroup Involution Quad (Achbi)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `pairedSubgroupInvolution` and `PairedSubgroupInvolutionCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 34 of Paradigm 1: Monoalphabetic & Modular Involutions), this component executes the ancient kabbalistic Achbi cipher (אחב״ט or אחבי). Achbi bisects the alphabet into two 11-letter halves and establishes symmetric reciprocal transpositions within each half ($0 \leftrightarrow 7, 1 \leftrightarrow 8, 2 \leftrightarrow 9, 3 \leftrightarrow 10, 4 \leftrightarrow 6$, with $5$ fixed).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom subgroup partitions or canonical Hebrew Achbi.
- Native iterable ergonomics (`for (const pair of cipher)` yielding subgroup pairs).
- Verified mathematical involution invariant: `transform(transform(x)) === x`.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/04-paired-subgroup-involution/tb-01-paired-subgroup-involution/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Achbi Pairing Proof:**
     - **Given** canonical Achbi subgroup pairing rules, **When** transforming characters, **Then** א (0) $\leftrightarrow$ ח (7), ב (1) $\leftrightarrow$ ט (8), ג (2) $\leftrightarrow$ י (9), ד (3) $\leftrightarrow$ כ (10), ה (4) $\leftrightarrow$ ז (6), and Group 2 maps ל (11) $\leftrightarrow$ ק (18), מ (12) $\leftrightarrow$ ר (19).
  2. **Fixed Points Invariant:**
     - **Given** characters ו (5) and פ (16), **When** Achbi involution is applied, **Then** they remain fixed and map to themselves.
  3. **Mathematical Involution Invariant:**
     - **Given** any input string or vector, **When** Achbi transformation is applied twice, **Then** `transform(transform(x)) === x` is asserted.
  4. **String and Numerical Vector Overloads:**
     - **Given** string text or numerical vectors, **When** invoking `transform` or `transformVector`, **Then** both formats reflect identically.
  5. **Custom Subgroup Partitioning:**
     - **Given** a custom subgroup configuration, **When** instantiated, **Then** it operates symmetrically without conflicts.
  6. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative values, **When** ingested, **Then** elements adhere strictly to Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Native Iterable Ergonomics:**
     - **Given** an `AchbiCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it iterates over all `SubgroupPair` objects and unpacks into an array.
  8. **Diagnostic Inspection:**
     - **Given** an `AchbiCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.types.ts`
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.ts`
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/index.ts`
- **Action Requirements:**
  1. **Types (`paired-subgroup-involution.types.ts`):**
     - Formalize `SubgroupPair`, `AchbiOptions`, and `PairedSubgroupInvolutionCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`paired-subgroup-involution.ts`):**
     - Implement `PairedSubgroupInvolutionCipher` class shell and `pairedSubgroupInvolution` helper function.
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
- **Target File:** `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Subgroup permutation table construction and fixed point detection.
     - Bi-directional character mapping.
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
  1. Run `bun test geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
