# Stage Execution Plan: TB-05 `verifyAlphabetAxiom` Component Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/domain/axioms/verify-alphabet-axiom/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `verifyAlphabetAxiom` Function-as-a-Component quad under `geometry/src/domain/axioms/verify-alphabet-axiom/`.

In the `@geometry/matrix-sdk` architecture, `verifyAlphabetAxiom` guarantees that symbol-to-integer mappings for Hebrew ($\mathbb{Z}/22\mathbb{Z}$), Greek, and Latin alphabets satisfy strict mathematical bijectivity, valid moduli ($m \ge 2$), and complete coverage without missing keys across the **50-step deciphering lifecycle**.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and mathematical specifications).
2. `geometry/src/domain/errors/index.ts` (Domain error hierarchy, `InvalidModulusError`, and `UnmappedNumberError`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the validation contract across 6 distinct scenarios:
  1. **Scenario 1 (Invalid Modulus Rejection):**
     - Given an alphabet table with `modulus: 1`, `modulus: 0`, or `modulus: -5`.
     - When validated via `verifyAlphabetAxiom`.
     - Then it fails with `InvalidModulusError` reporting modulus must be $\ge 2$.
  2. **Scenario 2 (Missing Key or Unmapped Number Detection):**
     - Given a 22-letter alphabet table missing index `10`.
     - When validated via `verifyAlphabetAxiom`.
     - Then it fails with `UnmappedNumberError` identifying missing integer key `10`.
  3. **Scenario 3 (Bijection Violation & Duplicate Tokens):**
     - Given a table where two indices map to the same character token (non-injective).
     - When validated with `{ requireBijection: true }`.
     - Then it fails with `UnmappedNumberError`.
  4. **Scenario 4 (Zero-Indexed vs One-Indexed Verification):**
     - Given a 0-indexed table tested with `{ zeroIndexed: false }` (1-indexed expectation).
     - When validated via `verifyAlphabetAxiom`.
     - Then it fails indicating unmapped index.
  5. **Scenario 5 (Valid Hebrew 22-Letter Alphabet Pass):**
     - Given a complete bijective 22-letter Hebrew alphabet table.
     - When validated via `verifyAlphabetAxiom`.
     - Then it succeeds with `Effect.succeed(table)`.
  6. **Scenario 6 (Safe Hebrew Modulo Ring Z/22Z Verification):**
     - Assert that residue lookups follow `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.types.ts`
  - `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.ts`
  - `geometry/src/domain/axioms/verify-alphabet-axiom/index.ts`
- **Action Requirements:**
  1. **Types (`verify-alphabet-axiom.types.ts`):**
     - Formalize `AlphabetTable`, `AlphabetVerificationOptions`, and `VerifyAlphabetAxiomFn`.
     - Strict `readonly` modifiers on all properties and Map references. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton (`verify-alphabet-axiom.ts`):**
     - Implement function stub using `Effect.fail(new InvalidModulusError({ message: "Curry-Howard stub", modulus: 0 }))`.
     - Satisfy the **Documentation Law**: Exhaustive TSDoc annotations on every type and function detailing bijection mathematics ($f: \mathcal{D} \to \Sigma$), complexity ($O(m)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Re-export `verifyAlphabetAxiom` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement deterministic validation logic:
     - Check `table.modulus >= 2`; return `Effect.fail(new InvalidModulusError(...))` if false.
     - Determine expected domain indices: `0..m-1` if `zeroIndexed`, else `1..m`.
     - Verify every domain integer exists in `table.numToChar` with non-empty string value; return `Effect.fail(new UnmappedNumberError(...))` if missing.
     - If `requireBijection: true`, verify `table.numToChar.size === table.modulus` and `table.charToNum.size === table.modulus`.
     - Return `Effect.succeed(table)`.
  2. Strict preservation of frozen signatures established in Phase 2.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
