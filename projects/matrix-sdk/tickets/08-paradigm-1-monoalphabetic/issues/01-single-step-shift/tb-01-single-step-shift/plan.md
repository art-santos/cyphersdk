# Stage Execution Plan: TB-30 Single Step Shift Quad (Caesar / Avgad)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/single-step-shift/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `singleStepShift` and `SingleStepShiftCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/single-step-shift/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 31 of Paradigm 1: Monoalphabetic & Modular Involutions), this component executes arbitrary and single-step modular shifts ($c_j \equiv (w_j + k) \pmod m$) over Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`), including canonical Avgad ($k = 1$) and classical Caesar ($k = 3$).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting numerical shifts or factory methods (`fromShift()`).
- Native iterable ergonomics (`allPermutations(text)`).
- Roundtrip bijection guarantee: $\text{decrypt}(\text{encrypt}(x)) === x$.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/01-single-step-shift/tb-01-single-step-shift/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Avgad Single Step Shift ($k = 1$):**
     - **Given** shift cipher with $k=1$, **When** encrypting Hebrew characters, **Then** א (0) maps to ב (1), and ת (21) wraps to א (0).
  2. **Arbitrary Integer Shifts:**
     - **Given** positive shifts ($k = 3$), negative shifts ($k = -5$), or large modular shifts ($k = 45 \equiv 1 \pmod{22}$), **When** transforming text, **Then** symbols shift accurately by modular remainder.
  3. **Bijective Invertibility Roundtrip:**
     - **Given** any Hebrew text or numerical vector, **When** decrypting the encrypted output, **Then** $\text{decrypt}(\text{encrypt}(x)) === x$ holds identically.
  4. **String and Numerical Vector Overloads:**
     - **Given** string text or numerical vectors, **When** invoking `encrypt`/`decrypt` or `encryptVector`/`decryptVector`, **Then** both representation formats produce corresponding isomorphic outputs.
  5. **Exhaustive 22-Shift Permutations:**
     - **Given** an input text, **When** `allPermutations` is called, **Then** it yields exactly 22 distinct shift results for Ring $\mathbb{Z}/22\mathbb{Z}$.
  6. **Safe Ring Modulo Invariant:**
     - **Given** negative shift parameters or vector entries, **When** modular additions are evaluated, **Then** arithmetic adheres strictly to Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Empty String & Vector Safety:**
     - **Given** empty string `""` or empty vector `[]`, **When** processed, **Then** empty results are returned gracefully without error.
  8. **Diagnostic Inspection:**
     - **Given** a `SingleStepShiftCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.types.ts`
  - `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.ts`
  - `geometry/src/ciphers/paradigm-1/single-step-shift/index.ts`
- **Action Requirements:**
  1. **Types (`single-step-shift.types.ts`):**
     - Formalize `ShiftPermutationResult`, `SingleStepShiftOptions`, and `SingleStepShiftCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`single-step-shift.ts`):**
     - Implement `SingleStepShiftCipher` class shell and `singleStepShift` helper function.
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
- **Target File:** `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Shift arithmetic $(w_j + k) \pmod m$ with safe positive modulo.
     - Decryption inverse $(c_j - k) \pmod m$.
     - String character code / alphabet indexing mapping.
     - Exhaustive permutation generator.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
