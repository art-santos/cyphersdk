# Issue 01: [Matrix Optics] Red-Green Cycle: `isolateFirstLetter` Optics Quad (Rashei Tevot)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 5.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-16

---

## 1. Problem & Context (Why This Matters)
In Hebrew scribal cryptanalysis, acrostics (*Rashei Tevot*, רָאשֵׁי תֵּבוֹת) extract the initial letter of each word in a passage to decode enciphered keywords, divine epithets, or secret authorial signatures.

Without an authoritative, boundary-safe optical projection function, processing ragged text rows or empty lines causes out-of-bounds indexing crashes. The `@geometry/matrix-sdk` requires a pure generic optical lens `isolateFirstLetter` that projects column 0 across all word vectors, executing Step 11 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`isolate-first-letter.types.ts`, `isolate-first-letter.test.ts`, `isolate-first-letter.ts`, `index.ts`) is created under `geometry/src/core/optics/isolate-first-letter/`.

It delivers `isolateFirstLetter`, an acrostic projection function with:
1. **Generic Column Projection:** Extracts $\mathbf{a}_{\text{first}} = (w_{0,0}, w_{1,0}, \dots, w_{m-1, 0})$ over numbers or strings.
2. **Boundary Defense:** Safely handles ragged matrices and empty rows via `skipEmptyRows` option.
3. **Deep Immutability:** Returned array is frozen with `Object.freeze()`.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing projection mathematics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `isolate-first-letter.test.ts` covering 6 scenarios: rectangular numerical matrices, ragged string matrices, empty rows with `skipEmptyRows: true`, empty matrix inputs, immutability, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `IsolateLetterOptions` and generic `IsolateFirstLetterFn` in `isolate-first-letter.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `isolate-first-letter.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements projection logic extracting row[0] with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Returns array of the first element of each row.
- [ ] Preserves row sequence order.
- [ ] Handles empty outer matrix by returning empty array.
- [ ] Skips empty inner rows when configured with `skipEmptyRows: true`.
- [ ] Returned array is deeply frozen.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/optics/isolate-first-letter/isolate-first-letter.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-isolate-first-letter`
*Path: `issues/01-isolate-first-letter/tb-01-isolate-first-letter/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with acrostic projection formulas.
  - `ci.md`: Deterministic automated step gates.
