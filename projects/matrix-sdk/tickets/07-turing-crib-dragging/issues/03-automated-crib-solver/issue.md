# Issue 03: [Ticket 07] Red-Green Cycle: Automated Dictionary Crib Solver

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 7.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-28

---

## 1. Problem & Context (Why This Matters)
Manual crib dragging requires an analyst to hypothesize candidate words one by one and visually inspect the extracted keystreams. In complex or fragmented epigraphic texts, a single ciphertext may contain any of dozens of standard covenant words, toponyms, or divine epithets. 

An automated dictionary crib solver operationalizes the Banburismus pipeline: it ingests a lexicon of high-probability words, sweeps all cribs across the entire ciphertext, filters out contradiction crashes, evaluates implied key regularity, and ranks the resulting key hypotheses. Without an automated solver in Step 28 of the deciphering lifecycle, known-word cryptanalysis across large corpora is prohibitively laborious.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`automated-crib-solver.types.ts`, `automated-crib-solver.test.ts`, `automated-crib-solver.ts`, `index.ts`) is implemented under `geometry/src/ciphers/crib-dragging/automated-crib-solver/`.

It delivers `AutomatedCribSolver` and `solveAutomatedCribs`, providing:
1. **Multi-Crib Dictionary Sweep:** Sweeps whole lexicons (including built-in `CANONICAL_HEBREW_CRIBS`) across ciphertexts.
2. **Contradiction-Free Key Ranking:** Eliminates Banburismus crashes and scores surviving placements with length bonuses.
3. **Hypothesis Sorting & Filtering:** Sorts hypotheses by confidence and filters candidates below confidence thresholds.
4. **DevEx & Ergonomics:** Fluent hypothesis helpers (`.bestHypothesis()`, `.filterByConfidence()`), native iterability (`for...of`, `[...result]`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `automated-crib-solver.test.ts` covering all 8 developer scenarios: dictionary sweep, confidence ranking, contradiction exclusion, threshold pruning, fluent best match helpers, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `CribHypothesis`, `AutomatedCribSolverOptions`, and `AutomatedCribSolverResultInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `automated-crib-solver.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements multi-crib loop, contradiction pruning, regularity scoring, and length-weighted confidence sorting.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `solveAutomatedCribs` accepts `readonly number[]` or `string` alongside optional dictionary and options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [ ] Accurately discovers embedded crib words and scores regularity of implied keys.
- [ ] Hypotheses sorted strictly in descending order of confidence.
- [ ] Placements causing Banburismus crashes are pruned.
- [ ] Native iterability (`for...of`, spread) and fluent best match helpers supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-28 Automated Dictionary Crib Solver
- **Directory:** `tb-01-automated-crib-solver/`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/automated-crib-solver/`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.types.ts`
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.ts`
  - `geometry/src/ciphers/crib-dragging/automated-crib-solver/index.ts`
