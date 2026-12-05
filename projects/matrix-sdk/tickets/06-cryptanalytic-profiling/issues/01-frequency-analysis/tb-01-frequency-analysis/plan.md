# Stage Execution Plan: TB-21 Frequency Distribution & Chi-Squared Goodness-of-Fit Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/profiling/frequency-analysis/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `calculateFrequencyDistribution` and `FrequencyDistributionProfile` domain entity quad under `geometry/src/ciphers/profiling/frequency-analysis/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 19 of Cryptanalytic Profiling), this component provides foundational statistical unigram character profiling. It bridges text normalization entities (`Phrase`, `WordGroup`, `CipherWord`) with downstream hypothesis classifiers (`calculateIndexOfCoincidence`, `calculateEntropyAndDivergence`) and automated monoalphabetic solvers (Caesar/Avgad, Atbash, Albam, Affine).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
- Native iterable ergonomics (`for...of`, `[...profile]`, `.at(index)`).
- Fluent statistical queries (`.topN(n)`, `.chiSquaredAgainst()`, `.isConsistentWith(distribution, alpha)`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/06-cryptanalytic-profiling/issues/01-frequency-analysis/tb-01-frequency-analysis/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction Overloads:**
     - **Given** a Hebrew consonantal text or numerical vector in Ring $\mathbb{Z}/22\mathbb{Z}$, **When** `calculateFrequencyDistribution` is invoked, **Then** it calculates exact symbol counts and ordinal bins.
     - **Given** empty input (`""` or `[]`), **When** `calculateFrequencyDistribution` is called, **Then** it returns a graceful zeroed profile without division by zero or errors.
  2. **Relative Frequency Invariant:**
     - **Given** any valid non-empty input sequence of length $N$, **When** relative frequencies are summed across all symbols, **Then** the total sum must equal $1.0 \pm 10^{-6}$.
  3. **Pearson's $\chi^2$ Goodness-of-Fit:**
     - **Given** observed counts matching a known textbook distribution, **When** $\chi^2$ is evaluated, **Then** it computes $\chi^2 = \sum \frac{(O_i - E_i)^2}{E_i}$ with degrees of freedom $df = m - 1$ ($df = 21$ for Hebrew 22 letters) and tests against critical value $\alpha = 0.05$ ($32.67$).
  4. **Fluent API & Query Methods:**
     - **Given** a computed frequency profile, **When** calling `.topN(3)` or `.getFrequency(symbol)`, **Then** it returns the top 3 highest-frequency entries sorted descending or the exact relative frequency (0 for absent symbols).
  5. **Native Iterable Ergonomics:**
     - **Given** a frequency profile, **When** iterated via `for...of`, spread `[...profile]`, or indexed with `.at(0)`, **Then** it yields `FrequencyEntry` items in descending frequency order and returns the highest-frequency entry at index 0.
  6. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative integers or out-of-range values, **When** ingested, **Then** symbols wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Deep Immutability:**
     - **Given** a generated `FrequencyDistributionProfile`, **When** mutation of `profile.frequencies` is attempted, **Then** `Object.isFrozen(profile.frequencies)` is true and mutations throw or fail silently.
  8. **Diagnostic Inspection:**
     - **Given** a valid frequency profile, **When** calling `.toString()`, `.toDebugTable()`, or `.toJSON()`, **Then** it produces aligned text summary, ASCII table, and JSON-serializable records.
- **Verification:** Execute `bun test geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts`
  - `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.ts`
  - `geometry/src/ciphers/profiling/frequency-analysis/index.ts`
- **Action Requirements:**
  1. **Types (`calculate-frequency-distribution.types.ts`):**
     - Formalize `FrequencyEntry`, `FrequencyAnalysisOptions`, and `FrequencyDistributionProfileInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`calculate-frequency-distribution.ts`):**
     - Implement `FrequencyDistributionProfile` class shell and `calculateFrequencyDistribution` factory function.
     - Export canonical constants `HEBREW_LETTER_FREQUENCIES_22` and `ENGLISH_LETTER_FREQUENCIES_26`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, profile class, factory function, and baseline distribution constants.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure frequency accumulator over input array/string.
     - Compute observed counts $O_i$, expected counts $E_i = N \cdot p_i$, and Pearson statistic $\chi^2$.
     - Compute degrees of freedom $df$ and hypothesis consistency flag.
     - Safe modulo arithmetic for Ring $\mathbb{Z}/22\mathbb{Z}$.
     - Deep freezing with `Object.freeze()` on all internal collections.
     - Diagnostic formatting (`toString()`, `toDebugTable()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
