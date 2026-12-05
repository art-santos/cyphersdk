# Issue 01: [Morphological Engine] Red-Green Cycle: `generateSpellingVariants` Component Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 4.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-12

---

## 1. Problem & Context (Why This Matters)
In biblical Hebrew epigraphy and medieval cipher manuscripts, orthography frequently alternates between defective (*Ktiv Kaser*, omitting matres lectionis such as ו and י) and plene (*Ktiv Male*, including them). For example, David is spelled either דוד (3 letters) or דויד (4 letters); holy is spelled קדש (3 letters) or קדוש (4 letters).

Cryptanalytic decryption algorithms fail to recognize valid biblical roots if they cannot expand words into their legitimate morphological spelling variants. The `@geometry/matrix-sdk` requires a pure morphological generator `generateSpellingVariants` serving as Step 6–7 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`spelling-variant-expansion.types.ts`, `spelling-variant-expansion.test.ts`, `spelling-variant-expansion.ts`, `index.ts`) is created under `geometry/src/linguistics/spelling-variant-expansion/`.

It delivers `generateSpellingVariants`, a paleographic expansion function with:
1. **Bidirectional Morphology:** Generates plene (*Male*) forms by inserting matres lectionis and defective (*Kaser*) forms by omitting them.
2. **Deduplication:** Guarantees all returned variants are unique and preserves the original input string.
3. **Execution Controls:** Configurable flags (`expandMale`, `reduceKaser`) and `maxVariants` limit.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing paleographic rules, complexity, and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `spelling-variant-expansion.test.ts` covering 6 scenarios: defective to plene expansion, plene to defective reduction, input preservation, deduplication, max variant limits, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `SpellingVariantOptions` and `GenerateSpellingVariantsFn` in `spelling-variant-expansion.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `spelling-variant-expansion.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements combinatorial vowel insertion and deletion logic with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `generateSpellingVariants("דוד")` includes `"דוד"` and `"דויד"`.
- [ ] `generateSpellingVariants("קדוש")` includes `"קדש"` and `"קדוש"`.
- [ ] Output array contains unique, deduplicated strings.
- [ ] Input word is always preserved in the result.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-spelling-variant-expansion`
*Path: `issues/01-spelling-variant-expansion/tb-01-spelling-variant-expansion/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with morphological rules.
  - `ci.md`: Deterministic automated step gates.
