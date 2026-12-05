# Issue 02: [Ticket 07] Red-Green Cycle: Implied Key Regularity Scorer

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 7.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-27

---

## 1. Problem & Context (Why This Matters)
Crib dragging produces a candidate keystream vector at every non-contradictory offset. In a long ciphertext, dozens of candidate windows may mathematically fit a single crib without obvious letter crashes. 

To determine which window corresponds to the true plaintext alignment, the SDK needs an automated algebraic evaluator that inspects the implied key vector. Historical ciphers employ keys with deliberate mathematical structure: constant shifts (Caesar / Avgad), arithmetic stepping progressions (Trithemius Tabula Recta or mechanical rotor disks), or dictionary words. Without an implied key regularity scorer in Step 27 of the deciphering lifecycle, the automated solver cannot prioritize true key alignments over noise.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`implied-key-regularity.types.ts`, `implied-key-regularity.test.ts`, `implied-key-regularity.ts`, `index.ts`) is implemented under `geometry/src/ciphers/crib-dragging/implied-key-regularity/`.

It delivers `ImpliedKeyRegularityProfile` and `scoreImpliedKeyRegularity`, providing:
1. **First-Order Modular Differences:** Evaluates $d_i = (k_{i+1} - k_i) \pmod m$ with safe modular wrap-around in Ring $\mathbb{Z}/22\mathbb{Z}$.
2. **Algebraic Classification:** Classifies keys into `'constant'`, `'linear-progression'`, `'periodic'`, or `'noise'`.
3. **Regularity Scoring:** Computes confidence scores $S \in [0.0, 1.0]$.
4. **DevEx & Ergonomics:** Fluent classification queries (`.isConstant()`, `.isLinearProgression()`), native iterability over step deltas (`for...of`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `implied-key-regularity.test.ts` covering all 8 developer scenarios: constant shift detection, linear stepping progression, modular wrap-around, noise rejection, short vector edge cases, fluent classification queries, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `RegularityClassification`, `RegularityOptions`, and `ImpliedKeyRegularityProfileInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `implied-key-regularity.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements modular difference algorithms, step delta extraction, and classification scoring.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `scoreImpliedKeyRegularity` accepts `readonly number[]` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced across all differences.
- [ ] Accurately detects constant vectors ($k_i = c$) with score $1.0$.
- [ ] Accurately detects linear stepping sequences ($k_{i+1} - k_i \equiv \delta \pmod m$) including modular wrap-around ($[20, 21, 0, 1]$).
- [ ] Vectors with length $< 2$ return neutral score and `'noise'` safely.
- [ ] Native iterability over step deltas and fluent classification checks supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-27 Implied Key Regularity Scorer
- **Directory:** `tb-01-implied-key-regularity/`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/implied-key-regularity/`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.types.ts`
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.ts`
  - `geometry/src/ciphers/crib-dragging/implied-key-regularity/index.ts`
