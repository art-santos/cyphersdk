# Stage Execution Plan: TB-28 Automated Dictionary Crib Solver Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/automated-crib-solver/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `solveAutomatedCribs` and `AutomatedCribSolver` domain entity quad under `geometry/src/ciphers/crib-dragging/automated-crib-solver/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 28 of Key Recovery), this component combines the sliding-window differential key extractor (Step 26) and implied key regularity scorer (Step 27) with a dictionary of high-probability Hebrew root words and covenant toponyms. It sweeps all cribs across candidate ciphertexts, prunes contradictions, scores mathematical regularity, and returns ranked key hypotheses.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom dictionaries or canonical Hebrew crib lists.
- Native iterable ergonomics (`for (const hyp of result)`).
- Fluent hypothesis helpers (`.bestHypothesis()`, `.filterByConfidence()`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/07-turing-crib-dragging/issues/03-automated-crib-solver/tb-01-automated-crib-solver/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts` (Crib dragging window reference).
3. `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.types.ts` (Regularity scoring reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Dictionary Sweep:**
     - **Given** Caesar/Vigenère ciphertext containing a canonical crib word (e.g. `'יהוה'`), **When** `solveAutomatedCribs` sweeps the dictionary, **Then** it locates the correct offset and recovers the implied key.
  2. **Confidence Ranking & Sorting:**
     - **Given** multiple candidate crib placements, **When** results are compiled, **Then** hypotheses are sorted strictly descending by confidence, weighting longer cribs and high regularity scores.
  3. **Contradiction Filtering:**
     - **Given** crib offsets causing Banburismus self-encryption crashes, **When** filtered under `allowSelfEncryption === false`, **Then** contradictory offsets are completely excluded from the result set.
  4. **Threshold Pruning:**
     - **Given** a confidence threshold `minConfidenceThreshold`, **When** pruning executes, **Then** all hypotheses below threshold are discarded.
  5. **Fluent API & Best Match:**
     - **Given** a `CribSolverResult`, **When** calling `.bestHypothesis()` or `.filterByConfidence(0.8)`, **Then** it returns the top candidate or high-confidence subset.
  6. **Native Iterable Ergonomics:**
     - **Given** a `CribSolverResult`, **When** iterated via `for...of` or spread `[...result]`, **Then** it yields `CribHypothesis` objects in descending order and unpacks into an array.
  7. **Safe Ring Modulo Invariant:**
     - **Given** modular difference calculations, **When** negative values occur, **Then** values wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  8. **Diagnostic Inspection:**
     - **Given** a `CribSolverResult`, **When** calling `.toString()`, `.toDebugTable()`, or `.toJSON()`, **Then** it produces formatted summary, aligned text table, and JSON record.
- **Verification:** Execute `bun test geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.types.ts`
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.ts`
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/index.ts`
- **Action Requirements:**
  1. **Types (`automated-crib-solver.types.ts`):**
     - Formalize `CribHypothesis`, `AutomatedCribSolverOptions`, and `AutomatedCribSolverResultInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`automated-crib-solver.ts`):**
     - Implement `AutomatedCribSolverResult` class shell and `solveAutomatedCribs` factory function.
     - Export `CANONICAL_HEBREW_CRIBS` constant array.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, result class, factory function, and canonical crib list.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Multi-crib loop sweeping `CribDraggingEngine` across dictionary words.
     - Contradiction filtration.
     - Implied key regularity scoring via `scoreImpliedKeyRegularity`.
     - Length-weighted confidence formula $S \cdot (1 - \frac{1}{1 + k})$.
     - Sorting and threshold pruning.
     - Safe modulo arithmetic for Ring $\mathbb{Z}/22\mathbb{Z}$.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toDebugTable()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
