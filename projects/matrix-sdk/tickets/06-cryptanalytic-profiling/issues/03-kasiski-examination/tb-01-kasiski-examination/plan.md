# Stage Execution Plan: TB-23 Kasiski Key Length Examination Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/profiling/kasiski-examination/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `calculateKasiskiKeyLength` and `KasiskiExaminationResult` domain entity quad under `geometry/src/ciphers/profiling/kasiski-examination/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 21 of Cryptanalytic Profiling), this component executes Friedrich Kasiski's repeated $n$-gram distance examination to deduce keyword period $L$ in polyalphabetic ciphers.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
- Native iterable ergonomics (`for...of`, `[...result]`, `.at(index)`).
- Fluent period queries (`.topKeyLengths()`, `.hasPeriod()`, `.bestCandidate`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/06-cryptanalytic-profiling/issues/03-kasiski-examination/tb-01-kasiski-examination/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.types.ts` (IoC classification reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction Overloads:**
     - **Given** ciphertext with repeated $n$-grams or a numerical token vector, **When** `calculateKasiskiKeyLength` is called, **Then** it extracts exact positions, repeating sub-slices, and intervals.
     - **Given** short input ($N < 6$), **When** evaluated, **Then** it returns an empty examination result gracefully without throwing.
  2. **Interval Calculation & Factorization:**
     - **Given** repeated $n$-gram occurrences at indices $[0, 15, 30]$, **When** intervals are computed and factored, **Then** pairwise intervals $[15, 30, 15]$ are identified with common factors $3$ and $5$.
  3. **Period Candidate Scoring & Ranking:**
     - **Given** computed factor occurrences, **When** candidate periods are evaluated, **Then** candidates are scored by hit count, ranked in descending order, and confidence values sum to $1.0 \pm 10^{-6}$.
  4. **Fluent API & Period Queries:**
     - **Given** a `KasiskiExaminationResult`, **When** calling `.topKeyLengths(2)` or `.hasPeriod(5)`, **Then** it returns the top 2 ranked period numbers and accurately indicates presence of period 5.
  5. **Native Iterable Ergonomics:**
     - **Given** a `KasiskiExaminationResult`, **When** iterated via `for...of` or spread `[...result]`, **Then** it yields discovered `NGramRepeat` items and unpacks into an array.
  6. **Safe Ring Modulo Invariant:**
     - **Given** numerical vectors with negative numbers, **When** ingested, **Then** elements wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Boundary Handling & Overlaps:**
     - **Given** overlapping $n$-grams, **When** scanned, **Then** it handles boundary conditions without duplicate counting or infinite loops.
  8. **Diagnostic Inspection:**
     - **Given** a `KasiskiExaminationResult`, **When** calling `.toString()`, `.toDebugTable()`, or `.toJSON()`, **Then** it formats human-readable summary, ASCII table, and JSON representation.
- **Verification:** Execute `bun test geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.types.ts`
  - `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.ts`
  - `geometry/src/ciphers/profiling/kasiski-examination/index.ts`
- **Action Requirements:**
  1. **Types (`calculate-kasiski-key-length.types.ts`):**
     - Formalize `NGramRepeat`, `PeriodCandidate`, `KasiskiOptions`, and `KasiskiExaminationResultInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`calculate-kasiski-key-length.ts`):**
     - Implement `KasiskiExaminationResult` class shell and `calculateKasiskiKeyLength` factory function.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, result class, and factory function.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure $n$-gram sliding window indexer across lengths $[\text{minGram}, \text{maxGram}]$.
     - Pairwise interval computation $\Delta = p_k - p_j$.
     - Divisor scoring and normalized confidence calculation.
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
  1. Run `bun test geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
