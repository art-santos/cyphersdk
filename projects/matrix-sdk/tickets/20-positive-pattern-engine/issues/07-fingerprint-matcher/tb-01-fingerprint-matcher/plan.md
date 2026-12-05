# Stage Execution Plan: TB-116 Cipher Fingerprint Matcher Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `generateCipherFingerprint` and `compareFingerprints` component quad under `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 45 of the 50-step deciphering lifecycle. It synthesizes all discovered algebraic, number-theoretic, polygonal, keystone, and Eulerian graph invariants into a unified, serializable `CipherFingerprint` and measures statistical congruence against canonical invariant targets.

The implementation must deliver exceptional Developer Experience (DevEx):
- Composite fingerprint generation unifying disparate pattern engine subsystems.
- Weighted statistical scoring function across algebraic (40%), geometric (30%), and topological (30%) dimensions.
- Authentication gating evaluating against user-defined or default threshold (0.90).
- Deep immutability of returned fingerprints and comparisons (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Authoritative invariants: 3916, 1690, 92).
3. `geometry/src/core/grid/grid.types.ts` (`GridData`).
4. `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`.
5. `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.types.ts`.
6. `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.types.ts`.

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Canonical Fingerprint Generation:**
     - **Given** a canonical decrypted matrix and verified paths, **when** `generateCipherFingerprint` is executed, **then** assert it produces a fingerprint with grand total $3916$, corners $1690$, and anti-diagonal $92$.
  2. **Self-Comparison Perfect Score:**
     - **Given** an authentic fingerprint $f$, **when** comparing against itself via `compareFingerprints(f, f)`, **then** assert `overallScore === 1.0` and `isAuthenticated === true`.
  3. **Discrepancy Detection:**
     - **Given** a perturbed matrix fingerprint compared against the canonical fingerprint, **when** evaluated, **then** assert `overallScore < 1.0` and `discrepancies` contains descriptive differences.
  4. **Custom Authentication Threshold:**
     - **Given** a score of $0.85$ and threshold $0.90$, **when** compared, **then** assert `isAuthenticated === false`; when threshold is $0.80$, then assert `isAuthenticated === true`.
  5. **Deep Immutability:**
     - **Given** a fingerprint and comparison result, **when** inspected, **then** assert the fingerprint object and comparison result are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.types.ts`
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.ts`
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/index.ts`
- **Action Requirements:**
  1. **Types (`fingerprint-matcher.types.ts`):**
     - Formalize `CipherFingerprint`, `FingerprintComparison`, `FingerprintGenerationInput`, and function types.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`fingerprint-matcher.ts`):**
     - Scaffold functions `generateCipherFingerprint` and `compareFingerprints`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining composite fingerprint synthesis, weighted scoring metrics, complexity $O(N^2)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or throwing errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function bodies.
  3. **Barrel Export (`index.ts`):**
     - Re-export functions and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.ts`
- **Action Requirements:**
  1. Implement fingerprint generation extracting algebraic, keystone, and Eulerian metrics.
  2. Implement comparison scoring weighting algebraic (0.4), geometric (0.3), and topological (0.3).
  3. Deeply freeze all output objects and arrays.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
