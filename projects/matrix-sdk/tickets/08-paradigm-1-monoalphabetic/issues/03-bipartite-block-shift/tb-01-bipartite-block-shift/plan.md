# Stage Execution Plan: TB-32 Bipartite Block Shift Quad (Albam / ROT11)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/bipartite-block-shift/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `bipartiteBlockShift` and `BipartiteBlockShiftCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/bipartite-block-shift/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 33 of Paradigm 1: Monoalphabetic & Modular Involutions), this component executes the ancient Semitic Albam cipher ($c_j \equiv (w_j + 11) \pmod{22}$). By splitting the alphabet into two equal blocks and shifting each letter by half the alphabet size, Albam forms an involution ($f(f(x)) \equiv x$).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom even modulus (Hebrew $m=22$ / ROT11 or Latin $m=26$ / ROT13).
- Native iterable ergonomics (`for (const pair of cipher)` yielding all 11 bipartite pairs).
- Verified mathematical involution invariant: `transform(transform(x)) === x`.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/03-bipartite-block-shift/tb-01-bipartite-block-shift/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Albam Pairs Proof:**
     - **Given** canonical plaintext "אלבם", **When** Albam bipartite shift is applied, **Then** the output is "לכשת" (א $\leftrightarrow$ ל, ב $\leftrightarrow$ מ).
  2. **Mathematical Involution Invariant:**
     - **Given** any input string or vector, **When** Albam shift is applied twice, **Then** `transform(transform(x)) === x` is asserted.
  3. **Disjoint Pair Exhaustion:**
     - **Given** the 22-letter Hebrew alphabet, **When** mapped under Albam, **Then** exactly 11 disjoint pairs partition the alphabet.
  4. **Odd Modulus Rejection:**
     - **Given** an odd modulus (e.g. $m=21$), **When** attempting to instantiate an Albam cipher, **Then** it throws a typed error.
  5. **String and Numerical Vector Overloads:**
     - **Given** string text or numerical vectors, **When** invoking `transform` or `transformVector`, **Then** both formats produce identical bipartite shifts.
  6. **Safe Ring Modulo Invariant:**
     - **Given** modular additions $f(x) = (x + 11) \pmod{22}$, **When** negative inputs or wrap-around occurs, **Then** values adhere strictly to Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Native Iterable Ergonomics:**
     - **Given** an `AlbamCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it iterates over all 11 `AlbamPair` objects and unpacks into an array.
  8. **Diagnostic Inspection:**
     - **Given** an `AlbamCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.types.ts`
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.ts`
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/index.ts`
- **Action Requirements:**
  1. **Types (`bipartite-block-shift.types.ts`):**
     - Formalize `AlbamPair`, `AlbamOptions`, and `BipartiteBlockShiftCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`bipartite-block-shift.ts`):**
     - Implement `BipartiteBlockShiftCipher` class shell and `bipartiteBlockShift` helper function.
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
- **Target File:** `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Half-block computation $h = m / 2$ and odd modulus validation.
     - Block shift formula $(w_j + h) \pmod m$.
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
  1. Run `bun test geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
