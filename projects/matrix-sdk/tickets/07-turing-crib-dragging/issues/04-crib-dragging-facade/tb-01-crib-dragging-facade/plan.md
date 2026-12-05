# Stage Execution Plan: TB-29 Crib Dragging Facade Barrel Export Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the unified `CribAnalysisFacade`, `runCribAnalysis`, and top-level barrel export under `geometry/src/ciphers/crib-dragging/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 29 of Key Recovery), this component provides the high-level public surface uniting sliding window differential key extraction, implied key regularity scoring, and dictionary sweeping. It connects the lower-level Banburismus mechanics directly to top-level `CipherSDK` consumption and historical deciphering workflows.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting custom options or defaults.
- Native iterable ergonomics (`for (const hyp of analysis)`).
- Fluent key and plaintext recovery queries (`analysis.topHypothesis`, `analysis.probablePlaintext`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/07-turing-crib-dragging/issues/04-crib-dragging-facade/tb-01-crib-dragging-facade/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts` (Engine types).
3. `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.types.ts` (Regularity types).
4. `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.types.ts` (Solver types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Unified Barrel Re-exports:**
     - **Given** package import `@geometry/matrix-sdk`, **When** importing crib dragging primitives (`dragCrib`, `CribDraggingEngine`, `scoreImpliedKeyRegularity`, `solveAutomatedCribs`, `CANONICAL_HEBREW_CRIBS`), **Then** all symbols are available and strongly typed.
  2. **End-to-End Key Recovery:**
     - **Given** ciphertext encrypted under a Caesar shift or periodic key, **When** `runCribAnalysis` executes, **Then** it automatically recovers the key and returns the top hypothesis.
  3. **Probable Plaintext Reconstruction:**
     - **Given** an analysis result with a confident key hypothesis, **When** accessing `analysis.probablePlaintext`, **Then** it provides decoded string preview.
  4. **Fluent API & Helpers:**
     - **Given** an analysis result, **When** calling `.hasKeyWithConfidence(0.8)`, **Then** it returns true when confident key exists and false otherwise.
  5. **Native Iterable Ergonomics:**
     - **Given** an analysis result, **When** iterated via `for...of` or spread `[...analysis]`, **Then** it yields `CribHypothesis` objects in order and unpacks into an array.
  6. **Safe Ring Modulo Invariant:**
     - **Given** modular difference calculations, **When** negative integers occur, **Then** values wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Empty & Degenerate Input Safety:**
     - **Given** empty ciphertext, **When** analysed, **Then** it returns an empty analysis report without throwing errors.
  8. **Diagnostic Inspection:**
     - **Given** an analysis result, **When** calling `.toString()` or `.toDebugTable()`, **Then** it produces aligned diagnostic view and formatted summary.
- **Verification:** Execute `bun test geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/crib-dragging-facade.types.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-facade.ts`
  - `geometry/src/ciphers/crib-dragging/index.ts`
- **Action Requirements:**
  1. **Types (`crib-dragging-facade.types.ts`):**
     - Formalize `CribAnalysisReportInterface` and `CribAnalysisOptions`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`crib-dragging-facade.ts`):**
     - Implement `CribAnalysisReport` and `CribAnalysisFacade` class shells, and `runCribAnalysis` factory function.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all child modules and facade elements cleanly.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/crib-dragging/crib-dragging-facade.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Connect solver results to report wrapper.
     - Implement probable plaintext decryption using top recovered key vector.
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
  1. Run `bun test geometry/src/ciphers/crib-dragging/crib-dragging.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
