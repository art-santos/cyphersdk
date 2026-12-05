# Issue 02: [Matrix Optics] Red-Green Cycle: `isolateLastLetter` Optics Quad (Sofei Tevot)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 5.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-17

---

## 1. Problem & Context (Why This Matters)
In Semitic and classical cryptanalysis, telestics (*Sofei Tevot*, סוֹפֵי תֵּבוֹת) extract the terminal letter of each word in a sequence to discover encoded acrostic messages, authorial signatures, or divine names.

Because words in natural language have varying row lengths $L_i$, the terminal letter does not sit at a uniform column index, but rather at dynamic coordinate $L_i - 1$. A naive constant-index column slice fails catastrophically on ragged text. The `@geometry/matrix-sdk` requires a pure generic optical lens `isolateLastLetter` to execute Step 12 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`isolate-last-letter.types.ts`, `isolate-last-letter.test.ts`, `isolate-last-letter.ts`, `index.ts`) is created under `geometry/src/core/optics/isolate-last-letter/`.

It delivers `isolateLastLetter`, a telestic projection function with:
1. **Dynamic Ragged Column Extraction:** Extracts $\mathbf{a}_{\text{last}} = (w_{0, L_0 - 1}, \dots, w_{m-1, L_{m-1} - 1})$ across numbers or strings.
2. **Boundary Defense:** Safely handles variable-length rows, single-letter words, and empty rows.
3. **Deep Immutability:** Returned array is frozen with `Object.freeze()`.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing telestic projection mathematics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `isolate-last-letter.test.ts` covering 6 scenarios: ragged numerical matrices, ragged string matrices, empty rows with `skipEmptyRows: true`, empty matrix inputs, immutability, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `IsolateLetterOptions` and generic `IsolateLastLetterFn` in `isolate-last-letter.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `isolate-last-letter.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements projection logic extracting `row[row.length - 1]` with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Extracts $r_i[L_i - 1]$ for each non-empty row.
- [ ] Correctly handles ragged matrices where rows have differing lengths.
- [ ] Correctly handles single-element rows where first and last characters coincide.
- [ ] Skips empty inner rows when configured with `skipEmptyRows: true`.
- [ ] Returned array is deeply frozen.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/optics/isolate-last-letter/isolate-last-letter.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-isolate-last-letter`
*Path: `issues/02-isolate-last-letter/tb-01-isolate-last-letter/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with telestic projection formulas.
  - `ci.md`: Deterministic automated step gates.
