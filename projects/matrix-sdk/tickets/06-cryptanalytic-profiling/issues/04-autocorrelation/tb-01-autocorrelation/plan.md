# Stage Execution Plan: TB-24 Autocorrelation Shift-Coincidence Function Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/profiling/autocorrelation/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `calculateAutocorrelation` and `AutocorrelationProfile` domain entity quad under `geometry/src/ciphers/profiling/autocorrelation/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 22 of Cryptanalytic Profiling), this component executes the shift-coincidence autocorrelation function $A(\tau) = \sum \mathbb{I}(v_i = v_{i+\tau})$. It discovers periodicities in ciphertexts and rotor keystreams where Kasiski examination fails due to short text length or absence of repeated $n$-grams.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
- Native iterable ergonomics (`for...of`, `[...profile]`, `.at(index)`).
- Fluent period queries (`.peakLags()`, `.hasPeakAtLag()`, `.dominantPeriod`).
- Visual inspection via ASCII sparkline/chart (`.toChart()`, `.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/06-cryptanalytic-profiling/issues/04-autocorrelation/tb-01-autocorrelation/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.types.ts` (Kasiski comparison reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction Overloads:**
     - **Given** periodic ciphertext with key length 4 or a numerical token vector, **When** `calculateAutocorrelation` is called, **Then** it computes exact coincidence counts $A(\tau)$ across lags $1 \dots \text{maxLag}$.
     - **Given** short input ($N < 4$), **When** evaluated, **Then** it gracefully returns an empty lags profile without errors.
  2. **Coincidence Rate & Peak Invariants:**
     - **Given** computed coincidence counts $A(\tau)$, **When** calculating rate $R(\tau) = \frac{A(\tau)}{N - \tau}$, **Then** $R(\tau) \in [0.0, 1.0]$ for all valid lags, and multiples of key period $L$ exhibit significant peaks ($Z \ge 2.0$).
  3. **Peak Detection & Dominant Period:**
     - **Given** autocorrelation data for a periodic sequence (e.g. period 5), **When** peak analysis runs, **Then** it detects harmonic peaks at lags 5, 10, 15 and identifies 5 as the fundamental dominant period.
  4. **Fluent API & Period Helpers:**
     - **Given** an `AutocorrelationProfile`, **When** calling `.peakLags()` or `.hasPeakAtLag(4)`, **Then** it returns an array of detected peak lag indices and boolean indicators accurately.
  5. **Native Iterable Ergonomics:**
     - **Given** an `AutocorrelationProfile`, **When** iterated via `for...of` or spread `[...profile]`, **Then** it yields `AutocorrelationLagResult` objects and unpacks into an array.
  6. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative integers, **When** ingested, **Then** values wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Deep Immutability:**
     - **Given** a generated `AutocorrelationProfile`, **When** mutation of `profile.lags` is attempted, **Then** `Object.isFrozen(profile.lags)` is true and mutation fails.
  8. **Diagnostic Inspection & ASCII Chart:**
     - **Given** an `AutocorrelationProfile`, **When** calling `.toString()`, `.toChart()`, or `.toJSON()`, **Then** it outputs formatted summary string, visual ASCII curve, and JSON record.
- **Verification:** Execute `bun test geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.types.ts`
  - `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.ts`
  - `geometry/src/ciphers/profiling/autocorrelation/index.ts`
- **Action Requirements:**
  1. **Types (`calculate-autocorrelation.types.ts`):**
     - Formalize `AutocorrelationLagResult`, `AutocorrelationOptions`, and `AutocorrelationProfileInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`calculate-autocorrelation.ts`):**
     - Implement `AutocorrelationProfile` class shell and `calculateAutocorrelation` factory function.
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
- **Target File:** `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure shift-coincidence counter $A(\tau) = \sum \mathbb{I}(v_i = v_{i+\tau})$ across lags.
     - Mean $\mu_R$ and standard deviation $\sigma_R$ calculation across observed rates.
     - $Z$-score calculation $Z(\tau) = \frac{R(\tau) - \mu_R}{\sigma_R}$ and peak thresholding.
     - Smallest fundamental period extraction.
     - Safe modulo arithmetic for Ring $\mathbb{Z}/22\mathbb{Z}$.
     - Deep freezing with `Object.freeze()`.
     - ASCII chart generator and diagnostic formatters.
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
