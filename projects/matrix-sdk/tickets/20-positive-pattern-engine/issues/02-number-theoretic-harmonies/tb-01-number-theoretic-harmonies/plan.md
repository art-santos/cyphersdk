# Stage Execution Plan: TB-111 Number Theoretic Harmonies Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `analyzeNumberTheoreticHarmonies` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 44 of the 50-step deciphering lifecycle. It identifies deep number-theoretic harmonies within cipher matrix sums, specifically evaluating triangular number resonance ($T_{88} = 3916$), Fibonacci factorizations ($3916 = 44 \times F_{11}$ where $F_{11} = 89$), Sophie Germain / Safe Prime structures ($2459 \to 4919$), and digital root modulo-9 characteristics.

The implementation must deliver exceptional Developer Experience (DevEx):
- Precise detection of triangular numbers via quadratic test $\sqrt{8n + 1}$.
- Identification of Fibonacci integer factorizations.
- Prime factorization and Sophie Germain verification.
- Deep immutability of returned report (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Number-theoretic invariants and formulas).
3. `geometry/NUMERICAL_PATTERNS_AND_SYMMETRIES.md` (Harmonic mathematical proofs).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Canonical 3916 Triangular Verification:**
     - **Given** integer 3916, **when** `analyzeNumberTheoreticHarmonies` is called, **then** assert `isTriangular === true` and `triangularIndex === 88` ($T_{88} = \frac{88 \times 89}{2} = 3916$).
  2. **Non-Triangular Identification:**
     - **Given** non-triangular integer 3915, **when** analyzed, **then** assert `isTriangular === false` and `triangularIndex === undefined`.
  3. **Fibonacci Factorization:**
     - **Given** 3916, **when** Fibonacci factor analysis is executed, **then** assert it detects prime factor $F_{11} = 89$ with multiplier 44 ($3916 = 44 \times 89$).
  4. **Digital Root Modulo 9:**
     - **Given** 3916, **when** computing its digital root, **then** assert `digitalRoot === 1` ($3+9+1+6 = 19 \to 1+9 = 10 \to 1$).
  5. **Sophie Germain / Safe Prime Pair:**
     - **Given** prime number 2459, **when** prime harmonies are checked, **then** assert `isSophieGermainPrime === true` and `sophieGermainSafePrime === 4919` ($2 \times 2459 + 1 = 4919$).
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.types.ts`
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.ts`
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/index.ts`
- **Action Requirements:**
  1. **Types (`number-theoretic-harmonies.types.ts`):**
     - Formalize `NumberTheoreticHarmoniesReport` and `AnalyzeNumberTheoreticHarmoniesFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`number-theoretic-harmonies.ts`):**
     - Scaffold function `analyzeNumberTheoreticHarmonies(value: number): NumberTheoreticHarmoniesReport`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining triangular test, Fibonacci factorization, Sophie Germain primality, complexity, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or throwing errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export function and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.ts`
- **Action Requirements:**
  1. Implement triangular number test using integer square root check on $8n + 1$.
  2. Implement Fibonacci factor scanning.
  3. Implement digital root calculation via $(n - 1) \pmod 9 + 1$.
  4. Implement primality check for Sophie Germain pair verification.
  5. Deeply freeze report object.
  6. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
