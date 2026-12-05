# Stage Execution Plan: TB-25 Entropy & KL Divergence Scorer Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/profiling/entropy-divergence/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `calculateEntropyAndDivergence` and `EntropyDivergenceProfile` domain entity quad under `geometry/src/ciphers/profiling/entropy-divergence/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 23 of Cryptanalytic Profiling), this component evaluates Shannon entropy $H(X)$ in bits and relative entropy / Kullback-Leibler divergence $D_{KL}(P_{\text{observed}} \parallel Q_{\text{biblical}})$ against classical linguistic baselines. It validates candidate decryptions for linguistic plausibility before passing them to the negative selection sieve.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
- Native iterable ergonomics (`for...of`, `[...profile]`, `.at(index)`).
- Fluent information queries (`.isNaturalLanguage()`, `.shannonEntropy`, `.klDivergence`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/06-cryptanalytic-profiling/issues/05-entropy-divergence/tb-01-entropy-divergence/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts` (Frequency distribution reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction Overloads:**
     - **Given** a Hebrew text or numerical token vector, **When** `calculateEntropyAndDivergence` is invoked, **Then** it computes exact Shannon entropy in bits and KL divergence against Biblical Hebrew frequencies.
     - **Given** empty input ($N=0$), **When** evaluated, **Then** it returns a graceful zeroed profile without `NaN` or `-Infinity`.
  2. **Shannon Entropy Bounds & Invariants:**
     - **Given** a uniform distribution over 22 Hebrew letters, **When** entropy is computed, **Then** $H(X) \approx \log_2(22) \approx 4.4594$ bits.
     - **Given** degenerate single-letter repeated text, **When** computed, **Then** $H(X) = 0.0$ bits, and entropy ratio $\eta = H(X) / H_{\max} \in [0.0, 1.0]$.
  3. **Kullback-Leibler Divergence Non-Negativity:**
     - **Given** empirical and reference distributions, **When** KL divergence is computed, **Then** $D_{KL}(P \parallel Q) \ge 0.0$ under Gibbs' inequality, and $D_{KL}(P \parallel P) \approx 0.0$ when observed matches reference exactly.
  4. **Perplexity Calculation:**
     - **Given** computed entropy $H(X)$, **When** calculating perplexity, **Then** perplexity equals $2^{H(X)}$.
  5. **Fluent API & Linguistic Classification:**
     - **Given** an `EntropyDivergenceProfile`, **When** calling `.isNaturalLanguage(0.4)`, **Then** it returns true for authentic Biblical Hebrew and false for random ciphertext.
  6. **Native Iterable Ergonomics:**
     - **Given** an `EntropyDivergenceProfile`, **When** iterated via `for...of` or spread `[...profile]`, **Then** it yields `SymbolDivergenceEntry` objects and unpacks into an array.
  7. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative integers, **When** ingested, **Then** symbols wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  8. **Diagnostic Inspection:**
     - **Given** an `EntropyDivergenceProfile`, **When** calling `.toString()`, `.toDebugTable()`, or `.toJSON()`, **Then** it outputs formatted summary string, ASCII table, and JSON record.
- **Verification:** Execute `bun test geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.types.ts`
  - `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.ts`
  - `geometry/src/ciphers/profiling/entropy-divergence/index.ts`
- **Action Requirements:**
  1. **Types (`calculate-entropy-divergence.types.ts`):**
     - Formalize `SymbolDivergenceEntry`, `EntropyOptions`, and `EntropyDivergenceProfileInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`calculate-entropy-divergence.ts`):**
     - Implement `EntropyDivergenceProfile` class shell and `calculateEntropyAndDivergence` factory function.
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
- **Target File:** `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure probability accumulator over alphabet symbols.
     - Shannon entropy formula $-\sum p_i \log_2(p_i)$ with $0 \log_2(0) = 0$ convention.
     - Laplace-smoothed KL divergence computation $\sum P_\varepsilon(i) \log_2 \frac{P_\varepsilon(i)}{Q_\varepsilon(i)}$.
     - Perplexity $2^{H(X)}$ and entropy ratio.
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
  1. Run `bun test geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
