# Issue 03: [Ticket 09] Red-Green Cycle: Syllabic Cancelling Nomenclator Quad (The Great Cipher of Louis XIV)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 9.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-39

---

## 1. Problem & Context (Why This Matters)
Antoine and Bonaventure Rossignol created the *Great Cipher* (Grand Chiffre) of Louis XIV, an unbreakable cipher that confounded cryptanalysts for over two centuries until Étienne Bazeries broke it in the 1890s. Beyond standard syllabic homophones, the Great Cipher incorporated trap codes (nulls) and retroactive cancellation codes (e.g. 333 / "delete preceding syllable").

Without a pushdown-automaton state machine component in Step 33 of the deciphering lifecycle, the SDK cannot decipher historical texts with control codes, null chaff, or retroactive deletions.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`syllabic-cancelling-nomenclator.types.ts`, `syllabic-cancelling-nomenclator.test.ts`, `syllabic-cancelling-nomenclator.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/`.

It delivers `GreatCipherNomenclator` and `syllabicCancellingNomenclator`, providing:
1. **Pushdown Automaton State Machine:** Evaluates syllable pushes, cancellation pops, and null skips.
2. **Execution Step Trace:** Records detailed step-by-step history of stack transitions.
3. **Underflow Protection:** Handles stray cancellation codes on empty stacks safely without throwing.
4. **DevEx & Ergonomics:** Fluent cipher instantiation, step tracing (`result.trace`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `syllabic-cancelling-nomenclator.test.ts` covering all 8 developer scenarios: standard syllabic decoding, retroactive cancellation pops, null code skipping, stack underflow safety, consecutive cancellations, step trace verification, empty input safety, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `GreatCipherDictionary`, `CancellingOptions`, `DecipherStepTrace`, `CancellingNomenclatorResultInterface`, and `GreatCipherNomenclatorInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper function in `syllabic-cancelling-nomenclator.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements pushdown stack automaton, cancellation pop logic with underflow guard, and execution trace builder.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `GreatCipherNomenclator` correctly decodes syllabic number sequences into plaintext strings.
- [x] Cancellation codes reliably delete the preceding decoded syllable from the stack.
- [x] Null codes produce zero characters in output and increment `nullCount`.
- [x] Cancellation on empty stack executes as safe no-op without throwing.
- [x] Execution trace records exact stack state at each token step.
- [x] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-39 Syllabic Cancelling Nomenclator Quad (The Great Cipher of Louis XIV)
- **Directory:** `tb-01-cancelling-nomenclator/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.types.ts`
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.ts`
  - `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/index.ts`
