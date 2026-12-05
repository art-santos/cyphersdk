# Stage Execution Plan: TB-22 Index of Coincidence Evaluation Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/profiling/index-of-coincidence/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `calculateIndexOfCoincidence` and `IndexOfCoincidenceProfile` domain entity quad under `geometry/src/ciphers/profiling/index-of-coincidence/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 20 of Cryptanalytic Profiling), this component provides William F. Friedman's Index of Coincidence ($\text{IoC}$) test. It determines whether a ciphertext is monoalphabetic, polyalphabetic, or pseudorandom noise, and estimates key period $k$.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
- Native iterable ergonomics (`for...of`, `[...profile]`, `.at(index)`).
- Fluent classification helpers (`.isMonoalphabetic()`, `.isPolyalphabetic()`, `.estimateKeyLength()`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/06-cryptanalytic-profiling/issues/02-index-of-coincidence/tb-01-index-of-coincidence/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts` (Frequency distribution reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction Overloads:**
     - **Given** a Hebrew text or numerical vector in Ring $\mathbb{Z}/22\mathbb{Z}$, **When** `calculateIndexOfCoincidence` is invoked, **Then** it calculates exact $\text{IoC} = \frac{\sum f_i(f_i-1)}{N(N-1)}$.
     - **Given** empty input or $N \le 1$, **When** evaluated, **Then** it gracefully returns $\text{IoC} = 0$ without division by zero.
  2. **Monoalphabetic vs Polyalphabetic Classification:**
     - **Given** plaintext Hebrew text, **When** classified, **Then** $\text{IoC} \approx 0.077 \pm 0.01$ and classification is `'monoalphabetic'`.
     - **Given** Vigenère polyalphabetic ciphertext with period 7, **When** classified, **Then** $\text{IoC} < 0.052$ and classification is `'polyalphabetic'`.
     - **Given** random uniform distribution, **When** classified, **Then** $\text{IoC} \approx 1/22 \approx 0.045$ and classification is `'random'`.
  3. **Friedman Key Length Estimation:**
     - **Given** polyalphabetic ciphertext of known period $L=5$, **When** `estimateKeyLength` is executed, **Then** it produces estimated $\hat{k} \approx 5 \pm 1$ clamped between $1$ and $N$.
  4. **Normalized $\text{IoC}$ Invariant:**
     - **Given** observed $\text{IoC}$, **When** normalized for alphabet size $c=22$, **Then** $\text{IoC}_{\text{norm}} = c \cdot \text{IoC}$ is exactly satisfied.
  5. **Fluent API & Classification Methods:**
     - **Given** an `IndexOfCoincidenceProfile`, **When** calling `.isMonoalphabetic()`, `.isPolyalphabetic()`, or `.isRandom()`, **Then** it returns boolean flags matching the classification.
  6. **Native Iterable Ergonomics:**
     - **Given** an `IndexOfCoincidenceProfile`, **When** iterated via `for...of`, spread `[...profile]`, or indexed with `.at(0)`, **Then** it yields per-character coincidence contribution entries and unpacks cleanly into an array.
  7. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative numbers, **When** ingested, **Then** values wrap correctly into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  8. **Diagnostic Inspection:**
     - **Given** an `IndexOfCoincidenceProfile`, **When** calling `.toString()`, `.toDebugTable()`, or `.toJSON()`, **Then** it formats aligned diagnostic text summary, ASCII table, and JSON record.
- **Verification:** Execute `bun test geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.types.ts`
  - `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.ts`
  - `geometry/src/ciphers/profiling/index-of-coincidence/index.ts`
- **Action Requirements:**
  1. **Types (`calculate-index-of-coincidence.types.ts`):**
     - Formalize `CipherClassification`, `CoincidenceEntry`, `IoCOptions`, and `IndexOfCoincidenceProfileInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`calculate-index-of-coincidence.ts`):**
     - Implement `IndexOfCoincidenceProfile` class shell and `calculateIndexOfCoincidence` factory function.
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
- **Target File:** `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure frequency accumulator and Friedman formula $\frac{\sum f_i(f_i-1)}{N(N-1)}$.
     - Division-by-zero guards for $N \le 1$.
     - Classification boundaries matching Hebrew ($0.077$) and English ($0.068$) baselines.
     - Friedman key length estimation formula with clamping.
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
  1. Run `bun test geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
