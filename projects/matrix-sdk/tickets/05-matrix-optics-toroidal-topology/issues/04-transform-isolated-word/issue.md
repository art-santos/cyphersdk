# Issue 04: [Matrix Optics] Red-Green Cycle: `transformIsolatedWord` Optics Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 5.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-19

---

## 1. Problem & Context (Why This Matters)
When applying targeted ciphers, encipherments, or spelling substitutions to a specific word within a phrase matrix, mutating the 2D array in place causes uncontrolled side-effects and breaks immutability in branching hypothesis trees.

The `@geometry/matrix-sdk` requires a pure functional optic lens `transformIsolatedWord` that surgically updates the word row vector at index $k$ while preserving all other rows by reference, returning a fresh, frozen matrix. This powers Step 14 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`transform-isolated-word.types.ts`, `transform-isolated-word.test.ts`, `transform-isolated-word.ts`, `index.ts`) is created under `geometry/src/core/optics/transform-isolated-word/`.

It delivers `transformIsolatedWord`, a functional optic updater with:
1. **Targeted Row Transformation:** Replaces row $k$ with $f(\mathbf{w}_k)$ while preserving other rows.
2. **Negative Index Resolution:** Supports negative coordinates (e.g. `-1` updates the terminal word).
3. **Deep Immutability & Structural Sharing:** Never modifies input matrices; freezes output with `Object.freeze()`.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing lens morphism algorithms and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `transform-isolated-word.test.ts` covering 6 scenarios: single row updates, negative index resolution, out-of-bounds handling, immutability, generic typing (numbers and strings), and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `WordTransformFn` and generic `TransformIsolatedWordFn` in `transform-isolated-word.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `transform-isolated-word.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements pure functional replacement mapping over rows with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Row at `rowIndex` is replaced with `transformFn(row)`.
- [ ] All other rows remain identical.
- [ ] Original input matrix is never modified.
- [ ] Negative `rowIndex` wraps from the end (e.g. `-1` updates last row).
- [ ] Out-of-bounds `rowIndex` returns an untouched copy without throwing.
- [ ] Returned matrix is deeply frozen.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/optics/transform-isolated-word/transform-isolated-word.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-transform-isolated-word`
*Path: `issues/04-transform-isolated-word/tb-01-transform-isolated-word/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with functional lens formulas.
  - `ci.md`: Deterministic automated step gates.
