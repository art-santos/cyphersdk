# Issue 01: [Ticket 08] Red-Green Cycle: Single Step Shift Quad (Caesar / Avgad)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-30

---

## 1. Problem & Context (Why This Matters)
The most ancient and fundamental monoalphabetic substitution is the cyclic shift, known classically in Latin as the Caesar cipher ($k = 3$) and in rabbinic Hebrew cryptanalysis as *Avgad* (אבגד, $k = 1$, where each letter is replaced by the letter immediately following it in alphabetical order). 

Without a dedicated, mathematically robust single-step shift component in Step 31 of the deciphering lifecycle operating strictly in Ring $\mathbb{Z}/22\mathbb{Z}$ with bijectivity guarantees, the SDK cannot process simple cyclic alphabetic ciphers or perform exhaustive 22-shift brute-force rotations.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`single-step-shift.types.ts`, `single-step-shift.test.ts`, `single-step-shift.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/single-step-shift/`.

It delivers `SingleStepShiftCipher` and `singleStepShift`, providing:
1. **Modular Cyclic Shifting:** Evaluates $c_j \equiv (w_j + k) \pmod m$ and inverse $w_j \equiv (c_j - k) \pmod m$ over Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Canonical Avgad Support:** Built-in presets for Hebrew $k=1$ (Avgad) and classical Caesar ($k=3$).
3. **Bijective Invertibility:** Roundtrip assertion $\text{decrypt}(\text{encrypt}(x)) === x$.
4. **DevEx & Ergonomics:** Fluent shift queries, exhaustive permutation generator (`.allPermutations()`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `single-step-shift.test.ts` covering all 8 developer scenarios: Avgad $k=1$, arbitrary shifts (positive/negative), bijective roundtrip, string/vector overloads, exhaustive 22-shift generator, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, empty input safety, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `ShiftPermutationResult`, `SingleStepShiftOptions`, and `SingleStepShiftCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `single-step-shift.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements modular addition/subtraction, bi-directional character translation, and exhaustive shift generator.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `SingleStepShiftCipher` accepts shift integer $k$ and modulus $m$ (default 22).
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced on all operations.
- [ ] Roundtrip identity verified: $\text{decrypt}(\text{encrypt}(x)) === x$.
- [ ] Both string and numerical vector inputs supported.
- [ ] `allPermutations()` returns exactly 22 distinct candidates for $m=22$.
- [ ] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-30 Single Step Shift Quad (Caesar / Avgad)
- **Directory:** `tb-01-single-step-shift/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/single-step-shift/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.types.ts`
  - `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`
  - `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.ts`
  - `geometry/src/ciphers/paradigm-1/single-step-shift/index.ts`
