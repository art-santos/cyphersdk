# Issue 04: [Ticket 06] Red-Green Cycle: Autocorrelation Shift-Coincidence Function

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 6.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-24

---

## 1. Problem & Context (Why This Matters)
Kasiski examination requires identical plaintext $n$-grams to fall coincidentally on the same phase of a repeating polyalphabetic keyword. On short ciphertexts (under 100 characters) or highly irregular texts, repeated $n$-grams rarely appear, causing Kasiski examination to fail completely. 

Autocorrelation evaluates the shift-coincidence function $A(\tau) = \sum \mathbb{I}(v_i = v_{i+\tau})$ across all character offsets. When shifted by a multiple of the key length, the two sequences align to the same monoalphabetic substitution alphabet, producing a statistically significant burst of matching characters. Without an autocorrelation engine in Step 22 of the deciphering lifecycle, key period discovery on short historical ciphertexts is impossible.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`calculate-autocorrelation.types.ts`, `calculate-autocorrelation.test.ts`, `calculate-autocorrelation.ts`, `index.ts`) is implemented under `geometry/src/ciphers/profiling/autocorrelation/`.

It delivers `AutocorrelationProfile` and `calculateAutocorrelation`, providing:
1. **Shift-Coincidence Measurement:** Evaluates exact character matches $A(\tau)$ and rates $R(\tau)$ across lags $\tau \in [1, \text{maxLag}]$.
2. **Statistical Peak Detection:** Uses $Z$-score thresholding against lag baseline means to isolate periodic peaks.
3. **Dominant Period Extraction:** Identifies the fundamental repeating period and its harmonics.
4. **DevEx & Ergonomics:** Fluent query helpers (`.peakLags()`, `.hasPeakAtLag()`), visual ASCII chart generator (`.toChart()`), native iterability over lag records (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `calculate-autocorrelation.test.ts` covering all 8 developer scenarios: input overloads, coincidence rate calculation, $Z$-score peak detection, harmonic identification, fluent queries, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, and diagnostic chart formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AutocorrelationLagResult`, `AutocorrelationOptions`, and `AutocorrelationProfileInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `calculate-autocorrelation.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements shift-coincidence counters, mean/standard deviation computations, $Z$-score filtering, and fundamental period detection.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `calculateAutocorrelation` accepts `readonly number[]` or `string` alongside optional options.
- [x] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [x] Accurately calculates coincidence rate $R(\tau) = \frac{A(\tau)}{N - \tau}$ across lags $1 \dots \text{maxLag}$.
- [x] Detects cyclic key periods using $Z$-score peak thresholding.
- [x] Short inputs ($N < 4$) return empty lags gracefully without division by zero.
- [x] Native iterability (`for...of`, spread) and fluent period helpers (`peakLags()`) supported.
- [x] Visual ASCII chart generator (`toChart()`) produces readable terminal diagnostics.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-24 Autocorrelation Shift-Coincidence Function
- **Directory:** `tb-01-autocorrelation/`
- **Target Workspace:** `geometry/src/ciphers/profiling/autocorrelation/`
- **Target Files:**
  - `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.types.ts`
  - `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`
  - `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.ts`
  - `geometry/src/ciphers/profiling/autocorrelation/index.ts`
