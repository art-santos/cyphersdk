# Stage Execution Plan: TB-39 Syllabic Cancelling Nomenclator Quad (The Great Cipher of Louis XIV)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `syllabicCancellingNomenclator` and `GreatCipherNomenclator` domain entity quad under `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 33 of Paradigm 2: Homophonic Substitution & Syllabic Nomenclators), this component models Antoine & Bonaventure Rossignol's 17th-century *Great Cipher* (Grand Chiffre) of Louis XIV. Operating as a pushdown stack automaton, it decodes syllabic tokens into text while handling null trap codes and retroactive cancellation codes that delete the preceding syllable.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom syllabary dictionaries, null codes, and cancellation codes.
- Stack-based state machine tracking syllable pushes, pops, and nulls.
- Detailed step trace recording execution history (`result.trace`).
- Safe handling of stack underflow when cancellations occur on empty stacks.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/09-paradigm-2-homophonic/issues/03-cancelling-nomenclator/tb-01-cancelling-nomenclator/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Standard Syllabic Deciphering:**
     - **Given** a valid sequence of numeric syllable tokens, **When** deciphered, **Then** it produces the properly concatenated plaintext output.
  2. **Retroactive Cancellation (Pop Operation):**
     - **Given** token sequence `[101, 200, 333, 102]` where code 333 retroactively cancels previous code 200, **When** deciphered, **Then** the output is `join([dict[101], dict[102]])`.
  3. **Null Trap Code Ignorance:**
     - **Given** token sequences containing deliberate null distraction codes, **When** deciphered, **Then** nulls produce zero character output and increment `nullCount`.
  4. **Stack Underflow Safety:**
     - **Given** a cancellation code at the very start of a sequence when the stack is empty, **When** deciphered, **Then** it performs a safe no-op without throwing errors.
  5. **Multiple Consecutive Cancellations:**
     - **Given** multiple consecutive cancellation codes, **When** executed, **Then** corresponding multiple pops are executed in LIFO stack order.
  6. **Execution Step Trace:**
     - **Given** a deciphering execution, **When** examining `result.trace`, **Then** it records action (`push`, `pop`, `null`), processed token, and current stack state for every step.
  7. **Empty Input Safety:**
     - **Given** an empty token array `[]`, **When** deciphered, **Then** it returns an empty result object with zero counts.
  8. **Diagnostic Inspection:**
     - **Given** a deciphering result, **When** calling `.toString()` or `.toJSON()`, **Then** it produces formatted summary and JSON record.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.types.ts`
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.ts`
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/index.ts`
- **Action Requirements:**
  1. **Types (`syllabic-cancelling-nomenclator.types.ts`):**
     - Formalize `GreatCipherDictionary`, `CancellingOptions`, `DecipherStepTrace`, `CancellingNomenclatorResultInterface`, and `GreatCipherNomenclatorInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`syllabic-cancelling-nomenclator.ts`):**
     - Implement `GreatCipherNomenclator` class shell, `CancellingNomenclatorResult`, and `syllabicCancellingNomenclator`.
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
- **Target File:** `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pushdown stack state machine logic (push, pop with length guard, null pass-through).
     - Execution step trace builder.
     - Separator formatting.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
