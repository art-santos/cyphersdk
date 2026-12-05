# Issue 03: [Ticket 06] Red-Green Cycle: Kasiski Key Length Examination

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 6.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-23

---

## 1. Problem & Context (Why This Matters)
When cryptanalyzing periodic polyalphabetic ciphers (such as Vigenère, Trithemius, or stepped rotor permutations), knowing the exact key length $L$ decomposes an intractable multi-alphabet puzzle into $L$ independent, easily solved monoalphabetic Caesar streams. 

Friedrich Kasiski's method examines repeated sequences ($n$-grams, $n \ge 3$) that arise when identical plaintext words coincide with identical key phases. The physical distances between these repetitions are multiples of the key period $L$. Without an automated Kasiski examination component in Step 21 of the deciphering lifecycle, polyalphabetic cryptanalysis remains manual and guesswork-driven.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`calculate-kasiski-key-length.types.ts`, `calculate-kasiski-key-length.test.ts`, `calculate-kasiski-key-length.ts`, `index.ts`) is implemented under `geometry/src/ciphers/profiling/kasiski-examination/`.

It delivers `KasiskiExaminationResult` and `calculateKasiskiKeyLength`, providing:
1. **$N$-Gram Repetition Detector:** Locates repeating substrings across configurable lengths $[\text{minGram}, \text{maxGram}]$.
2. **Interval Calculation & Factorization:** Computes exact intervals between matching instances and tallies divisor multiples.
3. **Period Confidence Scoring:** Computes normalized likelihood scores for candidate key periods.
4. **DevEx & Ergonomics:** Fluent query helpers (`.topKeyLengths()`, `.hasPeriod()`), native iterability over discovered repetitions (`for...of`, `[...result]`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `calculate-kasiski-key-length.test.ts` covering all 8 developer scenarios: input overloads, interval calculation, period candidate ranking, fluent API methods, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, overlap handling, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `NGramRepeat`, `PeriodCandidate`, `KasiskiOptions`, and `KasiskiExaminationResultInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `calculate-kasiski-key-length.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements $n$-gram detection, interval difference evaluation, and candidate period divisor scoring.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `calculateKasiskiKeyLength` accepts `readonly number[]` or `string` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [ ] Accurately detects repeated $n$-grams and computes position intervals $\Delta = p_k - p_j$.
- [ ] Scores and ranks candidate key periods by common divisor frequency.
- [ ] Short inputs ($N < 2 \times \text{minGramLength}$) gracefully return empty results without crashing.
- [ ] Native iterability (`for...of`, spread) and fluent period helpers (`topKeyLengths()`) supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-23 Kasiski Key Length Examination
- **Directory:** `tb-01-kasiski-examination/`
- **Target Workspace:** `geometry/src/ciphers/profiling/kasiski-examination/`
- **Target Files:**
  - `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.types.ts`
  - `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`
  - `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.ts`
  - `geometry/src/ciphers/profiling/kasiski-examination/index.ts`
