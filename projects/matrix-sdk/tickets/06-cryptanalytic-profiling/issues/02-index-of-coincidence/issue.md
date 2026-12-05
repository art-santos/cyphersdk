# Issue 02: [Ticket 06] Red-Green Cycle: Index of Coincidence Evaluation

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 6.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-22

---

## 1. Problem & Context (Why This Matters)
In classical cryptanalysis, determining whether a ciphertext was produced by a monoalphabetic substitution, a polyalphabetic substitution, or random transposition is the first decisive fork in the deciphering pipeline. 

William F. Friedman's Index of Coincidence ($\text{IoC}$) provides an objective, invariant measure of the non-uniformity of character frequencies. In Hebrew manuscripts ($c = 22$), monoalphabetic ciphertexts exhibit $\text{IoC} \approx 0.077 - 0.080$, whereas polyalphabetic ciphertexts flatten toward random coincidence $\approx 0.045$. Without an automated $\text{IoC}$ evaluation component in Step 20 of the deciphering lifecycle, the SDK cannot automate cipher classification or estimate keyword lengths.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`calculate-index-of-coincidence.types.ts`, `calculate-index-of-coincidence.test.ts`, `calculate-index-of-coincidence.ts`, `index.ts`) is implemented under `geometry/src/ciphers/profiling/index-of-coincidence/`.

It delivers `IndexOfCoincidenceProfile` and `calculateIndexOfCoincidence`, providing:
1. **Accurate Friedman $\text{IoC}$:** Evaluates unigraph coincidence probability $\frac{\sum f_i(f_i-1)}{N(N-1)}$ and normalized coincidence $\text{IoC}_{\text{norm}} = c \cdot \text{IoC}$.
2. **Automated Cipher Classification:** Classifies input as `'monoalphabetic'`, `'polyalphabetic'`, or `'random'`.
3. **Friedman Key Length Estimation:** Calculates $\hat{k}$ based on observed vs expected coincidence.
4. **DevEx & Ergonomics:** Fluent query helpers (`.isMonoalphabetic()`, `.isPolyalphabetic()`), native iterability (`for...of`, `[...profile]`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `calculate-index-of-coincidence.test.ts` covering all 8 developer scenarios: input overloads, classification accuracy, Friedman key length estimation, normalized $\text{IoC}$ invariant, fluent API methods, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `CipherClassification`, `CoincidenceEntry`, `IoCOptions`, and `IndexOfCoincidenceProfileInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `calculate-index-of-coincidence.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements unigraph coincidence counting, Friedman classification thresholds, and key length estimation formula.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `calculateIndexOfCoincidence` accepts `readonly number[]` or `string` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [ ] Correctly identifies monoalphabetic Hebrew text ($\text{IoC} \ge 0.065$) vs polyalphabetic ($\text{IoC} < 0.055$).
- [ ] Friedman key length estimation accurately estimates keyword period on polyalphabetic tests.
- [ ] Handles edge cases $N \le 1$ gracefully without division by zero.
- [ ] Native iterability (`for...of`, spread) and fluent classification checks supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-22 Index of Coincidence Evaluation
- **Directory:** `tb-01-index-of-coincidence/`
- **Target Workspace:** `geometry/src/ciphers/profiling/index-of-coincidence/`
- **Target Files:**
  - `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.types.ts`
  - `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`
  - `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.ts`
  - `geometry/src/ciphers/profiling/index-of-coincidence/index.ts`
