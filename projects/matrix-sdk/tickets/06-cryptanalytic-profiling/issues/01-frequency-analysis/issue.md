# Issue 01: [Ticket 06] Red-Green Cycle: Frequency Distribution & Chi-Squared Goodness-of-Fit

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 6.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-21

---

## 1. Problem & Context (Why This Matters)
Cryptanalysis of monoalphabetic and polyalphabetic substitutions requires empirical measurement of unigram character frequencies. When deciphering ancient manuscripts or Hebrew matrices, cryptanalysts must determine whether an unknown vector or string exhibits natural linguistic frequency distributions (e.g. classical Hebrew or biblical Greek) or flat, uniform distributions characteristic of polyalphabetic substitution or pseudorandom keystreams. 

Without an automated statistical goodness-of-fit engine operating in Step 19 of the deciphering lifecycle, hypothesis ranking, cipher classification, and automated deciphering cannot proceed objectively.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`calculate-frequency-distribution.types.ts`, `calculate-frequency-distribution.test.ts`, `calculate-frequency-distribution.ts`, `index.ts`) is implemented under `geometry/src/ciphers/profiling/frequency-analysis/`.

It delivers `FrequencyDistributionProfile` and `calculateFrequencyDistribution`, providing:
1. **Flexible Input Overloads:** Ingests either raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Statistical Rigor:** Computes symbol counts, percentages, relative frequencies summing to $1.0$, and Pearson's $\chi^2$ statistic against reference distributions.
3. **Canonical Reference Distributions:** Built-in frequency baselines for Biblical Hebrew (22 letters) and English (26 letters).
4. **DevEx & Ergonomics:** Fluent query helpers (`.topN()`, `.getFrequency()`, `.isConsistentWith()`), native iterability (`for...of`, `[...profile]`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `calculate-frequency-distribution.test.ts` covering all 8 developer scenarios: input overloads, relative frequency sum invariant, Pearson $\chi^2$ goodness-of-fit, fluent queries, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, deep immutability, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `FrequencyEntry`, `FrequencyAnalysisOptions`, and `FrequencyDistributionProfileInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `calculate-frequency-distribution.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements pure frequency counting, Pearson formula $\sum \frac{(O_i - E_i)^2}{E_i}$, and baseline distributions.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `calculateFrequencyDistribution` accepts `readonly number[]` or `string` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [ ] Relative frequencies sum to $1.0 \pm 10^{-6}$ when text length $N > 0$.
- [ ] Pearson's $\chi^2$ calculation matches formula: $\chi^2 = \sum_{i=1}^{m} \frac{(O_i - N \cdot p_i)^2}{N \cdot p_i}$.
- [ ] Built-in reference tables `HEBREW_LETTER_FREQUENCIES_22` and `ENGLISH_LETTER_FREQUENCIES_26`.
- [ ] Empty input ($N=0$) returns zeroed profile without throwing or dividing by zero.
- [ ] Native iterability (`for...of`, spread) and fluent queries (`topN(n)`) supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-21 Frequency Distribution & Chi-Squared Goodness-of-Fit
- **Directory:** `tb-01-frequency-analysis/`
- **Target Workspace:** `geometry/src/ciphers/profiling/frequency-analysis/`
- **Target Files:**
  - `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts`
  - `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`
  - `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.ts`
  - `geometry/src/ciphers/profiling/frequency-analysis/index.ts`
