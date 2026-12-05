# Stage Execution Plan: TB-27 Implied Key Regularity Scorer Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/implied-key-regularity/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `scoreImpliedKeyRegularity` and `ImpliedKeyRegularityProfile` domain entity quad under `geometry/src/ciphers/crib-dragging/implied-key-regularity/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 27 of Key Recovery), this component mathematically analyzes candidate keystream vectors extracted by crib dragging. It scores vectors for algebraic structure—identifying constant Caesar shifts, linear stepping progressions (Trithemius/rotors), or periodic keyword patterns in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw numerical vectors or strings.
- Native iterable ergonomics (`for (const delta of profile)`).
- Fluent classification helpers (`.isConstant()`, `.isLinearProgression()`, `.stepDelta`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/07-turing-crib-dragging/issues/02-implied-key-regularity/tb-01-implied-key-regularity/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts` (Crib dragging window reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Constant Key Classification:**
     - **Given** vector `[4, 4, 4, 4]`, **When** `scoreImpliedKeyRegularity` is called, **Then** it classifies as `'constant'` with score `1.0` and constant value `4`.
  2. **Linear Stepping Progression:**
     - **Given** vector `[2, 3, 4, 5]`, **When** scored, **Then** it classifies as `'linear-progression'` with score `0.95` and `stepDelta = 1`.
  3. **Modular Wrap-Around Stepping:**
     - **Given** vector `[20, 21, 0, 1]` in Ring $\mathbb{Z}/22\mathbb{Z}$, **When** scored, **Then** it identifies linear progression with `stepDelta = 1` wrapping across the ring boundary.
  4. **Noise Detection:**
     - **Given** random vector `[3, 17, 2, 19, 8]`, **When** scored, **Then** it classifies as `'noise'` with score $< 0.3$.
  5. **Short Vector Handling:**
     - **Given** an empty vector or single-element vector, **When** scored, **Then** it returns score `0.0` and `'noise'` without throwing errors.
  6. **Fluent API & Query Helpers:**
     - **Given** a regularity profile, **When** calling `.isConstant()`, `.isLinearProgression()`, or `.isNoise()`, **Then** it returns accurate boolean flags.
  7. **Native Iterable Ergonomics:**
     - **Given** a regularity profile, **When** iterated via `for...of` or spread `[...profile]`, **Then** it iterates over first-order modular differences $d_i$ and unpacks into an array.
  8. **Diagnostic Inspection:**
     - **Given** a regularity profile, **When** calling `.toString()`, `.toDebugTable()`, or `.toJSON()`, **Then** it produces formatted summary, aligned text breakdown, and JSON record.
- **Verification:** Execute `bun test geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.types.ts`
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.ts`
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/index.ts`
- **Action Requirements:**
  1. **Types (`implied-key-regularity.types.ts`):**
     - Formalize `RegularityClassification`, `RegularityOptions`, and `ImpliedKeyRegularityProfileInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`implied-key-regularity.ts`):**
     - Implement `ImpliedKeyRegularityProfile` class shell and `scoreImpliedKeyRegularity` factory function.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, profile class, and factory function.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure first-order modular difference computation $d_i = ((k_{i+1} - k_i) \pmod m + m) \pmod m$.
     - Regularity scoring logic (constant, linear step, partial linear step, noise).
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
  1. Run `bun test geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
