# Issue 05: [Ticket 06] Red-Green Cycle: Entropy & KL Divergence Scorer

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 6.5
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-25

---

## 1. Problem & Context (Why This Matters)
When automated deciphering engines generate candidate decryptions across millions of permutations, the system needs an information-theoretic criterion to discriminate genuine linguistic text from pseudo-random garbage. 

Claude Shannon's information entropy $H(X)$ measures the unpredictability of a message (in bits per symbol). Kullback-Leibler divergence $D_{KL}(P \parallel Q)$ measures the relative entropy or statistical distance between the candidate text's letter distribution and expected classical Biblical Hebrew. Without an entropy and KL divergence scoring quad in Step 23 of the deciphering lifecycle, the downstream negative selection sieve cannot automatically filter out unviable decryption candidates.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`calculate-entropy-divergence.types.ts`, `calculate-entropy-divergence.test.ts`, `calculate-entropy-divergence.ts`, `index.ts`) is implemented under `geometry/src/ciphers/profiling/entropy-divergence/`.

It delivers `EntropyDivergenceProfile` and `calculateEntropyAndDivergence`, providing:
1. **Shannon Entropy Calculation:** Computes entropy $H(X)$ in bits, maximum entropy $H_{\max} = \log_2(m)$, and entropy ratio $\eta$.
2. **Kullback-Leibler Divergence:** Computes $D_{KL}(P \parallel Q)$ with Laplace epsilon smoothing, guaranteeing $D_{KL} \ge 0$.
3. **Linguistic Plausibility Evaluation:** Calculates perplexity $2^{H(X)}$ and offers `.isNaturalLanguage(threshold)` validation.
4. **DevEx & Ergonomics:** Fluent query helpers, native iterability over per-symbol divergence entries (`for...of`, `[...profile]`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `calculate-entropy-divergence.test.ts` covering all 8 developer scenarios: input overloads, Shannon entropy bounds, KL divergence non-negativity, perplexity computation, fluent classification, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `SymbolDivergenceEntry`, `EntropyOptions`, and `EntropyDivergenceProfileInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `calculate-entropy-divergence.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements probability distribution calculations, Shannon entropy in bits, and Laplace-smoothed KL divergence.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `calculateEntropyAndDivergence` accepts `readonly number[]` or `string` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [ ] Correctly computes Shannon entropy $H(X)$ bounded by $[0, \log_2(m)]$.
- [ ] KL divergence $D_{KL}(P \parallel Q) \ge 0.0$ strictly verified (Gibbs' inequality).
- [ ] Handles zero-probability symbols with $0 \log_2(0) = 0$ convention without producing `NaN` or `-Infinity`.
- [ ] Native iterability (`for...of`, spread) and fluent classification checks supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-25 Entropy & KL Divergence Scorer
- **Directory:** `tb-01-entropy-divergence/`
- **Target Workspace:** `geometry/src/ciphers/profiling/entropy-divergence/`
- **Target Files:**
  - `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.types.ts`
  - `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`
  - `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.ts`
  - `geometry/src/ciphers/profiling/entropy-divergence/index.ts`
