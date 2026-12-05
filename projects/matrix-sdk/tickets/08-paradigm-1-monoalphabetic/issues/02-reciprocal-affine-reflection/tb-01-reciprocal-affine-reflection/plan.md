# Stage Execution Plan: TB-31 Reciprocal Affine Reflection Quad (Atbash)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `reciprocalAffineReflection` and `ReciprocalAffineReflectionCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 32 of Paradigm 1: Monoalphabetic & Modular Involutions), this component executes the ancient biblical Atbash cipher ($c_j \equiv (21 - w_j) \pmod{22}$). Because it is a strict mathematical involution ($f(f(x)) = x$), encryption and decryption are identical reciprocal operations.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom alphabet modulus or Hebrew default ($m=22$).
- Native iterable ergonomics (`for (const pair of cipher)` yielding all 11 reflection pairs).
- Verified mathematical involution invariant: `transform(transform(x)) === x`.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/02-reciprocal-affine-reflection/tb-01-reciprocal-affine-reflection/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Biblical Atbash Proofs:**
     - **Given** canonical biblical ciphertexts "ששך" (Jer 25:26) and "לב קמי" (Jer 51:1), **When** Atbash reflection is applied, **Then** outputs decode to "בבל" (Babel) and "כשדים" (Kasdim).
  2. **Mathematical Involution Invariant:**
     - **Given** any input string or numerical vector, **When** Atbash is applied twice, **Then** `transform(transform(x)) === x` is asserted.
  3. **Disjoint Pair Exhaustion:**
     - **Given** the 22 Hebrew consonants, **When** partitioned into reciprocal pairs, **Then** exactly 11 disjoint pairs are formed (א $\leftrightarrow$ ת, ב $\leftrightarrow$ ש, etc.).
  4. **String and Numerical Vector Overloads:**
     - **Given** strings or numerical vectors, **When** invoking `transform` or `transformVector`, **Then** both input formats reflect consistently into their counterparts.
  5. **Safe Ring Modulo Invariant:**
     - **Given** modular reflection formula $f(x) = (21 - x) \pmod{22}$, **When** negative or out-of-range indices are provided, **Then** values map safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  6. **Native Iterable Ergonomics:**
     - **Given** an `AtbashCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it yields all 11 `AtbashPair` objects and unpacks into an array.
  7. **Empty String & Vector Safety:**
     - **Given** empty inputs `""` or `[]`, **When** transformed, **Then** empty outputs are returned without error.
  8. **Diagnostic Inspection:**
     - **Given** an `AtbashCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.types.ts`
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.ts`
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/index.ts`
- **Action Requirements:**
  1. **Types (`reciprocal-affine-reflection.types.ts`):**
     - Formalize `AtbashPair`, `AtbashOptions`, and `ReciprocalAffineReflectionCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`reciprocal-affine-reflection.ts`):**
     - Implement `ReciprocalAffineReflectionCipher` class shell and `reciprocalAffineReflection` helper function.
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
- **Target File:** `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Affine reflection formula $((m - 1) - w_j) \pmod m$.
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
  1. Run `bun test geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
