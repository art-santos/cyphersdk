# Issue 03: [Matrix Optics] Red-Green Cycle: `isolateCenterLetter` Optics Quad (Toch Tevot)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 5.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-18

---

## 1. Problem & Context (Why This Matters)
In esoteric Hebrew and medieval cryptanalysis, medial kernels (*Toch Tevot*, תּוֹךְ תֵּבוֹת) extract the central letter of words to discover interior themes, cryptographic roots, or concentric symmetries.

For odd-length words (e.g. length 3 or 5), the center is mathematically unique ($\lfloor L / 2 \rfloor$). For even-length words (e.g. length 4), convention allows selecting either the upper median $\lfloor L / 2 \rfloor$ or lower median $\lfloor (L - 1) / 2 \rfloor$. Without a parameterized, boundary-safe optical lens, medial extraction produces off-by-one errors across mixed-length rows. The `@geometry/matrix-sdk` requires a pure generic optical lens `isolateCenterLetter` to execute Step 13 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`isolate-center-letter.types.ts`, `isolate-center-letter.test.ts`, `isolate-center-letter.ts`, `index.ts`) is created under `geometry/src/core/optics/isolate-center-letter/`.

It delivers `isolateCenterLetter`, a medial kernel projection function with:
1. **Configurable Median Calculation:** Uses upper median ($\lfloor L_i / 2 \rfloor$) by default and supports lower median ($\lfloor (L_i - 1) / 2 \rfloor$).
2. **Boundary Defense:** Safely handles single-character rows, empty rows, and ragged matrices.
3. **Deep Immutability:** Returned array is frozen with `Object.freeze()`.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing medial kernel mathematics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `isolate-center-letter.test.ts` covering 6 scenarios: odd length rows, even length upper vs lower medians, single element rows, empty rows and matrices, immutability, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `CenterLetterOptions` and generic `IsolateCenterLetterFn` in `isolate-center-letter.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `isolate-center-letter.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements projection logic calculating median index $c_i$ and extracting elements with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] For odd-length row of length 3, returns element at index 1.
- [ ] For odd-length row of length 5, returns element at index 2.
- [ ] For even-length row of length 4, returns upper median (index 2) by default.
- [ ] For even-length row of length 4, returns lower median (index 1) when `{ lowerMedian: true }`.
- [ ] Returned array is deeply frozen.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/optics/isolate-center-letter/isolate-center-letter.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-isolate-center-letter`
*Path: `issues/03-isolate-center-letter/tb-01-isolate-center-letter/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with medial projection formulas.
  - `ci.md`: Deterministic automated step gates.
