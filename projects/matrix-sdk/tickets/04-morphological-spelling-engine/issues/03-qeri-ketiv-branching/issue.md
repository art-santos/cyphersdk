# Issue 03: [Morphological Engine] Red-Green Cycle: `evaluateQeriKetiv` Component Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 4.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-14

---

## 1. Problem & Context (Why This Matters)
In biblical Hebrew codices (such as Codex Leningradensis and Aleppo Codex), scribes noted dual readings: what is written in the consonantal text (*Ketiv*, כתיב) and what is read or vocalized in liturgical tradition (*Qeri*, קרי). Classic examples include Pentateuchal archaisms (`נער` $\to$ `נערה`), pronoun variations (`הוא` $\to$ `היא`), and perpetual substitutions.

A geometric cryptanalysis engine analyzing ancient texts must explore hypotheses across both branches of textual transmission, since an enciphered passage might align with either the consonantal written form or the liturgical spoken reading. The `@geometry/matrix-sdk` requires a pure evaluator `evaluateQeriKetiv` to power Step 9 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`qeri-ketiv-branching.types.ts`, `qeri-ketiv-branching.test.ts`, `qeri-ketiv-branching.ts`, `index.ts`) is created under `geometry/src/linguistics/qeri-ketiv-branching/`.

It delivers `evaluateQeriKetiv`, a scribal textual variance branching function with:
1. **Combinatorial Branching:** Evaluates occurrences of scribal variants across a phrase, generating $2^K$ candidate hypotheses.
2. **Deterministic Tracking:** Every `BranchingHypothesis` records applied `QeriKetivSubstitution` records with origin word index and variant forms.
3. **Custom Dictionary Support:** Extensible with user-supplied scribal variant dictionaries.
4. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing Masoretic textual variance algorithms and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `qeri-ketiv-branching.test.ts` covering 6 scenarios: canonical scribal substitutions, multiple variants in a verse ($2^2=4$ branches), zero-variant baseline preservation, max branches limits, custom dictionary overrides, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `QeriKetivSubstitution`, `BranchingHypothesis`, `QeriKetivOptions`, and `EvaluateQeriKetivFn` in `qeri-ketiv-branching.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `qeri-ketiv-branching.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements combinatorial matching and hypothesis generation with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [x] Known Ketiv tokens branch into both Ketiv and Qeri versions.
- [x] Phrase with 2 independent Qeri-Ketiv tokens yields 4 distinct branched combinations.
- [x] Phrase with zero Qeri-Ketiv tokens returns a single identical baseline branch.
- [x] Each branch records the origin word index, Ketiv form, and Qeri form.
- [x] Returned arrays are deeply frozen against mutation.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-qeri-ketiv-branching`
*Path: `issues/03-qeri-ketiv-branching/tb-01-qeri-ketiv-branching/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with Masoretic scribal contracts.
  - `ci.md`: Deterministic automated step gates.
